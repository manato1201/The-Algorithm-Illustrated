"use client";

import { useMemo, type CSSProperties } from "react";
import styles from "./StringMatchVisualizer.module.css";
import { PlaybackControls } from "./PlaybackControls";
import { buildStepKinds, stringEntities } from "./step-timeline";
import { ZoomableStage } from "./ZoomableStage";
import { useStepPlayer } from "./useStepPlayer";
import { useWorkerFrames } from "./useWorkerFrames";
import { ParticleBurstLayer, type ParticleBurst } from "./ParticleBurstLayer";
import { stateColors } from "@/lib/design-tokens";
import type { CharState, StringMatchFrame } from "@/lib/string-visualizers";
import type { WorkerRequest } from "@/workers/algorithm-worker";

const LEGEND_ITEMS: { key: CharState; label: string }[] = [
  { key: "matching", label: "比較中" },
  { key: "mismatch", label: "不一致" },
  { key: "matched", label: "一致確定" },
];

type StringMatchVisualizerProps = {
  algorithmId: string;
};

/**
 * 文字列パターンマッチングの可視化(KMP法/ラビン-カープ法/Z algorithm)。
 * テキスト行とパターン行を整列表示するHTML+CSSベースの実装(DPTableVisualizerと同じ技術選択)。
 * パターン行は data-state に応じた背景色をCSS transitionで滑らかに切り替える。
 */
export function StringMatchVisualizer({ algorithmId }: StringMatchVisualizerProps) {
  const request = useMemo<WorkerRequest>(() => ({ kind: "string", algorithmId }), [algorithmId]);
  const { frames, isComputing } = useWorkerFrames<StringMatchFrame>(request);
  const { stepIndex, isFinished, showPause, speed, setSpeed, handlePlayPause, handleStep, handleScrub, reset } =
    useStepPlayer(frames.length);
  const stepKinds = useMemo(() => buildStepKinds(frames, stringEntities), [frames]);

  const currentFrame = frames[stepIndex];
  // 全ステップで一番長い行の文字数。これに合わせてマスの幅を決め、長い文字列でも右へはみ出さないようにする。
  const cells = useMemo(
    () => Math.max(1, ...frames.map((f) => Math.max(f.text.length, f.patternOffset + f.pattern.length))),
    [frames],
  );

  const bursts = useMemo<ParticleBurst[]>(() => {
    const frame = frames[stepIndex];
    const previousFrame = frames[stepIndex - 1];
    if (!frame) return [];
    const n = frame.pattern.length;
    const result: ParticleBurst[] = [];

    for (let i = 0; i < n; i++) {
      const state = frame.patternHighlight[i];
      const previousState = previousFrame?.patternHighlight[i];
      if (state === "matched" && previousState !== "matched") {
        result.push({
          id: `${stepIndex}-${i}-matched`,
          xRatio: (i + 0.5) / n,
          yRatio: 0.5,
          color: stateColors.settled,
        });
      }
    }
    return result;
  }, [frames, stepIndex]);

  return (
    <div className={styles.visualizer}>
      <ZoomableStage hud={{ kind: stepKinds[stepIndex] ?? "idle", step: stepIndex, total: frames.length }}>
        <div className={styles.grid} style={{ "--cells": cells } as CSSProperties}>
          <div className={styles.row}>
            <span className={styles.rowLabel}>text</span>
            <div className={styles.chars}>
              {currentFrame?.text.split("").map((ch, i) => (
                <span key={i} className={styles.char} data-state={currentFrame.textHighlight[i] ?? "idle"}>
                  {ch}
                </span>
              ))}
            </div>
          </div>
          <div className={styles.row}>
            <span className={styles.rowLabel}>pattern</span>
            <div
              className={styles.chars}
              style={{ marginLeft: `calc(${currentFrame?.patternOffset ?? 0} * (var(--cell) + 2px))` }}
            >
              {currentFrame?.pattern.split("").map((ch, i) => (
                <span key={i} className={styles.char} data-state={currentFrame.patternHighlight[i] ?? "idle"}>
                  {ch}
                </span>
              ))}
              <ParticleBurstLayer bursts={bursts} />
            </div>
          </div>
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
        {LEGEND_ITEMS.map((item) => (
          <li key={item.key} className={styles.legendItem} data-legend-state={item.key}>
            <span className={styles.legendSwatch} aria-hidden="true" />
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
