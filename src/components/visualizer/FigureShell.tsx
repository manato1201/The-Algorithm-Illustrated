"use client";

import type { CSSProperties, ReactNode } from "react";
import styles from "./FigureShell.module.css";
import { PlaybackControls } from "./PlaybackControls";
import { STEP_KIND_LABELS, type StepKind } from "./step-timeline";
import { ZoomableStage } from "./ZoomableStage";
import type { useStepPlayer } from "./useStepPlayer";
import { Leader } from "@/components/ascii/Ascii";
import type { LegendItem, ReadoutLine } from "@/lib/figure-common";

type FigureShellProps = {
  chips: readonly string[];
  stepKinds: StepKind[];
  frameCount: number;
  player: ReturnType<typeof useStepPlayer>;
  isComputing: boolean;
  description: string | undefined;
  readout: readonly ReadoutLine[] | undefined;
  /** 読み取りの行数の最大(全フレーム)。行数が変わっても描画領域の高さが跳ねないよう、その分の高さを空けておく。 */
  readoutRows: number;
  legend: readonly LegendItem[];
  /** 凡例の下に足すもの(濃淡の段の見本など)。 */
  legendExtra?: ReactNode;
  /** 描画領域の中身(SVG)。 */
  children: ReactNode;
};

/**
 * 新しい図の型(plot・hash・field・arraytree)の共通の枠: 条件のチップ → 描画領域(HUD・ズーム) → 数値の読み取り →
 * 説明 → 再生コントロール → 凡例。ほかの可視化(信号・幾何)と同じ並び・同じ部品を使う。
 */
export function FigureShell({
  chips,
  stepKinds,
  frameCount,
  player,
  isComputing,
  description,
  readout,
  readoutRows,
  legend,
  legendExtra,
  children,
}: FigureShellProps) {
  const { stepIndex, isFinished, showPause, speed, setSpeed, handlePlayPause, handleStep, handleScrub, reset } = player;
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
      <ZoomableStage hud={{ kind: stepKinds[stepIndex] ?? "idle", step: stepIndex, total: frameCount }}>
        {children}
        {readoutRows > 0 ? (
          <div className={styles.readoutWrap}>
            <ul
              className={styles.readout}
              aria-label="いまの値"
              style={{ "--rows-1": readoutRows, "--rows-2": Math.ceil(readoutRows / 2) } as CSSProperties}
            >
              {readout?.map((line) => (
                <li key={line.label} className={styles.readoutLine}>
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
        {isComputing ? "Web Workerで計算中…" : description}
      </p>
      <PlaybackControls
        stepIndex={stepIndex}
        frameCount={frameCount}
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
