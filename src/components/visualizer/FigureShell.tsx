"use client";

import { useId, useMemo, type CSSProperties, type ReactNode } from "react";
import styles from "./FigureShell.module.css";
import { useStageSize } from "./figure-svg";
import { PlaybackControls } from "./PlaybackControls";
import { buildStepKinds, STEP_KIND_LABELS, type EntityStates } from "./step-timeline";
import { useStepPlayer } from "./useStepPlayer";
import { useWorkerFrames } from "./useWorkerFrames";
import { ZoomableStage } from "./ZoomableStage";
import { Leader } from "@/components/ascii/Ascii";
import type { FigureKind, LegendItem, ReadoutLine } from "@/lib/figure-common";
import type { WorkerRequest } from "@/workers/algorithm-worker";

/** 4 つの型のフレームに共通する部分(説明と数値の読み取り)。 */
type FigureFrameBase = { description: string; readout: readonly ReadoutLine[] };

/**
 * 新しい図の型の共通の読み込み: Worker でフレームを作り、再生の状態・ステップごとの状態種別・
 * 読み取りの最大行数(高さを空けておく分)を求める。`toEntities` はモジュールの関数(参照が安定)を渡す。
 */
export function useFigureFrames<F extends FigureFrameBase>(
  kind: FigureKind,
  algorithmId: string,
  toEntities: (frame: F) => EntityStates,
) {
  const request = useMemo<WorkerRequest>(() => ({ kind, algorithmId }), [kind, algorithmId]);
  const { frames, isComputing } = useWorkerFrames<F>(request);
  const player = useStepPlayer(frames.length);
  const stepKinds = useMemo(() => buildStepKinds(frames, toEntities), [frames, toEntities]);
  const readoutRows = useMemo(() => Math.max(0, ...frames.map((f) => f.readout.length)), [frames]);
  const frame: F | undefined = frames[player.stepIndex];
  return { frames, frame, isComputing, player, stepKinds, readoutRows };
}

/** 描画領域の中身に渡す寸法。width は測った実際の幅(1 単位 = 1px で描く)。 */
export type FigureStage<F> = {
  frame: F;
  width: number;
  maxHeight: number;
  /** SVG の id(矢印の先・切り抜き)の接頭辞。ページ内で一意。 */
  idPrefix: string;
};

type FigureShellProps<F extends FigureFrameBase> = {
  figure: ReturnType<typeof useFigureFrames<F>>;
  chips: readonly string[];
  legend: readonly LegendItem[];
  /** 凡例の下に足すもの(濃淡の段の見本など)。 */
  legendExtra?: ReactNode;
  /** フレームが届く前・幅を測る前に空けておく高さ。 */
  placeholderHeight: number;
  /** フレームが届くまでの文。 */
  busyText?: string;
  /** 描画領域の中身(SVG)。幅を測ってから呼ぶ。 */
  children: (stage: FigureStage<F>) => ReactNode;
};

/**
 * 新しい図の型(plot・hash・field・arraytree)の共通の枠: 条件のチップ → 描画領域(HUD・ズーム) → 数値の読み取り →
 * 説明 → 再生コントロール → 凡例。ほかの可視化(信号・幾何)と同じ並び・同じ部品を使う。
 * 描画領域の幅は ResizeObserver で測り、測り終えるまで SVG を描かない(仮の幅で一瞬はみ出さないように)。
 */
export function FigureShell<F extends FigureFrameBase>({
  figure,
  chips,
  legend,
  legendExtra,
  placeholderHeight,
  busyText = "Web Workerで計算中…",
  children,
}: FigureShellProps<F>) {
  const { frames, frame, isComputing, player, stepKinds, readoutRows } = figure;
  const { stepIndex, isFinished, showPause, speed, setSpeed, handlePlayPause, handleStep, handleScrub, reset } = player;
  const { ref: stageRef, probeRef, width, maxHeight, measured } = useStageSize();
  const idPrefix = `fig${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const readout = frame?.readout;
  return (
    <div className={styles.visualizer}>
      {chips.length > 0 ? (
        <ul className={styles.chipRow} aria-label="条件">
          {chips.map((chip) => (
            <li key={chip} className={styles.chip}>
              {chip}
            </li>
          ))}
        </ul>
      ) : null}
      <ZoomableStage hud={{ kind: stepKinds[stepIndex] ?? "idle", step: stepIndex, total: frames.length }}>
        <div ref={stageRef} className={styles.stage}>
          <div ref={probeRef} className={styles.probe} aria-hidden="true" />
          {frame && measured ? (
            children({ frame, width, maxHeight, idPrefix })
          ) : (
            <div style={{ height: placeholderHeight }} />
          )}
        </div>
        {readoutRows > 0 ? (
          <div className={styles.readoutWrap}>
            <ul
              className={styles.readout}
              aria-label="いまの値"
              style={{ "--rows-1": readoutRows, "--rows-2": Math.ceil(readoutRows / 2) } as CSSProperties}
            >
              {readout?.map((line, i) => (
                <li key={`${i}:${line.label}`} className={styles.readoutLine}>
                  <Leader label={line.label} valueClassName={styles.readoutValue}>
                    {line.value}
                  </Leader>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </ZoomableStage>
      <p className={styles.description} role="status">
        {isComputing ? busyText : frame?.description}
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
      <div className={styles.legendBlock}>
        <ul className={styles.legend}>
          {legend.map((item) => (
            <li key={item.key} className={styles.legendItem}>
              <span className={styles.legendGlyph} style={{ color: `var(--state-${item.key})` }} aria-hidden="true">
                {STEP_KIND_LABELS[item.key].glyph}
              </span>
              {item.label}
            </li>
          ))}
        </ul>
        {legendExtra}
      </div>
    </div>
  );
}
