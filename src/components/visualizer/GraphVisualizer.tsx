"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./GraphVisualizer.module.css";
import { PlaybackControls } from "./PlaybackControls";
import { buildStepKinds, graphEntities } from "./step-timeline";
import { ZoomableStage } from "./ZoomableStage";
import { canvasFont, fillFitText, fitText } from "@/lib/canvas-text";
import { useStepPlayer } from "./useStepPlayer";
import { useFrameTween } from "./useFrameTween";
import { useWorkerFrames } from "./useWorkerFrames";
import { ParticleBurstLayer, type ParticleBurst } from "./ParticleBurstLayer";
import { lerp, mixColor } from "@/lib/color-mix";
import { coreColors, readableTextColor, shouldGlow, stateColors } from "@/lib/design-tokens";
import {
  GRAPH_DATASETS,
  type GraphEdgeState,
  type GraphFrame,
  type GraphNodeState,
} from "@/lib/graph-visualizers";
import type { WorkerRequest } from "@/workers/algorithm-worker";

const NODE_COLORS: Record<GraphNodeState, string> = {
  idle: stateColors.idle,
  visited: stateColors.comparing,
  settled: stateColors.settled,
};

const EDGE_COLORS: Record<GraphEdgeState, string> = {
  idle: stateColors.idle,
  checking: stateColors.pivot,
  relaxed: stateColors.comparing,
  tree: stateColors.settled,
  rejected: stateColors.swapping,
};

const LEGEND_NODE_ITEMS: { key: GraphNodeState; label: string }[] = [
  { key: "idle", label: "未確定の頂点" },
  { key: "visited", label: "更新された頂点" },
  { key: "settled", label: "確定/木に採用済みの頂点" },
];

const LEGEND_EDGE_ITEMS: { key: GraphEdgeState; label: string }[] = [
  { key: "checking", label: "検討中の辺" },
  { key: "relaxed", label: "緩和/更新された辺" },
  { key: "tree", label: "採用された辺" },
  { key: "rejected", label: "棄却された辺(閉路)" },
];

type GraphVisualizerProps = {
  algorithmId: string;
};

/**
 * ノードリンク図によるグラフアルゴリズムの可視化。
 * BFS/DFS/ダイクストラ法/A*探索が固定迷路(グリッド)を使うのに対し、
 * こちらは一般的なグラフ(頂点+重み付き辺)を円形レイアウトでCanvas 2D描画する。
 * 辺のラベルは既定では`weight`をそのまま表示するが、frame.edgeLabelsがあればそちらを優先する
 * (Edmonds-Karp法の「流量/容量」のように、フレームごとに変化する値を表示したいアルゴリズム向け)。
 */
/** データセットの実際の座標範囲(境界ボックス)。手作業でレイアウトした頂点が[0,1]の想定範囲を
 * 超えていても、この境界ボックスをcanvasいっぱいに引き伸ばして描画することで見切れを防ぐ。 */
function computeBounds(nodes: { x: number; y: number }[]) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const node of nodes) {
    minX = Math.min(minX, node.x);
    maxX = Math.max(maxX, node.x);
    minY = Math.min(minY, node.y);
    maxY = Math.max(maxY, node.y);
  }
  return { minX, maxX, minY, maxY };
}

/** 長い頂点名を、区切り(空白・記号・大文字の切り替わり)の中でいちばん中央に近い所で 2 行に分ける */
function splitLabel(label: string): string[] {
  const chars = Array.from(label);
  let best = 0;
  for (let i = 2; i < chars.length - 1; i++) {
    const boundary =
      /[\s_:・\-]/.test(chars[i - 1]) || chars[i] === "(" || (/[a-z0-9]/.test(chars[i - 1]) && /[A-Z]/.test(chars[i]));
    if (boundary && (best === 0 || Math.abs(i - chars.length / 2) < Math.abs(best - chars.length / 2))) best = i;
  }
  if (best === 0) return [label];
  return [chars.slice(0, best).join("").trim(), chars.slice(best).join("").trim()];
}

export function GraphVisualizer({ algorithmId }: GraphVisualizerProps) {
  const dataset = GRAPH_DATASETS[algorithmId];
  const bounds = useMemo(() => (dataset ? computeBounds(dataset.nodes) : null), [dataset]);
  const request = useMemo<WorkerRequest>(
    () => ({ kind: "graph", algorithmId }),
    [algorithmId],
  );
  const { frames, isComputing } = useWorkerFrames<GraphFrame>(request);
  const { stepIndex, isFinished, showPause, speed, setSpeed, handlePlayPause, handleStep, handleScrub, reset } =
    useStepPlayer(frames.length);
  const stepKinds = useMemo(() => buildStepKinds(frames, graphEntities), [frames]);
  const tween = useFrameTween(stepIndex, speed);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // burstsのxRatio/yRatio計算にcanvasの実サイズが必要だが、useMemo内でref.currentを直接読むのは
  // レンダー中のref参照になり許可されない(react-hooks/refs)。描画useEffectで測定した値をstateとして
  // 保持し、bursts側はそのstateを参照する。
  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const currentFrame = frames[stepIndex];
    if (!canvas || !currentFrame || !dataset || !bounds) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    setCanvasSize((prev) => (prev && prev.width === width && prev.height === height ? prev : { width, height }));
    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // 頂点半径(最大16px)+ラベル分の余白。データセットの実際の座標範囲(bounds)を
    // このpadding内に収まるよう伸縮させるため、layoutが[0,1]の外に出ていても見切れない。
    const padding = 30;
    const spanX = Math.max(bounds.maxX - bounds.minX, 1e-6);
    const spanY = Math.max(bounds.maxY - bounds.minY, 1e-6);
    const usableW = Math.max(width - padding * 2, 1);
    const usableH = Math.max(height - padding * 2, 1);

    const point = (nodeId: string) => {
      const node = dataset.nodes.find((n) => n.id === nodeId)!;
      const nx = (node.x - bounds.minX) / spanX;
      const ny = (node.y - bounds.minY) / spanY;
      return { x: padding + nx * usableW, y: padding + ny * usableH };
    };

    ctx.font = canvasFont(11);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const fromFrame = frames[tween.from];

    // 頂点の半径: 通常は16px。長いラベル(状態集合 "{q1,q2,q3}" など)は、円を大きくし、
    // それでも入らない名前("AbstractFactory" など)は 2 行に分けて、途中で切らずに収める。
    ctx.font = canvasFont(11);
    const lineSets = new Map(
      dataset.nodes.map((n) => [n.id, ctx.measureText(n.label).width > 44 ? splitLabel(n.label) : [n.label]]),
    );
    const radii = new Map(
      dataset.nodes.map((n) => {
        const widest = Math.max(...lineSets.get(n.id)!.map((line) => ctx.measureText(line).width));
        return [n.id, Math.min(30, Math.max(16, Math.ceil(widest / 2) + 5))];
      }),
    );
    // すべての重みが 1 の図(重みの意味がない図)では、辺に「1」を並べない。
    const unweighted = dataset.edges.every((e) => e.weight === 1);

    // 往復の辺(A→B と B→A)は、同じ線・同じラベル位置に重なる。進行方向の左へ少しずらして並べる。
    const edgeKeys = new Set(dataset.edges.map((e) => `${e.from}>${e.to}`));
    const PARALLEL_OFFSET = 9;

    for (const edge of dataset.edges) {
      const state = currentFrame.edgeStates[edge.id] ?? "idle";
      const targetColor = EDGE_COLORS[state];
      const fromState = fromFrame?.edgeStates[edge.id] ?? "idle";
      const color = mixColor(EDGE_COLORS[fromState], targetColor, tween.t);
      let from = point(edge.from);
      let to = point(edge.to);
      if (edgeKeys.has(`${edge.to}>${edge.from}`)) {
        const len = Math.hypot(to.x - from.x, to.y - from.y) || 1;
        const dx = (-(to.y - from.y) / len) * PARALLEL_OFFSET;
        const dy = ((to.x - from.x) / len) * PARALLEL_OFFSET;
        from = { x: from.x + dx, y: from.y + dy };
        to = { x: to.x + dx, y: to.y + dy };
      }

      ctx.strokeStyle = color;
      ctx.lineWidth = lerp(fromState === "idle" ? 1.5 : 3, state === "idle" ? 1.5 : 3, tween.t);
      ctx.shadowColor = shouldGlow(targetColor) ? targetColor : "transparent";
      ctx.shadowBlur = shouldGlow(targetColor) ? 10 * tween.t : 0;
      // 線の描き込み: 未探索の辺が使われた瞬間は、元の線を残したまま、色のついた線を始点から終点へ伸ばす
      const drawing = fromState === "idle" && state !== "idle" && tween.t < 1;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      if (drawing) {
        ctx.strokeStyle = EDGE_COLORS.idle;
        ctx.shadowBlur = 0;
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
        ctx.strokeStyle = targetColor;
        ctx.shadowColor = shouldGlow(targetColor) ? targetColor : "transparent";
        ctx.shadowBlur = shouldGlow(targetColor) ? 10 * tween.t : 0;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(lerp(from.x, to.x, tween.t), lerp(from.y, to.y, tween.t));
        ctx.stroke();
      } else {
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
      }

      if (dataset.directed) {
        const angle = Math.atan2(to.y - from.y, to.x - from.x);
        const nodeRadius = radii.get(edge.to) ?? 16;
        const tipX = to.x - Math.cos(angle) * nodeRadius;
        const tipY = to.y - Math.sin(angle) * nodeRadius;
        const arrowSize = 8;
        ctx.fillStyle = color;
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(
          tipX - arrowSize * Math.cos(angle - Math.PI / 6),
          tipY - arrowSize * Math.sin(angle - Math.PI / 6),
        );
        ctx.lineTo(
          tipX - arrowSize * Math.cos(angle + Math.PI / 6),
          tipY - arrowSize * Math.sin(angle + Math.PI / 6),
        );
        ctx.closePath();
        ctx.fill();
      }

      const midX = (from.x + to.x) / 2;
      const midY = (from.y + to.y) / 2;
      const label = currentFrame.edgeLabels?.[edge.id] ?? (unweighted ? "" : String(edge.weight));
      if (label === "") {
        ctx.shadowBlur = 0;
        continue;
      }
      // 辺のラベルは、実際の文字幅を測って背景の幅を決める(長い文字でも背景から出ない)
      const labelFit = fitText(ctx, label, 72, 11, 9);
      const labelWidth = Math.max(24, labelFit.width + 8);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#06070a";
      ctx.fillRect(midX - labelWidth / 2, midY - 8, labelWidth, 16);
      // idle(未探索)の色は背景と同系統の暗色のため、そのまま文字色に使うと読めなくなる。
      ctx.fillStyle = state === "idle" ? coreColors.textMuted : color;
      ctx.fillText(labelFit.text, midX, midY);
      ctx.font = canvasFont(11);
    }

    for (const node of dataset.nodes) {
      const state = currentFrame.nodeStates[node.id] ?? "idle";
      const targetColor = NODE_COLORS[state];
      const fromNodeState = fromFrame?.nodeStates[node.id] ?? "idle";
      const color = mixColor(NODE_COLORS[fromNodeState], targetColor, tween.t);
      const { x, y } = point(node.id);

      ctx.shadowColor = shouldGlow(targetColor) ? targetColor : "transparent";
      ctx.shadowBlur = shouldGlow(targetColor) ? 14 * tween.t : 0;
      ctx.fillStyle = color;
      ctx.beginPath();
      const nodeRadius = radii.get(node.id) ?? 16;
      ctx.arc(x, y, nodeRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      // 頂点の塗り色(color)の実際の輝度から文字色を決める。状態色が増減しても常に読める組み合わせになる。
      ctx.fillStyle = readableTextColor(color);
      const lines = lineSets.get(node.id)!;
      lines.forEach((line, i) => {
        fillFitText(ctx, line, x, y + (i - (lines.length - 1) / 2) * 11, nodeRadius * 2 - 4, 11, 8);
      });

      const distance = currentFrame.distances[node.id];
      if (distance !== undefined) {
        ctx.fillStyle = state === "idle" ? coreColors.textMuted : color;
        // 下寄りの頂点はラベルがcanvas下端からはみ出るため、その場合は上に描く(見切れ防止)。
        const labelBelow = y + nodeRadius + 10 <= height - 4;
        fillFitText(ctx, distance === null ? "∞" : String(distance), x, labelBelow ? y + nodeRadius + 10 : y - nodeRadius - 6, 48, 10);
      }
    }
  }, [frames, stepIndex, dataset, bounds, tween.from, tween.t]);

  const bursts = useMemo<ParticleBurst[]>(() => {
    const currentFrame = frames[stepIndex];
    const previousFrame = frames[stepIndex - 1];
    if (!currentFrame || !dataset || !bounds || !canvasSize) return [];
    // 描画用useEffectのpoint()と同じpadding込みの座標変換を再現する(canvas全体に対するratioが必要なため)。
    const { width, height } = canvasSize;
    const padding = 30;
    const spanX = Math.max(bounds.maxX - bounds.minX, 1e-6);
    const spanY = Math.max(bounds.maxY - bounds.minY, 1e-6);
    const usableW = Math.max(width - padding * 2, 1);
    const usableH = Math.max(height - padding * 2, 1);
    const result: ParticleBurst[] = [];

    for (const node of dataset.nodes) {
      const state = currentFrame.nodeStates[node.id] ?? "idle";
      const previousState = previousFrame?.nodeStates[node.id];
      if (state === "settled" && previousState !== "settled") {
        const nx = (node.x - bounds.minX) / spanX;
        const ny = (node.y - bounds.minY) / spanY;
        result.push({
          id: `${stepIndex}-${node.id}-settled`,
          xRatio: (padding + nx * usableW) / width,
          yRatio: (padding + ny * usableH) / height,
          color: stateColors.settled,
        });
      }
    }
    return result;
  }, [frames, stepIndex, dataset, bounds, canvasSize]);

  if (!dataset) return null;

  const currentFrame = frames[stepIndex];
  const showDistanceLegend = Object.keys(currentFrame?.distances ?? {}).length > 0;

  return (
    <div className={styles.visualizer}>
      <ZoomableStage hud={{ kind: stepKinds[stepIndex] ?? "idle", step: stepIndex, total: frames.length }}>
        <div className={styles.canvasWrap}>
          <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
          <ParticleBurstLayer bursts={bursts} />
        </div>
      </ZoomableStage>
      <p className={styles.description} role="status">
        {isComputing ? "Web Workerで計算中…" : currentFrame?.description}
      </p>
      <PlaybackControls
        stepIndex={stepIndex}
        frameCount={frames.length}
        showPause={showPause}
        isFinished={isFinished}
        speed={speed}
        stepKinds={stepKinds}
        onPlayPause={handlePlayPause}
        onStep={handleStep}
        onScrub={handleScrub}
        onSpeedChange={setSpeed}
        onReset={reset}
        resetLabel="最初から"
      />
      <ul className={styles.legend}>
        {LEGEND_NODE_ITEMS.map((item) => (
          <li key={item.key} className={styles.legendItem}>
            <span
              className={styles.legendSwatch}
              style={{ backgroundColor: NODE_COLORS[item.key] }}
              aria-hidden="true"
            />
            {item.label}
          </li>
        ))}
        {LEGEND_EDGE_ITEMS.map((item) => (
          <li key={item.key} className={styles.legendItem}>
            <span
              className={styles.legendSwatch}
              style={{ backgroundColor: EDGE_COLORS[item.key] }}
              aria-hidden="true"
            />
            {item.label}
          </li>
        ))}
        {showDistanceLegend ? (
          <li className={styles.legendItem}>頂点の下の数字は開始頂点からの距離</li>
        ) : null}
      </ul>
    </div>
  );
}
