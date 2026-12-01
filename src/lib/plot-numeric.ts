import type { StateColorKey } from "./design-tokens.ts";
import { fmt, sub } from "./figure-common.ts";
import {
  plotFrame,
  sampleCurve,
  type PlotArea,
  type PlotCurve,
  type PlotFrame,
  type PlotMarker,
  type PlotMeta,
  type PlotPanelFrame,
  type PlotPoint,
  type PlotSegment,
} from "./plot.ts";

/**
 * 関数のグラフの型(plot)のうち、数値計算の 7 件: 二分法・割線法・三分探索・オイラー法・ルンゲ=クッタ法・台形則・シンプソンの公式。
 * どれも実際の計算を 1 歩ずつ進めてフレームにする。比べたいもの同士は同じ関数・同じ条件にそろえる
 * (二分法・割線法はニュートン法と同じ f(x)=x²−2、オイラー法と RK4 は同じ刻み幅、台形則とシンプソンは同じ分割数)。
 * ※ 相対importに拡張子(.ts)を付けているのは、Node の型除去実行(scripts/*.mjs)からも直接読めるようにするため。
 */

/** 誤差のように小さくなる値: 0.01 未満は指数表記(fmt の小数の桁で 0 に丸めない)。 */
const sci = (v: number, digits = 3): string => (v !== 0 && Math.abs(v) < 0.01 ? v.toExponential(digits - 1) : fmt(v, digits + 1));
const sign = (v: number) => (v > 0 ? "+" : v < 0 ? "−" : "0");
const panelOf = (id: string, current: number, series: { id: string; label: string; state: StateColorKey; values: number[] }[]): PlotPanelFrame => ({
  id,
  current,
  series: series.map((s) => ({ ...s, values: s.values.map((v, i) => (i <= current ? v : null)) })),
});

// ---------------------------------------------------------------------------
// 求根: f(x) = x² − 2(ニュートン法と同じ関数・同じ表示範囲)
// ---------------------------------------------------------------------------

export const ROOT_F = (x: number): number => x * x - 2;
const ROOT_VIEW = { xMin: -0.5, xMax: 3.5, yMin: -3, yMax: 10 };
const rootCurve = (): PlotCurve => ({ id: "f", label: "f(x) = x² − 2", points: sampleCurve(ROOT_F, ROOT_VIEW.xMin, ROOT_VIEW.xMax) });

// ---- 二分法 ----

export const BISECTION_A = 0;
export const BISECTION_B = 3;
/** 区間の幅 b − a がこれ未満になったら止める。 */
export const BISECTION_TOLERANCE = 1e-3;
export const BISECTION_MAX_ITER = 30;

export type BisectionStep = { a: number; b: number; m: number; fm: number; keepLeft: boolean };
export type BisectionRun = { frames: PlotFrame[]; steps: BisectionStep[]; widths: number[]; root: number };

/** 二分法の各反復(中点・f(中点)・どちらの半分を残したか)。 */
export function bisectionSteps(): BisectionStep[] {
  let a = BISECTION_A;
  let b = BISECTION_B;
  const steps: BisectionStep[] = [];
  for (let k = 0; k < BISECTION_MAX_ITER && b - a >= BISECTION_TOLERANCE; k++) {
    const m = (a + b) / 2;
    const fm = ROOT_F(m);
    // f(a) と f(m) の符号が違えば、根は左半分 [a, m] にある
    const keepLeft = Math.sign(ROOT_F(a)) !== Math.sign(fm);
    steps.push({ a, b, m, fm, keepLeft });
    if (keepLeft) b = m;
    else a = m;
  }
  return steps;
}

export function bisectionRun(): BisectionRun {
  const curve = rootCurve();
  const steps = bisectionSteps();
  const widths = [BISECTION_B - BISECTION_A, ...steps.map((s) => (s.keepLeft ? s.m - s.a : s.b - s.m))];
  const panel = (k: number) => panelOf("width", k, [{ id: "w", label: "b − a", state: "comparing", values: widths }]);
  const ends = (a: number, b: number, state: StateColorKey): PlotPoint[] => [
    { id: "pa", x: a, y: ROOT_F(a), state },
    { id: "pb", x: b, y: ROOT_F(b), state },
  ];
  const endMarkers = (a: number, b: number, state: StateColorKey): PlotMarker[] => [
    { id: "a", x: a, state, label: `a = ${fmt(a, 6)}` },
    { id: "b", x: b, state, label: `b = ${fmt(b, 6)}` },
  ];

  const frames: PlotFrame[] = [
    plotFrame({
      description: `区間 [${BISECTION_A}, ${BISECTION_B}] から始める。f(${BISECTION_A}) = ${fmt(ROOT_F(BISECTION_A))}(${sign(ROOT_F(BISECTION_A))})と f(${BISECTION_B}) = ${fmt(ROOT_F(BISECTION_B))}(${sign(ROOT_F(BISECTION_B))})の符号が違うので、この間に根(√2)が必ずある`,
      curves: [curve],
      bands: [{ id: "ab", x0: BISECTION_A, x1: BISECTION_B, state: "comparing", label: "[a, b]" }],
      points: ends(BISECTION_A, BISECTION_B, "comparing"),
      markers: endMarkers(BISECTION_A, BISECTION_B, "comparing"),
      panels: [panel(0)],
      readout: [
        { label: "区間", value: `[${BISECTION_A}, ${BISECTION_B}]` },
        { label: "幅 b − a", value: String(BISECTION_B - BISECTION_A) },
        { label: "止める条件", value: `幅 < ${BISECTION_TOLERANCE}` },
      ],
    }),
  ];

  steps.forEach((s, i) => {
    const k = i + 1;
    const tag = `[反復${k}]`;
    frames.push(
      plotFrame({
        description: `${tag} 中点 m = (a + b)/2 = ${fmt(s.m, 8)} で f(m) = ${fmt(s.fm, 6)}(${sign(s.fm)})を計算する。f(a) は ${sign(ROOT_F(s.a))}、f(b) は ${sign(ROOT_F(s.b))}`,
        curves: [curve],
        bands: [{ id: "ab", x0: s.a, x1: s.b, state: "comparing", label: "[a, b]" }],
        points: [...ends(s.a, s.b, "comparing"), { id: "pm", x: s.m, y: s.fm, state: "pivot", label: "f(m)" }],
        segments: [{ id: "drop", from: [s.m, 0], to: [s.m, s.fm], state: "pivot", dashed: true }],
        markers: [...endMarkers(s.a, s.b, "comparing"), { id: "m", x: s.m, state: "pivot", label: `m = ${fmt(s.m, 6)}` }],
        panels: [panel(i)],
        readout: [
          { label: "m", value: fmt(s.m, 10) },
          { label: "f(m)", value: fmt(s.fm, 8) },
          { label: "幅 b − a", value: fmt(s.b - s.a, 6) },
        ],
      }),
    );
    const a2 = s.keepLeft ? s.a : s.m;
    const b2 = s.keepLeft ? s.m : s.b;
    frames.push(
      plotFrame({
        description: s.keepLeft
          ? `${tag} f(a) と f(m) の符号が違う → 根は左半分 [a, m] にある。b ← m として、区間を [${fmt(a2, 8)}, ${fmt(b2, 8)}](幅 ${fmt(b2 - a2, 6)})に縮める`
          : `${tag} f(m) と f(b) の符号が違う → 根は右半分 [m, b] にある。a ← m として、区間を [${fmt(a2, 8)}, ${fmt(b2, 8)}](幅 ${fmt(b2 - a2, 6)})に縮める`,
        curves: [curve],
        bands: [
          { id: "cut", x0: s.keepLeft ? s.m : s.a, x1: s.keepLeft ? s.b : s.m, state: "swapping" },
          { id: "ab", x0: a2, x1: b2, state: "pivot", label: "残す" },
        ],
        points: ends(a2, b2, "pivot"),
        markers: endMarkers(a2, b2, "pivot"),
        panels: [panel(k)],
        readout: [
          { label: "新しい区間", value: `[${fmt(a2, 8)}, ${fmt(b2, 8)}]` },
          { label: "幅 b − a", value: fmt(b2 - a2, 6) },
          { label: "捨てた側", value: s.keepLeft ? "右半分 [m, b]" : "左半分 [a, m]" },
        ],
      }),
    );
  });

  const last = steps[steps.length - 1];
  const a = last.keepLeft ? last.a : last.m;
  const b = last.keepLeft ? last.m : last.b;
  const root = (a + b) / 2;
  frames.push(
    plotFrame({
      description: `幅が ${BISECTION_TOLERANCE} 未満になったので止める。${steps.length} 回の反復で x ≈ ${fmt(root, 8)}(√2 = ${Math.SQRT2.toPrecision(10)}、誤差 ${sci(Math.abs(root - Math.SQRT2))})。幅は毎回ちょうど半分になる(1 次収束)。ニュートン法なら数回で 1e-12 まで届く`,
      curves: [curve],
      bands: [{ id: "ab", x0: a, x1: b, state: "settled" }],
      points: [{ id: "root", x: root, y: 0, state: "settled", label: "√2 の近似" }],
      markers: [{ id: "sqrt2", x: Math.SQRT2, state: "settled", label: "x = √2" }],
      panels: [panel(steps.length)],
      readout: [
        { label: "近似値 (a+b)/2", value: root.toPrecision(10) },
        { label: "√2", value: Math.SQRT2.toPrecision(10) },
        { label: "反復回数", value: String(steps.length) },
      ],
    }),
  );
  return { frames, steps, widths, root };
}

// ---- 割線法 ----

export const SECANT_X0 = 3;
export const SECANT_X1 = 2;
export const SECANT_TOLERANCE = 1e-12;
export const SECANT_MAX_ITER = 12;
export const SECANT_ERROR_FLOOR = 1e-16;

/** 割線法の反復の列 x₀, x₁, x₂, …(更新幅が SECANT_TOLERANCE 未満、または f が等しく割れなくなったら止める)。 */
export function secantIterates(): number[] {
  const xs = [SECANT_X0, SECANT_X1];
  for (let k = 1; k < SECANT_MAX_ITER; k++) {
    const x0 = xs[k - 1];
    const x1 = xs[k];
    const f0 = ROOT_F(x0);
    const f1 = ROOT_F(x1);
    if (f1 === f0) break;
    const next = x1 - (f1 * (x1 - x0)) / (f1 - f0);
    xs.push(next);
    if (Math.abs(next - x1) < SECANT_TOLERANCE) break;
  }
  return xs;
}

export type SecantRun = { frames: PlotFrame[]; iterates: number[] };

export function secantRun(): SecantRun {
  const curve = rootCurve();
  const xs = secantIterates();
  const errors = xs.map((x) => Math.max(Math.abs(x - Math.SQRT2), SECANT_ERROR_FLOOR));
  const panel = (k: number) => panelOf("error", k, [{ id: "err", label: "|xₖ − √2|", state: "comparing", values: errors }]);
  const trail = (upTo: number): PlotPoint[] => xs.slice(0, upTo).map((x, i) => ({ id: `x${i}`, x, y: 0, state: "idle", label: `x${sub(i)}` }));
  const errText = (x: number) => (Math.abs(x - Math.SQRT2) < SECANT_ERROR_FLOOR ? "< 1e-16" : fmt(Math.abs(x - Math.SQRT2), 4));

  const frames: PlotFrame[] = [
    plotFrame({
      description: `x₀ = ${SECANT_X0}、x₁ = ${SECANT_X1} の 2 点から始める。導関数 f' は使わず、直近 2 点を結ぶ割線(弦)が x 軸と交わる所を次の推定値にする`,
      curves: [curve],
      points: [
        { id: "x0", x: SECANT_X0, y: 0, state: "comparing", label: "x₀" },
        { id: "x1", x: SECANT_X1, y: 0, state: "pivot", label: "x₁" },
      ],
      panels: [panel(1)],
      readout: [
        { label: "x₀ / x₁", value: `${SECANT_X0} / ${SECANT_X1}` },
        { label: "f(x₀) / f(x₁)", value: `${fmt(ROOT_F(SECANT_X0))} / ${fmt(ROOT_F(SECANT_X1))}` },
        { label: "|x₁ − √2|", value: fmt(errors[1], 6) },
      ],
    }),
  ];

  for (let k = 1; k + 1 < xs.length; k++) {
    const x0 = xs[k - 1];
    const x1 = xs[k];
    const f0 = ROOT_F(x0);
    const f1 = ROOT_F(x1);
    const next = xs[k + 1];
    const a = `x${sub(k - 1)}`;
    const b = `x${sub(k)}`;
    const n = `x${sub(k + 1)}`;
    const drops: PlotSegment[] = [
      { id: "d0", from: [x0, 0], to: [x0, f0], state: "comparing", dashed: true },
      { id: "d1", from: [x1, 0], to: [x1, f1], state: "comparing", dashed: true },
    ];
    const slope = (f1 - f0) / (x1 - x0);
    frames.push(
      plotFrame({
        description: `[反復${k}] 直近 2 点 ${a} = ${fmt(x0, 10)}、${b} = ${fmt(x1, 10)} で f を計算する: f(${a}) = ${fmt(f0, 6)}、f(${b}) = ${fmt(f1, 6)}`,
        curves: [curve],
        points: [
          ...trail(k - 1),
          { id: `p${k - 1}`, x: x0, y: f0, state: "comparing", label: `f(${a})` },
          { id: `p${k}`, x: x1, y: f1, state: "comparing", label: `f(${b})` },
          { id: `x${k}`, x: x1, y: 0, state: "pivot", label: b },
        ],
        segments: drops,
        panels: [panel(k)],
        readout: [
          { label: a, value: x0.toPrecision(14) },
          { label: b, value: x1.toPrecision(14) },
          { label: "割線の傾き", value: fmt(slope, 8) },
        ],
      }),
    );
    frames.push(
      plotFrame({
        description: `[反復${k}] 2 点を結ぶ割線(傾き ${fmt(slope, 6)})が x 軸と交わる所: ${n} = ${b} − f(${b})·(${b} − ${a}) / (f(${b}) − f(${a})) = ${fmt(next, 12)}`,
        curves: [curve],
        points: [
          ...trail(k),
          { id: `p${k - 1}`, x: x0, y: f0, state: "comparing" },
          { id: `p${k}`, x: x1, y: f1, state: "comparing" },
          { id: `x${k + 1}`, x: next, y: 0, state: "swapping", label: n },
        ],
        segments: [...drops, { id: `sec${k}`, from: [x0, f0], to: [x1, f1], state: "pivot", extend: true, label: "割線" }],
        panels: [panel(k + 1)],
        readout: [
          { label: n, value: next.toPrecision(16) },
          { label: `|${n} − ${b}|`, value: fmt(Math.abs(next - x1), 4) },
          { label: `|${n} − √2|`, value: errText(next) },
        ],
      }),
    );
  }

  const root = xs[xs.length - 1];
  const iterations = xs.length - 2;
  frames.push(
    plotFrame({
      description: `更新幅が ${SECANT_TOLERANCE} 未満になったので止める。${iterations} 回の反復で x = ${root.toPrecision(16)}(√2 = ${Math.SQRT2.toPrecision(16)})。f' を使わない代わりに、ニュートン法(2 次収束)より少し遅い収束(次数 ≈ 1.618)になる`,
      curves: [curve],
      points: [...trail(xs.length - 1), { id: "root", x: root, y: 0, state: "settled", label: "√2" }],
      markers: [{ id: "sqrt2", x: Math.SQRT2, state: "settled", label: "x = √2" }],
      panels: [panel(xs.length - 1)],
      readout: [
        { label: `x${sub(xs.length - 1)}`, value: root.toPrecision(16) },
        { label: "√2", value: Math.SQRT2.toPrecision(16) },
        { label: "反復回数", value: String(iterations) },
      ],
    }),
  );
  return { frames, iterates: xs };
}

// ---------------------------------------------------------------------------
// 三分探索: 単峰関数の最大値
// ---------------------------------------------------------------------------

/** 2 階微分が −0.5 − 0.4 sin x < 0 なので、どこでも上に凸(山が 1 つ)。最大は x ≈ 2.92。 */
export const TERNARY_F = (x: number): number => 4 - 0.25 * (x - 3.7) ** 2 + 0.4 * Math.sin(x);
export const TERNARY_RANGE: readonly [number, number] = [0, 8];
export const TERNARY_TOLERANCE = 0.02;

export type TernaryStep = { l: number; r: number; m1: number; m2: number; f1: number; f2: number; keepRight: boolean };
export type TernaryRun = { frames: PlotFrame[]; steps: TernaryStep[]; widths: number[]; best: number };

export function ternarySteps(): TernaryStep[] {
  let [l, r] = TERNARY_RANGE;
  const steps: TernaryStep[] = [];
  while (r - l >= TERNARY_TOLERANCE && steps.length < 60) {
    const m1 = l + (r - l) / 3;
    const m2 = r - (r - l) / 3;
    const f1 = TERNARY_F(m1);
    const f2 = TERNARY_F(m2);
    // f(m1) < f(m2) なら最大は m1 より右にある([l, m1] を捨てる)。そうでなければ [m2, r] を捨てる
    const keepRight = f1 < f2;
    steps.push({ l, r, m1, m2, f1, f2, keepRight });
    if (keepRight) l = m1;
    else r = m2;
  }
  return steps;
}

export function ternaryRun(): TernaryRun {
  const [lo, hi] = TERNARY_RANGE;
  const curve: PlotCurve = { id: "f", label: "f(x)", points: sampleCurve(TERNARY_F, lo, hi, 200) };
  const steps = ternarySteps();
  const widths = [hi - lo, ...steps.map((s) => (s.keepRight ? s.r - s.m1 : s.m2 - s.l))];
  const panel = (k: number) => panelOf("width", k, [{ id: "w", label: "r − l", state: "comparing", values: widths }]);
  const lr = (l: number, r: number, state: StateColorKey): PlotMarker[] => [
    { id: "l", x: l, state, label: `l = ${fmt(l, 4)}` },
    { id: "r", x: r, state, label: `r = ${fmt(r, 4)}` },
  ];

  const frames: PlotFrame[] = [
    plotFrame({
      description: `山が 1 つだけの関数(単峰関数)の最大を、区間 [${lo}, ${hi}] から探す。区間を三等分する 2 点 m1・m2 の値を比べ、最大が無いと分かった 1/3 を捨てていく`,
      curves: [curve],
      bands: [{ id: "lr", x0: lo, x1: hi, state: "comparing", label: "[l, r]" }],
      markers: lr(lo, hi, "comparing"),
      panels: [panel(0)],
      readout: [
        { label: "区間", value: `[${lo}, ${hi}]` },
        { label: "幅 r − l", value: String(hi - lo) },
        { label: "止める条件", value: `幅 < ${TERNARY_TOLERANCE}` },
      ],
    }),
  ];

  steps.forEach((s, i) => {
    const k = i + 1;
    const tag = `[反復${k}]`;
    const cmp = s.keepRight ? "<" : "≥";
    frames.push(
      plotFrame({
        description: `${tag} 区間 [${fmt(s.l, 5)}, ${fmt(s.r, 5)}] を三等分する 2 点で比べる: f(m1 = ${fmt(s.m1, 5)}) = ${fmt(s.f1, 5)} ${cmp} f(m2 = ${fmt(s.m2, 5)}) = ${fmt(s.f2, 5)}`,
        curves: [curve],
        bands: [{ id: "lr", x0: s.l, x1: s.r, state: "comparing", label: "[l, r]" }],
        points: [
          { id: "m1", x: s.m1, y: s.f1, state: s.keepRight ? "comparing" : "pivot", label: "f(m1)" },
          { id: "m2", x: s.m2, y: s.f2, state: s.keepRight ? "pivot" : "comparing", label: "f(m2)" },
        ],
        segments: [
          { id: "d1", from: [s.m1, 0], to: [s.m1, s.f1], state: "comparing", dashed: true },
          { id: "d2", from: [s.m2, 0], to: [s.m2, s.f2], state: "comparing", dashed: true },
        ],
        markers: lr(s.l, s.r, "comparing"),
        panels: [panel(i)],
        readout: [
          { label: "m1 / m2", value: `${fmt(s.m1, 6)} / ${fmt(s.m2, 6)}` },
          { label: "f(m1) / f(m2)", value: `${fmt(s.f1, 6)} / ${fmt(s.f2, 6)}` },
          { label: "幅 r − l", value: fmt(s.r - s.l, 5) },
        ],
      }),
    );
    const l2 = s.keepRight ? s.m1 : s.l;
    const r2 = s.keepRight ? s.r : s.m2;
    frames.push(
      plotFrame({
        description: s.keepRight
          ? `${tag} f(m1) < f(m2) なので、山の頂上は m1 より右にある → [l, m1] を捨てて l ← m1。区間は [${fmt(l2, 5)}, ${fmt(r2, 5)}](幅 ${fmt(r2 - l2, 4)}、2/3 になる)`
          : `${tag} f(m1) ≥ f(m2) なので、山の頂上は m2 より左にある → [m2, r] を捨てて r ← m2。区間は [${fmt(l2, 5)}, ${fmt(r2, 5)}](幅 ${fmt(r2 - l2, 4)}、2/3 になる)`,
        curves: [curve],
        bands: [
          { id: "cut", x0: s.keepRight ? s.l : s.m2, x1: s.keepRight ? s.m1 : s.r, state: "swapping" },
          { id: "lr", x0: l2, x1: r2, state: "pivot", label: "残す" },
        ],
        points: [
          { id: "m1", x: s.m1, y: s.f1, state: s.keepRight ? "swapping" : "pivot" },
          { id: "m2", x: s.m2, y: s.f2, state: s.keepRight ? "pivot" : "swapping" },
        ],
        markers: lr(l2, r2, "pivot"),
        panels: [panel(k)],
        readout: [
          { label: "新しい区間", value: `[${fmt(l2, 6)}, ${fmt(r2, 6)}]` },
          { label: "幅 r − l", value: fmt(r2 - l2, 5) },
          { label: "捨てた側", value: s.keepRight ? "左の 1/3 [l, m1]" : "右の 1/3 [m2, r]" },
        ],
      }),
    );
  });

  const last = steps[steps.length - 1];
  const l = last.keepRight ? last.m1 : last.l;
  const r = last.keepRight ? last.r : last.m2;
  const best = (l + r) / 2;
  frames.push(
    plotFrame({
      description: `幅が ${TERNARY_TOLERANCE} 未満になったので止める。${steps.length} 回(関数の評価は ${steps.length * 2} 回)で、最大の位置 x ≈ ${fmt(best, 4)}、f(x) ≈ ${fmt(TERNARY_F(best), 5)}。1 回で幅が 2/3 になるので、二分探索(1/2)より縮み方はゆるい`,
      curves: [curve],
      bands: [{ id: "lr", x0: l, x1: r, state: "settled" }],
      points: [{ id: "best", x: best, y: TERNARY_F(best), state: "settled", label: "最大" }],
      markers: [{ id: "best", x: best, state: "settled", label: `x ≈ ${fmt(best, 4)}` }],
      panels: [panel(steps.length)],
      readout: [
        { label: "最大の位置", value: fmt(best, 6) },
        { label: "f(x)", value: fmt(TERNARY_F(best), 6) },
        { label: "反復 / 評価の回数", value: `${steps.length} / ${steps.length * 2}` },
      ],
    }),
  );
  return { frames, steps, widths, best };
}

// ---------------------------------------------------------------------------
// 常微分方程式: y' = y、y(0) = 1 を [0, 2] で(真の解 y = eˣ)。オイラー法と RK4 は同じ刻み幅
// ---------------------------------------------------------------------------

export const ODE_H = 0.25;
export const ODE_X_END = 2;
export const ODE_STEPS = Math.round(ODE_X_END / ODE_H);
export const ODE_ERROR_FLOOR = 1e-8;
const ODE_F = (_x: number, y: number) => y;
const exactCurve = (): PlotCurve => ({ id: "exact", label: "真の解 y = eˣ", points: sampleCurve(Math.exp, 0, ODE_X_END, 120), labelAt: 1.25 });

export type OdeStep = { x: number; y: number; slopes: number[]; xNext: number; yNext: number };
export type OdeRun = { frames: PlotFrame[]; ys: number[]; errors: number[] };

/** 1 歩ぶんの計算(オイラー法は傾き 1 つ、RK4 は 4 つ)。 */
function odeStep(method: "euler" | "rk4", x: number, y: number): OdeStep {
  const h = ODE_H;
  if (method === "euler") {
    const k1 = ODE_F(x, y);
    return { x, y, slopes: [k1], xNext: x + h, yNext: y + h * k1 };
  }
  const k1 = ODE_F(x, y);
  const k2 = ODE_F(x + h / 2, y + (h / 2) * k1);
  const k3 = ODE_F(x + h / 2, y + (h / 2) * k2);
  const k4 = ODE_F(x + h, y + h * k3);
  return { x, y, slopes: [k1, k2, k3, k4], xNext: x + h, yNext: y + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4) };
}

export function odeSolutions(method: "euler" | "rk4"): number[] {
  const ys = [1];
  for (let i = 0; i < ODE_STEPS; i++) ys.push(odeStep(method, i * ODE_H, ys[i]).yNext);
  return ys;
}

function odeRun(method: "euler" | "rk4"): OdeRun {
  const name = method === "euler" ? "オイラー法" : "RK4";
  const ys = odeSolutions(method);
  const xs = ys.map((_, i) => i * ODE_H);
  const errors = ys.map((y, i) => Math.abs(y - Math.exp(xs[i])));
  const panelErrors = errors.map((e) => Math.max(e, ODE_ERROR_FLOOR));
  const panel = (k: number) => panelOf("error", k, [{ id: "err", label: "|yₖ − eˣ|", state: "swapping", values: panelErrors }]);
  const approx = (upTo: number): PlotCurve => ({ id: "approx", label: `${name}の近似`, points: xs.slice(0, upTo + 1).map((x, i) => [x, ys[i]] as const), state: "pivot" });
  const trail = (upTo: number): PlotPoint[] => xs.slice(0, upTo).map((x, i) => ({ id: `y${i}`, x, y: ys[i], state: "idle" }));
  const gap = (k: number): PlotSegment => ({ id: "gap", from: [xs[k], ys[k]], to: [xs[k], Math.exp(xs[k])], state: "swapping", dashed: true });

  const frames: PlotFrame[] = [
    plotFrame({
      description:
        method === "euler"
          ? `y' = y、y(0) = 1 を、刻み幅 h = ${ODE_H} で x = ${ODE_X_END} まで解く(真の解は y = eˣ)。オイラー法は、今の点の傾きだけで h 進む`
          : `y' = y、y(0) = 1 を、オイラー法と同じ刻み幅 h = ${ODE_H} で x = ${ODE_X_END} まで解く(真の解は y = eˣ)。RK4 は 1 歩で傾きを 4 か所で測り、重み付きの平均で進む`,
      curves: [exactCurve(), approx(0)],
      points: [{ id: "cur", x: 0, y: 1, state: "pivot", label: "y₀ = 1" }],
      panels: [panel(0)],
      readout: [
        { label: "刻み幅 h", value: String(ODE_H) },
        { label: "歩数", value: String(ODE_STEPS) },
        { label: "y₀", value: "1" },
      ],
    }),
  ];

  for (let i = 0; i < ODE_STEPS; i++) {
    const s = odeStep(method, xs[i], ys[i]);
    const tag = `[${i + 1}歩目] x = ${fmt(s.x, 3)}`;
    if (method === "euler") {
      const k1 = s.slopes[0];
      frames.push(
        plotFrame({
          description: `${tag}: 今の点の傾き f(x, y) = y = ${fmt(k1, 6)} を測る。この傾きの直線で h = ${ODE_H} 進む`,
          curves: [exactCurve(), approx(i)],
          points: [...trail(i), { id: "cur", x: s.x, y: s.y, state: "pivot", label: `y${sub(i)}` }],
          segments: [{ id: "slope", from: [s.x, s.y], to: [s.xNext, s.yNext], state: "comparing", dashed: true, label: "傾き" }],
          panels: [panel(i)],
          readout: [
            { label: `y${sub(i)}`, value: fmt(s.y, 8) },
            { label: "傾き k₁ = y", value: fmt(k1, 8) },
            { label: `e^${fmt(s.x, 3)}`, value: fmt(Math.exp(s.x), 8) },
          ],
        }),
      );
    } else {
      const [k1, k2, k3, k4] = s.slopes;
      const h = ODE_H;
      const probes: [number, number, number, string][] = [
        [s.x, s.y, k1, "k₁"],
        [s.x + h / 2, s.y + (h / 2) * k1, k2, "k₂"],
        [s.x + h / 2, s.y + (h / 2) * k2, k3, "k₃"],
        [s.x + h, s.y + h * k3, k4, "k₄"],
      ];
      const tick = h / 5;
      frames.push(
        plotFrame({
          description: `${tag}: 傾きを 4 か所で測る。k₁ = ${fmt(k1, 5)}(始点)、k₂ = ${fmt(k2, 5)}・k₃ = ${fmt(k3, 5)}(中点)、k₄ = ${fmt(k4, 5)}(終点)`,
          curves: [exactCurve(), approx(i)],
          points: [
            ...trail(i),
            { id: "cur", x: s.x, y: s.y, state: "pivot", label: `y${sub(i)}・k₁` },
            ...probes.slice(1).map(([px, py], j) => ({ id: `k${j + 2}`, x: px, y: py, state: "comparing" as StateColorKey, label: probes[j + 1][3] })),
          ],
          segments: probes.map(([px, py, k], j) => ({ id: `t${j + 1}`, from: [px - tick, py - tick * k] as const, to: [px + tick, py + tick * k] as const, state: "comparing" as StateColorKey })),
          panels: [panel(i)],
          readout: [
            { label: "k₁ / k₂", value: `${fmt(k1, 6)} / ${fmt(k2, 6)}` },
            { label: "k₃ / k₄", value: `${fmt(k3, 6)} / ${fmt(k4, 6)}` },
            { label: "重み付き平均", value: fmt((k1 + 2 * k2 + 2 * k3 + k4) / 6, 8) },
          ],
        }),
      );
    }
    const k = i + 1;
    frames.push(
      plotFrame({
        description:
          method === "euler"
            ? `${tag}: y${sub(k)} = y${sub(i)} + h·y${sub(i)} = ${fmt(s.yNext, 8)}。真の値 e^${fmt(s.xNext, 3)} = ${fmt(Math.exp(s.xNext), 8)} とのずれは ${sci(errors[k])}`
            : `${tag}: y${sub(k)} = y${sub(i)} + h·(k₁ + 2k₂ + 2k₃ + k₄)/6 = ${fmt(s.yNext, 8)}。真の値 e^${fmt(s.xNext, 3)} = ${fmt(Math.exp(s.xNext), 8)} とのずれは ${sci(errors[k])}`,
        curves: [exactCurve(), approx(k)],
        points: [...trail(k), { id: "cur", x: s.xNext, y: s.yNext, state: "pivot", label: `y${sub(k)}` }],
        segments: [{ id: "step", from: [s.x, s.y], to: [s.xNext, s.yNext], state: "pivot" }, gap(k)],
        panels: [panel(k)],
        readout: [
          { label: `y${sub(k)}`, value: fmt(s.yNext, 10) },
          { label: `e^${fmt(s.xNext, 3)}`, value: fmt(Math.exp(s.xNext), 10) },
          { label: "ずれ", value: sci(errors[k]) },
        ],
      }),
    );
  }

  const yEnd = ys[ODE_STEPS];
  frames.push(
    plotFrame({
      description:
        method === "euler"
          ? `x = ${ODE_X_END} に着いた。近似 ${fmt(yEnd, 6)}、真の値 e² = ${fmt(Math.exp(ODE_X_END), 6)}、ずれ ${sci(errors[ODE_STEPS])}。傾きを始点でしか測らないので、伸びる解では毎歩少しずつ下にずれ、ずれが積み重なる(1 次の精度)`
          : `x = ${ODE_X_END} に着いた。近似 ${fmt(yEnd, 8)}、真の値 e² = ${fmt(Math.exp(ODE_X_END), 8)}、ずれ ${sci(errors[ODE_STEPS])}。同じ刻み幅のオイラー法(ずれ ${sci(Math.abs(odeSolutions("euler")[ODE_STEPS] - Math.exp(ODE_X_END)))})より桁違いに小さい(4 次の精度)`,
      curves: [exactCurve(), { ...approx(ODE_STEPS), state: "settled" }],
      points: xs.map((x, i) => ({ id: `y${i}`, x, y: ys[i], state: i === ODE_STEPS ? ("settled" as StateColorKey) : ("idle" as StateColorKey), label: i === ODE_STEPS ? `y${sub(i)}` : undefined })),
      segments: [gap(ODE_STEPS)],
      panels: [panel(ODE_STEPS)],
      readout: [
        { label: `y${sub(ODE_STEPS)}`, value: fmt(yEnd, 10) },
        { label: "e²", value: fmt(Math.exp(ODE_X_END), 10) },
        { label: "最後のずれ", value: sci(errors[ODE_STEPS]) },
      ],
    }),
  );
  return { frames, ys, errors };
}

export const eulerRun = (): OdeRun => odeRun("euler");
export const rungeKuttaRun = (): OdeRun => odeRun("rk4");

// ---------------------------------------------------------------------------
// 数値積分: ∫₀^π sin x dx = 2。台形則とシンプソンの公式は同じ分割数
// ---------------------------------------------------------------------------

export const INTEGRAL_F = (x: number): number => Math.sin(x);
export const INTEGRAL_RANGE: readonly [number, number] = [0, Math.PI];
export const INTEGRAL_EXACT = 2;
/** 小区間の数(シンプソンの公式のため偶数)。 */
export const INTEGRAL_N = 6;
const INTEGRAL_H = (INTEGRAL_RANGE[1] - INTEGRAL_RANGE[0]) / INTEGRAL_N;
const integralCurve = (): PlotCurve => ({ id: "f", label: "f(x) = sin x", points: sampleCurve(INTEGRAL_F, INTEGRAL_RANGE[0], INTEGRAL_RANGE[1], 120) });
const node = (i: number) => INTEGRAL_RANGE[0] + i * INTEGRAL_H;

export type QuadPiece = { from: number; to: number; nodes: number[]; area: number };
export type QuadRun = { frames: PlotFrame[]; pieces: QuadPiece[]; estimate: number };

/** 台形則の小区間(n 個)、またはシンプソンの公式の 2 小区間ずつの組(n/2 個)。 */
export function quadPieces(method: "trapezoid" | "simpson"): QuadPiece[] {
  const h = INTEGRAL_H;
  const f = INTEGRAL_F;
  if (method === "trapezoid") {
    return Array.from({ length: INTEGRAL_N }, (_, i) => {
      const a = node(i);
      const b = node(i + 1);
      return { from: i, to: i + 1, nodes: [a, b], area: (h * (f(a) + f(b))) / 2 };
    });
  }
  return Array.from({ length: INTEGRAL_N / 2 }, (_, j) => {
    const i = 2 * j;
    const [a, m, b] = [node(i), node(i + 1), node(i + 2)];
    return { from: i, to: i + 2, nodes: [a, m, b], area: (h / 3) * (f(a) + 4 * f(m) + f(b)) };
  });
}

/** 3 点を通る放物線(ラグランジュ補間)を標本化する。 */
function parabolaPoints(nodes: number[], n = 24): [number, number][] {
  const [x0, x1, x2] = nodes;
  const [y0, y1, y2] = nodes.map(INTEGRAL_F);
  const p = (x: number) =>
    (y0 * (x - x1) * (x - x2)) / ((x0 - x1) * (x0 - x2)) + (y1 * (x - x0) * (x - x2)) / ((x1 - x0) * (x1 - x2)) + (y2 * (x - x0) * (x - x1)) / ((x2 - x0) * (x2 - x1));
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = x0 + ((x2 - x0) * i) / n;
    return [x, p(x)];
  });
}

function quadRun(method: "trapezoid" | "simpson"): QuadRun {
  const pieces = quadPieces(method);
  const curve = integralCurve();
  const running = [0];
  for (const p of pieces) running.push(running[running.length - 1] + p.area);
  const panel = (k: number) =>
    panelOf("estimate", k, [
      { id: "sum", label: "累計", state: "pivot", values: running },
      { id: "exact", label: "正解 2", state: "settled", values: running.map(() => INTEGRAL_EXACT) },
    ]);
  const shape = (p: QuadPiece, j: number, state: StateColorKey): PlotArea => ({
    id: `piece${j}`,
    points: method === "trapezoid" ? p.nodes.map((x) => [x, INTEGRAL_F(x)] as const) : parabolaPoints(p.nodes),
    state,
  });
  const nodeLabels = method === "trapezoid" ? ["左", "右"] : ["x₀", "x₁", "x₂"];
  const name = method === "trapezoid" ? "台形" : "放物線の区画";
  const formula = method === "trapezoid" ? "h·(f(左) + f(右))/2" : "(h/3)·(f(x₀) + 4f(x₁) + f(x₂))";

  const frames: PlotFrame[] = [
    plotFrame({
      description:
        method === "trapezoid"
          ? `∫₀^π sin x dx(正解は 2)を、[0, π] を ${INTEGRAL_N} 等分(h = π/${INTEGRAL_N})した台形の面積の和で近似する。両端を直線で結ぶ`
          : `∫₀^π sin x dx(正解は 2)を、台形則と同じ ${INTEGRAL_N} 等分(h = π/${INTEGRAL_N})で近似する。2 小区間ずつ、3 点を通る放物線の下の面積を足す`,
      curves: [curve],
      points: Array.from({ length: INTEGRAL_N + 1 }, (_, i) => ({ id: `n${i}`, x: node(i), y: INTEGRAL_F(node(i)), state: "idle" as StateColorKey })),
      panels: [panel(0)],
      readout: [
        { label: "分割数 n", value: String(INTEGRAL_N) },
        { label: "幅 h", value: `π/${INTEGRAL_N} ≈ ${fmt(INTEGRAL_H, 5)}` },
        { label: "区画の数", value: String(pieces.length) },
      ],
    }),
  ];

  const done = (upTo: number) => pieces.slice(0, upTo).map((p, j) => shape(p, j, "settled"));
  const idleNodes = (except: number[]) =>
    Array.from({ length: INTEGRAL_N + 1 }, (_, i) => i)
      .filter((i) => !except.includes(i))
      .map((i) => ({ id: `n${i}`, x: node(i), y: INTEGRAL_F(node(i)), state: "idle" as StateColorKey }));

  pieces.forEach((p, j) => {
    const idx = Array.from({ length: p.to - p.from + 1 }, (_, t) => p.from + t);
    const tag = `[${name}${j + 1}] [${fmt(node(p.from), 4)}, ${fmt(node(p.to), 4)}]`;
    const values = p.nodes.map((x) => fmt(INTEGRAL_F(x), 5)).join("、");
    frames.push(
      plotFrame({
        description: `${tag}: 使う点の値 ${nodeLabels.map((l) => `f(${l})`).join("・")} = ${values} を読む`,
        curves: [curve],
        areas: done(j),
        points: [
          ...idleNodes(idx),
          ...p.nodes.map((x, t) => ({ id: `n${p.from + t}`, x, y: INTEGRAL_F(x), state: (method === "simpson" && t === 1 ? "pivot" : "comparing") as StateColorKey, label: nodeLabels[t] })),
        ],
        segments: p.nodes.map((x, t) => ({ id: `d${t}`, from: [x, 0] as const, to: [x, INTEGRAL_F(x)] as const, state: "comparing" as StateColorKey, dashed: true })),
        panels: [panel(j)],
        readout: [
          { label: "区間", value: `[${fmt(node(p.from), 5)}, ${fmt(node(p.to), 5)}]` },
          { label: "f の値", value: values },
          { label: "ここまでの累計", value: fmt(running[j], 6) },
        ],
      }),
    );
    frames.push(
      plotFrame({
        description: `${tag}: 面積 = ${formula} = ${fmt(p.area, 6)}。累計 ${fmt(running[j + 1], 6)}`,
        curves: [curve],
        areas: [...done(j), shape(p, j, "pivot")],
        points: [...idleNodes(idx), ...p.nodes.map((x, t) => ({ id: `n${p.from + t}`, x, y: INTEGRAL_F(x), state: "pivot" as StateColorKey }))],
        panels: [panel(j + 1)],
        readout: [
          { label: "この区画の面積", value: fmt(p.area, 8) },
          { label: "累計", value: fmt(running[j + 1], 8) },
          { label: "同じ範囲の正解 1 − cos x との差", value: sci(running[j + 1] - (1 - Math.cos(node(p.to)))) },
        ],
      }),
    );
  });

  const estimate = running[running.length - 1];
  const other = quadPieces(method === "trapezoid" ? "simpson" : "trapezoid").reduce((s, p) => s + p.area, 0);
  frames.push(
    plotFrame({
      description:
        method === "trapezoid"
          ? `${INTEGRAL_N} 個の台形の和 = ${fmt(estimate, 8)}。正解 2 との誤差 ${sci(estimate - INTEGRAL_EXACT)}。sin x は上に凸なので、直線で結ぶと毎回少し足りない(誤差は h² に比例)。同じ分割のシンプソンの公式は ${fmt(other, 8)}`
          : `${pieces.length} 個の放物線の区画の和 = ${fmt(estimate, 8)}。正解 2 との誤差 ${sci(estimate - INTEGRAL_EXACT)}。同じ ${INTEGRAL_N} 等分の台形則(${fmt(other, 8)}、誤差 ${sci(other - INTEGRAL_EXACT)})より桁違いに近い(誤差は h⁴ に比例)`,
      curves: [curve],
      areas: pieces.map((p, j) => shape(p, j, "settled")),
      points: idleNodes([]),
      panels: [panel(pieces.length)],
      readout: [
        { label: "近似値", value: fmt(estimate, 10) },
        { label: "正解", value: "2" },
        { label: "誤差", value: sci(estimate - INTEGRAL_EXACT) },
      ],
    }),
  );
  return { frames, pieces, estimate };
}

export const trapezoidRun = (): QuadRun => quadRun("trapezoid");
export const simpsonRun = (): QuadRun => quadRun("simpson");

// ---------------------------------------------------------------------------

export const NUMERIC_PLOTS: Record<string, () => PlotFrame[]> = {
  "bisection-method": () => bisectionRun().frames,
  "secant-method": () => secantRun().frames,
  "ternary-search": () => ternaryRun().frames,
  "eulers-method": () => eulerRun().frames,
  "runge-kutta-method": () => rungeKuttaRun().frames,
  "trapezoidal-rule": () => trapezoidRun().frames,
  "simpsons-rule": () => simpsonRun().frames,
};

const ROOT_AXES = {
  x: { min: ROOT_VIEW.xMin, max: ROOT_VIEW.xMax, label: "x" },
  y: { min: ROOT_VIEW.yMin, max: ROOT_VIEW.yMax, label: "f(x)" },
};
const ODE_AXES = {
  x: { min: 0, max: ODE_X_END, label: "x" },
  y: { min: 0, max: 8, label: "y" },
};
const odePanel = (title: string) => ({ id: "error", title, count: ODE_STEPS + 1, xLabel: "歩", y: { min: ODE_ERROR_FLOOR, max: 10, label: "ずれ", scale: "log" as const } });
const INTEGRAL_AXES = {
  x: { min: INTEGRAL_RANGE[0], max: INTEGRAL_RANGE[1], label: "x" },
  y: { min: 0, max: 1.15, label: "f(x)" },
};
const integralPanel = (count: number) => ({ id: "estimate", title: "面積の累計と正解", count, xLabel: "区画", y: { min: 0, max: 2.2, label: "面積" } });

export const NUMERIC_PLOT_META: Record<string, PlotMeta> = {
  "bisection-method": {
    chips: ["f(x) = x² − 2", `区間 [${BISECTION_A}, ${BISECTION_B}]`, `停止: 幅 < ${BISECTION_TOLERANCE}`, "ニュートン法と同じ関数"],
    ...ROOT_AXES,
    panels: [{ id: "width", title: "区間の幅 b − a(対数の目盛り)", count: bisectionSteps().length + 1, xLabel: "反復 k", y: { min: 1e-4, max: 10, label: "幅", scale: "log" } }],
    legend: [
      { key: "comparing", label: "今の区間 [a, b]・両端" },
      { key: "pivot", label: "中点 m・残した半分" },
      { key: "swapping", label: "捨てた半分" },
      { key: "settled", label: "収束した根(√2)" },
    ],
  },
  "secant-method": {
    chips: ["f(x) = x² − 2", `x₀ = ${SECANT_X0}、x₁ = ${SECANT_X1}`, "f' は使わない", `停止: |Δx| < ${SECANT_TOLERANCE}`],
    ...ROOT_AXES,
    panels: [{ id: "error", title: "誤差 |xₖ − √2|(対数の目盛り)", count: secantIterates().length, xLabel: "k", y: { min: SECANT_ERROR_FLOOR, max: 10, label: "誤差", scale: "log" } }],
    legend: [
      { key: "comparing", label: "直近 2 点の f の値" },
      { key: "pivot", label: "今の推定値・割線" },
      { key: "swapping", label: "次の推定値 xₖ₊₁" },
      { key: "settled", label: "収束した根(√2)" },
    ],
  },
  "ternary-search": {
    chips: ["最大化", "f(x) = 4 − (x−3.7)²/4 + 0.4 sin x(山が 1 つ)", `区間 [${TERNARY_RANGE[0]}, ${TERNARY_RANGE[1]}]`, `停止: 幅 < ${TERNARY_TOLERANCE}`],
    x: { min: TERNARY_RANGE[0], max: TERNARY_RANGE[1], label: "x" },
    y: { min: -1, max: 5, label: "f(x)" },
    panels: [{ id: "width", title: "区間の幅 r − l(対数の目盛り)", count: ternarySteps().length + 1, xLabel: "反復 k", y: { min: 1e-2, max: 10, label: "幅", scale: "log" } }],
    legend: [
      { key: "comparing", label: "今の区間 [l, r]・比べる点" },
      { key: "pivot", label: "大きい方の点・残す区間" },
      { key: "swapping", label: "捨てる 1/3" },
      { key: "settled", label: "見つけた最大" },
    ],
  },
  "eulers-method": {
    chips: ["y' = y、y(0) = 1", `h = ${ODE_H}(RK4 と同じ)`, `x = 0 → ${ODE_X_END}(${ODE_STEPS} 歩)`, "真の解 y = eˣ", "ずれの目盛りは RK4 のページと同じ"],
    ...ODE_AXES,
    panels: [odePanel("ずれ |yₖ − eˣ|(対数の目盛り)")],
    legend: [
      { key: "comparing", label: "測った傾きの直線" },
      { key: "pivot", label: "今の近似点・近似の折れ線" },
      { key: "swapping", label: "真の値とのずれ" },
      { key: "settled", label: "最後の近似" },
    ],
  },
  "runge-kutta-method": {
    chips: ["y' = y、y(0) = 1", `h = ${ODE_H}(オイラー法と同じ)`, `x = 0 → ${ODE_X_END}(${ODE_STEPS} 歩)`, "4 次(RK4)", "ずれの目盛りはオイラー法のページと同じ"],
    ...ODE_AXES,
    panels: [odePanel("ずれ |yₖ − eˣ|(対数の目盛り)")],
    legend: [
      { key: "comparing", label: "傾きを測る 4 か所(k₁〜k₄)" },
      { key: "pivot", label: "今の近似点・近似の折れ線" },
      { key: "swapping", label: "真の値とのずれ" },
      { key: "settled", label: "最後の近似" },
    ],
  },
  "trapezoidal-rule": {
    chips: ["∫₀^π sin x dx = 2", `n = ${INTEGRAL_N}(シンプソンと同じ)`, "直線で結ぶ"],
    ...INTEGRAL_AXES,
    panels: [integralPanel(INTEGRAL_N + 1)],
    legend: [
      { key: "idle", label: "分割の点" },
      { key: "comparing", label: "いま使う点" },
      { key: "pivot", label: "いま足す台形・累計" },
      { key: "settled", label: "足し終えた台形・正解" },
    ],
  },
  "simpsons-rule": {
    chips: ["∫₀^π sin x dx = 2", `n = ${INTEGRAL_N}(台形則と同じ)`, "3 点を通る放物線"],
    ...INTEGRAL_AXES,
    panels: [integralPanel(INTEGRAL_N / 2 + 1)],
    legend: [
      { key: "idle", label: "分割の点" },
      { key: "comparing", label: "区画の両端" },
      { key: "pivot", label: "区画の中点・いま足す区画・累計" },
      { key: "settled", label: "足し終えた区画・正解" },
    ],
  },
};
