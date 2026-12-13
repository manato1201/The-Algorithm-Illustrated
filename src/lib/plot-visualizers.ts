import type { StateColorKey } from "./design-tokens.ts";
import { fmt, makeLcg, sub } from "./figure-common.ts";
import {
  plotFrame,
  sampleCurve,
  type PlotFrame,
  type PlotMeta,
  type PlotPoint,
  type PlotSegment,
} from "./plot.ts";

import { ANNEALING_F, ANNEALING_RANGE, LANDSCAPE_Y } from "./plot-landscape.ts";
import { NUMERIC_PLOTS, NUMERIC_PLOT_META } from "./plot-numeric.ts";
import { LOCAL_SEARCH_PLOTS, LOCAL_SEARCH_PLOT_META } from "./plot-local-search.ts";
import { STATS_PLOTS, STATS_PLOT_META } from "./plot-stats.ts";
import { MORE_PLOT_1_META, MORE_PLOT_1_VISUALIZERS } from "./more-plot-1-visualizers.ts";
import { ZUKAN4_B10_META, ZUKAN4_B10_VISUALIZERS } from "./zukan4-b10-visualizers.ts";

export type { PlotFrame, PlotMeta } from "./plot.ts";
export { ANNEALING_F, ANNEALING_RANGE } from "./plot-landscape.ts";
export * from "./plot-numeric.ts";
export * from "./plot-local-search.ts";
export * from "./plot-stats.ts";

/**
 * 関数のグラフの型(kind = "plot")のレジストリ。
 * ※ 相対importに拡張子(.ts)を付けているのは、Node の型除去実行(scripts/*.mjs)からも直接読めるようにするため。
 */

// ---------------------------------------------------------------------------
// ニュートン法: f(x) = x² − 2 の根(√2)
// ---------------------------------------------------------------------------

export const NEWTON_F = (x: number): number => x * x - 2;
export const NEWTON_DF = (x: number): number => 2 * x;
export const NEWTON_X0 = 3;
/** 更新幅 |x_{k+1} − x_k| がこれ未満になったら止める。 */
export const NEWTON_TOLERANCE = 1e-12;
export const NEWTON_MAX_ITER = 8;
const NEWTON_VIEW = { xMin: -0.5, xMax: 3.5, yMin: -3, yMax: 10 };
/** 誤差のパネルの下限(log の目盛りで 0 を描けないため、これ未満はこの値に貼り付ける)。 */
export const NEWTON_ERROR_FLOOR = 1e-16;

export type NewtonRun = { frames: PlotFrame[]; iterates: number[] };

/** 反復の列 x₀, x₁, …(更新幅が NEWTON_TOLERANCE 未満になるか、NEWTON_MAX_ITER 回で止める)。 */
export function newtonIterates(): number[] {
  const iterates = [NEWTON_X0];
  for (let k = 0; k < NEWTON_MAX_ITER; k++) {
    const x = iterates[k];
    const next = x - NEWTON_F(x) / NEWTON_DF(x);
    iterates.push(next);
    if (Math.abs(next - x) < NEWTON_TOLERANCE) break;
  }
  return iterates;
}

export function newtonRun(): NewtonRun {
  const curve = { id: "f", label: "f(x) = x² − 2", points: sampleCurve(NEWTON_F, NEWTON_VIEW.xMin, NEWTON_VIEW.xMax) };
  const iterates = newtonIterates();
  const count = iterates.length;
  const errors = iterates.map((x) => Math.max(Math.abs(x - Math.SQRT2), NEWTON_ERROR_FLOOR));
  const errorSeries = (upTo: number) => ({
    id: "error",
    current: upTo,
    series: [
      {
        id: "err",
        label: "|xₖ − √2|",
        state: "comparing" as StateColorKey,
        values: errors.map((e, i) => (i <= upTo ? e : null)),
      },
    ],
  });
  // 過去の反復の点(x 軸の上に薄く残す)
  const trail = (upTo: number): PlotPoint[] =>
    iterates.slice(0, upTo).map((x, i) => ({ id: `x${i}`, x, y: 0, state: "idle", label: `x${sub(i)}` }));

  const frames: PlotFrame[] = [
    plotFrame({
      description: `x₀ = ${NEWTON_X0} から始める。f(x) = x² − 2 が 0 になる x(= √2)を、接線を使って探す`,
      curves: [curve],
      points: [{ id: "x0", x: NEWTON_X0, y: 0, state: "pivot", label: "x₀" }],
      panels: [errorSeries(0)],
      readout: [
        { label: "x₀", value: String(NEWTON_X0) },
        { label: "f(x₀)", value: fmt(NEWTON_F(NEWTON_X0), 6) },
        { label: "|x₀ − √2|", value: fmt(errors[0], 6) },
      ],
    }),
  ];

  for (let k = 0; k + 1 < count; k++) {
    const x = iterates[k];
    const fx = NEWTON_F(x);
    const dfx = NEWTON_DF(x);
    const next = iterates[k + 1];
    const xk = `x${sub(k)}`;
    const xn = `x${sub(k + 1)}`;
    const drop: PlotSegment = { id: `drop${k}`, from: [x, 0], to: [x, fx], state: "comparing", dashed: true };
    frames.push(
      plotFrame({
        description: `[反復${k + 1}] ${xk} = ${fmt(x, 10)} で f と f' を計算する: f(${xk}) = ${fmt(fx, 8)}、f'(${xk}) = 2${xk} = ${fmt(dfx, 8)}`,
        curves: [curve],
        points: [
          ...trail(k),
          { id: `x${k}`, x, y: 0, state: "pivot", label: xk },
          { id: `p${k}`, x, y: fx, state: "comparing", label: `f(${xk})` },
        ],
        segments: [drop],
        panels: [errorSeries(k)],
        readout: [
          { label: xk, value: x.toPrecision(16) },
          { label: `f(${xk})`, value: fmt(fx, 10) },
          { label: `f'(${xk})`, value: fmt(dfx, 10) },
        ],
      }),
    );
    frames.push(
      plotFrame({
        description: `[反復${k + 1}] 点 (${xk}, f(${xk})) の接線が x 軸と交わる所を次の推定値にする: ${xn} = ${xk} − f/f' = ${fmt(next, 12)}`,
        curves: [curve],
        points: [
          ...trail(k),
          { id: `x${k}`, x, y: 0, state: "idle", label: xk },
          { id: `p${k}`, x, y: fx, state: "comparing" },
          { id: `x${k + 1}`, x: next, y: 0, state: "swapping", label: xn },
        ],
        segments: [drop, { id: `tan${k}`, from: [x, fx], to: [next, 0], state: "pivot", extend: true, label: "接線" }],
        panels: [errorSeries(k + 1)],
        readout: [
          { label: xn, value: next.toPrecision(16) },
          { label: `|${xn} − ${xk}|`, value: fmt(Math.abs(next - x), 4) },
          { label: `|${xn} − √2|`, value: Math.abs(next - Math.SQRT2) < NEWTON_ERROR_FLOOR ? "< 1e-16" : fmt(Math.abs(next - Math.SQRT2), 4) },
        ],
      }),
    );
  }

  const root = iterates[count - 1];
  const converged = Math.abs(root - iterates[count - 2]) < NEWTON_TOLERANCE;
  frames.push(
    plotFrame({
      description: `${converged ? `更新幅が ${NEWTON_TOLERANCE} 未満になったので止める` : `上限の ${NEWTON_MAX_ITER} 回に達したので止める`}。${count - 1} 回の反復で x = ${root.toPrecision(16)}(√2 = ${Math.SQRT2.toPrecision(16)})。誤差は反復ごとにおよそ 2 乗で小さくなった(2 次収束)`,
      curves: [curve],
      points: [...trail(count - 1), { id: "root", x: root, y: 0, state: "settled", label: "√2" }],
      markers: [{ id: "sqrt2", x: Math.SQRT2, state: "settled", label: "x = √2" }],
      panels: [errorSeries(count - 1)],
      readout: [
        { label: `x${sub(count - 1)}`, value: root.toPrecision(16) },
        { label: "√2", value: Math.SQRT2.toPrecision(16) },
        { label: "反復回数", value: String(count - 1) },
      ],
    }),
  );
  return { frames, iterates };
}

export const newtonMethodSteps = (): PlotFrame[] => newtonRun().frames;

// ---------------------------------------------------------------------------
// 焼きなまし法: 1 次元の多峰な地形の最大化
// ---------------------------------------------------------------------------

export const ANNEALING_X0 = 1.45;
export const ANNEALING_SEED = 13;
export const ANNEALING_ITERATIONS = 36;
export const ANNEALING_T0 = 3;
export const ANNEALING_COOLING = 0.88;
/** 候補は今の x から ±この幅の一様乱数で選ぶ。 */
export const ANNEALING_STEP = 3;

export type AnnealingMove = {
  iteration: number;
  temperature: number;
  from: number;
  candidate: number;
  delta: number;
  draw: number;
  probability: number;
  accepted: boolean;
  best: number;
};

export type AnnealingRun = { frames: PlotFrame[]; moves: AnnealingMove[]; best: number };

/** 乱数の使い方: 反復ごとに (1) 候補の位置 (2) 受理の判定 の順に 1 つずつ引く(改善でも判定の乱数は引く)。 */
export function annealingMoves(): AnnealingMove[] {
  const rng = makeLcg(ANNEALING_SEED);
  const [lo, hi] = ANNEALING_RANGE;
  let x = ANNEALING_X0;
  let best = x;
  let temperature = ANNEALING_T0;
  const moves: AnnealingMove[] = [];
  for (let i = 1; i <= ANNEALING_ITERATIONS; i++) {
    const candidate = Math.min(hi, Math.max(lo, x + (2 * rng() - 1) * ANNEALING_STEP));
    const delta = ANNEALING_F(candidate) - ANNEALING_F(x);
    const draw = rng();
    const probability = delta >= 0 ? 1 : Math.exp(delta / temperature);
    const accepted = delta >= 0 || draw < probability;
    const from = x;
    if (accepted) {
      x = candidate;
      if (ANNEALING_F(x) > ANNEALING_F(best)) best = x;
    }
    moves.push({ iteration: i, temperature, from, candidate, delta, draw, probability, accepted, best });
    temperature *= ANNEALING_COOLING;
  }
  return moves;
}

export function annealingRun(): AnnealingRun {
  const [lo, hi] = ANNEALING_RANGE;
  const curve = { id: "f", label: "地形 f(x)", points: sampleCurve(ANNEALING_F, lo, hi, 240) };
  const moves = annealingMoves();
  const n = ANNEALING_ITERATIONS + 1;
  const currents = [ANNEALING_X0, ...moves.map((m) => (m.accepted ? m.candidate : m.from))];
  const bests = [ANNEALING_X0, ...moves.map((m) => m.best)];
  const temps = [ANNEALING_T0, ...moves.map((m) => m.temperature * ANNEALING_COOLING)];
  const panels = (upTo: number) => [
    {
      id: "score",
      current: upTo,
      series: [
        { id: "current", label: "今の f(x)", state: "pivot" as StateColorKey, values: currents.map((x, i) => (i <= upTo ? ANNEALING_F(x) : null)) },
        { id: "best", label: "最良の f(x)", state: "settled" as StateColorKey, values: bests.map((x, i) => (i <= upTo ? ANNEALING_F(x) : null)) },
      ],
    },
    {
      id: "temperature",
      current: upTo,
      series: [{ id: "t", label: "温度 T", state: "idle" as StateColorKey, values: temps.map((t, i) => (i <= upTo ? t : null)) }],
    },
  ];
  const at = (id: string, x: number, state: StateColorKey, label?: string): PlotPoint => ({ id, x, y: ANNEALING_F(x), state, label });
  const bestMarker = (x: number) => ({ id: "best", x, state: "settled" as StateColorKey, label: `最良 x=${fmt(x, 2)}` });

  const frames: PlotFrame[] = [
    plotFrame({
      description: `x = ${ANNEALING_X0} の小さな山から始める。温度 T = ${ANNEALING_T0}。山登り法ならこの山で止まる`,
      curves: [curve],
      points: [at("current", ANNEALING_X0, "pivot", "今")],
      markers: [bestMarker(ANNEALING_X0)],
      panels: panels(0),
      readout: [
        { label: "今の x", value: fmt(ANNEALING_X0, 3) },
        { label: "f(x)", value: fmt(ANNEALING_F(ANNEALING_X0), 4) },
        { label: "温度 T", value: fmt(ANNEALING_T0, 3) },
      ],
    }),
  ];

  let bestBefore = ANNEALING_X0;
  for (const m of moves) {
    const i = m.iteration;
    const tag = `[反復${i}] T=${fmt(m.temperature, 3)}`;
    frames.push(
      plotFrame({
        description: `${tag}: 今の x=${fmt(m.from, 3)} から ±${ANNEALING_STEP} の範囲で候補 x'=${fmt(m.candidate, 3)} を引く。差 Δ = f(x') − f(x) = ${fmt(m.delta, 3)}`,
        curves: [curve],
        points: [at("current", m.from, "pivot", "今"), at("candidate", m.candidate, "comparing", "候補")],
        segments: [{ id: "move", from: [m.from, ANNEALING_F(m.from)], to: [m.candidate, ANNEALING_F(m.candidate)], state: "comparing", dashed: true }],
        markers: [bestMarker(bestBefore)],
        panels: panels(i - 1),
        readout: [
          { label: "候補 x'", value: fmt(m.candidate, 3) },
          { label: "Δ", value: fmt(m.delta, 4) },
          { label: "受理の確率", value: m.delta >= 0 ? "1(良くなる)" : `exp(Δ/T) = ${fmt(m.probability, 3)}` },
        ],
      }),
    );
    const verdict = m.accepted
      ? m.delta >= 0
        ? "良くなるので受理"
        : `悪くなるが、乱数 ${fmt(m.draw, 3)} < ${fmt(m.probability, 3)} なので受理(谷を越えられる)`
      : `乱数 ${fmt(m.draw, 3)} ≥ ${fmt(m.probability, 3)} なので却下`;
    const now = m.accepted ? m.candidate : m.from;
    frames.push(
      plotFrame({
        description: `${tag}: ${verdict}。${m.best !== bestBefore ? `最良を x=${fmt(m.best, 3)} に更新。` : ""}温度を ×${ANNEALING_COOLING} 下げる`,
        curves: [curve],
        points: m.accepted
          ? [at("current", now, "pivot", "今")]
          : [at("current", now, "pivot", "今"), at("candidate", m.candidate, "swapping", "却下")],
        segments: m.accepted
          ? [{ id: "move", from: [m.from, ANNEALING_F(m.from)], to: [m.candidate, ANNEALING_F(m.candidate)], state: "pivot" }]
          : [],
        markers: [bestMarker(m.best)],
        panels: panels(i),
        readout: [
          { label: "判定", value: m.accepted ? "受理" : "却下" },
          { label: "乱数 u", value: fmt(m.draw, 3) },
          { label: "最良の f(x)", value: fmt(ANNEALING_F(m.best), 4) },
        ],
      }),
    );
    bestBefore = m.best;
  }

  const best = moves[moves.length - 1].best;
  const accepted = moves.filter((m) => m.accepted).length;
  const worse = moves.filter((m) => m.accepted && m.delta < 0).length;
  frames.push(
    plotFrame({
      description: `${ANNEALING_ITERATIONS} 回で終了。受理 ${accepted} 回(うち悪くなる移動 ${worse} 回)。最良は x=${fmt(best, 3)}、f(x)=${fmt(ANNEALING_F(best), 4)}(開始の ${fmt(ANNEALING_F(ANNEALING_X0), 4)} より高い)`,
      curves: [curve],
      points: [at("best", best, "settled", "最良")],
      markers: [bestMarker(best)],
      panels: panels(n - 1),
      readout: [
        { label: "最良の x", value: fmt(best, 4) },
        { label: "最良の f(x)", value: fmt(ANNEALING_F(best), 4) },
        { label: "受理 / 却下", value: `${accepted} / ${ANNEALING_ITERATIONS - accepted}` },
      ],
    }),
  );
  return { frames, moves, best };
}

export const simulatedAnnealingSteps = (): PlotFrame[] => annealingRun().frames;

// ---------------------------------------------------------------------------

export const PLOT_VISUALIZERS: Record<string, () => PlotFrame[]> = {
  "newton-method": newtonMethodSteps,
  "simulated-annealing": simulatedAnnealingSteps,
  ...NUMERIC_PLOTS,
  ...LOCAL_SEARCH_PLOTS,
  ...STATS_PLOTS,
  // more-plot-1-visualizers.ts(可視化未対応379件のうちプロット型25件)
  ...MORE_PLOT_1_VISUALIZERS,
  ...ZUKAN4_B10_VISUALIZERS,
};

export const PLOT_META: Record<string, PlotMeta> = {
  "newton-method": {
    chips: ["f(x) = x² − 2", "f'(x) = 2x", `x₀ = ${NEWTON_X0}`, `停止: |Δx| < ${NEWTON_TOLERANCE}`],
    x: { min: NEWTON_VIEW.xMin, max: NEWTON_VIEW.xMax, label: "x" },
    y: { min: NEWTON_VIEW.yMin, max: NEWTON_VIEW.yMax, label: "f(x)" },
    panels: [
      {
        id: "error",
        title: "誤差 |xₖ − √2|(対数の目盛り)",
        count: newtonIterates().length,
        xLabel: "反復 k",
        y: { min: NEWTON_ERROR_FLOOR, max: 10, label: "誤差", scale: "log" },
      },
    ],
    legend: [
      { key: "comparing", label: "いま評価する f(xₖ)" },
      { key: "pivot", label: "今の推定値・接線" },
      { key: "swapping", label: "次の推定値 xₖ₊₁" },
      { key: "settled", label: "収束した根(√2)" },
    ],
  },
  "simulated-annealing": {
    chips: ["最大化", `開始 x = ${ANNEALING_X0}`, `T₀ = ${ANNEALING_T0}・×${ANNEALING_COOLING} ずつ冷却`, `候補 ±${ANNEALING_STEP}`, `${ANNEALING_ITERATIONS} 回`, `シード ${ANNEALING_SEED}`],
    x: { min: ANNEALING_RANGE[0], max: ANNEALING_RANGE[1], label: "x" },
    y: { min: LANDSCAPE_Y[0], max: LANDSCAPE_Y[1], label: "f(x)" },
    panels: [
      { id: "score", title: "スコア f(x)(今・最良)", count: ANNEALING_ITERATIONS + 1, xLabel: "反復", y: { min: LANDSCAPE_Y[0], max: LANDSCAPE_Y[1], label: "f(x)" } },
      { id: "temperature", title: "温度 T", count: ANNEALING_ITERATIONS + 1, xLabel: "反復", y: { min: 0, max: ANNEALING_T0, label: "T" } },
    ],
    legend: [
      { key: "comparing", label: "引いた候補" },
      { key: "pivot", label: "今の位置・受理した移動" },
      { key: "swapping", label: "却下した候補" },
      { key: "settled", label: "これまでの最良" },
    ],
  },
  ...NUMERIC_PLOT_META,
  ...LOCAL_SEARCH_PLOT_META,
  ...STATS_PLOT_META,
  ...MORE_PLOT_1_META,
  ...ZUKAN4_B10_META,
};
