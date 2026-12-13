import type { StateColorKey } from "./design-tokens.ts";
import { fmt, makeLcg } from "./figure-common.ts";
import type {
  PlotCurve,
  PlotFrame,
  PlotMeta,
  PlotPanelFrame,
  PlotPoint,
  PlotXY,
} from "./plot.ts";

/**
 * zukan4 バッチb10(plot型、最適化・強化学習20件)。各手法を小さい固定入力・固定シードで
 * 実際に計算し、曲線・点・帯・推移パネルとして描く。入口(plot-visualizers.ts)へは統合担当が登録する。
 * 状態色: comparing=いま評価/候補、pivot=現在の推定・位置、swapping=却下・悪化・外れ、
 * settled=最良・収束・確定、idle=参照・過去・真値。
 */

// ---- 共通ヘルパー ----------------------------------------------------------
const pf = (p: Partial<PlotFrame> & { description: string }): PlotFrame => ({
  curves: [], points: [], segments: [], bands: [], areas: [], ribbons: [],
  markers: [], panels: [], readout: [], ...p,
});
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

function sample(f: (x: number) => number, lo: number, hi: number, n = 160): PlotXY[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = lo + ((hi - lo) * i) / n;
    return [x, f(x)] as const;
  });
}
const curve = (
  id: string, label: string, f: (x: number) => number, lo: number, hi: number,
  extra: Partial<PlotCurve> = {},
): PlotCurve => ({ id, label, points: sample(f, lo, hi), ...extra });
const lineCurve = (id: string, label: string, pts: PlotXY[], extra: Partial<PlotCurve> = {}): PlotCurve => ({
  id, label, points: pts, ...extra,
});
type SeriesDef = { id: string; label: string; state: StateColorKey; values: number[] };
const panel = (id: string, current: number, series: SeriesDef[]): PlotPanelFrame => ({
  id, current,
  series: series.map((s) => ({
    id: s.id, label: s.label, state: s.state,
    values: s.values.map((v, i) => (i <= current ? v : null)),
  })),
});
const pt = (id: string, x: number, y: number, state: StateColorKey, label?: string): PlotPoint =>
  ({ id, x, y, state, label });
const ro = (...rows: [string, string][]): { label: string; value: string }[] =>
  rows.map(([label, value]) => ({ label, value }));

/** 固定シードの標準正規乱数(Box-Muller、LCG から)。 */
function makeGauss(seed: number): () => number {
  const rng = makeLcg(seed);
  let spare: number | null = null;
  return () => {
    if (spare !== null) { const v = spare; spare = null; return v; }
    const u = Math.max(rng(), 1e-12);
    const v = rng();
    const r = Math.sqrt(-2 * Math.log(u));
    spare = r * Math.sin(2 * Math.PI * v);
    return r * Math.cos(2 * Math.PI * v);
  };
}

/** 連立一次方程式 Ax=b をガウス消去(部分ピボット)で解く。 */
function solveLinear(aIn: number[][], bIn: number[]): number[] {
  const n = bIn.length;
  const a = aIn.map((row, i) => [...row, bIn[i]]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(a[r][col]) > Math.abs(a[piv][col])) piv = r;
    [a[col], a[piv]] = [a[piv], a[col]];
    for (let r = col + 1; r < n; r++) {
      const factor = a[r][col] / a[col][col];
      for (let c = col; c <= n; c++) a[r][c] -= factor * a[col][c];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = a[r][n];
    for (let c = r + 1; c < n; c++) s -= a[r][c] * x[c];
    x[r] = s / a[r][r];
  }
  return x;
}

// ---- 勾配系で共有する1次元目的関数 -----------------------------------------
/** f(x)=(x−1.8)²+0.3 sin(2x)。最小点は x≈2.0、f≈−0.187。 */
export const B10_OBJ = (x: number): number => (x - 1.8) ** 2 + 0.3 * Math.sin(2 * x);
export const B10_OBJ_GRAD = (x: number): number => 2 * (x - 1.8) + 0.6 * Math.cos(2 * x);
export const B10_X0 = -2.5;
const objCurve = (): PlotCurve => curve("f", "目的関数 f(x)", B10_OBJ, -3, 3.4, { labelAt: -2.2 });
const objMarker = { id: "opt", x: 2, state: "settled" as StateColorKey, label: "最小点 x≈2.0" };

/**
 * 1次元反復 xs[0..steps] をフレーム化する共通部。notes[t] はステップtの説明の後半、
 * extraPanels は f の推移パネルに足すパネル(current はステップ番号)。
 */
function scalarFrames(
  title: string, xs: number[], notes: string[], stride = 1,
  extraPanels: (t: number) => PlotPanelFrame[] = () => [],
  finalNote = "",
): PlotFrame[] {
  const fs = xs.map(B10_OBJ);
  const panels = (t: number): PlotPanelFrame[] => [
    panel("f", t, [{ id: "f", label: "f(x)", state: "pivot", values: fs }]),
    ...extraPanels(t),
  ];
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 曲線は f(x)=(x−1.8)²+0.3 sin(2x)、点は現在の x。x₀=${fmt(xs[0], 2)}、f=${fmt(fs[0], 3)}、勾配 g=${fmt(B10_OBJ_GRAD(xs[0]), 3)}。${title}`,
    curves: [objCurve()],
    points: [pt("cur", xs[0], fs[0], "pivot", `x₀=${fmt(xs[0], 2)}`)],
    markers: [objMarker], panels: panels(0),
    readout: ro(["x", fmt(xs[0], 4)], ["f(x)", fmt(fs[0], 4)], ["g", fmt(B10_OBJ_GRAD(xs[0]), 4)]),
  })];
  for (let t = 1; t < xs.length; t++) {
    if (t % stride !== 0 && t !== xs.length - 1) continue;
    frames.push(pf({
      description: `[ステップ${t}] x=${fmt(xs[t - 1], 3)}→${fmt(xs[t], 3)}、f=${fmt(fs[t], 4)}。${notes[t] ?? ""}`,
      curves: [objCurve()],
      points: [
        pt("prev", xs[t - 1], fs[t - 1], "idle"),
        pt("cur", xs[t], fs[t], "pivot", `x=${fmt(xs[t], 2)}`),
      ],
      segments: [{ id: "move", from: [xs[t - 1], fs[t - 1]], to: [xs[t], fs[t]], state: "comparing", dashed: true }],
      markers: [objMarker], panels: panels(t),
      readout: ro(["x", fmt(xs[t], 4)], ["f(x)", fmt(fs[t], 4)], ["g", fmt(B10_OBJ_GRAD(xs[t]), 4)]),
    }));
  }
  const last = xs.length - 1;
  frames.push(pf({
    description: `結論: ${last}ステップで x=${fmt(xs[last], 4)}、f=${fmt(fs[last], 4)}(最小値は約−0.187)。${finalNote}`,
    curves: [objCurve()],
    points: [pt("cur", xs[last], fs[last], "settled", `最終 x=${fmt(xs[last], 2)}`)],
    markers: [objMarker], panels: panels(last),
    readout: ro(["最終 x", fmt(xs[last], 4)], ["最終 f", fmt(fs[last], 4)]),
  }));
  return frames;
}

// ---- Nadam -----------------------------------------------------------------
export const NADAM_LR = 0.18;
export const NADAM_STEPS = 30;
function nadamFrames(): PlotFrame[] {
  const b1 = 0.9, b2 = 0.999, eps = 1e-8;
  let x = B10_X0, m = 0, v = 0;
  const xs = [x], notes: string[] = [""];
  for (let t = 1; t <= NADAM_STEPS; t++) {
    const g = B10_OBJ_GRAD(x);
    m = b1 * m + (1 - b1) * g;
    v = b2 * v + (1 - b2) * g * g;
    const mHat = m / (1 - b1 ** t);
    const vHat = v / (1 - b2 ** t);
    // Nesterov型: 現在の勾配を先読みして混ぜる m̄ = β1·m̂ + (1−β1)·g/(1−β1^t)
    const mBar = b1 * mHat + ((1 - b1) * g) / (1 - b1 ** t);
    x -= (NADAM_LR * mBar) / (Math.sqrt(vHat) + eps);
    xs.push(x);
    notes.push(`g=${fmt(g, 3)}、m̂=${fmt(mHat, 3)} に対し先読みした m̄=${fmt(mBar, 3)} を使う。√v̂=${fmt(Math.sqrt(vHat), 3)}`);
  }
  return scalarFrames(
    `Nadam(α=${NADAM_LR}、β1=${b1}、β2=${b2})はAdamの1次モーメントにNesterovの先読みを入れたもの`,
    xs, notes, 1, () => [],
    "モーメンタムの向きを先読みする分、谷の底付近での行き過ぎを早めに抑えられる",
  );
}

// ---- AdamW -----------------------------------------------------------------
export const ADAMW_LR = 0.18;
export const ADAMW_WD = 0.05;
export const ADAMW_STEPS = 30;
function adamwFrames(): PlotFrame[] {
  const b1 = 0.9, b2 = 0.999, eps = 1e-8;
  let x = B10_X0, m = 0, v = 0;
  const xs = [x], notes: string[] = [""];
  const decays: number[] = [0];
  for (let t = 1; t <= ADAMW_STEPS; t++) {
    const g = B10_OBJ_GRAD(x);
    m = b1 * m + (1 - b1) * g;
    v = b2 * v + (1 - b2) * g * g;
    const mHat = m / (1 - b1 ** t);
    const vHat = v / (1 - b2 ** t);
    const decay = ADAMW_LR * ADAMW_WD * x; // 勾配とは別に引く重み減衰
    x -= decay + (ADAMW_LR * mHat) / (Math.sqrt(vHat) + eps);
    xs.push(x);
    decays.push(decay);
    notes.push(`勾配項の更新 ${fmt((ADAMW_LR * mHat) / (Math.sqrt(vHat) + eps), 3)} とは別に、重み減衰 ${fmt(decay, 4)} を直接引く(AdamのL2正則化と違い適応的学習率で割られない)`);
  }
  return scalarFrames(
    `AdamW(α=${ADAMW_LR}、重み減衰 λ=${ADAMW_WD})は減衰を勾配から切り離して直接引く`,
    xs, notes, 1,
    (t) => [panel("decay", t, [{ id: "d", label: "減衰量 αλx", state: "comparing", values: decays }])],
    "x が正になると減衰は原点向きに働くため、最適点より手前で釣り合いに近づく。減衰が適応的スケーリングで割られないのが要点(減衰量 αλx 自体は学習率に比例する)",
  );
}

// ---- AMSGrad ---------------------------------------------------------------
export const AMSGRAD_LR = 0.18;
export const AMSGRAD_STEPS = 30;
function amsgradFrames(): PlotFrame[] {
  const b1 = 0.9, b2 = 0.999, eps = 1e-8;
  let x = B10_X0, m = 0, v = 0, vMax = 0;
  const xs = [x], notes: string[] = [""];
  const denoms: number[] = [0];
  for (let t = 1; t <= AMSGRAD_STEPS; t++) {
    const g = B10_OBJ_GRAD(x);
    m = b1 * m + (1 - b1) * g;
    v = b2 * v + (1 - b2) * g * g;
    vMax = Math.max(vMax, v); // 過去最大を保持し、分母が小さくならないようにする
    const mHat = m / (1 - b1 ** t);
    const denom = Math.sqrt(vMax / (1 - b2 ** t));
    x -= (AMSGRAD_LR * mHat) / (denom + eps);
    xs.push(x);
    denoms.push(denom);
    notes.push(`g=${fmt(g, 3)}、v=${fmt(v, 4)}、保持する最大値 v_max=${fmt(vMax, 4)}、分母=${fmt(denom, 3)}(Adamなら現在の v で割るため分母はこれ以下になる)`);
  }
  return scalarFrames(
    `AMSGrad(α=${AMSGRAD_LR})は2次モーメントの過去最大を保持し、Adamと比べた実効学習率の上昇を抑える`,
    xs, notes, 1,
    (t) => [panel("denom", t, [{ id: "d", label: "分母 √(v_max/(1−β2^t))", state: "comparing", values: denoms }])],
    "v_max は減らないため分母はAdamほど縮まない。ただしバイアス補正の分が進むにつれて分母自体は小さくなり得る(このデモでも単調減少)",
  );
}

// ---- AdaDelta --------------------------------------------------------------
export const ADADELTA_RHO = 0.95;
export const ADADELTA_EPS = 1e-3;
export const ADADELTA_STEPS = 80;
function adadeltaFrames(): PlotFrame[] {
  let x = B10_X0, eg = 0, edx = 0;
  const xs = [x], notes: string[] = [""];
  const steps: number[] = [0];
  for (let t = 1; t <= ADADELTA_STEPS; t++) {
    const g = B10_OBJ_GRAD(x);
    eg = ADADELTA_RHO * eg + (1 - ADADELTA_RHO) * g * g;
    const rmsDx = Math.sqrt(edx + ADADELTA_EPS); // 更新前の蓄積が歩幅を決める
    const dx = -(rmsDx / Math.sqrt(eg + ADADELTA_EPS)) * g;
    edx = ADADELTA_RHO * edx + (1 - ADADELTA_RHO) * dx * dx;
    x += dx;
    xs.push(x);
    steps.push(Math.abs(dx));
    notes.push(`学習率の指定なし。RMS[Δx]=${fmt(rmsDx, 3)}、RMS[g]=${fmt(Math.sqrt(eg + ADADELTA_EPS), 3)} の比で歩幅 ${fmt(Math.abs(dx), 3)} が決まる`);
  }
  return scalarFrames(
    `AdaDelta(ρ=${ADADELTA_RHO}、ε=${ADADELTA_EPS}はデモ用に大きめ)は更新量と勾配のRMS比で歩幅を決め、学習率を持たない`,
    xs, notes, 2,
    (t) => [panel("step", t, [{ id: "s", label: "歩幅 |Δx|", state: "comparing", values: steps }])],
    "歩幅は更新量と勾配のRMS比で決まり、このデモでは序盤ほぼ一定のまま、底に近づくにつれて自然に縮む",
  );
}

// ---- Lookahead -------------------------------------------------------------
export const LOOKAHEAD_LR = 0.15;
export const LOOKAHEAD_K = 5;
export const LOOKAHEAD_ALPHA = 0.5;
export const LOOKAHEAD_ROUNDS = 10;
function lookaheadFrames(): PlotFrame[] {
  let slow = B10_X0;
  const slowFs: number[] = [B10_OBJ(slow)];
  type Rec = { round: number; inner: number; slow: number; fast: number; synced: boolean };
  const recs: Rec[] = [];
  for (let r = 1; r <= LOOKAHEAD_ROUNDS; r++) {
    let fast = slow;
    for (let i = 1; i <= LOOKAHEAD_K; i++) {
      fast -= LOOKAHEAD_LR * B10_OBJ_GRAD(fast);
      recs.push({ round: r, inner: i, slow, fast, synced: false });
      slowFs.push(B10_OBJ(slow));
    }
    slow += LOOKAHEAD_ALPHA * (fast - slow); // 同期: 速い重みの方へ α だけ寄せる
    recs.push({ round: r, inner: LOOKAHEAD_K, slow, fast, synced: true });
    slowFs.push(B10_OBJ(slow));
  }
  const total = slowFs.length - 1;
  const panels = (t: number): PlotPanelFrame[] => [
    panel("slowf", t, [{ id: "s", label: "f(遅い重み)", state: "pivot", values: slowFs }]),
  ];
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 曲線は f(x)、遅い重みと速い重みはともに x₀=${fmt(B10_X0, 2)}。速い重みが勾配降下(α=${LOOKAHEAD_LR})を k=${LOOKAHEAD_K} 歩進み、遅い重みがその方向へ ${LOOKAHEAD_ALPHA} だけ寄る同期を繰り返す`,
    curves: [objCurve()],
    points: [pt("slow", B10_X0, B10_OBJ(B10_X0), "pivot", "遅い=速い")],
    markers: [objMarker], panels: panels(0),
    readout: ro(["遅い x", fmt(B10_X0, 4)], ["f", fmt(B10_OBJ(B10_X0), 4)]),
  })];
  recs.forEach((rec, i) => {
    const t = i + 1;
    frames.push(pf({
      description: rec.synced
        ? `[ラウンド${rec.round} 同期] 速い重み x=${fmt(rec.fast, 3)} の方へ遅い重みを ${LOOKAHEAD_ALPHA} 寄せて x=${fmt(rec.slow, 3)}、f=${fmt(B10_OBJ(rec.slow), 4)}。速い重みはここへ戻して再出発する`
        : `[ラウンド${rec.round} 内側${rec.inner}/${LOOKAHEAD_K}] 速い重みが勾配降下で x=${fmt(rec.fast, 3)}、f=${fmt(B10_OBJ(rec.fast), 4)}。遅い重み x=${fmt(rec.slow, 3)} は同期まで動かない`,
      curves: [objCurve()],
      points: [
        pt("slow", rec.slow, B10_OBJ(rec.slow), rec.synced ? "settled" : "pivot", `遅い ${fmt(rec.slow, 2)}`),
        pt("fast", rec.fast, B10_OBJ(rec.fast), "comparing", `速い ${fmt(rec.fast, 2)}`),
      ],
      segments: [{ id: "gap", from: [rec.slow, B10_OBJ(rec.slow)], to: [rec.fast, B10_OBJ(rec.fast)], state: "comparing", dashed: true }],
      markers: [objMarker], panels: panels(t),
      readout: ro(["遅い x", fmt(rec.slow, 4)], ["速い x", fmt(rec.fast, 4)], ["f(遅い)", fmt(B10_OBJ(rec.slow), 4)]),
    }));
  });
  frames.push(pf({
    description: `結論: ${LOOKAHEAD_ROUNDS}ラウンド(内側は計${LOOKAHEAD_ROUNDS * LOOKAHEAD_K}歩)で遅い重み x=${fmt(slow, 4)}、f=${fmt(B10_OBJ(slow), 4)}。先へ進んだ速い重みの方向だけを割合で取り込むため、振動の影響が弱まり先読みとして働く場合がある`,
    curves: [objCurve()],
    points: [pt("slow", slow, B10_OBJ(slow), "settled", `最終 x=${fmt(slow, 2)}`)],
    markers: [objMarker], panels: panels(total),
    readout: ro(["最終 x", fmt(slow, 4)], ["最終 f", fmt(B10_OBJ(slow), 4)]),
  }));
  return frames;
}

// ---- 2次元軌跡の共通部 -----------------------------------------------------
type Vec2 = [number, number];
/**
 * 平面上の軌跡 path[0..n] をフレーム化する。notes[i] は path[i] へ移るステップの説明、
 * panelsAt(i) は i 番目の点に対応する推移パネル。optimum は settled の目印点。
 */
function pathSegments(path: Vec2[], upto: number) {
  // 軌跡は x が単調とは限らないので、関数曲線(curves)ではなく線分(segments)で描く
  return path.slice(1, upto + 1).map((p, i) => ({
    id: `path-${i}`, from: path[i], to: p, state: "pivot" as const,
  }));
}
function trajFrames(
  intro: string, path: Vec2[], notes: string[], optimum: Vec2, optLabel: string,
  panelsAt: (i: number) => PlotPanelFrame[], finalNote: string,
  trialPoints: (Vec2 | null)[] = [],
): PlotFrame[] {
  const frames: PlotFrame[] = [pf({
    description: intro,
    points: [
      pt("cur", path[0][0], path[0][1], "pivot", `開始 (${fmt(path[0][0], 2)}, ${fmt(path[0][1], 2)})`),
      pt("opt", optimum[0], optimum[1], "settled", optLabel),
    ],
    panels: panelsAt(0),
    readout: ro(["x", fmt(path[0][0], 4)], ["y", fmt(path[0][1], 4)]),
  })];
  for (let i = 1; i < path.length; i++) {
    const trial = trialPoints[i] ?? null;
    frames.push(pf({
      description: `[反復${i}] (${fmt(path[i - 1][0], 3)}, ${fmt(path[i - 1][1], 3)})→(${fmt(path[i][0], 3)}, ${fmt(path[i][1], 3)})。${notes[i] ?? ""}`,
      segments: pathSegments(path, i),
      points: [
        pt("opt", optimum[0], optimum[1], "settled", optLabel),
        ...(trial ? [pt("trial", trial[0], trial[1], "swapping", "却下した試行点")] : []),
        pt("cur", path[i][0], path[i][1], "pivot", `現在 (${fmt(path[i][0], 2)}, ${fmt(path[i][1], 2)})`),
      ],
      panels: panelsAt(i),
      readout: ro(["x", fmt(path[i][0], 4)], ["y", fmt(path[i][1], 4)]),
    }));
  }
  const last = path[path.length - 1];
  frames.push(pf({
    description: `結論: ${path.length - 1}反復で (${fmt(last[0], 4)}, ${fmt(last[1], 4)}) に到達。${finalNote}`,
    segments: pathSegments(path, path.length - 1),
    points: [
      pt("opt", optimum[0], optimum[1], "settled", optLabel),
      pt("cur", last[0], last[1], "settled", `最終 (${fmt(last[0], 2)}, ${fmt(last[1], 2)})`),
    ],
    panels: panelsAt(path.length - 1),
    readout: ro(["最終 x", fmt(last[0], 4)], ["最終 y", fmt(last[1], 4)]),
  }));
  return frames;
}

const rosen = (p: Vec2): number => (1 - p[0]) ** 2 + 100 * (p[1] - p[0] ** 2) ** 2;
const rosenGrad = (p: Vec2): Vec2 => [
  -2 * (1 - p[0]) - 400 * p[0] * (p[1] - p[0] ** 2),
  200 * (p[1] - p[0] ** 2),
];
const dot2 = (a: Vec2, b: Vec2): number => a[0] * b[0] + a[1] * b[1];

// ---- L-BFGS ----------------------------------------------------------------
export const LBFGS_START: Vec2 = [-1, 1];
export const LBFGS_MEMORY = 5;
function lbfgsFrames(): PlotFrame[] {
  let p: Vec2 = [...LBFGS_START];
  let g = rosenGrad(p);
  const S: Vec2[] = [], Y: Vec2[] = [];
  const path: Vec2[] = [[...p]], notes: string[] = [""], fs: number[] = [rosen(p)];
  for (let it = 0; it < 60 && rosen(p) > 1e-10; it++) {
    const histUsed = S.length; // 方向を作る時点で使える履歴の組数
    // two-loop recursion: 履歴 (s,y) から逆ヘッセ近似と勾配の積 H·g を作る
    let q: Vec2 = [...g];
    const alphas: number[] = [];
    for (let i = S.length - 1; i >= 0; i--) {
      const rho = 1 / dot2(Y[i], S[i]);
      const a = rho * dot2(S[i], q);
      alphas[i] = a;
      q = [q[0] - a * Y[i][0], q[1] - a * Y[i][1]];
    }
    const gamma = S.length > 0
      ? dot2(S[S.length - 1], Y[S.length - 1]) / dot2(Y[S.length - 1], Y[S.length - 1])
      : 0.001;
    let r: Vec2 = [gamma * q[0], gamma * q[1]];
    for (let i = 0; i < S.length; i++) {
      const rho = 1 / dot2(Y[i], S[i]);
      const beta = rho * dot2(Y[i], r);
      r = [r[0] + S[i][0] * (alphas[i] - beta), r[1] + S[i][1] * (alphas[i] - beta)];
    }
    const d: Vec2 = [-r[0], -r[1]];
    let step = 1;
    const f0 = rosen(p);
    while (rosen([p[0] + step * d[0], p[1] + step * d[1]]) > f0 + 1e-4 * step * dot2(g, d) && step > 1e-10) {
      step *= 0.5;
    }
    const np: Vec2 = [p[0] + step * d[0], p[1] + step * d[1]];
    const ng = rosenGrad(np);
    S.push([np[0] - p[0], np[1] - p[1]]);
    Y.push([ng[0] - g[0], ng[1] - g[1]]);
    if (S.length > LBFGS_MEMORY) { S.shift(); Y.shift(); }
    notes.push(`${histUsed === 0 ? "履歴がまだ無いため最急降下方向" : `履歴${histUsed}組の two-loop recursion`} で方向を作り、直線探索の歩幅 ${fmt(step, 3)}。f=${fmt(rosen(np), 5)}、|g|=${fmt(Math.hypot(...ng), 3)}`);
    p = np; g = ng;
    path.push([...p]); fs.push(rosen(p));
  }
  return trajFrames(
    `初期状態: Rosenbrock関数 f=(1−x)²+100(y−x²)² の平面上の軌跡。開始 (${LBFGS_START[0]}, ${LBFGS_START[1]})、f=${fmt(fs[0], 3)}。L-BFGSは直近${LBFGS_MEMORY}組の (s,y) だけから逆ヘッセ行列の近似を再構成する`,
    path, notes, [1, 1], "最適 (1, 1)",
    (i) => [panel("f", i, [{ id: "f", label: "f(対数)", state: "pivot", values: fs }])],
    `f=${fmt(fs[fs.length - 1], 6)}。行列を持たず履歴${LBFGS_MEMORY}組で済むため、変数が多い問題でもメモリ O(mn) で準ニュートン方向が使える`,
  );
}

// ---- Gauss-Newton / Levenberg-Marquardt ------------------------------------
/** 当てはめるモデル y=a·exp(bx)。真の値は a=2、b=−0.7 に小さな誤差を加えたデータ。 */
export const FIT_DATA: readonly (readonly [number, number])[] = [
  [0, 2.0], [0.5, 1.4397], [1, 0.9731], [1.5, 0.72], [2, 0.4832], [2.5, 0.3576], [3, 0.2449],
];
export const FIT_START: Vec2 = [0.5, 0.3];
function fitFrames(useDamping: boolean): PlotFrame[] {
  let [a, b] = FIT_START;
  let lambda = 0.5;
  const cost = (aa: number, bb: number): number =>
    FIT_DATA.reduce((s, [x, y]) => s + (aa * Math.exp(bb * x) - y) ** 2, 0);
  const path: Vec2[] = [[a, b]], notes: string[] = [""], costs: number[] = [cost(a, b)];
  const lambdas: number[] = [lambda];
  for (let it = 0; it < 15; it++) {
    // ヤコビ行列 J と残差 r から正規方程式 (JᵀJ + λI)δ = −Jᵀr を解く
    let jtj00 = 0, jtj01 = 0, jtj11 = 0, jtr0 = 0, jtr1 = 0;
    for (const [x, y] of FIT_DATA) {
      const e = Math.exp(b * x);
      const j0 = e, j1 = a * x * e, r = a * e - y;
      jtj00 += j0 * j0; jtj01 += j0 * j1; jtj11 += j1 * j1;
      jtr0 += j0 * r; jtr1 += j1 * r;
    }
    let accepted = false;
    let note = "";
    for (let trial = 0; trial < 30 && !accepted; trial++) {
      const lam = useDamping ? lambda : 0;
      const [da, db] = solveLinear(
        [[jtj00 + lam, jtj01], [jtj01, jtj11 + lam]], [-jtr0, -jtr1],
      );
      const na = a + da, nb = b + db;
      if (!useDamping || cost(na, nb) < cost(a, b)) {
        note = useDamping
          ? `λ=${fmt(lambda, 4)} で解いた δ=(${fmt(da, 3)}, ${fmt(db, 3)}) が残差二乗和を ${fmt(cost(a, b), 4)}→${fmt(cost(na, nb), 5)} に下げたので受理し、λを1/3に`
          : `残差を線形化した正規方程式の解 δ=(${fmt(da, 3)}, ${fmt(db, 3)}) をそのまま適用。残差二乗和 ${fmt(cost(a, b), 4)}→${fmt(cost(na, nb), 5)}`;
        a = na; b = nb;
        if (useDamping) lambda = Math.max(lambda / 3, 1e-9);
        accepted = true;
      } else {
        lambda *= 5;
        note = `試行が悪化したので λ を5倍にして解き直す`;
      }
    }
    if (!accepted) break;
    path.push([a, b]); notes.push(note); costs.push(cost(a, b)); lambdas.push(lambda);
    if (costs[costs.length - 2] - costs[costs.length - 1] < 1e-12) break;
  }
  const name = useDamping ? "Levenberg-Marquardt法" : "Gauss-Newton法";
  return trajFrames(
    `初期状態: モデル y=a·exp(bx) を7点のデータ(真の a=2、b=−0.7)に当てはめる。横軸 a、縦軸 b の平面上の軌跡で、開始 (a,b)=(${FIT_START[0]}, ${FIT_START[1]})、残差二乗和=${fmt(costs[0], 3)}。${name}は${useDamping ? "(JᵀJ+λI)δ=−Jᵀr と減衰 λ で歩幅を調整する" : "JᵀJδ=−Jᵀr を毎回そのまま解く"}`,
    path, notes, [2, -0.7], "真の値 (2, −0.7)",
    (i) => useDamping
      ? [
          panel("cost", i, [{ id: "c", label: "残差二乗和(対数)", state: "pivot", values: costs }]),
          panel("lambda", i, [{ id: "l", label: "減衰 λ(対数)", state: "comparing", values: lambdas }]),
        ]
      : [panel("cost", i, [{ id: "c", label: "残差二乗和(対数)", state: "pivot", values: costs }])],
    `残差二乗和=${fmt(costs[costs.length - 1], 6)}。${useDamping
      ? "λ が大きいと勾配降下寄りの小さい歩幅、小さいとGauss-Newton寄りの大きい歩幅になり、悪化したら λ を上げてやり直せる"
      : "残差が小さい問題では二乗和のヘッセ行列の近似 JᵀJ がよく効き、数反復で収束する。ただし歩幅の調整が無く、初期値が悪いと発散しうる"}`,
  );
}
const gaussNewtonFrames = (): PlotFrame[] => fitFrames(false);
const levenbergMarquardtFrames = (): PlotFrame[] => fitFrames(true);

// ---- 信頼領域法(dogleg) ---------------------------------------------------
export const DOGLEG_START: Vec2 = [-1, 1];
export const DOGLEG_DELTA0 = 0.5;
function doglegFrames(): PlotFrame[] {
  let p: Vec2 = [...DOGLEG_START];
  let delta = DOGLEG_DELTA0;
  const path: Vec2[] = [[...p]], notes: string[] = [""], fs: number[] = [rosen(p)];
  const deltas: number[] = [delta];
  const trials: (Vec2 | null)[] = [null];
  for (let it = 0; it < 30 && rosen(p) > 1e-10; it++) {
    const g = rosenGrad(p);
    const B: [[number, number], [number, number]] = [
      [2 - 400 * (p[1] - 3 * p[0] ** 2), -400 * p[0]],
      [-400 * p[0], 200],
    ];
    const det = B[0][0] * B[1][1] - B[0][1] ** 2;
    const pn: Vec2 | null = det > 0
      ? [(-g[0] * B[1][1] + g[1] * B[0][1]) / det, (-B[0][0] * g[1] + B[1][0] * g[0]) / det]
      : null;
    const gn = Math.hypot(...g);
    const gBg = dot2(g, [B[0][0] * g[0] + B[0][1] * g[1], B[1][0] * g[0] + B[1][1] * g[1]]);
    const tau = gBg <= 0 ? 1 : Math.min(1, gn ** 3 / (delta * gBg));
    const pc: Vec2 = [(-tau * delta * g[0]) / gn, (-tau * delta * g[1]) / gn];
    let step: Vec2, kind: string;
    if (pn && Math.hypot(...pn) <= delta) { step = pn; kind = "ニュートン点が信頼領域内"; }
    else if (Math.hypot(...pc) >= delta - 1e-12) { step = pc; kind = "Cauchy点(最急降下方向の境界)"; }
    else if (pn) {
      const d: Vec2 = [pn[0] - pc[0], pn[1] - pc[1]];
      const A = dot2(d, d), Bc = 2 * dot2(pc, d), C = dot2(pc, pc) - delta ** 2;
      const t = (-Bc + Math.sqrt(Bc * Bc - 4 * A * C)) / (2 * A);
      step = [pc[0] + t * d[0], pc[1] + t * d[1]];
      kind = "dogleg(折れ線が境界と交わる点)";
    } else { step = pc; kind = "Cauchy点"; }
    const pred = -(dot2(g, step) + 0.5 * dot2(step, [
      B[0][0] * step[0] + B[0][1] * step[1], B[1][0] * step[0] + B[1][1] * step[1],
    ]));
    const trial: Vec2 = [p[0] + step[0], p[1] + step[1]];
    const rho = (rosen(p) - rosen(trial)) / pred;
    const accepted = rho > 0.1;
    notes.push(`${kind}を選び半径 Δ=${fmt(delta, 3)}。予測減少に対する実際の比 ρ=${fmt(rho, 3)} で${accepted ? "受理" : "却下して Δ を半分に"}。f=${fmt(rosen(accepted ? trial : p), 5)}`);
    trials.push(accepted ? null : trial);
    if (accepted) p = trial;
    if (rho > 0.75 && Math.hypot(...step) > 0.9 * delta) delta *= 2;
    else if (rho < 0.25) delta *= 0.5;
    path.push([...p]); fs.push(rosen(p)); deltas.push(delta);
  }
  return trajFrames(
    `初期状態: Rosenbrock関数の平面上の軌跡。開始 (${DOGLEG_START[0]}, ${DOGLEG_START[1]})、信頼領域の半径 Δ=${DOGLEG_DELTA0}。二次モデルを半径 Δ の円の中で最小化する近似解を、Cauchy点からニュートン点への折れ線(dogleg)で作る`,
    path, notes, [1, 1], "最適 (1, 1)",
    (i) => [
      panel("f", i, [{ id: "f", label: "f(対数)", state: "pivot", values: fs }]),
      panel("delta", i, [{ id: "d", label: "信頼半径 Δ", state: "comparing", values: deltas }]),
    ],
    `f=${fmt(fs[fs.length - 1], 6)}。モデルの予測が当たる間は Δ を広げて大きく進み、外れたら却下して Δ を縮めるため、直線探索なしで歩幅が自動調整される`,
    trials,
  );
}

// ---- Armijo条件のバックトラッキング ----------------------------------------
export const ARMIJO_X0 = 0;
export const ARMIJO_C = 1e-4;
export const ARMIJO_ALPHA0 = 0.25;
function armijoFrames(): PlotFrame[] {
  // f(x)=(x−2)^4、x0=0、降下方向 d=−f'(0)=32。φ(α)=f(x0+αd)
  const f = (x: number): number => (x - 2) ** 4;
  const phi = (alpha: number): number => f(ARMIJO_X0 + alpha * 32);
  const phi0 = phi(0);
  const slope = -32 * 32; // φ'(0)=f'(0)·d
  const trials: { alpha: number; ok: boolean }[] = [];
  let alpha = ARMIJO_ALPHA0;
  for (;;) {
    const ok = phi(alpha) <= phi0 + ARMIJO_C * alpha * slope;
    trials.push({ alpha, ok });
    if (ok) break;
    alpha *= 0.5;
  }
  const rhs = (a: number): number => phi0 + ARMIJO_C * a * slope;
  const curves = (): PlotCurve[] => [
    curve("phi", "φ(α)=f(x+αd)", (a) => Math.min(phi(a), 24), 0, 0.3, { labelAt: 0.22 }),
    lineCurve("rhs", "十分減少の上限 φ(0)+cαφ′(0)", [[0, rhs(0)], [0.3, rhs(0.3)]],
      { state: "comparing", labelAt: 0.05 }),
  ];
  const alphas = trials.map((t) => t.alpha);
  const panels = (t: number): PlotPanelFrame[] => [
    panel("alpha", t, [{ id: "a", label: "試行 α", state: "comparing", values: [ARMIJO_ALPHA0, ...alphas] }]),
  ];
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 横軸は歩幅 α、曲線は φ(α)=f(x₀+αd)(f=(x−2)^4、x₀=0、d=−f′(0)=32)。直線は十分減少条件の上限 φ(0)+cαφ′(0)(c=${ARMIJO_C})で、φ がこの直線以下になる α を α=0.25 から半分ずつ探す`,
    curves: curves(),
    points: [pt("start", 0, phi0, "pivot", `φ(0)=${fmt(phi0, 1)}`)],
    panels: panels(0),
    readout: ro(["φ(0)", fmt(phi0, 4)], ["φ′(0)", fmt(slope, 1)]),
  })];
  trials.forEach((trial, i) => {
    frames.push(pf({
      description: `[試行${i + 1}] α=${fmt(trial.alpha, 5)}: φ(α)=${fmt(phi(trial.alpha), 4)}、上限=${fmt(rhs(trial.alpha), 4)}。${trial.ok
        ? `条件を満たすので受理。新しい x=${fmt(ARMIJO_X0 + trial.alpha * 32, 3)}`
        : "φ が上限より上(減少が不十分)なので α を半分にして再試行"}`,
      curves: curves(),
      points: [
        pt("trial", trial.alpha, Math.min(phi(trial.alpha), 24), trial.ok ? "settled" : "swapping",
          `α=${fmt(trial.alpha, 4)}`),
        pt("bound", trial.alpha, rhs(trial.alpha), "comparing", "上限"),
      ],
      segments: [{
        id: "gap", from: [trial.alpha, Math.min(phi(trial.alpha), 24)],
        to: [trial.alpha, rhs(trial.alpha)], state: trial.ok ? "settled" : "swapping", dashed: true,
      }],
      panels: panels(i + 1),
      readout: ro(["α", fmt(trial.alpha, 6)], ["φ(α)", fmt(phi(trial.alpha), 4)], ["上限", fmt(rhs(trial.alpha), 4)]),
    }));
  });
  const accepted = trials[trials.length - 1].alpha;
  frames.push(pf({
    description: `結論: ${trials.length}回の試行で α=${fmt(accepted, 5)} を受理し x=${fmt(ARMIJO_X0 + accepted * 32, 3)}、f=${fmt(phi(accepted), 4)}。最小化まで解かず「十分下がった」時点で止めるのがバックトラッキングの安さ`,
    curves: curves(),
    points: [pt("trial", accepted, phi(accepted), "settled", `受理 α=${fmt(accepted, 4)}`)],
    panels: panels(trials.length),
    readout: ro(["受理 α", fmt(accepted, 6)], ["新しい x", fmt(ARMIJO_X0 + accepted * 32, 4)], ["f", fmt(phi(accepted), 4)]),
  }));
  return frames;
}

// ---- Barzilai-Borwein法 ----------------------------------------------------
export const BB_START: Vec2 = [1.8, 0.7];
function bbFrames(): PlotFrame[] {
  // f(x,y)=½(x²+6y²)。等高線が横に細長い楕円(谷)で、固定歩幅では
  // 小さいと x 方向に遅く、大きいと y 方向に振動する。BB法は歩幅 α だけを適応させる。
  const f = (p: Vec2): number => 0.5 * (p[0] ** 2 + 6 * p[1] ** 2);
  const grad = (p: Vec2): Vec2 => [p[0], 6 * p[1]];
  // 等高線 f=c は楕円 x²+6y²=2c。上半分と下半分を faint な曲線で描く。
  const contours = (): PlotCurve[] =>
    [0.1, 0.5, 1.5, 3].flatMap((c) => {
      const rx = Math.sqrt(2 * c);
      const upper = (x: number): number =>
        Math.sqrt(Math.max(0, (2 * c - x * x) / 6));
      const lo = Math.max(-rx, -0.35);
      const hi = Math.min(rx, 2.05);
      return [
        curve(`contour${c}u`, c === 1.5 ? "等高線 f=1.5" : "",
          upper, lo, hi, { tone: "faint", ...(c === 1.5 ? { labelAt: 1.55 } : {}) }),
        curve(`contour${c}l`, "", (x) => -upper(x), lo, hi, { tone: "faint" }),
      ];
    });
  let p: Vec2 = [...BB_START];
  let g = grad(p);
  let alpha = 0.08;
  const path: Vec2[] = [[...p]];
  const fs: number[] = [f(p)];
  const alphas: number[] = [alpha];
  type Step = { s: Vec2; yv: Vec2; usedAlpha: number; nextAlpha: number };
  const steps: Step[] = [];
  for (let it = 0; it < 30 && Math.hypot(...g) > 0.01; it++) {
    const np: Vec2 = [p[0] - alpha * g[0], p[1] - alpha * g[1]];
    const ng = grad(np);
    const s: Vec2 = [np[0] - p[0], np[1] - p[1]];
    const yv: Vec2 = [ng[0] - g[0], ng[1] - g[1]];
    const sy = dot2(s, yv);
    const nextAlpha = sy > 1e-14 ? clamp(dot2(s, s) / sy, 1e-4, 5) : alpha * 2;
    steps.push({ s, yv, usedAlpha: alpha, nextAlpha });
    p = np; g = ng; alpha = nextAlpha;
    path.push([...p]); fs.push(f(p)); alphas.push(alpha);
  }
  const panels = (i: number): PlotPanelFrame[] => [
    panel("f", i, [{ id: "f", label: "f(対数)", state: "pivot", values: fs }]),
    panel("alpha", i, [{ id: "a", label: "歩幅 α", state: "comparing", values: alphas }]),
  ];
  const frameAt = (
    i: number,
    description: string,
    readout: { label: string; value: string }[],
    final = false,
  ): PlotFrame => {
    const cur = path[i];
    const curGrad = grad(cur);
    // 次の一歩 -αg を破線で示す(最終フレームでは出さない)
    const nextStep: Vec2 = [cur[0] - alphas[i] * curGrad[0], cur[1] - alphas[i] * curGrad[1]];
    return pf({
      description,
      curves: contours(),
      segments: [
        ...pathSegments(path, i),
        ...(final
          ? []
          : [{
              id: "next-step", from: cur, to: nextStep,
              state: "comparing" as const, dashed: true,
            }]),
      ],
      points: [
        ...path.slice(0, i).map((q, k) => pt(`past${k}`, q[0], q[1], "idle")),
        pt("start", path[0][0], path[0][1], "idle", i === 0 ? undefined : "開始"),
        pt("opt", 0, 0, "settled", "最適"),
        pt("cur", cur[0], cur[1], final ? "settled" : "pivot",
          final ? "最終" : i === 0 ? "開始" : "現在"),
      ],
      panels: panels(i),
      readout,
    });
  };
  const frames: PlotFrame[] = [
    frameAt(
      0,
      `初期状態: f=½(x²+6y²) の等高線(横に細長い楕円=谷)と軌跡。開始 (${BB_START[0]}, ${BB_START[1]})、f=${fmt(fs[0], 3)}、初期歩幅 α=${fmt(alphas[0], 3)}。破線が次の一歩 −αg。BB法は直前の移動 s と勾配の変化 y から、ヘッセ行列を (1/α)I とみなす割線条件 (1/α)s≈y で歩幅 α=sᵀs/sᵀy を決める`,
      ro(["x", fmt(path[0][0], 4)], ["y", fmt(path[0][1], 4)],
        ["f", fmt(fs[0], 4)], ["α", fmt(alphas[0], 4)]),
    ),
  ];
  steps.forEach((step, k) => {
    const i = k + 1;
    const ss = dot2(step.s, step.s);
    const sy = dot2(step.s, step.yv);
    frames.push(
      frameAt(
        i,
        `[反復${i}] α=${fmt(step.usedAlpha, 3)} で (${fmt(path[i - 1][0], 3)}, ${fmt(path[i - 1][1], 3)})→(${fmt(path[i][0], 3)}, ${fmt(path[i][1], 3)})、f=${fmt(fs[i], 4)}${fs[i] > fs[i - 1] ? "(一時的に増加。非単調でも次で取り返す)" : ""}。移動 s と勾配変化 y から sᵀs=${fmt(ss, 4)}、sᵀy=${fmt(sy, 4)} なので次の α=sᵀs/sᵀy=${fmt(step.nextAlpha, 3)}(破線がその一歩)`,
        ro(["x", fmt(path[i][0], 4)], ["y", fmt(path[i][1], 4)],
          ["f", fmt(fs[i], 4)], ["次の α", fmt(step.nextAlpha, 4)],
          ["sᵀs", fmt(ss, 4)], ["sᵀy", fmt(sy, 4)]),
      ),
    );
  });
  const last = path.length - 1;
  frames.push(
    frameAt(
      last,
      `結論: ${steps.length}反復で (${path[last][0].toFixed(4)}, ${path[last][1].toFixed(4)})、f=${fs[last].toExponential(2)} に到達。歩幅 α は ${alphas.map((a) => fmt(a, 2)).join("→")} と谷の曲率に合わせて変わった。行列を持たずスカラー1個の歩幅調整だけで進むが、単調性は保証されない`,
      ro(["x", fmt(path[last][0], 4)], ["y", fmt(path[last][1], 4)],
        ["f", fmt(fs[last], 6)], ["α", fmt(alphas[last], 4)]),
      true,
    ),
  );
  return frames;
}

// ---- Basin-hopping ---------------------------------------------------------
export const BASIN_SEED = 17;
export const BASIN_HOPS = 16;
export const BASIN_LANDSCAPE = (x: number): number =>
  0.04 * (x - 7.5) ** 2 - 1.2 * Math.sin(1.7 * x) - 0.5 * Math.sin(4.1 * x);
function basinhoppingFrames(): PlotFrame[] {
  const grad = (x: number): number =>
    0.08 * (x - 7.5) - 2.04 * Math.cos(1.7 * x) - 2.05 * Math.cos(4.1 * x);
  const localMin = (x0: number): number => {
    let x = x0;
    for (let i = 0; i < 200; i++) x = clamp(x - 0.05 * grad(x), 0, 10);
    return x;
  };
  const rng = makeLcg(BASIN_SEED);
  const gauss = makeGauss(BASIN_SEED + 1);
  const temperature = 0.4;
  let current = localMin(1.0);
  const initialCurrent = current;
  let best = current;
  type Rec = { cand: number; accepted: boolean; current: number; best: number };
  const recs: Rec[] = [];
  const bests: number[] = [BASIN_LANDSCAPE(best)];
  const currents: number[] = [BASIN_LANDSCAPE(current)];
  for (let hop = 0; hop < BASIN_HOPS; hop++) {
    const cand = localMin(clamp(current + 1.2 * gauss(), 0, 10));
    const delta = BASIN_LANDSCAPE(cand) - BASIN_LANDSCAPE(current);
    const accepted = delta <= 0 || rng() < Math.exp(-delta / temperature);
    if (accepted) current = cand;
    if (BASIN_LANDSCAPE(cand) < BASIN_LANDSCAPE(best)) best = cand;
    recs.push({ cand, accepted, current, best });
    bests.push(BASIN_LANDSCAPE(best));
    currents.push(BASIN_LANDSCAPE(current));
  }
  const land = (): PlotCurve => curve("f", "地形 f(x)", BASIN_LANDSCAPE, 0, 10, { labelAt: 9 });
  const panels = (t: number): PlotPanelFrame[] => [
    panel("best", t, [
      { id: "b", label: "最良 f", state: "settled", values: bests },
      { id: "c", label: "現在の局所解 f", state: "pivot", values: currents },
    ]),
  ];
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 多峰の地形 f(x) の上で、x=1.0 から局所最小化して得た局所解 x=${fmt(initialCurrent, 3)}、f=${fmt(BASIN_LANDSCAPE(initialCurrent), 3)}。摂動→局所最小化→Metropolis判定(T=${temperature})を繰り返す(シード${BASIN_SEED})`,
    curves: [land()],
    points: [pt("cur", initialCurrent, BASIN_LANDSCAPE(initialCurrent), "pivot", `局所解 ${fmt(initialCurrent, 2)}`)],
    panels: panels(0),
    readout: ro(["現在の x", fmt(initialCurrent, 4)], ["f", fmt(BASIN_LANDSCAPE(initialCurrent), 4)]),
  })];
  recs.forEach((rec, i) => {
    frames.push(pf({
      description: `[ホップ${i + 1}] 摂動して局所最小化すると候補 x=${fmt(rec.cand, 3)}、f=${fmt(BASIN_LANDSCAPE(rec.cand), 3)}。${rec.accepted ? "受理して次の出発点にする" : "却下して元の局所解にとどまる"}。最良は x=${fmt(rec.best, 3)}、f=${fmt(BASIN_LANDSCAPE(rec.best), 3)}`,
      curves: [land()],
      points: [
        pt("best", rec.best, BASIN_LANDSCAPE(rec.best), "settled", `最良 ${fmt(rec.best, 2)}`),
        pt("cand", rec.cand, BASIN_LANDSCAPE(rec.cand), rec.accepted ? "comparing" : "swapping",
          rec.accepted ? "候補(受理)" : "候補(却下)"),
        pt("cur", rec.current, BASIN_LANDSCAPE(rec.current), "pivot", `現在 ${fmt(rec.current, 2)}`),
      ],
      panels: panels(i + 1),
      readout: ro(["候補 x", fmt(rec.cand, 4)], ["候補 f", fmt(BASIN_LANDSCAPE(rec.cand), 4)], ["最良 f", fmt(BASIN_LANDSCAPE(rec.best), 4)]),
    }));
  });
  frames.push(pf({
    description: `結論: ${BASIN_HOPS}ホップで最良 x=${fmt(best, 4)}、f=${fmt(BASIN_LANDSCAPE(best), 4)}。局所最小化の精度と、摂動+確率的受理による盆地の乗り換えを分担させるのが要点`,
    curves: [land()],
    points: [pt("best", best, BASIN_LANDSCAPE(best), "settled", `最良 ${fmt(best, 2)}`)],
    panels: panels(BASIN_HOPS),
    readout: ro(["最良 x", fmt(best, 4)], ["最良 f", fmt(BASIN_LANDSCAPE(best), 4)]),
  }));
  return frames;
}

// ---- MAP-Elites ------------------------------------------------------------
export const MAPELITES_SEED = 29;
export const MAPELITES_BINS = 10;
export const MAPELITES_SAMPLES = 70;
export const MAPELITES_FITNESS = (x: number): number =>
  Math.sin(1.9 * x) + 0.6 * Math.sin(4.3 * x + 1) + 0.15 * x;
function mapElitesFrames(): PlotFrame[] {
  const rng = makeLcg(MAPELITES_SEED);
  const archive: (number | null)[] = new Array<number | null>(MAPELITES_BINS).fill(null);
  type Snap = { archive: (number | null)[]; cand: number; bin: number; replaced: boolean };
  const snaps: Snap[] = [];
  const filled: number[] = [0], bests: number[] = [0];
  for (let s = 1; s <= MAPELITES_SAMPLES; s++) {
    const x = rng() * 10;
    const bin = Math.min(MAPELITES_BINS - 1, Math.floor(x));
    const replaced = archive[bin] === null || MAPELITES_FITNESS(x) > MAPELITES_FITNESS(archive[bin] as number);
    if (replaced) archive[bin] = x;
    if (s % 5 === 0) {
      snaps.push({ archive: [...archive], cand: x, bin, replaced });
      filled.push(archive.filter((v) => v !== null).length);
      bests.push(Math.max(...archive.filter((v): v is number => v !== null).map(MAPELITES_FITNESS)));
    }
  }
  const fit = (): PlotCurve => curve("f", "適応度(参照)", MAPELITES_FITNESS, 0, 10, { tone: "faint", labelAt: 8.8 });
  const panels = (t: number): PlotPanelFrame[] => [
    panel("filled", t, [{ id: "n", label: "埋まったビン数", state: "comparing", values: filled }]),
    panel("best", t, [{ id: "b", label: "最良の適応度", state: "settled", values: bests }]),
  ];
  const elitePoints = (arch: (number | null)[]): PlotPoint[] =>
    arch.flatMap((x, bin) => (x === null ? [] : [pt(`elite${bin}`, x, MAPELITES_FITNESS(x), "settled", `ビン${bin}`)]));
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 横軸は行動記述子(ここでは解 x そのもの)を${MAPELITES_BINS}個のビンに分け、縦軸は適応度。アーカイブは空で、簡易版としてランダムな候補だけを${MAPELITES_SAMPLES}個評価してビンごとに最良の1個だけを残す(本来はアーカイブの解の突然変異でも候補を作る。シード${MAPELITES_SEED})`,
    curves: [fit()],
    bands: Array.from({ length: MAPELITES_BINS }, (_, bin) => ({
      id: `bin${bin}`, x0: bin, x1: bin + 1, state: "idle" as StateColorKey, label: `${bin}`,
    })),
    panels: panels(0),
    readout: ro(["埋まったビン", "0"], ["候補数", "0"]),
  })];
  snaps.forEach((snap, i) => {
    const n = (i + 1) * 5;
    frames.push(pf({
      description: `[候補${n}個目まで] 直近の候補 x=${fmt(snap.cand, 3)}(ビン${snap.bin}、適応度${fmt(MAPELITES_FITNESS(snap.cand), 3)})は${snap.replaced ? "そのビンのエリートを更新した" : "既存エリートに負けて捨てられた"}。埋まったビンは${filled[i + 1]}/${MAPELITES_BINS}、最良の適応度${fmt(bests[i + 1], 3)}`,
      curves: [fit()],
      points: [
        ...elitePoints(snap.archive),
        pt("cand", snap.cand, MAPELITES_FITNESS(snap.cand), snap.replaced ? "comparing" : "swapping", "直近の候補"),
      ],
      panels: panels(i + 1),
      readout: ro(["埋まったビン", `${filled[i + 1]}/${MAPELITES_BINS}`], ["最良の適応度", fmt(bests[i + 1], 4)]),
    }));
  });
  const finalBest = Math.max(...archive.filter((v): v is number => v !== null).map(MAPELITES_FITNESS));
  frames.push(pf({
    description: `結論: ${MAPELITES_SAMPLES}候補で${filled[filled.length - 1]}/${MAPELITES_BINS}ビンが埋まり、最良の適応度は${fmt(finalBest, 4)}。単一の最適解ではなく「記述子の各領域での最良」を並べた地図が成果物になる`,
    curves: [fit()],
    points: elitePoints(archive),
    panels: panels(snaps.length),
    readout: ro(["埋まったビン", `${filled[filled.length - 1]}/${MAPELITES_BINS}`], ["最良の適応度", fmt(finalBest, 4)]),
  }));
  return frames;
}

// ---- Novelty Search --------------------------------------------------------
export const NOVELTY_SEED = 37;
export const NOVELTY_POP = 12;
export const NOVELTY_GENS = 14;
function noveltyFrames(): PlotFrame[] {
  const rng = makeLcg(NOVELTY_SEED);
  const gauss = makeGauss(NOVELTY_SEED + 1);
  let pop = Array.from({ length: NOVELTY_POP }, () => rng() * 10);
  const initialPop = [...pop];
  const archive: number[] = [];
  const noveltyOf = (x: number, others: number[]): number => {
    const dists = others.map((o) => Math.abs(o - x)).sort((a, b) => a - b);
    const k = Math.min(3, dists.length);
    return dists.slice(0, k).reduce((s, d) => s + d, 0) / k;
  };
  type Snap = { pop: number[]; scores: number[]; archive: number[]; best: number; bestScore: number };
  const snaps: Snap[] = [];
  const archSizes: number[] = [0], meanNov: number[] = [0];
  for (let gen = 1; gen <= NOVELTY_GENS; gen++) {
    const scores = pop.map((x, i) => noveltyOf(x, [...pop.filter((_, j) => j !== i), ...archive]));
    const bestIdx = scores.indexOf(Math.max(...scores));
    if (scores[bestIdx] > 0.8) archive.push(pop[bestIdx]);
    snaps.push({ pop: [...pop], scores, archive: [...archive], best: pop[bestIdx], bestScore: scores[bestIdx] });
    archSizes.push(archive.length);
    meanNov.push(scores.reduce((s, v) => s + v, 0) / scores.length);
    // 新奇性の高い上位半分を親にして突然変異で次世代を作る
    const parents = pop
      .map((x, i) => ({ x, s: scores[i] }))
      .sort((a, b) => b.s - a.s)
      .slice(0, NOVELTY_POP / 2)
      .map((e) => e.x);
    pop = Array.from({ length: NOVELTY_POP }, (_, i) =>
      clamp(parents[i % parents.length] + 0.9 * gauss(), 0, 10));
  }
  const panels = (t: number): PlotPanelFrame[] => [
    panel("arch", t, [{ id: "a", label: "アーカイブの大きさ", state: "settled", values: archSizes }]),
    panel("nov", t, [{ id: "n", label: "平均の新奇性", state: "comparing", values: meanNov }]),
  ];
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 個体${NOVELTY_POP}個が区間[0,10]に散らばる。縦軸は新奇性(自分以外の個体とアーカイブへの近傍3点の平均距離)で、適応度は使わない(シード${NOVELTY_SEED})`,
    points: initialPop.map((x, i) => pt(`p${i}`, x, 0, "pivot")),
    panels: panels(0),
    readout: ro(["個体数", `${NOVELTY_POP}`], ["アーカイブ", "0"]),
  })];
  snaps.forEach((snap, i) => {
    frames.push(pf({
      description: `[世代${i + 1}] 平均の新奇性${fmt(meanNov[i + 1], 3)}。最も新しい個体 x=${fmt(snap.best, 3)}(新奇性${fmt(snap.bestScore, 3)})は${snap.bestScore > 0.8 ? "閾値0.8を超えたためアーカイブへ入った" : "閾値0.8を超えずアーカイブへ入らなかった"}(下段の灰色点、計${snap.archive.length}個)。次世代は新奇性の高い親の突然変異で作る`,
      points: [
        ...snap.archive.map((x, j) => pt(`a${j}`, x, 0, "idle")),
        ...snap.pop.map((x, j) => pt(`p${j}`, x, snap.scores[j], x === snap.best ? "settled" : "comparing")),
      ],
      panels: panels(i + 1),
      readout: ro(["平均の新奇性", fmt(meanNov[i + 1], 4)], ["アーカイブ", `${snap.archive.length}`]),
    }));
  });
  const last = snaps[snaps.length - 1];
  frames.push(pf({
    description: `結論: ${NOVELTY_GENS}世代でアーカイブに${archive.length}個の「珍しい行動」が集まった。目的関数へ直接登らず珍しさだけを追うことで、欺瞞的な局所最適を迂回できる場合がある`,
    points: [
      ...archive.map((x, j) => pt(`a${j}`, x, 0, "settled")),
      ...last.pop.map((x, j) => pt(`p${j}`, x, last.scores[j], "comparing")),
    ],
    panels: panels(NOVELTY_GENS),
    readout: ro(["アーカイブ", `${archive.length}`], ["平均の新奇性", fmt(meanNov[meanNov.length - 1], 4)]),
  }));
  return frames;
}

// ---- バンディット共通 ------------------------------------------------------
export const BANDIT_MEANS: readonly number[] = [0.2, 0.5, 0.8, 0.45];
export const BANDIT_PULLS = 80;

// ---- ε-greedy --------------------------------------------------------------
export const EPSGREEDY_SEED = 43;
export const EPSGREEDY_EPS = 0.1;
function epsilonGreedyFrames(): PlotFrame[] {
  const rng = makeLcg(EPSGREEDY_SEED);
  const counts = [0, 0, 0, 0], sums = [0, 0, 0, 0];
  type Snap = { est: number[]; counts: number[]; reward: number; bestRate: number };
  const snaps: Snap[] = [];
  const rewards: number[] = [0], bestRates: number[] = [0];
  let totalReward = 0;
  for (let t = 1; t <= BANDIT_PULLS; t++) {
    const est = counts.map((c, i) => (c === 0 ? 0 : sums[i] / c));
    const greedy = est.indexOf(Math.max(...est));
    // 最初の4回は各腕を1回ずつ引いて初期推定を作る
    const arm = t <= 4 ? t - 1 : rng() < EPSGREEDY_EPS ? Math.floor(rng() * 4) : greedy;
    const reward = rng() < BANDIT_MEANS[arm] ? 1 : 0;
    counts[arm]++; sums[arm] += reward; totalReward += reward;
    if (t % 5 === 0) {
      snaps.push({
        est: counts.map((c, i) => (c === 0 ? 0 : sums[i] / c)),
        counts: [...counts], reward: totalReward, bestRate: counts[2] / t,
      });
      rewards.push(totalReward);
      bestRates.push(counts[2] / t);
    }
  }
  const panels = (t: number): PlotPanelFrame[] => [
    panel("rew", t, [{ id: "r", label: "累積報酬", state: "settled", values: rewards }]),
    panel("rate", t, [{ id: "b", label: "最良腕(腕2)を引く割合", state: "pivot", values: bestRates }]),
  ];
  const truePoints = (): PlotPoint[] =>
    BANDIT_MEANS.map((m, i) => pt(`true${i}`, i, m, "idle", i === 2 ? "真の平均" : undefined));
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 腕4本(真の平均報酬は灰色点、腕2が0.8で最良)。最初の4回は各腕を1回ずつ引いて初期推定を作り、その後は ε=${EPSGREEDY_EPS} の確率でランダムに探索し、それ以外は推定最大の腕を引く(シード${EPSGREEDY_SEED}、計${BANDIT_PULLS}回)`,
    points: truePoints(),
    panels: panels(0),
    readout: ro(["累積報酬", "0"], ["引いた回数", "0"]),
  })];
  snaps.forEach((snap, i) => {
    frames.push(pf({
      description: `[${(i + 1) * 5}回目まで] 推定値は腕ごとに [${snap.est.map((e) => fmt(e, 2)).join(", ")}]、引いた回数は [${snap.counts.join(", ")}]。累積報酬${snap.reward}、最良腕を引く割合${fmt(snap.bestRate, 2)}`,
      points: [
        ...truePoints(),
        ...snap.est.map((e, arm) => pt(`est${arm}`, arm, e, arm === 2 ? "settled" : "comparing",
          `腕${arm} 推定${fmt(e, 2)}`)),
      ],
      panels: panels(i + 1),
      readout: ro(["累積報酬", `${snap.reward}`], ["腕2の回数", `${snap.counts[2]}`]),
    }));
  });
  const last = snaps[snaps.length - 1];
  frames.push(pf({
    description: `結論: ${BANDIT_PULLS}回で累積報酬${last.reward}、最良腕(腕2)を${last.counts[2]}回引いた。ε の探索が残る分だけ一定割合の損は続くが、推定の誤りで最良腕を二度と試さなくなる事故は防ぎやすくなる`,
    points: [
      ...truePoints(),
      ...last.est.map((e, arm) => pt(`est${arm}`, arm, e, arm === 2 ? "settled" : "comparing", `腕${arm} 推定${fmt(e, 2)}`)),
    ],
    panels: panels(snaps.length),
    readout: ro(["累積報酬", `${last.reward}`], ["腕2の回数", `${last.counts[2]}`]),
  }));
  return frames;
}

// ---- EXP3 ------------------------------------------------------------------
export const EXP3_SEED = 53;
export const EXP3_GAMMA = 0.1;
function exp3Frames(): PlotFrame[] {
  const rng = makeLcg(EXP3_SEED);
  const k = BANDIT_MEANS.length;
  const weights = [1, 1, 1, 1];
  const counts = [0, 0, 0, 0];
  type Snap = { probs: number[]; counts: number[]; reward: number };
  const snaps: Snap[] = [];
  const rewards: number[] = [0], bestProbs: number[] = [0.25];
  let totalReward = 0;
  const probsOf = (): number[] => {
    const sum = weights.reduce((s, w) => s + w, 0);
    return weights.map((w) => (1 - EXP3_GAMMA) * (w / sum) + EXP3_GAMMA / k);
  };
  for (let t = 1; t <= BANDIT_PULLS; t++) {
    const probs = probsOf();
    let u = rng(), arm = 0;
    while (arm < k - 1 && u > probs[arm]) { u -= probs[arm]; arm++; }
    const reward = rng() < BANDIT_MEANS[arm] ? 1 : 0;
    // 重要度重み付け: 引いた腕の報酬を確率で割って推定し、重みを指数更新
    const estimate = reward / probs[arm];
    weights[arm] *= Math.exp((EXP3_GAMMA * estimate) / k);
    counts[arm]++; totalReward += reward;
    if (t % 5 === 0) {
      snaps.push({ probs: probsOf(), counts: [...counts], reward: totalReward });
      rewards.push(totalReward);
      bestProbs.push(probsOf()[2]);
    }
  }
  const panels = (t: number): PlotPanelFrame[] => [
    panel("rew", t, [{ id: "r", label: "累積報酬", state: "settled", values: rewards }]),
    panel("prob", t, [{ id: "p", label: "最良腕(腕2)の確率", state: "pivot", values: bestProbs }]),
  ];
  const probPoints = (probs: number[]): PlotPoint[] =>
    probs.map((p, arm) => pt(`p${arm}`, arm, p, arm === 2 ? "settled" : "comparing", `腕${arm} ${fmt(p, 2)}`));
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 腕4本(腕2の平均0.8が最良)の選択確率は一様0.25。EXP3は敵対的に報酬が変わってもよい設定で、引いた腕だけ観測できる(シード${EXP3_SEED}、γ=${EXP3_GAMMA}、計${BANDIT_PULLS}回)`,
    points: probPoints([0.25, 0.25, 0.25, 0.25]),
    panels: panels(0),
    readout: ro(["累積報酬", "0"], ["腕2の確率", "0.25"]),
  })];
  snaps.forEach((snap, i) => {
    frames.push(pf({
      description: `[${(i + 1) * 5}回目まで] 選択確率は [${snap.probs.map((p) => fmt(p, 2)).join(", ")}]、引いた回数は [${snap.counts.join(", ")}]。累積報酬${snap.reward}。全腕に γ/4=${fmt(EXP3_GAMMA / 4, 3)} の下限が残る`,
      points: probPoints(snap.probs),
      panels: panels(i + 1),
      readout: ro(["累積報酬", `${snap.reward}`], ["腕2の確率", fmt(snap.probs[2], 4)]),
    }));
  });
  const last = snaps[snaps.length - 1];
  frames.push(pf({
    description: `結論: ${BANDIT_PULLS}回で累積報酬${last.reward}、最良腕の確率は${fmt(last.probs[2], 3)}まで上がった。確率の下限と重要度重み付けにより、γ を期間に合わせて選べば報酬の出方が敵対的でも期待リグレットの上限が保証される`,
    points: probPoints(last.probs),
    panels: panels(snaps.length),
    readout: ro(["累積報酬", `${last.reward}`], ["腕2の確率", fmt(last.probs[2], 4)]),
  }));
  return frames;
}

// ---- 乗算重み更新 ----------------------------------------------------------
export const MW_ETA = 1.0;
export const MW_ROUNDS = 24;
export const MW_BASE_LOSSES: readonly number[] = [0.7, 0.2, 0.5, 0.9];
function multiplicativeWeightsFrames(): PlotFrame[] {
  const weights = [1, 1, 1, 1];
  const expertLoss = [0, 0, 0, 0];
  let myLoss = 0;
  type Snap = { probs: number[]; myLoss: number; bestLoss: number };
  const snaps: Snap[] = [];
  const myLosses: number[] = [0], bestLosses: number[] = [0];
  for (let t = 1; t <= MW_ROUNDS; t++) {
    const sum = weights.reduce((s, w) => s + w, 0);
    const probs = weights.map((w) => w / sum);
    const losses = MW_BASE_LOSSES.map((base, i) => clamp(base + 0.1 * Math.sin(t + i * 1.7), 0, 1));
    myLoss += probs.reduce((s, p, i) => s + p * losses[i], 0);
    losses.forEach((l, i) => { expertLoss[i] += l; });
    losses.forEach((l, i) => { weights[i] *= Math.exp(-MW_ETA * l); });
    if (t % 2 === 0) {
      const s2 = weights.reduce((s, w) => s + w, 0);
      snaps.push({ probs: weights.map((w) => w / s2), myLoss, bestLoss: Math.min(...expertLoss) });
      myLosses.push(myLoss);
      bestLosses.push(Math.min(...expertLoss));
    }
  }
  const panels = (t: number): PlotPanelFrame[] => [
    panel("loss", t, [
      { id: "me", label: "自分の累積損失", state: "pivot", values: myLosses },
      { id: "best", label: "最良専門家の累積損失", state: "settled", values: bestLosses },
    ]),
  ];
  const weightPoints = (probs: number[]): PlotPoint[] =>
    probs.map((p, i) => pt(`w${i}`, i, p, i === 1 ? "settled" : "comparing", `専門家${i} ${fmt(p, 2)}`));
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 専門家4人の重みは一様0.25。毎ラウンド全員の損失(専門家1が平均0.2で最良)が分かり、重みを exp(−η·損失)(η=${MW_ETA}。理論的な目安 √(log4/24)≈0.24 より大きく、早く集中するデモ設定)で乗算更新する`,
    points: weightPoints([0.25, 0.25, 0.25, 0.25]),
    panels: panels(0),
    readout: ro(["自分の損失", "0"], ["最良専門家", "0"]),
  })];
  snaps.forEach((snap, i) => {
    frames.push(pf({
      description: `[${(i + 1) * 2}ラウンド目まで] 重みは [${snap.probs.map((p) => fmt(p, 2)).join(", ")}]。累積損失は自分${fmt(snap.myLoss, 2)}、最良専門家${fmt(snap.bestLoss, 2)}で、差は緩やかにしか開かない`,
      points: weightPoints(snap.probs),
      panels: panels(i + 1),
      readout: ro(["自分の損失", fmt(snap.myLoss, 4)], ["最良専門家", fmt(snap.bestLoss, 4)]),
    }));
  });
  const last = snaps[snaps.length - 1];
  frames.push(pf({
    description: `結論: ${MW_ROUNDS}ラウンドで最良専門家の重みは${fmt(last.probs[1], 3)}、累積損失の差は${fmt(last.myLoss - last.bestLoss, 3)}。最良の専門家を事前に知らなくても、η を期間に合わせて選べば差が O(√(T log n)) 程度に収まるのが乗算重みの保証`,
    points: weightPoints(last.probs),
    panels: panels(snaps.length),
    readout: ro(["自分の損失", fmt(last.myLoss, 4)], ["最良専門家", fmt(last.bestLoss, 4)]),
  }));
  return frames;
}

// ---- 鏡像降下法 ------------------------------------------------------------
export const MIRROR_ETA = 0.7;
export const MIRROR_STEPS = 16;
export const MIRROR_C: readonly number[] = [0.1, 0.45, 0.9, 0.65];
function mirrorDescentFrames(): PlotFrame[] {
  // 単体 {x≥0, Σx=1} 上で c·x を最小化。エントロピー鏡像では指数勾配になる
  let x = [0.25, 0.25, 0.25, 0.25];
  const objective = (v: number[]): number => v.reduce((s, xi, i) => s + xi * MIRROR_C[i], 0);
  const xs: number[][] = [[...x]];
  const objectives: number[] = [objective(x)];
  for (let t = 1; t <= MIRROR_STEPS; t++) {
    const scaled = x.map((xi, i) => xi * Math.exp(-MIRROR_ETA * MIRROR_C[i]));
    const sum = scaled.reduce((s, v) => s + v, 0);
    x = scaled.map((v) => v / sum);
    xs.push([...x]);
    objectives.push(objective(x));
  }
  const panels = (t: number): PlotPanelFrame[] => [
    panel("obj", t, [{ id: "o", label: "目的 c·x", state: "pivot", values: objectives }]),
  ];
  const points = (v: number[]): PlotPoint[] =>
    v.map((xi, i) => pt(`x${i}`, i, xi, i === 0 ? "settled" : "comparing", `x${i} ${fmt(xi, 2)}`));
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 確率単体上の点 x=(0.25, 0.25, 0.25, 0.25) で c·x を最小化する(c=[${MIRROR_C.join(", ")}]、最適は頂点 x0=1)。負エントロピーを鏡像に使うと更新は xᵢ∝xᵢ·exp(−ηcᵢ)(η=${MIRROR_ETA})になる`,
    points: points(xs[0]),
    panels: panels(0),
    readout: ro(["c·x", fmt(objectives[0], 4)], ["x0", "0.25"]),
  })];
  for (let t = 1; t <= MIRROR_STEPS; t++) {
    frames.push(pf({
      description: `[ステップ${t}] x=[${xs[t].map((v) => fmt(v, 3)).join(", ")}]、c·x=${fmt(objectives[t], 4)}。和は常に1で、成分が負になることはない(射影が不要)`,
      points: points(xs[t]),
      panels: panels(t),
      readout: ro(["c·x", fmt(objectives[t], 4)], ["x0", fmt(xs[t][0], 4)]),
    }));
  }
  frames.push(pf({
    description: `結論: ${MIRROR_STEPS}ステップで x0=${fmt(xs[MIRROR_STEPS][0], 4)}、c·x=${fmt(objectives[MIRROR_STEPS], 4)}(最適値0.1)。制約の形に合った鏡像を選ぶと、ユークリッド射影より自然に制約内を動ける`,
    points: points(xs[MIRROR_STEPS]),
    panels: panels(MIRROR_STEPS),
    readout: ro(["c·x", fmt(objectives[MIRROR_STEPS], 4)], ["x0", fmt(xs[MIRROR_STEPS][0], 4)]),
  }));
  return frames;
}

// ---- ガウス過程回帰 --------------------------------------------------------
export const GP_TRAIN_X: readonly number[] = [0, 1, 2, 3, 4, 5];
export const GP_TRAIN_Y: readonly number[] = GP_TRAIN_X.map((x) => Math.sin(1.3 * x) + 0.2 * x);
export const GP_LENGTH = 1.0;
export const GP_NOISE = 0.05;
/** RBFカーネルで事後平均と標準偏差を格子点ごとに返す。 */
function gpPosterior(
  trainX: number[], trainY: number[], grid: number[],
): { mu: number[]; sigma: number[] } {
  const kernel = (a: number, b: number): number =>
    Math.exp(-((a - b) ** 2) / (2 * GP_LENGTH ** 2));
  if (trainX.length === 0) {
    return { mu: grid.map(() => 0), sigma: grid.map(() => 1) };
  }
  const kMat = trainX.map((xi, i) =>
    trainX.map((xj, j) => kernel(xi, xj) + (i === j ? GP_NOISE ** 2 : 0)));
  const alpha = solveLinear(kMat, [...trainY]);
  const mu = grid.map((x) => trainX.reduce((s, xi, i) => s + kernel(x, xi) * alpha[i], 0));
  const sigma = grid.map((x) => {
    const kStar = trainX.map((xi) => kernel(x, xi));
    const solved = solveLinear(kMat, kStar);
    const variance = 1 - kStar.reduce((s, v, i) => s + v * solved[i], 0);
    return Math.sqrt(Math.max(variance, 0));
  });
  return { mu, sigma };
}
function gpFrames(): PlotFrame[] {
  const grid = Array.from({ length: 81 }, (_, i) => -0.5 + (6 * i) / 80);
  const probeIdx = grid.findIndex((x) => x >= 2.5);
  const sigmas: number[] = [];
  const frames: PlotFrame[] = [];
  for (let n = 0; n <= GP_TRAIN_X.length; n++) {
    const trainX = GP_TRAIN_X.slice(0, n);
    const trainY = GP_TRAIN_Y.slice(0, n);
    const { mu, sigma } = gpPosterior([...trainX], [...trainY], grid);
    sigmas.push(sigma[probeIdx]);
    frames.push(pf({
      description: n === 0
        ? `初期状態: 観測なしの事前分布。平均0、標準偏差1(RBFカーネル、長さスケール${GP_LENGTH})で、帯は μ±2σ。観測を1点ずつ足して事後分布がどう締まるかを見る`
        : `[観測${n}点] x=${GP_TRAIN_X[n - 1]}、y=${fmt(GP_TRAIN_Y[n - 1], 3)} を追加。観測点の近くでは帯が細く、離れた場所では太いまま。x=2.5 での σ=${fmt(sigma[probeIdx], 3)}`,
      curves: [lineCurve("mu", "事後平均 μ(x)", grid.map((x, i) => [x, mu[i]] as const), { state: "pivot", labelAt: 4.6 })],
      ribbons: [{
        id: "band", state: "comparing", label: "μ±2σ",
        points: grid.map((x, i) => [x, mu[i] - 2 * sigma[i], mu[i] + 2 * sigma[i]] as const),
      }],
      points: trainX.map((x, i) => pt(`obs${i}`, x, trainY[i], "settled", `観測${i + 1}`)),
      panels: [panel("sigma", n, [{ id: "s", label: "σ(x=2.5)", state: "comparing", values: [...sigmas, ...new Array(GP_TRAIN_X.length - n).fill(0)] }])],
      readout: ro(["観測点数", `${n}`], ["σ(2.5)", fmt(sigma[probeIdx], 4)]),
    }));
  }
  // パネルの系列長をそろえる(先の値は null に置き換わるため末尾の0は表示されない)
  const lastSigma = sigmas[sigmas.length - 1];
  const finalPost = gpPosterior([...GP_TRAIN_X], [...GP_TRAIN_Y], grid);
  frames.push(pf({
    description: `結論: ${GP_TRAIN_X.length}点の観測で事後平均は観測をほぼ通る曲線になり、x=2.5 の σ は1→${fmt(lastSigma, 3)} まで縮んだ。予測値だけでなく不確かさ σ(x) が場所ごとに得られるのがガウス過程の特徴`,
    curves: [lineCurve("mu", "事後平均 μ(x)",
      grid.map((x, i) => [x, finalPost.mu[i]] as const),
      { state: "pivot", labelAt: 4.6 })],
    ribbons: [{
      id: "band", state: "comparing", label: "μ±2σ",
      points: grid.map((x, i) =>
        [x, finalPost.mu[i] - 2 * finalPost.sigma[i], finalPost.mu[i] + 2 * finalPost.sigma[i]] as const),
    }],
    points: GP_TRAIN_X.map((x, i) => pt(`obs${i}`, x, GP_TRAIN_Y[i], "settled", `観測${i + 1}`)),
    panels: [panel("sigma", GP_TRAIN_X.length, [{ id: "s", label: "σ(x=2.5)", state: "comparing", values: sigmas }])],
    readout: ro(["観測点数", `${GP_TRAIN_X.length}`], ["σ(2.5)", fmt(lastSigma, 4)]),
  }));
  return frames;
}

// ---- 期待改善量(EI) -------------------------------------------------------
export const EI_TRAIN_X: readonly number[] = [0.5, 1.5, 3, 4.5];
export const EI_TRUE = (x: number): number => Math.sin(1.6 * x) + 0.25 * x;
/** 標準正規の累積分布関数(誤差関数の近似)。 */
function normCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const poly = t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const upper = 1 - Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI) * poly;
  return z >= 0 ? upper : 1 - upper;
}
function eiFrames(): PlotFrame[] {
  const trainY = EI_TRAIN_X.map(EI_TRUE);
  const best = Math.max(...trainY);
  const grid = Array.from({ length: 121 }, (_, i) => (6 * i) / 120);
  const { mu, sigma } = gpPosterior([...EI_TRAIN_X], trainY, grid);
  const ei = grid.map((_, i) => {
    if (sigma[i] < 1e-12) return Math.max(mu[i] - best, 0);
    const z = (mu[i] - best) / sigma[i];
    return (mu[i] - best) * normCdf(z) + sigma[i] * Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
  });
  const argmax = ei.indexOf(Math.max(...ei));
  const checkpoints = [0, 20, 40, 60, 80, 100, 120];
  const bestSoFar = checkpoints.map((c) => Math.max(...ei.slice(0, c + 1)));
  const panels = (t: number): PlotPanelFrame[] => [
    panel("ei", t, [{ id: "e", label: "ここまでの最大EI", state: "settled", values: bestSoFar }]),
  ];
  const baseCurves = (): PlotCurve[] => [
    lineCurve("ei", "期待改善量 EI(x)", grid.map((x, i) => [x, ei[i]] as const), { state: "comparing", labelAt: 5.2 }),
    lineCurve("mu", "GP事後平均 μ(x)", grid.map((x, i) => [x, mu[i]] as const), { tone: "faint", labelAt: 0.2 }),
  ];
  const obsPoints = (): PlotPoint[] =>
    EI_TRAIN_X.map((x, i) => pt(`obs${i}`, x, ei[grid.findIndex((gx) => gx >= x)], "idle", `観測済み x=${x}`));
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 観測4点(最良 f=${fmt(best, 3)})から作ったGPの事後平均 μ(薄い曲線)と、期待改善量 EI(x)(黄色)。EIは「最良を上回る量の期待値」で、μ が高い場所と σ が大きい場所の両方で大きくなる。候補を左から走査して最大を探す`,
    curves: baseCurves(),
    points: obsPoints(),
    markers: [{ id: "best", x: EI_TRAIN_X[trainY.indexOf(best)], state: "settled", label: `現在の最良 x=${EI_TRAIN_X[trainY.indexOf(best)]}` }],
    panels: panels(0),
    readout: ro(["現在の最良 f", fmt(best, 4)], ["最大EI", fmt(bestSoFar[0], 4)]),
  })];
  checkpoints.slice(1).forEach((c, i) => {
    const localArgmax = ei.slice(0, c + 1).indexOf(Math.max(...ei.slice(0, c + 1)));
    frames.push(pf({
      description: `[候補 x≤${fmt(grid[c], 1)} まで走査] ここまでの最大EIは x=${fmt(grid[localArgmax], 2)} の ${fmt(ei[localArgmax], 4)}。観測済みの点では σ が小さいので EI も小さくなる`,
      curves: baseCurves(),
      bands: [{ id: "scanned", x0: 0, x1: grid[c], state: "idle", label: "走査済み" }],
      points: [
        ...obsPoints(),
        pt("cand", grid[localArgmax], ei[localArgmax], "comparing", `候補 x=${fmt(grid[localArgmax], 2)}`),
      ],
      panels: panels(i + 1),
      readout: ro(["候補 x", fmt(grid[localArgmax], 4)], ["EI", fmt(ei[localArgmax], 4)]),
    }));
  });
  frames.push(pf({
    description: `結論: EIが最大なのは x=${fmt(grid[argmax], 3)}、EI=${fmt(ei[argmax], 4)} で、次に評価すべき点はここ。真の関数値は f=${fmt(EI_TRUE(grid[argmax]), 3)}(現在の最良 ${fmt(best, 3)} と比べて${EI_TRUE(grid[argmax]) > best ? "改善する" : "今回は改善しないが、不確かさの大きい場所を潰す情報が得られる"})`,
    curves: baseCurves(),
    points: [
      ...obsPoints(),
      pt("cand", grid[argmax], ei[argmax], "settled", `次に評価 x=${fmt(grid[argmax], 2)}`),
    ],
    markers: [{ id: "next", x: grid[argmax], state: "settled", label: `次に評価 x=${fmt(grid[argmax], 2)}` }],
    panels: panels(checkpoints.length - 1),
    readout: ro(["次に評価 x", fmt(grid[argmax], 4)], ["EI", fmt(ei[argmax], 4)], ["真の f", fmt(EI_TRUE(grid[argmax]), 4)]),
  }));
  return frames;
}

// ---- レジストリとメタ情報 --------------------------------------------------
export const ZUKAN4_B10_VISUALIZERS: Record<string, () => PlotFrame[]> = {
  "nadam-optimizer": nadamFrames,
  "adamw-optimizer": adamwFrames,
  "amsgrad-optimizer": amsgradFrames,
  "adadelta-optimizer": adadeltaFrames,
  "lookahead-optimizer": lookaheadFrames,
  "lbfgs-optimization": lbfgsFrames,
  "levenberg-marquardt-algorithm": levenbergMarquardtFrames,
  "gauss-newton-method": gaussNewtonFrames,
  "trust-region-dogleg": doglegFrames,
  "armijo-backtracking-line-search": armijoFrames,
  "barzilai-borwein-method": bbFrames,
  "basinhopping-optimization": basinhoppingFrames,
  "map-elites-quality-diversity": mapElitesFrames,
  "novelty-search": noveltyFrames,
  "epsilon-greedy-exploration": epsilonGreedyFrames,
  "exp3-bandit-algorithm": exp3Frames,
  "multiplicative-weights-update": multiplicativeWeightsFrames,
  "mirror-descent": mirrorDescentFrames,
  "gaussian-process-regression": gpFrames,
  "expected-improvement-acquisition": eiFrames,
};

type PanelSpec = [string, string, number, string, number, number, ("linear" | "log")?];
const pm = ([id, title, count, xLabel, yMin, yMax, scale]: PanelSpec): PlotMeta["panels"][number] => ({
  id, title, count, xLabel, y: { min: yMin, max: yMax, label: title, scale },
});
const meta = (
  chips: string[], x: [number, number, string], y: [number, number, string],
  panels: PanelSpec[], legend: [StateColorKey, string][],
): PlotMeta => ({
  chips,
  x: { min: x[0], max: x[1], label: x[2] },
  y: { min: y[0], max: y[1], label: y[2] },
  panels: panels.map(pm),
  legend: legend.map(([key, label]) => ({ key, label })),
});
const OPT_LEGEND: [StateColorKey, string][] = [
  ["comparing", "移動・候補"],
  ["pivot", "現在の位置"],
  ["settled", "最小点・最終位置"],
  ["idle", "直前の位置"],
];
const TRAJ_LEGEND: [StateColorKey, string][] = [
  ["pivot", "軌跡・現在の位置"],
  ["swapping", "却下した試行点"],
  ["settled", "最適・最終位置"],
];
const ARM_LEGEND: [StateColorKey, string][] = [
  ["comparing", "推定値・確率"],
  ["settled", "最良の腕・専門家"],
  ["idle", "真の平均・観測済み"],
];

export const ZUKAN4_B10_META: Record<string, PlotMeta> = {
  "nadam-optimizer": meta([`α=${NADAM_LR}`, "β1=0.9、β2=0.999", "Nesterov先読み"],
    [-3, 3.4, "x"], [-1, 19, "f(x)"],
    [["f", "f(x)", NADAM_STEPS + 1, "ステップ", -0.5, 19]], OPT_LEGEND),
  "adamw-optimizer": meta([`α=${ADAMW_LR}`, `重み減衰 λ=${ADAMW_WD}`, "減衰を分離"],
    [-3, 3.4, "x"], [-1, 19, "f(x)"],
    [["f", "f(x)", ADAMW_STEPS + 1, "ステップ", -0.5, 19],
     ["decay", "減衰量 αλx", ADAMW_STEPS + 1, "ステップ", -0.03, 0.03]], OPT_LEGEND),
  "amsgrad-optimizer": meta([`α=${AMSGRAD_LR}`, "vの過去最大を保持"],
    [-3, 3.4, "x"], [-1, 19, "f(x)"],
    [["f", "f(x)", AMSGRAD_STEPS + 1, "ステップ", -0.5, 19],
     ["denom", "分母 √(v_max/(1−β2^t))", AMSGRAD_STEPS + 1, "ステップ", 0, 10]], OPT_LEGEND),
  "adadelta-optimizer": meta([`ρ=${ADADELTA_RHO}`, `ε=${ADADELTA_EPS}`, "学習率なし"],
    [-3, 3.4, "x"], [-1, 19, "f(x)"],
    [["f", "f(x)", ADADELTA_STEPS + 1, "ステップ", -0.5, 19],
     ["step", "歩幅 |Δx|", ADADELTA_STEPS + 1, "ステップ", 0, 0.6]], OPT_LEGEND),
  "lookahead-optimizer": meta([`内側SGD α=${LOOKAHEAD_LR}`, `k=${LOOKAHEAD_K}歩`, `同期 α=${LOOKAHEAD_ALPHA}`],
    [-3, 3.4, "x"], [-1, 19, "f(x)"],
    [["slowf", "f(遅い重み)", LOOKAHEAD_ROUNDS * (LOOKAHEAD_K + 1) + 1, "内側ステップ+同期", -0.5, 19]],
    [["comparing", "速い重み"], ["pivot", "遅い重み"], ["settled", "最小点・同期後"]]),
  "lbfgs-optimization": meta(["Rosenbrock関数", `履歴${LBFGS_MEMORY}組`, "two-loop recursion"],
    [-1.3, 1.4, "x"], [-0.3, 1.4, "y"],
    [["f", "f(対数)", 35, "反復", 1e-11, 10, "log"]], TRAJ_LEGEND),
  "levenberg-marquardt-algorithm": meta(["y=a·exp(bx)当てはめ", "λで減衰"],
    [0, 2.6, "a"], [-1, 0.6, "b"],
    [["cost", "残差二乗和(対数)", 7, "反復", 1e-4, 100, "log"],
     ["lambda", "減衰 λ(対数)", 7, "反復", 1e-9, 10, "log"]], TRAJ_LEGEND),
  "gauss-newton-method": meta(["y=a·exp(bx)当てはめ", "正規方程式を直接解く"],
    [0, 2.6, "a"], [-1, 0.6, "b"],
    [["cost", "残差二乗和(対数)", 7, "反復", 1e-4, 100, "log"]], TRAJ_LEGEND),
  "trust-region-dogleg": meta(["Rosenbrock関数", `Δ₀=${DOGLEG_DELTA0}`, "Cauchy→ニュートン折れ線"],
    [-1.3, 1.4, "x"], [-0.4, 1.4, "y"],
    [["f", "f(対数)", 21, "反復", 1e-11, 10, "log"],
     ["delta", "信頼半径 Δ", 21, "反復", 0, 2.5]], TRAJ_LEGEND),
  "armijo-backtracking-line-search": meta(["f=(x−2)^4", `c=${ARMIJO_C}`, "α=0.25から半分ずつ"],
    [0, 0.3, "歩幅 α"], [-2, 24, "φ(α)=f(x+αd)"],
    [["alpha", "試行 α", 4, "試行", 0, 0.3]],
    [["comparing", "十分減少の上限"], ["swapping", "条件を満たさない試行"], ["settled", "受理した α"], ["pivot", "開始点"]]),
  "barzilai-borwein-method": meta(["細長い谷(等高線)", "α=sᵀs/sᵀy", "非単調"],
    [-0.4, 2.1, "x"], [-0.6, 1.05, "y"],
    [["f", "f(対数)", 10, "反復", 1e-9, 10, "log"],
     ["alpha", "歩幅 α", 10, "反復", 0, 1.2]], TRAJ_LEGEND),
  "basinhopping-optimization": meta(["摂動→局所最小化", "Metropolis判定 T=0.4", `シード${BASIN_SEED}`],
    [0, 10, "x"], [-2.6, 3.2, "f(x)"],
    [["best", "最良 f と現在の局所解 f", BASIN_HOPS + 1, "ホップ", -2.6, 1]], OPT_LEGEND),
  "map-elites-quality-diversity": meta([`${MAPELITES_BINS}ビン`, `候補${MAPELITES_SAMPLES}個`, `シード${MAPELITES_SEED}`],
    [0, 10, "行動記述子 x"], [-1.8, 3.2, "適応度"],
    [["filled", "埋まったビン数", MAPELITES_SAMPLES / 5 + 1, "候補5個ごと", 0, MAPELITES_BINS],
     ["best", "最良の適応度", MAPELITES_SAMPLES / 5 + 1, "候補5個ごと", 0, 3.2]],
    [["comparing", "直近の候補(更新)"], ["swapping", "直近の候補(却下)"], ["settled", "各ビンのエリート"], ["idle", "ビンの区画"]]),
  "novelty-search": meta([`個体${NOVELTY_POP}`, "近傍3点の平均距離", `シード${NOVELTY_SEED}`],
    [0, 10, "行動 x"], [-0.3, 3.5, "新奇性"],
    [["arch", "アーカイブの大きさ", NOVELTY_GENS + 1, "世代", 0, NOVELTY_GENS + 1],
     ["nov", "平均の新奇性", NOVELTY_GENS + 1, "世代", 0, 3]],
    [["comparing", "現在の個体"], ["settled", "最も新しい個体・アーカイブ"], ["idle", "アーカイブ済み"]]),
  "epsilon-greedy-exploration": meta([`ε=${EPSGREEDY_EPS}`, `計${BANDIT_PULLS}回`, `シード${EPSGREEDY_SEED}`],
    [-0.6, 3.6, "腕"], [-0.1, 1.1, "推定値 / 真の平均"],
    [["rew", "累積報酬", BANDIT_PULLS / 5 + 1, "5回ごと", 0, BANDIT_PULLS],
     ["rate", "最良腕(腕2)を引く割合", BANDIT_PULLS / 5 + 1, "5回ごと", 0, 1]], ARM_LEGEND),
  "exp3-bandit-algorithm": meta([`γ=${EXP3_GAMMA}`, `計${BANDIT_PULLS}回`, `シード${EXP3_SEED}`],
    [-0.6, 3.6, "腕"], [-0.05, 1.05, "選択確率"],
    [["rew", "累積報酬", BANDIT_PULLS / 5 + 1, "5回ごと", 0, BANDIT_PULLS],
     ["prob", "最良腕(腕2)の確率", BANDIT_PULLS / 5 + 1, "5回ごと", 0, 1]], ARM_LEGEND),
  "multiplicative-weights-update": meta([`η=${MW_ETA}`, `${MW_ROUNDS}ラウンド`, "専門家4人"],
    [-0.6, 3.6, "専門家"], [-0.05, 1.05, "重み"],
    [["loss", "累積損失(自分と最良専門家)", MW_ROUNDS / 2 + 1, "2ラウンドごと", 0, 25]], ARM_LEGEND),
  "mirror-descent": meta([`η=${MIRROR_ETA}`, "単体上の最小化", "エントロピー鏡像"],
    [-0.6, 3.6, "座標"], [-0.05, 1.05, "x の成分"],
    [["obj", "目的 c·x", MIRROR_STEPS + 1, "ステップ", 0, 0.6]],
    [["comparing", "各成分"], ["settled", "最適な座標 x0"]]),
  "gaussian-process-regression": meta(["RBFカーネル", `長さスケール${GP_LENGTH}`, `観測${GP_TRAIN_X.length}点`],
    [-0.5, 5.5, "x"], [-2.6, 3.4, "y / μ(x)"],
    [["sigma", "σ(x=2.5)", GP_TRAIN_X.length + 1, "観測点数", 0, 1.1]],
    [["comparing", "μ±2σの帯"], ["pivot", "事後平均 μ"], ["settled", "観測点"]]),
  "expected-improvement-acquisition": meta(["GPサロゲート", "観測4点", "EI最大の点を次に評価"],
    [0, 6, "x"], [-1.6, 2.6, "EI(x) / μ(x)"],
    [["ei", "ここまでの最大EI", 7, "走査の区切り", 0, 0.6]],
    [["comparing", "EI曲線・候補"], ["settled", "次に評価する点"], ["idle", "観測済みの点・走査済み区間"]]),
};
