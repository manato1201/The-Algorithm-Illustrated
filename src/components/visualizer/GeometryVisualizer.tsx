"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./GeometryVisualizer.module.css";
import { PlaybackControls } from "./PlaybackControls";
import { buildStepKinds, geometryEntities } from "./step-timeline";
import { ZoomableStage } from "./ZoomableStage";
import { canvasFont, fitText } from "@/lib/canvas-text";
import { useStepPlayer } from "./useStepPlayer";
import { useWorkerFrames } from "./useWorkerFrames";
import { ParticleBurstLayer, type ParticleBurst } from "./ParticleBurstLayer";
import { coreColors, shouldGlow, stateColors } from "@/lib/design-tokens";
import {
  GEOMETRY_DATASETS,
  GEOMETRY_META,
  type GeometryFrame,
  type GeometryOverlayState,
  type GeometryPointState,
  type GeometrySegmentState,
  type GeometryShape,
} from "@/lib/geometry-visualizers";
import type { WorkerRequest } from "@/workers/algorithm-worker";

const POINT_COLORS: Record<GeometryPointState, string> = {
  idle: stateColors.idle,
  candidate: stateColors.comparing,
  hull: stateColors.settled,
  current: stateColors.pivot,
  rejected: stateColors.swapping,
  sweep: stateColors.pivot,
};

const SEGMENT_COLORS: Record<GeometrySegmentState, string> = {
  active: stateColors.pivot,
  final: stateColors.settled,
  rejected: stateColors.swapping,
};

/** 補助線(領域の枠・単位正方形)は状態を持たないので、控えめな色の細い破線で描く。 */
const OVERLAY_COLORS: Record<GeometryOverlayState, string> = {
  ...SEGMENT_COLORS,
  guide: coreColors.textMuted,
};

/** 状態ごとの点の形(meta.stateShapes の図だけ。信号の図と同じ記号: ●検討中 ◆注目 ▲除外 ■確定)。 */
const STATE_SHAPES: Record<GeometryPointState, GeometryShape> = {
  idle: "circle",
  candidate: "circle",
  current: "diamond",
  sweep: "diamond",
  rejected: "triangle",
  hull: "square",
};

function pathShape(ctx: CanvasRenderingContext2D, shape: GeometryShape, x: number, y: number, r: number) {
  ctx.beginPath();
  if (shape === "circle") {
    ctx.arc(x, y, r, 0, Math.PI * 2);
  } else if (shape === "square") {
    ctx.rect(x - r, y - r, r * 2, r * 2);
  } else if (shape === "triangle") {
    ctx.moveTo(x, y - r - 1);
    ctx.lineTo(x + r + 1, y + r);
    ctx.lineTo(x - r - 1, y + r);
    ctx.closePath();
  } else {
    ctx.moveTo(x, y - r - 1);
    ctx.lineTo(x + r + 1, y);
    ctx.lineTo(x, y + r + 1);
    ctx.lineTo(x - r - 1, y);
    ctx.closePath();
  }
}

const LEGEND_ITEMS: { key: GeometryPointState; label: string }[] = [
  { key: "candidate", label: "検討中の候補点" },
  { key: "hull", label: "確定した点" },
  { key: "current", label: "現在処理中の点" },
  { key: "rejected", label: "除外された点" },
];

const PADDING = 30;

/** データ座標 → canvas 座標の変換。equalAspect なら縦横の縮尺をそろえ、描く範囲を中央に置く。y 軸は上向き(数学座標系)。 */
function makeProjector(
  width: number,
  height: number,
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
  equalAspect: boolean,
) {
  const spanX = Math.max(bounds.maxX - bounds.minX, 1e-6);
  const spanY = Math.max(bounds.maxY - bounds.minY, 1e-6);
  const usableW = Math.max(width - PADDING * 2, 1);
  const usableH = Math.max(height - PADDING * 2, 1);
  let sx = usableW / spanX;
  let sy = usableH / spanY;
  if (equalAspect) sx = sy = Math.min(sx, sy);
  const offsetX = PADDING + (usableW - sx * spanX) / 2;
  const offsetY = PADDING + (usableH - sy * spanY) / 2;
  return {
    sx,
    sy,
    x: (x: number) => offsetX + (x - bounds.minX) * sx,
    y: (y: number) => offsetY + (bounds.maxY - y) * sy,
  };
}

type GeometryVisualizerProps = {
  algorithmId: string;
};

/** データセットの実際の座標範囲(境界ボックス)。手作業でレイアウトした点が[0,1]の想定範囲を
 * 超えていても、この境界ボックスをcanvasいっぱいに引き伸ばして描画することで見切れを防ぐ
 * (GraphVisualizerの見切れ修正と同じ設計を新規コンポーネントでは最初から組み込む)。 */
function computeBounds(points: { x: number; y: number }[]) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  }
  return { minX, maxX, minY, maxY };
}

/**
 * 2次元の点集合を扱う計算幾何アルゴリズムの可視化(凸包・三角形分割・走査線等)。
 * GraphVisualizerと違い、点の集合は固定データセット(GEOMETRY_DATASETS)だが、
 * 線分(辺)はアルゴリズムの進行に応じてフレームごとに動的に構築される。
 */
export function GeometryVisualizer({ algorithmId }: GeometryVisualizerProps) {
  const dataset = GEOMETRY_DATASETS[algorithmId];
  const meta = GEOMETRY_META[algorithmId];
  const bounds = useMemo(() => (dataset ? (meta?.bounds ?? computeBounds(dataset.points)) : null), [dataset, meta]);
  const request = useMemo<WorkerRequest>(
    () => ({ kind: "geometry", algorithmId }),
    [algorithmId],
  );
  const { frames, isComputing } = useWorkerFrames<GeometryFrame>(request);
  const { stepIndex, isFinished, showPause, speed, setSpeed, handlePlayPause, handleStep, handleScrub, reset } =
    useStepPlayer(frames.length);
  const stepKinds = useMemo(() => buildStepKinds(frames, geometryEntities), [frames]);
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

    const project = makeProjector(width, height, bounds, meta?.equalAspect ?? false);
    const pointById = new Map(dataset.points.map((p) => [p.id, p]));
    const at = (id: string) => {
      const p = pointById.get(id)!;
      return { x: project.x(p.x), y: project.y(p.y) };
    };

    ctx.font = canvasFont(11);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // 座標指定の図形(領域の枠・四分円・分割線)。点より下に描く。
    for (const overlay of currentFrame.overlays ?? []) {
      const color = OVERLAY_COLORS[overlay.state];
      const isGuide = overlay.state === "guide";
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = isGuide ? 1 : overlay.state === "final" ? 2 : 2.5;
      ctx.setLineDash(isGuide ? [4, 4] : []);
      const glow = !isGuide && shouldGlow(color);
      ctx.shadowColor = glow ? color : "transparent";
      ctx.shadowBlur = glow ? 8 : 0;
      ctx.beginPath();
      let labelAt: { x: number; y: number } | null = null;
      if (overlay.kind === "line") {
        ctx.moveTo(project.x(overlay.x1), project.y(overlay.y1));
        ctx.lineTo(project.x(overlay.x2), project.y(overlay.y2));
      } else if (overlay.kind === "rect") {
        const x1 = project.x(overlay.x1);
        const x2 = project.x(overlay.x2);
        const y1 = project.y(overlay.y1);
        const y2 = project.y(overlay.y2);
        ctx.rect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1));
        labelAt = { x: Math.max(x1, x2) - 4, y: Math.min(y1, y2) - 9 };
      } else {
        // 円弧(数学座標の角度。y 軸が上向きなので、canvas では符号を反転する)。縮尺が縦横で違っても楕円として描ける。
        ctx.ellipse(
          project.x(overlay.cx),
          project.y(overlay.cy),
          overlay.r * project.sx,
          overlay.r * project.sy,
          0,
          -overlay.to,
          -overlay.from,
        );
        const mid = (overlay.from + overlay.to) / 2;
        labelAt = {
          x: project.x(overlay.cx + overlay.r * Math.cos(mid)) - 6,
          y: project.y(overlay.cy + overlay.r * Math.sin(mid)) - 10,
        };
      }
      ctx.stroke();
      ctx.restore();
      if (overlay.label && labelAt) {
        ctx.save();
        ctx.fillStyle = isGuide ? coreColors.textMuted : color;
        ctx.textAlign = "right";
        const labelFit = fitText(ctx, overlay.label, Math.max(width - labelAt.x + 20, 80), 11);
        ctx.fillText(labelFit.text, Math.min(labelAt.x, width - 6), labelAt.y);
        ctx.restore();
      }
    }

    for (const seg of currentFrame.segments) {
      const from = at(seg.from);
      const to = at(seg.to);
      const color = SEGMENT_COLORS[seg.state];
      ctx.strokeStyle = color;
      ctx.lineWidth = seg.state === "final" ? 2.5 : 2;
      const glow = shouldGlow(color);
      ctx.shadowColor = glow ? color : "transparent";
      ctx.shadowBlur = glow ? 8 : 0;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    // 点のidラベル。先に描いたラベルと重なるものは省く(点が密な可視化で文字が団子になるのを防ぐ)。
    const placedLabels: { l: number; r: number; t: number; b: number }[] = [];
    const labelOnly = meta?.labelIds ? new Set(meta.labelIds) : null;
    for (const point of dataset.points) {
      const state = currentFrame.pointStates[point.id] ?? "idle";
      const color = POINT_COLORS[state];
      if (meta?.hideIdle && state === "idle" && !(meta.labelIds ?? []).includes(point.id)) continue;
      const { x, y } = at(point.id);
      const dense = meta?.dense ?? false;
      const radius = state === "idle" ? (dense ? 3 : 5) : dense ? 4.5 : 7;
      // 形: 状態で変える図(stateShapes)・点ごとに持つ図(クラスなど)・既定の円
      const shape: GeometryShape = meta?.stateShapes ? STATE_SHAPES[state] : (point.shape ?? "circle");

      const glow = shouldGlow(color);
      ctx.shadowColor = glow ? color : "transparent";
      ctx.shadowBlur = glow ? 10 : 0;
      ctx.fillStyle = color;
      pathShape(ctx, shape, x, y, radius);
      ctx.fill();

      ctx.shadowBlur = 0;
      if (labelOnly && !labelOnly.has(point.id)) continue;
      // idleの色は背景(canvas void)と同系統の暗色のため、そのまま文字色に使うと読めなくなる。
      ctx.fillStyle = state === "idle" ? coreColors.textMuted : color;
      const labelFit = fitText(ctx, point.id, 44, 11);
      const box = {
        l: x - labelFit.width / 2,
        r: x + labelFit.width / 2,
        t: y - radius - 8 - 6,
        b: y - radius - 8 + 6,
      };
      const collides = placedLabels.some((o) => box.l < o.r && o.l < box.r && box.t < o.b && o.t < box.b);
      if (!collides) {
        placedLabels.push(box);
        ctx.fillText(labelFit.text, x, y - radius - 8);
      }
      ctx.font = canvasFont(11);
    }
  }, [frames, stepIndex, dataset, bounds, meta]);

  const bursts = useMemo<ParticleBurst[]>(() => {
    const currentFrame = frames[stepIndex];
    const previousFrame = frames[stepIndex - 1];
    if (!currentFrame || !dataset || !bounds || !canvasSize) return [];
    // 描画用useEffectと同じ座標変換(padding込み・y軸反転・縮尺)を再現する。
    const { width, height } = canvasSize;
    const project = makeProjector(width, height, bounds, meta?.equalAspect ?? false);
    const result: ParticleBurst[] = [];

    for (const point of dataset.points) {
      const state = currentFrame.pointStates[point.id] ?? "idle";
      const previousState = previousFrame?.pointStates[point.id];
      if (state === "hull" && previousState !== "hull") {
        result.push({
          id: `${stepIndex}-${point.id}-hull`,
          xRatio: project.x(point.x) / width,
          yRatio: project.y(point.y) / height,
          color: stateColors.settled,
        });
      }
    }
    return result;
  }, [frames, stepIndex, dataset, bounds, canvasSize, meta]);

  if (!dataset) return null;

  const currentFrame = frames[stepIndex];

  return (
    <div className={styles.visualizer}>
      {meta && meta.chips.length > 0 ? (
        <ul className={styles.chipRow} aria-label="条件">
          {meta.chips.map((chip) => (
            <li key={chip} className={styles.chip}>
              {chip}
            </li>
          ))}
        </ul>
      ) : null}
      <ZoomableStage hud={{ kind: stepKinds[stepIndex] ?? "idle", step: stepIndex, total: frames.length }}>
        <div className={styles.canvasWrap}>
          <canvas
            ref={canvasRef}
            className={styles.canvas}
            style={meta?.equalAspect ? { aspectRatio: "4 / 3" } : undefined}
            aria-hidden="true"
          />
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
        {meta?.legend
          ? meta.legend.map((item) => (
              <li key={item.label} className={styles.legendItem}>
                <span
                  className={styles.legendGlyph}
                  style={{ color: item.state && item.state !== "idle" ? POINT_COLORS[item.state] : coreColors.textMuted }}
                  aria-hidden="true"
                >
                  {item.glyph}
                </span>
                {item.label}
              </li>
            ))
          : null}
        {meta?.legend ? null : LEGEND_ITEMS.map((item) => (
          <li key={item.key} className={styles.legendItem}>
            <span
              className={styles.legendSwatch}
              style={{ backgroundColor: POINT_COLORS[item.key] }}
              aria-hidden="true"
            />
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
