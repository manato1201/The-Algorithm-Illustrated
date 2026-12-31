"use client";

import { useEffect, useMemo, useState } from "react";
import { AsciiBar } from "@/components/ascii/Ascii";
import styles from "./PlaybackControls.module.css";
import {
  PauseIcon,
  PlayIcon,
  ResetIcon,
  SpeedIcon,
  StepBackIcon,
  StepForwardIcon,
} from "./PlaybackIcons";
import { StepScore } from "./StepScore";
import { FlowOverview } from "./FlowOverview";
import { GuessPrompt } from "./GuessPrompt";
import { useAlgorithmMeta } from "./AlgorithmMeta";
import { countKindsUpTo, STEP_KIND_LABELS, type StepKind } from "./step-timeline";
import { PLAYBACK_SPEEDS, type PlaybackSpeed } from "./useStepPlayer";
import { useRegisterScrub } from "./ScrubBridge";
import { playStepTone } from "@/lib/step-sound";
import { guessChoices, shouldAskGuess } from "@/lib/guess-first";
import { useMediaQuery } from "@/lib/use-media-query";

type PlaybackControlsProps = {
  stepIndex: number;
  frameCount: number;
  showPause: boolean;
  isFinished: boolean;
  speed: PlaybackSpeed;
  /** 各ステップの状態種別(下部タイムラインの色分けとカウンタに使う)。 */
  stepKinds: StepKind[];
  onPlayPause: () => void;
  onStep: (delta: number) => void;
  onScrub: (index: number) => void;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  onReset: () => void;
  resetLabel?: string;
  /** 残像(直前のステップの状態を薄く残す)。対応する可視化だけが渡す。動きを減らす設定では出さない。 */
  onionSkin?: { enabled: boolean; onChange: (enabled: boolean) => void };
  /** 文字のマスで表す別表示への切り替え(対応する可視化だけが渡す)。 */
  textView?: { enabled: boolean; onChange: (enabled: boolean) => void };
  /** 条件の調整(要素数・行列サイズなど)。ステッパー(−/+)として表示する。 */
  stepper?: { label: string; value: number; min: number; max: number; onChange: (value: number) => void };
};

/** タイムラインに並べる状態と表示名(決めごと表の状態語彙)。idleは数えない。 */
const COUNTED_KINDS: { kind: Exclude<StepKind, "idle">; label: string }[] = (
  ["comparing", "swapping", "pivot", "settled"] as const
).map((kind) => ({ kind, label: STEP_KIND_LABELS[kind].ja }));

/** 長い再生でもタイムラインのDOM数が膨らまないよう、目盛りはこの数までに丸める。 */
const MAX_TICKS = 240;

/** 数字が変わるたびに短くめくれるカウンタ。reduced-motion時はCSS側でアニメーションを止める。 */
function FlipNumber({ value }: { value: number }) {
  return (
    <span className={styles.flipSlot}>
      <span key={value} className={styles.flipDigit}>
        {value}
      </span>
    </span>
  );
}

/** 再生/一時停止/ステップ送り/タイムライン/速度切替/リセットの共通コントロール(useStepPlayerとセットで使う)。 */
export function PlaybackControls({
  stepIndex,
  frameCount,
  showPause,
  isFinished,
  speed,
  stepKinds,
  onPlayPause,
  onStep,
  onScrub,
  onSpeedChange,
  onReset,
  resetLabel = "リセット",
  onionSkin,
  textView,
  stepper,
}: PlaybackControlsProps) {
  const [rippleCount, setRippleCount] = useState(0);
  // 譜面(操作の列を流す表示)と音。どちらも既定はオフで、この画面の中だけの状態
  const [scoreOn, setScoreOn] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  // 先に予想(既定はオフ)。問いすぎないよう、いつ問うかは guess-first.ts の規則に従う
  const [guessOn, setGuessOn] = useState(false);
  const [guess, setGuess] = useState<{ index: number; chosen: StepKind | null } | null>(null);
  const [lastAsked, setLastAsked] = useState<number | null>(null);
  const algorithmMeta = useAlgorithmMeta();
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  // 詳細ページでは、解説のスクロール位置から再生位置を動かせるよう、操作口を登録する(Providerが無ければ何もしない)
  useRegisterScrub(frameCount, onScrub);

  // 目盛り(ビン)ごとの代表状態。ビンに複数ステップが入る場合は最も注目すべき状態を採る。
  const ticks = useMemo(() => {
    const binCount = Math.min(frameCount, MAX_TICKS);
    if (binCount <= 0) return [];
    const priority: StepKind[] = ["swapping", "comparing", "pivot", "settled", "idle"];
    const result: StepKind[] = [];
    for (let bin = 0; bin < binCount; bin++) {
      const from = Math.floor((bin * frameCount) / binCount);
      const to = Math.max(from, Math.floor(((bin + 1) * frameCount) / binCount) - 1);
      const present = new Set<StepKind>();
      for (let i = from; i <= to; i++) present.add(stepKinds[i] ?? "idle");
      result.push(priority.find((kind) => present.has(kind)) ?? "idle");
    }
    return result;
  }, [stepKinds, frameCount]);

  const counts = useMemo(() => countKindsUpTo(stepKinds, stepIndex), [stepKinds, stepIndex]);
  const presentKinds = useMemo(
    () => COUNTED_KINDS.filter(({ kind }) => stepKinds.includes(kind)),
    [stepKinds],
  );

  const lastIndex = Math.max(frameCount - 1, 0);
  const playheadPercent = lastIndex === 0 ? 0 : (stepIndex / lastIndex) * 100;
  const playedTicks =
    ticks.length === 0 ? 0 : Math.floor((stepIndex / frameCount) * ticks.length) + 1;
  const currentKind = stepKinds[stepIndex] ?? "idle";
  // 音は、押したあとのステップ移動(再生・コマ送り・タイムライン操作)ごとに1つ鳴らす
  useEffect(() => {
    if (soundOn) playStepTone(stepKinds[stepIndex] ?? "idle");
  }, [soundOn, stepIndex, stepKinds]);

  const currentLabel = COUNTED_KINDS.find(({ kind }) => kind === currentKind)?.label ?? "待機";

  // 「進む」(ボタン・→・.): 予想が有効で問う場面なら、進む前に次の1手を予想させる。再生中は問わない
  const activeGuess = guessOn && guess !== null && guess.index === stepIndex ? guess : null;
  const requestForward = () => {
    const asked = lastAsked !== null && lastAsked <= stepIndex ? lastAsked : null;
    if (guessOn && !showPause && activeGuess === null && shouldAskGuess(stepKinds, stepIndex, asked)) {
      setGuess({ index: stepIndex, chosen: null });
      setLastAsked(stepIndex);
      return;
    }
    setGuess(null);
    onStep(1);
  };

  // ← →でステップ送り、Spaceで再生/一時停止。比較画面では可視化パネルが複数並ぶことがあるため、
  // windowに直接張るとどのパネルのキー操作か区別できない。フォーカスを受け取ったパネル自身に
  // リスナーを置き、クリック/Tabでフォーカスしたパネルだけが反応するようにする。
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    // タイムライン(range input)自体がフォーカスされている間は、ネイティブの矢印キー操作に任せる
    // (ここでも onStep を呼ぶと1回のキー操作で2ステップ進んでしまう)。
    if (event.target instanceof HTMLInputElement) return;

    if (event.key === "ArrowLeft" || event.key === ",") {
      event.preventDefault();
      onStep(-1);
    } else if (event.key === "ArrowRight" || event.key === ".") {
      event.preventDefault();
      requestForward();
    } else if (event.key === " " || event.code === "Space") {
      // フォーカス中のボタンがSpaceのネイティブclickも発火させるため、二重発火を防ぐ。
      event.preventDefault();
      onPlayPause();
    }
  };

  return (
    <div
      className={styles.wrap}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      data-finished={isFinished && frameCount > 1}
      aria-label="再生コントロール(クリック後、矢印キーまたは , . で前後移動、スペースキーで再生/一時停止)"
    >
      <div className={styles.timeline}>
        <div className={styles.strip} data-hide-future={guessOn} aria-hidden="true">
          {ticks.map((kind, index) => (
            <span
              key={index}
              className={styles.tick}
              data-kind={kind}
              data-played={index < playedTicks}
            />
          ))}
        </div>
        <span className={styles.playhead} style={{ left: `${playheadPercent}%` }} aria-hidden="true" />
        <input
          type="range"
          className={styles.timelineInput}
          min={0}
          max={lastIndex}
          value={stepIndex}
          onChange={(event) => onScrub(Number(event.target.value))}
          aria-label="ステップ位置(タイムライン)"
          aria-valuetext={`ステップ ${stepIndex + 1} / ${frameCount}(${currentLabel})`}
        />
      </div>

      {scoreOn && !guessOn ? <StepScore stepKinds={stepKinds} stepIndex={stepIndex} /> : null}

      <div className={styles.readout}>
        <ul className={styles.legend} aria-label="タイムラインの凡例と累計ステップ数">
          {presentKinds.map(({ kind, label }) => (
            <li key={kind} className={styles.legendItem}>
              <span className={styles.legendBar} data-kind={kind} aria-hidden="true" />
              {label}
              <FlipNumber value={counts[kind]} />
            </li>
          ))}
        </ul>
        <span className={styles.stepCount}>
          <AsciiBar
            className={styles.stepBar}
            value={stepIndex + 1}
            max={frameCount}
            width={16}
            label="再生位置"
          />
          STEP <FlipNumber value={stepIndex + 1} /> / {frameCount}
          {speed !== 1 ? (
            <span className={styles.speedBadge} role="img" aria-label={`再生速度 ${speed}倍`}>
              ×{speed}
            </span>
          ) : null}
        </span>
      </div>

      {algorithmMeta ? (
        <div className={styles.flow}>
          <FlowOverview
            flow={algorithmMeta.flow}
            provenance={algorithmMeta.provenance}
            presentKinds={presentKinds.map(({ kind }) => kind)}
            currentKind={currentKind}
          />
        </div>
      ) : null}

      {activeGuess ? (
        <GuessPrompt
          choices={guessChoices(stepKinds)}
          answer={stepKinds[stepIndex + 1] ?? "idle"}
          chosen={activeGuess.chosen}
          onChoose={(kind) => setGuess({ index: activeGuess.index, chosen: kind })}
          onContinue={() => {
            setGuess(null);
            onStep(1);
          }}
        />
      ) : null}

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          onClick={() => onStep(-1)}
          disabled={stepIndex === 0}
        >
          <StepBackIcon />
          戻る
        </button>
        <button
          type="button"
          className={styles.buttonPrimary}
          onClick={() => {
            setRippleCount((count) => count + 1);
            onPlayPause();
          }}
        >
          {rippleCount > 0 ? (
            <span key={rippleCount} className={styles.ripple} aria-hidden="true" />
          ) : null}
          {showPause ? <PauseIcon /> : <PlayIcon />}
          {showPause ? "一時停止" : isFinished ? "最初から再生" : "再生"}
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={requestForward}
          disabled={isFinished}
        >
          進む
          <StepForwardIcon />
        </button>
        <button type="button" className={styles.button} onClick={onReset}>
          <ResetIcon />
          {resetLabel}
        </button>
        {stepper ? (
          <div className={styles.stepper} role="group" aria-label={stepper.label}>
            <span className={styles.stepperLabel}>{stepper.label}</span>
            <button
              type="button"
              className={styles.stepperButton}
              onClick={() => stepper.onChange(stepper.value - 1)}
              disabled={stepper.value <= stepper.min}
              aria-label={`${stepper.label}を減らす`}
            >
              −
            </button>
            <span className={styles.stepperValue}>{stepper.value}</span>
            <button
              type="button"
              className={styles.stepperButton}
              onClick={() => stepper.onChange(stepper.value + 1)}
              disabled={stepper.value >= stepper.max}
              aria-label={`${stepper.label}を増やす`}
            >
              +
            </button>
          </div>
        ) : null}
        {onionSkin && !reduceMotion ? (
          <button
            type="button"
            className={styles.speedButton}
            aria-pressed={onionSkin.enabled}
            data-active={onionSkin.enabled}
            onClick={() => onionSkin.onChange(!onionSkin.enabled)}
            title="直前のステップの状態を薄く残して表示する"
          >
            残像
          </button>
        ) : null}
        {textView ? (
          <button
            type="button"
            className={styles.speedButton}
            aria-pressed={textView.enabled}
            data-active={textView.enabled}
            onClick={() => textView.onChange(!textView.enabled)}
            title="棒グラフの代わりに、文字のマスで表示する"
          >
            文字表示
          </button>
        ) : null}
        <button
          type="button"
          className={styles.speedButton}
          aria-pressed={scoreOn}
          data-active={scoreOn}
          onClick={() => setScoreOn((on) => !on)}
          title="操作の列を譜面のように流し、いまの1つを枠で示す"
        >
          譜面
        </button>
        <button
          type="button"
          className={styles.speedButton}
          aria-pressed={soundOn}
          data-active={soundOn}
          onClick={() => setSoundOn((on) => !on)}
          title="ステップごとに状態の種類に応じた短い音を鳴らす(既定はオフ)"
        >
          音
        </button>
        <button
          type="button"
          className={styles.speedButton}
          aria-pressed={guessOn}
          data-active={guessOn}
          onClick={() => {
            setGuessOn((on) => !on);
            setGuess(null);
          }}
          title="「進む」を押したとき、次の1手を先に予想してから進む(既定はオフ・採点なし。ネタバレになる譜面と先の目盛りの色は隠れる)"
        >
          予想
        </button>
        <div className={styles.speedGroup} role="group" aria-label="再生速度">
          <SpeedIcon className={styles.speedIcon} />
          {PLAYBACK_SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              className={styles.speedButton}
              data-active={s === speed}
              onClick={() => onSpeedChange(s)}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
