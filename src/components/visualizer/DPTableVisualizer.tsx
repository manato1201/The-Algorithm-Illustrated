"use client";

import { useEffect, useMemo, useRef } from "react";
import styles from "./DPTableVisualizer.module.css";
import { PlaybackControls } from "./PlaybackControls";
import { buildStepKinds, dpEntities } from "./step-timeline";
import { ZoomableStage } from "./ZoomableStage";
import { useStepPlayer } from "./useStepPlayer";
import { useWorkerFrames } from "./useWorkerFrames";
import { ParticleBurstLayer, type ParticleBurst } from "./ParticleBurstLayer";
import { stateColors } from "@/lib/design-tokens";
import { DP_TABLE_META, type DPCellState, type DPFrame } from "@/lib/dp-visualizers";
import type { WorkerRequest } from "@/workers/algorithm-worker";

const LEGEND_ITEMS: { key: DPCellState; label: string }[] = [
  { key: "idle", label: "未計算" },
  { key: "comparing", label: "参照中" },
  { key: "pivot", label: "計算中" },
  { key: "settled", label: "確定済み" },
];

type DPTableVisualizerProps = {
  algorithmId: string;
};

/**
 * DPテーブルの可視化(0-1ナップサック問題/LCS/編集距離)。ui-design.md 2.6節の状態語彙をCanvasではなくHTML/CSSで表現する。
 * 行・列ヘッダーやチップ表示はDP_TABLE_METAから問題ごとに切り替える(汎用化)。
 * SortVisualizer/PathfindingVisualizerと同じuseStepPlayer/PlaybackControlsを共用。
 */
export function DPTableVisualizer({ algorithmId }: DPTableVisualizerProps) {
  const request = useMemo<WorkerRequest>(() => ({ kind: "dp", algorithmId }), [algorithmId]);
  const { frames, isComputing } = useWorkerFrames<DPFrame>(request);
  const { stepIndex, isFinished, showPause, speed, setSpeed, handlePlayPause, handleStep, handleScrub, reset } =
    useStepPlayer(frames.length);
  const stepKinds = useMemo(() => buildStepKinds(frames, dpEntities), [frames]);

  const meta = DP_TABLE_META[algorithmId];
  const currentFrame = frames[stepIndex];

  const bursts = useMemo<ParticleBurst[]>(() => {
    const frame = frames[stepIndex];
    const previousFrame = frames[stepIndex - 1];
    if (!frame) return [];
    const totalRows = frame.table.length + 1; // +1: ヘッダー行
    const result: ParticleBurst[] = [];

    frame.table.forEach((row, i) => {
      const totalCols = row.length + 1; // +1: 行ヘッダー列
      row.forEach((cell, w) => {
        const previousState = previousFrame?.table[i]?.[w]?.state;
        if (cell.state === "settled" && previousState !== "settled") {
          result.push({
            id: `${stepIndex}-${i}-${w}-settled`,
            xRatio: (w + 1.5) / totalCols,
            yRatio: (i + 1.5) / totalRows,
            color: stateColors.settled,
          });
        }
      });
    });
    return result;
  }, [frames, stepIndex]);

  // 列の多い表は枠の中で横にスクロールする。いまの段で動いているマスが隠れたら、見える位置まで送る
  const wrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || wrap.scrollWidth <= wrap.clientWidth) return;
    if (stepIndex === 0) {
      wrap.scrollLeft = 0;
      return;
    }
    // 前の段から値か状態が変わったマスのうち、いちばん右の列(新しく埋まった所)を追う
    const before = frames[stepIndex - 1]?.table;
    let target: { row: number; col: number; weight: number } | null = null;
    frames[stepIndex]?.table.forEach((row, i) => {
      row.forEach((c, w) => {
        const prev = before?.[i]?.[w];
        const filled = prev?.value !== c.value;
        if (!filled && (prev?.state === c.state || c.state === "idle")) return;
        const weight = w + (filled ? 10000 : 0); // 値が入ったマスを優先する
        if (!target || weight > target.weight) target = { row: i, col: w, weight };
      });
    });
    const found = target as { row: number; col: number } | null;
    const cell = found ? wrap.querySelectorAll("tbody tr")[found.row]?.querySelectorAll("td")[found.col] : null;
    if (!cell) return;
    const view = wrap.getBoundingClientRect();
    const rect = cell.getBoundingClientRect();
    const scale = view.width / wrap.offsetWidth || 1; // 拡大縮小している分
    const labels = wrap.querySelector("th")?.getBoundingClientRect().width ?? 0; // 左に固定した見出し列
    if (rect.left < view.left + labels || rect.right > view.right) {
      wrap.scrollLeft += (rect.left + rect.width / 2 - (view.left + labels + view.right) / 2) / scale;
    }
  }, [frames, stepIndex]);

  if (!meta) return null;

  return (
    <div className={styles.visualizer}>
      <div className={styles.itemsRow}>
        {meta.chips.map((chip) => (
          <span key={chip} className={styles.itemChip}>
            {chip}
          </span>
        ))}
      </div>

      <ZoomableStage hud={{ kind: stepKinds[stepIndex] ?? "idle", step: stepIndex, total: frames.length }}>
        <div ref={wrapRef} className={styles.tableWrap} role="region" aria-label="表(列が多いときは横にスクロールできます)" tabIndex={0}>
          <table className={`${styles.table} ${meta.compact ? styles.compact : ""}`}>
            <thead>
              <tr>
                <th className={styles.cornerHeader}>{meta.cornerLabel}</th>
                {meta.colHeaders.map((label, w) => (
                  <th key={w} className={styles.colHeader}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {currentFrame?.table.map((row, i) => (
                <tr key={i}>
                  <th className={styles.rowHeader}>{meta.rowHeaders[i]}</th>
                  {row.map((cell, w) => (
                    <td key={w} className={styles.cell} data-state={cell.state}>
                      {cell.value ?? ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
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
        {[...LEGEND_ITEMS, ...(meta.swappingLabel ? [{ key: "swapping" as const, label: meta.swappingLabel }] : [])].map((item) => (
          <li key={item.key} className={styles.legendItem} data-legend-state={item.key}>
            <span className={styles.legendSwatch} aria-hidden="true" />
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
