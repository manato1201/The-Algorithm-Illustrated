import type {
  GeometryDataset,
  GeometryFrame,
  GeometryMeta,
  GeometryOverlay,
  GeometryPoint,
  GeometryPointState,
  GeometrySegment,
} from "./geometry-visualizers.ts";

/**
 * 幾何kind追加バッチ geometry-1(27件)。
 * 点の座標はデータセットで固定されるため、反復で動く候補解・平均・軌道は
 * 「全ステップ分の位置を点として持ち、現在ステップだけを idle 以外にする」
 * 方式で表す(meta の hideIdle + dense)。計算はすべてここで実際に行い、
 * 乱数は固定シードの mulberry32。状態の意味は既存どおり:
 * candidate=検討中 / current=いま注目 / hull=確定・最良 / rejected=除外・ノイズ / sweep=走査中。
 */

type V = [number, number];
type Run = { points: GeometryPoint[]; frames: GeometryFrame[] };

const f2 = (v: number) => v.toFixed(2);
const f3 = (v: number) => v.toFixed(3);
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const scale = (a: V, s: number): V => [a[0] * s, a[1] * s];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1];
const norm = (a: V) => Math.hypot(a[0], a[1]);
const dist = (a: V, b: V) => norm(sub(a, b));
const cross = (o: V, a: V, b: V) =>
  (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const clampV = (p: V, lo: number, hi: number): V => [
  clamp(p[0], lo, hi),
  clamp(p[1], lo, hi),
];

/** 固定シード乱数(mulberry32)。verify 側も同じ仕様で入力を再現できる。 */
function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gauss(rng: () => number): number {
  const u = Math.max(rng(), 1e-12);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}

function fr(
  points: GeometryPoint[],
  partial: Record<string, GeometryPointState>,
  segments: GeometrySegment[],
  description: string,
  overlays?: GeometryOverlay[],
): GeometryFrame {
  const pointStates: Record<string, GeometryPointState> = {};
  for (const p of points) pointStates[p.id] = partial[p.id] ?? "idle";
  return { pointStates, segments, overlays, description };
}
const seg = (
  from: string,
  to: string,
  state: GeometrySegment["state"] = "active",
): GeometrySegment => ({ from, to, state });
const lineOv = (
  a: V,
  b: V,
  state: GeometryOverlay["state"] = "guide",
  label?: string,
): GeometryOverlay => ({
  kind: "line",
  x1: a[0],
  y1: a[1],
  x2: b[0],
  y2: b[1],
  state,
  label,
});
const circleOv = (
  c: V,
  r: number,
  state: GeometryOverlay["state"] = "guide",
  label?: string,
): GeometryOverlay => ({
  kind: "arc",
  cx: c[0],
  cy: c[1],
  r,
  from: 0,
  to: Math.PI * 2,
  state,
  label,
});
const pt = (id: string, p: V, shape?: GeometryPoint["shape"]): GeometryPoint =>
  shape ? { id, x: p[0], y: p[1], shape } : { id, x: p[0], y: p[1] };

/** 全ステップ分の位置を点化する(軌道方式)。id は `${prefix}${step}_${i}`。 */
function trajPoints(
  prefix: string,
  steps: V[][],
  extra: GeometryPoint[] = [],
): GeometryPoint[] {
  const points: GeometryPoint[] = [];
  steps.forEach((step, s) =>
    step.forEach((p, i) => points.push(pt(`${prefix}${s}_${i}`, p))),
  );
  return [...points, ...extra];
}
/** 軌道方式の1フレーム: 現在ステップを表示し、直前ステップへの軌跡線を引く。 */
function trajFrame(
  points: GeometryPoint[],
  prefix: string,
  step: number,
  count: number,
  bestIndex: number,
  description: string,
  extraPartial: Record<string, GeometryPointState> = {},
  overlays?: GeometryOverlay[],
  extraSegs: GeometrySegment[] = [],
): GeometryFrame {
  const partial: Record<string, GeometryPointState> = { ...extraPartial };
  const segments: GeometrySegment[] = [...extraSegs];
  for (let i = 0; i < count; i++) {
    partial[`${prefix}${step}_${i}`] = i === bestIndex ? "hull" : "candidate";
    if (step > 0)
      segments.push(seg(`${prefix}${step - 1}_${i}`, `${prefix}${step}_${i}`, "rejected"));
  }
  return fr(points, partial, segments, description, overlays);
}
const bestOf = (values: number[]) =>
  values.reduce((b, v, i) => (v < values[b] ? i : b), 0);

/** 群知能・進化系で共通の目的関数: 中心からの距離の2乗(最小0)。 */
export const G1_OPTIMUM: V = [6.5, 5.5];
const sphere = (p: V) => dist(p, G1_OPTIMUM) ** 2;
const contourOvs = (): GeometryOverlay[] => [
  circleOv(G1_OPTIMUM, 1),
  circleOv(G1_OPTIMUM, 2),
  circleOv(G1_OPTIMUM, 3),
];
const optimumPoint = (): GeometryPoint => pt("OPT", G1_OPTIMUM, "diamond");

// ===========================================================================
// AdaBoost: 決定株を重み付き誤り率で選び、間違えた点の重みを上げる
// ===========================================================================
export const ADABOOST_DATA: { p: V; label: 1 | -1 }[] = [
  { p: [1.5, 7.5], label: 1 }, { p: [2.5, 6], label: 1 },
  { p: [3.5, 8], label: 1 }, { p: [4, 5.5], label: 1 },
  { p: [5.5, 7], label: 1 }, { p: [6.5, 8.5], label: 1 },
  { p: [3, 2], label: -1 }, { p: [4.5, 3.5], label: -1 },
  { p: [6, 2.5], label: -1 }, { p: [7.5, 4], label: -1 },
  { p: [8.5, 6], label: -1 }, { p: [5, 4.8], label: -1 },
];
export const ADABOOST_ROUNDS = 5;
export type Stump = { axis: 0 | 1; threshold: number; polarity: 1 | -1; alpha: number; err: number };
const stumpPredict = (s: Omit<Stump, "alpha" | "err">, p: V): 1 | -1 =>
  (p[s.axis] <= s.threshold ? s.polarity : -s.polarity) as 1 | -1;

function adaboostRun(): Run & { stumps: Stump[] } {
  const data = ADABOOST_DATA;
  const points = data.map((d, i) =>
    pt(`D${i}`, d.p, d.label === 1 ? "circle" : "square"),
  );
  const n = data.length;
  let w = data.map(() => 1 / n);
  const stumps: Stump[] = [];
  const frames: GeometryFrame[] = [
    fr(points, Object.fromEntries(points.map((p) => [p.id, "candidate" as const])), [],
      `初期状態: ●=+1クラス6点、■=−1クラス6点。全点の重みを等しく 1/${n}=${f3(1 / n)} にする。軸平行な決定株(1特徴の閾値判定)を${ADABOOST_ROUNDS}本、重み付き多数決で束ねる`),
  ];
  for (let t = 0; t < ADABOOST_ROUNDS; t++) {
    let best: Stump | null = null;
    for (const axis of [0, 1] as const) {
      const vals = [...new Set(data.map((d) => d.p[axis]))].sort((a, b) => a - b);
      const thresholds = vals.slice(1).map((v, i) => (v + vals[i]) / 2);
      for (const threshold of thresholds)
        for (const polarity of [1, -1] as const) {
          const err = data.reduce(
            (s, d, i) => s + (stumpPredict({ axis, threshold, polarity }, d.p) !== d.label ? w[i] : 0),
            0,
          );
          if (!best || err < best.err)
            best = { axis, threshold, polarity, err, alpha: 0 };
        }
    }
    const stump = best!;
    stump.alpha = 0.5 * Math.log((1 - stump.err) / Math.max(stump.err, 1e-9));
    stumps.push(stump);
    const wrong = data.map((d) => stumpPredict(stump, d.p) !== d.label);
    const partial: Record<string, GeometryPointState> = {};
    points.forEach((p, i) => (partial[p.id] = wrong[i] ? "current" : "candidate"));
    const boundary: GeometryOverlay =
      stump.axis === 0
        ? lineOv([stump.threshold, 0.8], [stump.threshold, 9.2], "active", `株${t + 1}`)
        : lineOv([0.8, stump.threshold], [9.2, stump.threshold], "active", `株${t + 1}`);
    frames.push(fr(points, partial, [],
      `ラウンド${t + 1}: 重み付き誤り率が最小の決定株は「${stump.axis === 0 ? "x" : "y"} ${stump.polarity === 1 ? "≤" : ">"} ${f2(stump.threshold)} なら +1」。ε=${f3(stump.err)}、信頼度 α=½ln((1−ε)/ε)=${f3(stump.alpha)}。間違えた${wrong.filter(Boolean).length}点(◆)の重みを e^α=${f2(Math.exp(stump.alpha))}倍、正解を e^−α=${f2(Math.exp(-stump.alpha))}倍する`,
      [boundary]));
    w = w.map((wi, i) => wi * Math.exp(wrong[i] ? stump.alpha : -stump.alpha));
    const sum = w.reduce((a, b) => a + b, 0);
    w = w.map((wi) => wi / sum);
    const maxI = w.indexOf(Math.max(...w));
    frames.push(fr(points,
      { ...Object.fromEntries(points.map((p) => [p.id, "candidate" as const])), [points[maxI].id]: "current" },
      [],
      `重みを正規化(合計1)。最大の重みは D${maxI} の ${f3(w[maxI])}(初期 ${f3(1 / n)} の${f2(w[maxI] * n)}倍)。次の株はこの点を間違えると大きな ε を払うので、自然と重点学習になる`,
      [boundary]));
  }
  const score = data.map((d) =>
    stumps.reduce((s, st) => s + st.alpha * stumpPredict(st, d.p), 0),
  );
  const correct = data.map((d, i) => Math.sign(score[i]) === d.label);
  const partial: Record<string, GeometryPointState> = {};
  points.forEach((p, i) => (partial[p.id] = correct[i] ? "hull" : "rejected"));
  const overlays = stumps.map((st, t) =>
    st.axis === 0
      ? lineOv([st.threshold, 0.8], [st.threshold, 9.2], "final", `α${t + 1}=${f2(st.alpha)}`)
      : lineOv([0.8, st.threshold], [9.2, st.threshold], "final", `α${t + 1}=${f2(st.alpha)}`),
  );
  frames.push(fr(points, partial, [],
    `結論: sign(Σ α_t h_t(x)) の重み付き多数決で訓練精度 ${correct.filter(Boolean).length}/${n}=${f2(correct.filter(Boolean).length / n)}。株ごとの α は ${stumps.map((s) => f2(s.alpha)).join("・")} で、単独では誤る株同士が補い合っている`,
    overlays));
  return { points, frames, stumps };
}

// ===========================================================================
// ドロネー三角形分割(Bowyer–Watson)。アルファシェイプと制約付きで共用。
// ===========================================================================
type Tri = [number, number, number];
function circumcircle(a: V, b: V, c: V): { center: V; r: number } {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  const ux =
    ((a[0] ** 2 + a[1] ** 2) * (b[1] - c[1]) +
      (b[0] ** 2 + b[1] ** 2) * (c[1] - a[1]) +
      (c[0] ** 2 + c[1] ** 2) * (a[1] - b[1])) / d;
  const uy =
    ((a[0] ** 2 + a[1] ** 2) * (c[0] - b[0]) +
      (b[0] ** 2 + b[1] ** 2) * (a[0] - c[0]) +
      (c[0] ** 2 + c[1] ** 2) * (b[0] - a[0])) / d;
  return { center: [ux, uy], r: dist([ux, uy], a) };
}
function delaunay(pts: V[]): Tri[] {
  const ext: V[] = [...pts, [-50, -50], [60, -50], [5, 70]];
  const n = pts.length;
  let tris: Tri[] = [[n, n + 1, n + 2]];
  for (let i = 0; i < n; i++) {
    const bad = tris.filter((t) => {
      const { center, r } = circumcircle(ext[t[0]], ext[t[1]], ext[t[2]]);
      return dist(center, ext[i]) < r - 1e-9;
    });
    const edgeCount = new Map<string, [number, number]>();
    for (const t of bad)
      for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]] as const) {
        const key = a < b ? `${a}-${b}` : `${b}-${a}`;
        if (edgeCount.has(key)) edgeCount.delete(key);
        else edgeCount.set(key, [a, b]);
      }
    tris = tris.filter((t) => !bad.includes(t));
    for (const [a, b] of edgeCount.values()) tris.push([a, b, i]);
  }
  return tris.filter((t) => t.every((i) => i < n));
}
const triEdges = (tris: Tri[]): [number, number][] => {
  const set = new Map<string, [number, number]>();
  for (const t of tris)
    for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]] as const) {
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (!set.has(key)) set.set(key, [a, b]);
    }
  return [...set.values()];
};

// ===========================================================================
// アルファシェイプ: 外接円半径 r>α の三角形を取り除く
// ===========================================================================
export const ALPHA_POINTS: V[] = [
  [5, 9], [7.6, 8.2], [9.2, 6], [9, 3.4], [7.4, 1.4], [4.8, 0.8],
  [2.2, 1.6], [0.9, 3.8], [1.2, 6.6], [2.8, 8.4],
  [4.2, 5.2], [6, 5.6], [5.2, 3.6],
];
export const ALPHA_FINAL = 1.88;
function alphaShapesRun(): Run {
  const pts = ALPHA_POINTS;
  const points = pts.map((p, i) => pt(`P${i}`, p));
  const tris = delaunay(pts);
  const radii = tris.map((t) => circumcircle(pts[t[0]], pts[t[1]], pts[t[2]]).r);
  const frames: GeometryFrame[] = [
    fr(points, Object.fromEntries(points.map((p) => [p.id, "candidate" as const])), [],
      `初期状態: ドーナツ状に並ぶ外側10点と内側3点、計${pts.length}点。まずドロネー三角形分割を求め、各三角形の外接円半径 r を測る`),
  ];
  const allSegs = triEdges(tris).map(([a, b]) => seg(`P${a}`, `P${b}`, "rejected"));
  frames.push(fr(points, Object.fromEntries(points.map((p) => [p.id, "candidate" as const])), allSegs,
    `ドロネー分割は${tris.length}三角形。外接円半径は最小 ${f2(Math.min(...radii))}〜最大 ${f2(Math.max(...radii))}。半径αの円が通り抜けられる三角形(r>α)は「形状の外」とみなして取り除く`));
  for (const alpha of [2.05, 1.95, ALPHA_FINAL]) {
    const kept = tris.filter((_, i) => radii[i] <= alpha);
    const removed = tris.length - kept.length;
    const segs = triEdges(kept).map(([a, b]) => seg(`P${a}`, `P${b}`, alpha === ALPHA_FINAL ? "final" : "active"));
    const used = new Set(kept.flat());
    const partial: Record<string, GeometryPointState> = {};
    points.forEach((p, i) => (partial[p.id] = used.has(i) ? "hull" : "rejected"));
    frames.push(fr(points, partial, segs,
      alpha === ALPHA_FINAL
        ? `結論: α=${alpha} では ${kept.length}/${tris.length} 三角形が残り、中央の穴と外側の凹みを持つ輪郭が復元できた。α=∞ なら全三角形が残って凸包の分割に一致し、αをさらに下げると点群はバラバラになる`
        : `α=${alpha}: r>${alpha} の${removed}三角形を除去し、${kept.length}三角形が残る。疎な部分から順に穴が開いていく`));
  }
  return { points, frames };
}

// ===========================================================================
// Annoy: ランダム射影木の森 + 葉の候補統合
// ===========================================================================
export const ANNOY_POINTS: V[] = [
  [1, 8], [2.5, 6.5], [4, 8.5], [5.5, 7], [7, 8.8], [8.8, 7.5],
  [1.5, 4], [3.2, 3], [4.8, 4.6], [6.4, 3.4], [8.2, 4.8], [9.2, 2.6],
  [2, 1.2], [5, 1.4], [7.6, 1], [9, 5.8],
];
export const ANNOY_QUERY: V = [6.1, 5.2];
export const ANNOY_SEED = 20261211;
export const ANNOY_LEAF = 4;
export const ANNOY_TREES = 3;
type AnnoyNode =
  | { leaf: number[] }
  | { a: number; b: number; left: AnnoyNode; right: AnnoyNode };
function annoyRun(): Run {
  const pts = ANNOY_POINTS;
  const points = [...pts.map((p, i) => pt(`P${i}`, p)), pt("Q", ANNOY_QUERY, "diamond")];
  const rng = makeRng(ANNOY_SEED);
  const frames: GeometryFrame[] = [
    fr(points, { Q: "current", ...Object.fromEntries(pts.map((_, i) => [`P${i}`, "candidate" as const])) }, [],
      `初期状態: ${pts.length}点と問い合わせ Q(${ANNOY_QUERY[0]}, ${ANNOY_QUERY[1]})。ランダムな2点の垂直二等分面で再帰分割する木を${ANNOY_TREES}本作り、葉(最大${ANNOY_LEAF}点)の候補を統合して距離を測る(固定シード ${ANNOY_SEED})`),
  ];
  const build = (idx: number[], tree: number, depth: number): AnnoyNode => {
    if (idx.length <= ANNOY_LEAF) return { leaf: idx };
    const a = idx[Math.floor(rng() * idx.length)];
    let b = idx[Math.floor(rng() * idx.length)];
    if (a === b) b = idx[(idx.indexOf(a) + 1) % idx.length];
    const left = idx.filter((i) => dist(pts[i], pts[a]) <= dist(pts[i], pts[b]));
    const right = idx.filter((i) => !left.includes(i));
    if (left.length === 0 || right.length === 0) return { leaf: idx };
    const mid = scale(add(pts[a], pts[b]), 0.5);
    const dir = sub(pts[b], pts[a]);
    const perp: V = [-dir[1], dir[0]];
    const len = norm(perp) || 1;
    const u = scale(perp, 4.5 / len);
    const partial: Record<string, GeometryPointState> = { Q: "current" };
    idx.forEach((i) => (partial[`P${i}`] = left.includes(i) ? "candidate" : "sweep"));
    frames.push(fr(points, partial, [seg(`P${a}`, `P${b}`, "active")],
      `木${tree + 1}・深さ${depth}: ランダムな2点 P${a}・P${b} を選び、その垂直二等分面で${idx.length}点を ${left.length}点 / ${right.length}点 に分割する(kd-treeと違い分割面の向きがランダム)`,
      [lineOv(sub(mid, u), add(mid, u), "active", "分割面")]));
    return { a, b, left: build(left, tree, depth + 1), right: build(right, tree, depth + 1) };
  };
  const candidates = new Set<number>();
  for (let t = 0; t < ANNOY_TREES; t++) {
    const root = build(pts.map((_, i) => i), t, 0);
    let node = root;
    let depth = 0;
    while (!("leaf" in node)) {
      node = dist(ANNOY_QUERY, pts[node.a]) <= dist(ANNOY_QUERY, pts[node.b]) ? node.left : node.right;
      depth++;
    }
    node.leaf.forEach((i) => candidates.add(i));
    const partial: Record<string, GeometryPointState> = { Q: "current" };
    node.leaf.forEach((i) => (partial[`P${i}`] = "hull"));
    frames.push(fr(points, partial, node.leaf.map((i) => seg("Q", `P${i}`, "active")),
      `木${t + 1}の検索: Q に近い側を${depth}回たどって葉に到達。候補は ${node.leaf.map((i) => `P${i}`).join("・")} の${node.leaf.length}点。1本の木では境界の向こうの近傍を取りこぼし得るので森で補う`));
  }
  const ranked = [...candidates]
    .map((i) => ({ i, d: dist(pts[i], ANNOY_QUERY) }))
    .sort((x, y) => x.d - y.d);
  const top = ranked.slice(0, 3);
  const partial: Record<string, GeometryPointState> = { Q: "current" };
  ranked.forEach(({ i }) => (partial[`P${i}`] = "rejected"));
  top.forEach(({ i }) => (partial[`P${i}`] = "hull"));
  frames.push(fr(points, partial, top.map(({ i }) => seg("Q", `P${i}`, "final")),
    `結論: ${ANNOY_TREES}本の葉を統合した候補${candidates.size}点だけ実距離を測り、上位3点は ${top.map(({ i, d }) => `P${i}(${f2(d)})`).join("・")}。全${pts.length}点との総当たりを避ける代わり、真の最近傍が候補に入らない可能性を受け入れる近似探索`));
  return { points, frames };
}

// ===========================================================================
// 人工蜂コロニー(ABC): 働き蜂・見物蜂・偵察蜂
// ===========================================================================
export const ABC_SEED = 1101;
export const ABC_SOURCES = 6;
export const ABC_GENS = 8;
export const ABC_LIMIT = 4;
function abcRun(): Run {
  const rng = makeRng(ABC_SEED);
  const sources: V[] = Array.from({ length: ABC_SOURCES }, () => [rng() * 10, rng() * 10]);
  const trial = new Array<number>(ABC_SOURCES).fill(0);
  const steps: V[][] = [sources.map((p) => [...p] as V)];
  const notes: string[] = [];
  const neighbor = (i: number): V => {
    let k = Math.floor(rng() * ABC_SOURCES);
    if (k === i) k = (k + 1) % ABC_SOURCES;
    const dim = Math.floor(rng() * 2);
    const cand: V = [...sources[i]] as V;
    cand[dim] = clamp(cand[dim] + (rng() * 2 - 1) * (cand[dim] - sources[k][dim]), 0, 10);
    return cand;
  };
  for (let g = 0; g < ABC_GENS; g++) {
    let improved = 0;
    for (let i = 0; i < ABC_SOURCES; i++) {
      const cand = neighbor(i);
      if (sphere(cand) < sphere(sources[i])) { sources[i] = cand; trial[i] = 0; improved++; }
      else trial[i]++;
    }
    const fitness = sources.map((p) => 1 / (1 + sphere(p)));
    const total = fitness.reduce((a, b) => a + b, 0);
    for (let s = 0; s < ABC_SOURCES; s++) {
      let r = rng() * total;
      let i = 0;
      while (r > fitness[i] && i < ABC_SOURCES - 1) { r -= fitness[i]; i++; }
      const cand = neighbor(i);
      if (sphere(cand) < sphere(sources[i])) { sources[i] = cand; trial[i] = 0; improved++; }
      else trial[i]++;
    }
    let scouted = 0;
    for (let i = 0; i < ABC_SOURCES; i++)
      if (trial[i] >= ABC_LIMIT) {
        sources[i] = [rng() * 10, rng() * 10];
        trial[i] = 0;
        scouted++;
      }
    steps.push(sources.map((p) => [...p] as V));
    const best = Math.min(...sources.map(sphere));
    notes.push(
      `世代${g + 1}: 働き蜂が各蜜源の近傍(他蜜源との差分×乱数)を試し、見物蜂が適合度 1/(1+f) のルーレットで有望な蜜源に集中。改善${improved}回、${ABC_LIMIT}回停滞した蜜源の偵察蜂への転換${scouted}件。最良 f=${f3(best)}`,
    );
  }
  const points = trajPoints("B", steps, [optimumPoint()]);
  const frames: GeometryFrame[] = [];
  const initBest = Math.min(...steps[0].map(sphere));
  frames.push(trajFrame(points, "B", 0, ABC_SOURCES, bestOf(steps[0].map(sphere)),
    `初期状態: 蜜源(候補解)${ABC_SOURCES}個をランダム配置(固定シード ${ABC_SEED})。目的は ◆(${G1_OPTIMUM[0]}, ${G1_OPTIMUM[1]}) からの距離² の最小化で、初期最良 f=${f3(initBest)}。円は等高線`,
    { OPT: "hull" }, contourOvs()));
  notes.forEach((note, g) => {
    const step = steps[g + 1];
    frames.push(trajFrame(points, "B", g + 1, ABC_SOURCES, bestOf(step.map(sphere)), note,
      { OPT: "hull" }, contourOvs()));
  });
  const last = steps[steps.length - 1];
  const bi = bestOf(last.map(sphere));
  frames.push(trajFrame(points, "B", steps.length - 1, ABC_SOURCES, bi,
    `結論: ${ABC_GENS}世代で最良 f は ${f3(initBest)} → ${f3(sphere(last[bi]))}(位置 ${f2(last[bi][0])}, ${f2(last[bi][1])})。活用(見物蜂の集中)と探索(偵察蜂の放棄)の分担が局所停滞を防いだ`,
    { OPT: "hull" }, contourOvs()));
  return { points, frames };
}

// ===========================================================================
// Ball Tree: 球で包んで三角不等式で枝刈り
// ===========================================================================
export const BALL_POINTS: V[] = [
  [1, 8], [2.2, 6.8], [3.4, 8.4], [5, 7.4], [6.6, 8.6], [8.4, 7.6],
  [1.6, 4.2], [3.4, 3.2], [5.2, 4.8], [7, 3.6], [8.8, 4.6], [4.4, 1.4], [7.8, 1.2],
];
export const BALL_QUERY: V = [6.2, 5.4];
export const BALL_LEAF = 3;
type BallNode = { idx: number[]; center: V; radius: number; left?: BallNode; right?: BallNode };
function ballRun(): Run {
  const pts = BALL_POINTS;
  const points = [...pts.map((p, i) => pt(`P${i}`, p)), pt("Q", BALL_QUERY, "diamond")];
  const frames: GeometryFrame[] = [
    fr(points, { Q: "current", ...Object.fromEntries(pts.map((_, i) => [`P${i}`, "candidate" as const])) }, [],
      `初期状態: ${pts.length}点と問い合わせ Q(${BALL_QUERY[0]}, ${BALL_QUERY[1]})。点集合を球で包んで再帰分割し、「中心までの距離−半径」が現在の最良距離を超える球は中を見ずに捨てる`),
  ];
  const build = (idx: number[], depth: number): BallNode => {
    const center: V = [
      idx.reduce((s, i) => s + pts[i][0], 0) / idx.length,
      idx.reduce((s, i) => s + pts[i][1], 0) / idx.length,
    ];
    const radius = Math.max(...idx.map((i) => dist(center, pts[i])));
    const partial: Record<string, GeometryPointState> = { Q: "current" };
    idx.forEach((i) => (partial[`P${i}`] = "candidate"));
    frames.push(fr(points, partial, [],
      `深さ${depth}: ${idx.length}点を中心(${f2(center[0])}, ${f2(center[1])})・半径${f2(radius)}の球で包む${idx.length <= BALL_LEAF ? "(葉)" : "。最も離れた2点への近さで2分割する"}`,
      [circleOv(center, radius, "active", `r=${f2(radius)}`)]));
    if (idx.length <= BALL_LEAF) return { idx, center, radius };
    let a = idx[0];
    let b = idx[1];
    let bestD = -1;
    for (const i of idx)
      for (const j of idx)
        if (dist(pts[i], pts[j]) > bestD) { bestD = dist(pts[i], pts[j]); a = i; b = j; }
    const left = idx.filter((i) => dist(pts[i], pts[a]) <= dist(pts[i], pts[b]));
    const right = idx.filter((i) => !left.includes(i));
    if (left.length === 0 || right.length === 0) return { idx, center, radius };
    return { idx, center, radius, left: build(left, depth + 1), right: build(right, depth + 1) };
  };
  const root = build(pts.map((_, i) => i), 0);
  let bestI = -1;
  let bestD = Infinity;
  let visited = 0;
  let pruned = 0;
  const search = (node: BallNode) => {
    const lower = dist(BALL_QUERY, node.center) - node.radius;
    if (lower > bestD) {
      pruned++;
      const partial: Record<string, GeometryPointState> = { Q: "current" };
      node.idx.forEach((i) => (partial[`P${i}`] = "rejected"));
      if (bestI >= 0) partial[`P${bestI}`] = "hull";
      frames.push(fr(points, partial, bestI >= 0 ? [seg("Q", `P${bestI}`, "final")] : [],
        `枝刈り: この球は中心距離 ${f2(dist(BALL_QUERY, node.center))} − 半径 ${f2(node.radius)} = 下界 ${f2(lower)} > 現在の最良 ${f2(bestD)}。三角不等式により中の${node.idx.length}点はどれも最良になり得ない`,
        [circleOv(node.center, node.radius, "rejected")]));
      return;
    }
    if (!node.left || !node.right) {
      for (const i of node.idx) {
        visited++;
        const d = dist(BALL_QUERY, pts[i]);
        if (d < bestD) { bestD = d; bestI = i; }
      }
      const partial: Record<string, GeometryPointState> = { Q: "current" };
      node.idx.forEach((i) => (partial[`P${i}`] = i === bestI ? "hull" : "candidate"));
      frames.push(fr(points, partial, [seg("Q", `P${bestI}`, "final")],
        `葉を精査: ${node.idx.map((i) => `P${i}=${f2(dist(BALL_QUERY, pts[i]))}`).join("・")}。現在の最良は P${bestI}(${f2(bestD)})`,
        [circleOv(node.center, node.radius, "active")]));
      return;
    }
    const order = [node.left, node.right].sort(
      (x, y) => dist(BALL_QUERY, x.center) - x.radius - (dist(BALL_QUERY, y.center) - y.radius),
    );
    order.forEach(search);
  };
  search(root);
  const partial: Record<string, GeometryPointState> = { Q: "current" };
  pts.forEach((_, i) => (partial[`P${i}`] = i === bestI ? "hull" : "rejected"));
  frames.push(fr(points, partial, [seg("Q", `P${bestI}`, "final")],
    `結論: 最近傍は P${bestI}(距離 ${f3(bestD)})で総当たりと同じ正確な答え。実距離を測ったのは${visited}/${pts.length}点、枝刈りした球は${pruned}個`));
  return { points, frames };
}

// ===========================================================================
// バットアルゴリズム: 周波数・パルス率・音量
// ===========================================================================
export const BAT_SEED = 2202;
export const BAT_COUNT = 8;
export const BAT_ITERS = 10;
function batRun(): Run {
  const rng = makeRng(BAT_SEED);
  let pos: V[] = Array.from({ length: BAT_COUNT }, () => [rng() * 10, rng() * 10]);
  let vel: V[] = pos.map(() => [0, 0]);
  const loud = new Array<number>(BAT_COUNT).fill(0.9);
  const pulse = new Array<number>(BAT_COUNT).fill(0.1);
  const steps: V[][] = [pos.map((p) => [...p] as V)];
  const notes: string[] = [];
  for (let t = 0; t < BAT_ITERS; t++) {
    const bi = bestOf(pos.map(sphere));
    const bestPos = pos[bi];
    let accepted = 0;
    const nextPos = pos.map((p) => [...p] as V);
    const nextVel = vel.map((v) => [...v] as V);
    for (let i = 0; i < BAT_COUNT; i++) {
      const p = pos[i];
      const freq = rng() * 2;
      nextVel[i] = add(vel[i], scale(sub(p, bestPos), -freq * 0.35));
      let cand = clampV(add(p, nextVel[i]), 0, 10);
      if (rng() > pulse[i])
        cand = clampV(add(bestPos, [gauss(rng) * 0.7, gauss(rng) * 0.7]), 0, 10);
      if (sphere(cand) < sphere(p) && rng() < loud[i]) {
        nextPos[i] = cand;
        loud[i] *= 0.9;
        pulse[i] = 0.1 + 0.9 * (1 - Math.exp(-0.25 * (t + 1)));
        accepted++;
      }
    }
    pos = nextPos;
    vel = nextVel;
    steps.push(pos.map((p) => [...p] as V));
    notes.push(
      `反復${t + 1}: 周波数 f∈[0,2] で最良解へ速度更新し、パルス率 r を超えた個体は最良解近傍を局所探索。受理${accepted}件、音量 A は平均 ${f2(loud.reduce((a, b) => a + b, 0) / BAT_COUNT)} まで低下、パルス率 r は最大 ${f2(Math.max(...pulse))} まで上昇。最良 f=${f3(Math.min(...pos.map(sphere)))}`,
    );
  }
  const points = trajPoints("T", steps, [optimumPoint()]);
  const frames: GeometryFrame[] = [
    trajFrame(points, "T", 0, BAT_COUNT, bestOf(steps[0].map(sphere)),
      `初期状態: コウモリ${BAT_COUNT}匹(固定シード ${BAT_SEED})、音量 A=0.90・パルス率 r=0.10。獲物 ◆(${G1_OPTIMUM[0]}, ${G1_OPTIMUM[1]}) へ近づくほど r を上げ A を下げて探索から精密測定へ移る。初期最良 f=${f3(Math.min(...steps[0].map(sphere)))}`,
      { OPT: "hull" }, contourOvs()),
  ];
  notes.forEach((note, t) =>
    frames.push(trajFrame(points, "T", t + 1, BAT_COUNT, bestOf(steps[t + 1].map(sphere)), note,
      { OPT: "hull" }, contourOvs())),
  );
  const last = steps[steps.length - 1];
  const bi = bestOf(last.map(sphere));
  frames.push(trajFrame(points, "T", steps.length - 1, BAT_COUNT, bi,
    `結論: ${BAT_ITERS}反復で最良 f=${f3(sphere(last[bi]))}(位置 ${f2(last[bi][0])}, ${f2(last[bi][1])})。音量低下で無謀な跳躍が減り、パルス率上昇で最良解近傍の精査が増えた`,
    { OPT: "hull" }, contourOvs()));
  return { points, frames };
}

// ===========================================================================
// ベジェ曲線軌道: de Casteljau の再帰線形補間
// ===========================================================================
export const BEZIER_CONTROL: V[] = [[1, 2], [3, 8.5], [7, 0.8], [9.2, 6.5]];
export const BEZIER_SAMPLES = 20;
function bezierPoint(ctrl: V[], t: number): { point: V; levels: V[][] } {
  const levels: V[][] = [ctrl];
  let cur = ctrl;
  while (cur.length > 1) {
    const next: V[] = [];
    for (let i = 0; i + 1 < cur.length; i++)
      next.push(add(scale(cur[i], 1 - t), scale(cur[i + 1], t)));
    levels.push(next);
    cur = next;
  }
  return { point: cur[0], levels };
}
function bezierRun(): Run {
  const ctrl = BEZIER_CONTROL;
  const curve: V[] = Array.from({ length: BEZIER_SAMPLES + 1 }, (_, i) =>
    bezierPoint(ctrl, i / BEZIER_SAMPLES).point,
  );
  const mid = bezierPoint(ctrl, 0.5);
  const points: GeometryPoint[] = [
    ...ctrl.map((p, i) => pt(`C${i}`, p, i === 0 || i === 3 ? "diamond" : "square")),
    ...curve.map((p, i) => pt(`B${i}`, p)),
    ...mid.levels[1].map((p, i) => pt(`Q${i}`, p, "triangle")),
    ...mid.levels[2].map((p, i) => pt(`R${i}`, p, "triangle")),
  ];
  const ctrlSegs = [0, 1, 2].map((i) => seg(`C${i}`, `C${i + 1}`, "rejected"));
  const frames: GeometryFrame[] = [
    fr(points, { C0: "hull", C1: "candidate", C2: "candidate", C3: "hull" }, ctrlSegs,
      `初期状態: 3次ベジェの制御点 C0(${ctrl[0][0]}, ${ctrl[0][1]})〜C3(${ctrl[3][0]}, ${ctrl[3][1]})。両端 C0・C3 は曲線が必ず通り、C1・C2 は接線方向を引く「引力」として働く(破線が制御多角形)`),
  ];
  const levelNames = ["制御点", "第1段の補間点 Q", "第2段の補間点 R", "曲線上の点"];
  for (let lvl = 1; lvl <= 3; lvl++) {
    const partial: Record<string, GeometryPointState> = {
      C0: "candidate", C1: "candidate", C2: "candidate", C3: "candidate",
    };
    const segs: GeometrySegment[] = [...ctrlSegs];
    if (lvl >= 1) mid.levels[1].forEach((_, i) => (partial[`Q${i}`] = lvl === 1 ? "current" : "candidate"));
    if (lvl >= 2) {
      mid.levels[2].forEach((_, i) => (partial[`R${i}`] = lvl === 2 ? "current" : "candidate"));
      segs.push(seg("Q0", "Q1", "active"), seg("Q1", "Q2", "active"));
    }
    if (lvl === 3) {
      partial[`B${BEZIER_SAMPLES / 2}`] = "current";
      segs.push(seg("R0", "R1", "active"));
    }
    const coords = mid.levels[lvl].map((p) => `(${f2(p[0])}, ${f2(p[1])})`).join("・");
    frames.push(fr(points, partial, segs,
      `de Casteljau t=0.5・${levelNames[lvl]}: 隣同士を (1−t):t=1:1 で線形補間して点が1つ減る。得られた${mid.levels[lvl].length}点は ${coords}`));
  }
  for (const upto of [5, 10, 15, BEZIER_SAMPLES]) {
    const partial: Record<string, GeometryPointState> = {
      C0: "hull", C1: "candidate", C2: "candidate", C3: "hull",
    };
    const segs: GeometrySegment[] = [...ctrlSegs];
    for (let i = 0; i <= upto; i++) partial[`B${i}`] = i === upto ? "current" : "hull";
    for (let i = 0; i < upto; i++) segs.push(seg(`B${i}`, `B${i + 1}`, "final"));
    const t = upto / BEZIER_SAMPLES;
    frames.push(fr(points, partial, segs,
      upto === BEZIER_SAMPLES
        ? `結論: t=0→1 を${BEZIER_SAMPLES}分割して曲線全体が得られた。始点 (${f2(curve[0][0])}, ${f2(curve[0][1])})・中点 t=0.5 (${f2(curve[10][0])}, ${f2(curve[10][1])})・終点 (${f2(curve[20][0])}, ${f2(curve[20][1])})。制御点を動かすだけで形を直感的に編集できる`
        : `t=${f2(t)} まで描画: 曲線上の点は (${f2(curve[upto][0])}, ${f2(curve[upto][1])})。各 t で de Casteljau の補間を繰り返す`));
  }
  return { points, frames };
}

// ===========================================================================
// BFGS: 逆ヘッセ近似の更新で Rosenbrock 関数を最小化
// ===========================================================================
export const BFGS_START: V = [-1.2, 1];
export const rosenbrock = (p: V) => (1 - p[0]) ** 2 + 100 * (p[1] - p[0] ** 2) ** 2;
const rosenGrad = (p: V): V => [
  -2 * (1 - p[0]) - 400 * p[0] * (p[1] - p[0] ** 2),
  200 * (p[1] - p[0] ** 2),
];
function bfgsRun(): Run {
  let x: V = [...BFGS_START] as V;
  let g = rosenGrad(x);
  let H: [V, V] = [[1, 0], [0, 1]];
  const path: V[] = [[...x] as V];
  const notes: string[] = [];
  for (let k = 0; k < 80 && norm(g) > 1e-3; k++) {
    const p: V = [
      -(H[0][0] * g[0] + H[0][1] * g[1]),
      -(H[1][0] * g[0] + H[1][1] * g[1]),
    ];
    let alpha = 1;
    while (rosenbrock(add(x, scale(p, alpha))) > rosenbrock(x) + 1e-4 * alpha * dot(g, p) && alpha > 1e-8)
      alpha *= 0.5;
    const xNew = add(x, scale(p, alpha));
    const gNew = rosenGrad(xNew);
    const s = sub(xNew, x);
    const y = sub(gNew, g);
    const rho = 1 / Math.max(dot(y, s), 1e-12);
    // H ← (I−ρsyᵀ)H(I−ρysᵀ)+ρssᵀ
    const A: [V, V] = [
      [1 - rho * s[0] * y[0], -rho * s[0] * y[1]],
      [-rho * s[1] * y[0], 1 - rho * s[1] * y[1]],
    ];
    const mul = (M: [V, V], N: [V, V]): [V, V] => [
      [M[0][0] * N[0][0] + M[0][1] * N[1][0], M[0][0] * N[0][1] + M[0][1] * N[1][1]],
      [M[1][0] * N[0][0] + M[1][1] * N[1][0], M[1][0] * N[0][1] + M[1][1] * N[1][1]],
    ];
    const At: [V, V] = [[A[0][0], A[1][0]], [A[0][1], A[1][1]]];
    const core = mul(mul(A, H), At);
    H = [
      [core[0][0] + rho * s[0] * s[0], core[0][1] + rho * s[0] * s[1]],
      [core[1][0] + rho * s[1] * s[0], core[1][1] + rho * s[1] * s[1]],
    ];
    notes.push(
      `反復${k + 1}: 探索方向 p=−Hg=(${f3(p[0])}, ${f3(p[1])})、Armijo条件を満たす刻み α=${f3(alpha)}。x=(${f3(xNew[0])}, ${f3(xNew[1])})、f=${f3(rosenbrock(xNew))}、|g|=${f3(norm(gNew))}。s・y から ρ=1/(yᵀs)=${f3(rho)} で逆ヘッセ近似 H を更新(2階微分は計算しない)`,
    );
    x = xNew;
    g = gNew;
    path.push([...x] as V);
  }
  const points = [
    ...path.map((p, i) => pt(`X${i}`, p)),
    pt("OPT", [1, 1], "diamond"),
  ];
  const frames: GeometryFrame[] = [
    fr(points, { X0: "current", OPT: "hull" }, [],
      `初期状態: Rosenbrock関数 f=(1−x)²+100(y−x²)² を x₀=(${BFGS_START[0]}, ${BFGS_START[1]})、f=${f2(rosenbrock(BFGS_START))} から最小化する。最適解は ◆(1, 1)。細長い谷 y=x² に沿うため最急降下はジグザグするが、BFGSは勾配の変化から曲率を推定する`),
  ];
  notes.forEach((note, k) => {
    const partial: Record<string, GeometryPointState> = { OPT: "hull" };
    const segs: GeometrySegment[] = [];
    for (let i = 0; i <= k + 1; i++) partial[`X${i}`] = i === k + 1 ? "current" : "candidate";
    for (let i = 0; i <= k; i++) segs.push(seg(`X${i}`, `X${i + 1}`, "active"));
    frames.push(fr(points, partial, segs, note));
  });
  const partial: Record<string, GeometryPointState> = { OPT: "hull" };
  const segs: GeometrySegment[] = [];
  path.forEach((_, i) => (partial[`X${i}`] = i === path.length - 1 ? "hull" : "candidate"));
  for (let i = 0; i + 1 < path.length; i++) segs.push(seg(`X${i}`, `X${i + 1}`, "final"));
  frames.push(fr(points, partial, segs,
    `結論: ${path.length - 1}反復で x=(${f3(x[0])}, ${f3(x[1])})、f=${rosenbrock(x).toExponential(2)}、|g|=${norm(g).toExponential(2)} まで収束。ヘッセ行列を一度も計算せず、勾配の差 y と移動 s だけで谷の形を学習した`));
  return { points, frames };
}

// ===========================================================================
// Catmull-Clark細分割: 立方体(等角投影)の面点・辺点・頂点更新
// ===========================================================================
type V3 = [number, number, number];
export const CC_VERTICES: V3[] = [
  [0, 0, 0], [2, 0, 0], [2, 2, 0], [0, 2, 0],
  [0, 0, 2], [2, 0, 2], [2, 2, 2], [0, 2, 2],
];
export const CC_FACES: number[][] = [
  [0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1],
  [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0],
];
const project = (p: V3): V => [5 + (p[0] - p[1]) * 1.15, 1.2 + (p[0] + p[1]) * 0.55 + p[2] * 1.5];
function catmullClarkRun(): Run {
  const verts = CC_VERTICES;
  const faces = CC_FACES;
  const avg3 = (ps: V3[]): V3 => [
    ps.reduce((s, p) => s + p[0], 0) / ps.length,
    ps.reduce((s, p) => s + p[1], 0) / ps.length,
    ps.reduce((s, p) => s + p[2], 0) / ps.length,
  ];
  const facePts = faces.map((f) => avg3(f.map((i) => verts[i])));
  const edgeMap = new Map<string, { a: number; b: number; faces: number[] }>();
  faces.forEach((f, fi) =>
    f.forEach((a, i) => {
      const b = f[(i + 1) % f.length];
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      const e = edgeMap.get(key) ?? { a: Math.min(a, b), b: Math.max(a, b), faces: [] };
      e.faces.push(fi);
      edgeMap.set(key, e);
    }),
  );
  const edges = [...edgeMap.values()];
  const edgePts = edges.map((e) =>
    avg3([verts[e.a], verts[e.b], ...e.faces.map((fi) => facePts[fi])]),
  );
  const newVerts = verts.map((v, vi) => {
    const adjFaces = faces.map((f, fi) => ({ f, fi })).filter(({ f }) => f.includes(vi));
    const F = avg3(adjFaces.map(({ fi }) => facePts[fi]));
    const adjEdges = edges.filter((e) => e.a === vi || e.b === vi);
    const R = avg3(adjEdges.map((e) => avg3([verts[e.a], verts[e.b]])));
    const n = adjFaces.length;
    return [0, 1, 2].map(
      (d) => (F[d] + 2 * R[d] + (n - 3) * v[d]) / n,
    ) as V3;
  });
  const points: GeometryPoint[] = [
    ...verts.map((p, i) => pt(`V${i}`, project(p), "square")),
    ...facePts.map((p, i) => pt(`F${i}`, project(p), "diamond")),
    ...edgePts.map((p, i) => pt(`E${i}`, project(p), "triangle")),
    ...newVerts.map((p, i) => pt(`W${i}`, project(p))),
  ];
  const origSegs = edges.map((e) => seg(`V${e.a}`, `V${e.b}`, "rejected"));
  const frames: GeometryFrame[] = [
    fr(points, Object.fromEntries(verts.map((_, i) => [`V${i}`, "candidate" as const])), origSegs,
      `初期状態: 立方体の制御メッシュ(頂点8・辺12・面6)を等角投影で表示。1回の細分割で各面が4つの四角形になり、面6→24、頂点8→26になる`),
  ];
  frames.push(fr(points,
    { ...Object.fromEntries(verts.map((_, i) => [`V${i}`, "candidate" as const])),
      ...Object.fromEntries(facePts.map((_, i) => [`F${i}`, "current" as const])) },
    origSegs,
    `面点: 各面の4頂点の平均に ◆ を打つ。例えば上面の面点は (${facePts[1].map(f2).join(", ")})。計${facePts.length}個`));
  frames.push(fr(points,
    { ...Object.fromEntries(verts.map((_, i) => [`V${i}`, "candidate" as const])),
      ...Object.fromEntries(facePts.map((_, i) => [`F${i}`, "candidate" as const])),
      ...Object.fromEntries(edgePts.map((_, i) => [`E${i}`, "current" as const])) },
    origSegs,
    `辺点: 各辺について「両端点+共有する2面の面点」4点の平均に ▲ を打つ。例えば辺 V${edges[0].a}-V${edges[0].b} の辺点は (${edgePts[0].map(f2).join(", ")})。計${edgePts.length}個で、辺の中点より内側に寄るのが丸みの源`));
  frames.push(fr(points,
    { ...Object.fromEntries(facePts.map((_, i) => [`F${i}`, "candidate" as const])),
      ...Object.fromEntries(edgePts.map((_, i) => [`E${i}`, "candidate" as const])),
      ...Object.fromEntries(newVerts.map((_, i) => [`W${i}`, "current" as const])) },
    [],
    `頂点更新: v'=(F+2R+(n−3)P)/n(F=隣接面点の平均、R=隣接辺中点の平均、n=3)。例えば V0(${verts[0].join(", ")}) → W0(${newVerts[0].map(f2).join(", ")}) と中心へ寄る`));
  const edgeIndex = new Map(edges.map((e, i) => [`${e.a}-${e.b}`, i]));
  const newSegSet = new Map<string, GeometrySegment>();
  const addSeg = (a: string, b: string) => {
    const key = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (!newSegSet.has(key)) newSegSet.set(key, seg(a, b, "final"));
  };
  faces.forEach((f, fi) =>
    f.forEach((v, i) => {
      const next = f[(i + 1) % f.length];
      const eIdx = edgeIndex.get(v < next ? `${v}-${next}` : `${next}-${v}`)!;
      addSeg(`W${v}`, `E${eIdx}`);
      addSeg(`E${eIdx}`, `F${fi}`);
    }),
  );
  const partial: Record<string, GeometryPointState> = {};
  facePts.forEach((_, i) => (partial[`F${i}`] = "hull"));
  edgePts.forEach((_, i) => (partial[`E${i}`] = "hull"));
  newVerts.forEach((_, i) => (partial[`W${i}`] = "hull"));
  frames.push(fr(points, partial, [...newSegSet.values()],
    `結論: 新しい頂点26・辺${newSegSet.size}・面24の細分割メッシュが得られた(オイラー標数 26−${newSegSet.size}+24=2)。角が取れて丸みを帯び、繰り返すほど極限曲面(Bスプライン曲面)に近づく`));
  return { points, frames };
}

// ===========================================================================
// Chanのアルゴリズム: 部分凸包 + ギフト包装による併合
// ===========================================================================
export const CHAN_POINTS: V[] = [
  [1, 5], [2.5, 8.5], [5, 9.2], [8, 8], [9.2, 5], [7.5, 1.5],
  [4, 0.8], [1.8, 2], [3.5, 5], [5.5, 6.5], [6.5, 3.5], [4.5, 3],
  [3, 7], [7, 6], [5.8, 4.8], [2.8, 3.8],
];
export const CHAN_GROUP = 4;
function monotoneHull(pts: V[], idx: number[]): number[] {
  const sorted = [...idx].sort((a, b) => pts[a][0] - pts[b][0] || pts[a][1] - pts[b][1]);
  if (sorted.length <= 1) return sorted;
  const half = (list: number[]) => {
    const h: number[] = [];
    for (const i of list) {
      while (h.length >= 2 && cross(pts[h[h.length - 2]], pts[h[h.length - 1]], pts[i]) <= 0) h.pop();
      h.push(i);
    }
    return h;
  };
  const lower = half(sorted);
  const upper = half([...sorted].reverse());
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}
function chanRun(): Run {
  const pts = CHAN_POINTS;
  const points = pts.map((p, i) => pt(`P${i}`, p));
  const groups: number[][] = [];
  for (let i = 0; i < pts.length; i += CHAN_GROUP)
    groups.push(pts.map((_, j) => j).slice(i, i + CHAN_GROUP));
  const frames: GeometryFrame[] = [
    fr(points, Object.fromEntries(points.map((p) => [p.id, "candidate" as const])), [],
      `初期状態: ${pts.length}点をサイズ m=${CHAN_GROUP} の${groups.length}グループに分ける。各グループの凸包を先に求め(全体で O(n log m))、次にギフト包装で併合する。出力頂点数 h が小さいほど速い出力鋭敏型`),
  ];
  const subHulls = groups.map((g) => monotoneHull(pts, g));
  subHulls.forEach((hull, gi) => {
    const partial: Record<string, GeometryPointState> = {};
    groups[gi].forEach((i) => (partial[`P${i}`] = hull.includes(i) ? "hull" : "rejected"));
    const segs = hull.map((v, i) => seg(`P${v}`, `P${hull[(i + 1) % hull.length]}`, "active"));
    frames.push(fr(points, partial, segs,
      `第1段階・グループ${gi + 1}: ${groups[gi].map((i) => `P${i}`).join("・")} の部分凸包は ${hull.map((i) => `P${i}`).join("→")}(${hull.length}頂点)。内部の点は全体の凸包にもなれないので以後無視できる`));
  });
  const candidates = [...new Set(subHulls.flat())];
  const start = candidates.reduce((m, i) => (pts[i][0] < pts[m][0] ? i : m), candidates[0]);
  const hull: number[] = [start];
  let current = start;
  const segs: GeometrySegment[] = [];
  for (let guard = 0; guard <= candidates.length; guard++) {
    let next = candidates.find((i) => i !== current)!;
    for (const i of candidates) {
      if (i === current || i === next) continue;
      if (cross(pts[current], pts[next], pts[i]) < 0) next = i;
    }
    segs.push(seg(`P${current}`, `P${next}`, "active"));
    const partial: Record<string, GeometryPointState> = {};
    candidates.forEach((i) => (partial[`P${i}`] = "candidate"));
    hull.forEach((i) => (partial[`P${i}`] = "hull"));
    partial[`P${next}`] = "current";
    frames.push(fr(points, partial, [...segs],
      `第2段階・ギフト包装: P${current} から各部分凸包の接点候補${candidates.length}点だけを調べ、最も外側(右側)にある P${next} を次の頂点に選ぶ。全${pts.length}点ではなく候補だけを見るのが高速化の肝`));
    if (next === start) break;
    hull.push(next);
    current = next;
  }
  const partial: Record<string, GeometryPointState> = {};
  points.forEach((p, i) => (partial[p.id] = hull.includes(i) ? "hull" : "rejected"));
  frames.push(fr(points, partial, segs.map((s) => ({ ...s, state: "final" as const })),
    `結論: 凸包は ${hull.map((i) => `P${i}`).join("→")} の${hull.length}角形(h=${hull.length})。計算量 O(n log h) で、h が小さいほどグラハムスキャン O(n log n) より速くなる`));
  return { points, frames };
}

// ===========================================================================
// CMA-ES: 共分散行列を学習しながらサンプリング
// ===========================================================================
export const CMA_SEED = 3303;
export const CMA_LAMBDA = 10;
export const CMA_MU = 5;
export const CMA_GENS = 8;
export const CMA_CENTER: V = [7, 6];
const cmaObjective = (p: V) => {
  const d = sub(p, CMA_CENTER);
  const u = (d[0] + d[1]) / Math.SQRT2;
  const v = (d[0] - d[1]) / Math.SQRT2;
  return u * u + 12 * v * v;
};
function cmaRun(): Run {
  const rng = makeRng(CMA_SEED);
  let mean: V = [2.5, 2.5];
  let sigma = 1.6;
  let C: [V, V] = [[1, 0], [0, 1]];
  let path: V = [0, 0];
  const weights = Array.from({ length: CMA_MU }, (_, i) =>
    Math.log(CMA_MU + 0.5) - Math.log(i + 1),
  );
  const wSum = weights.reduce((a, b) => a + b, 0);
  const w = weights.map((x) => x / wSum);
  const muEff = 1 / w.reduce((s, x) => s + x * x, 0);
  const steps: V[][] = [];
  const means: V[] = [];
  const ellipses: GeometryOverlay[][] = [];
  const notes: string[] = [];
  const ellipseOv = (m: V, cov: [V, V], s: number): GeometryOverlay[] => {
    const tr = cov[0][0] + cov[1][1];
    const det = cov[0][0] * cov[1][1] - cov[0][1] * cov[1][0];
    const disc = Math.sqrt(Math.max(0, (tr / 2) ** 2 - det));
    const l1 = tr / 2 + disc;
    const l2 = Math.max(tr / 2 - disc, 1e-9);
    const theta = 0.5 * Math.atan2(2 * cov[0][1], cov[0][0] - cov[1][1]);
    const ring: V[] = Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2;
      const ex = 2 * s * Math.sqrt(l1) * Math.cos(a);
      const ey = 2 * s * Math.sqrt(l2) * Math.sin(a);
      return [
        m[0] + ex * Math.cos(theta) - ey * Math.sin(theta),
        m[1] + ex * Math.sin(theta) + ey * Math.cos(theta),
      ] as V;
    });
    return ring.map((p, i) => lineOv(p, ring[(i + 1) % ring.length], "active"));
  };
  for (let gen = 0; gen < CMA_GENS; gen++) {
    const l11 = Math.sqrt(Math.max(C[0][0], 1e-12));
    const l21 = C[1][0] / l11;
    const l22 = Math.sqrt(Math.max(C[1][1] - l21 * l21, 1e-12));
    const samples: V[] = [];
    const zs: V[] = [];
    for (let i = 0; i < CMA_LAMBDA; i++) {
      const z: V = [gauss(rng), gauss(rng)];
      zs.push(z);
      samples.push(clampV(add(mean, scale([l11 * z[0], l21 * z[0] + l22 * z[1]], sigma)), 0, 10));
    }
    steps.push(samples);
    means.push([...mean] as V);
    ellipses.push(ellipseOv(mean, C, sigma));
    const order = samples.map((_, i) => i).sort((a, b) => cmaObjective(samples[a]) - cmaObjective(samples[b]));
    const oldMean = mean;
    mean = [0, 0];
    order.slice(0, CMA_MU).forEach((idx, rank) => {
      mean = add(mean, scale(samples[idx], w[rank]));
    });
    const stepVec = scale(sub(mean, oldMean), 1 / sigma);
    const cc = 4 / (2 + 4);
    path = add(scale(path, 1 - cc), scale(stepVec, Math.sqrt(cc * (2 - cc) * muEff)));
    const c1 = 2 / ((2 + 1.3) ** 2 + muEff);
    const cmu = Math.min(1 - c1, (2 * (muEff - 2 + 1 / muEff)) / ((2 + 2) ** 2 + muEff));
    const newC: [V, V] = [
      [C[0][0] * (1 - c1 - cmu), C[0][1] * (1 - c1 - cmu)],
      [C[1][0] * (1 - c1 - cmu), C[1][1] * (1 - c1 - cmu)],
    ];
    const addOuter = (vec: V, coef: number) => {
      newC[0][0] += coef * vec[0] * vec[0];
      newC[0][1] += coef * vec[0] * vec[1];
      newC[1][0] += coef * vec[1] * vec[0];
      newC[1][1] += coef * vec[1] * vec[1];
    };
    addOuter(path, c1);
    order.slice(0, CMA_MU).forEach((idx, rank) => {
      const y = scale(sub(samples[idx], oldMean), 1 / sigma);
      addOuter(y, cmu * w[rank]);
    });
    C = newC;
    const cs = (muEff + 2) / (2 + muEff + 5);
    sigma *= Math.exp((cs / 1.5) * (norm(path) / 1.25 - 1));
    sigma = clamp(sigma, 0.05, 3);
    notes.push(
      `世代${gen + 1}: N(m, σ²C) から λ=${CMA_LAMBDA} 個をサンプリング(楕円が2σ等高線)。上位 μ=${CMA_MU} の重み付き平均へ m を移し、進化パス長 |p|=${f2(norm(path))} で σ=${f3(sigma)} に調整、成功方向の外積で C を更新。最良 f=${f3(cmaObjective(samples[order[0]]))}、m の f=${f3(cmaObjective(mean))}`,
    );
  }
  steps.push(Array.from({ length: CMA_LAMBDA }, () => mean));
  means.push([...mean] as V);
  ellipses.push(ellipseOv(mean, C, sigma));
  const points = trajPoints("S", steps, [
    ...means.map((m, i) => pt(`M${i}`, m, "diamond")),
    pt("OPT", CMA_CENTER, "diamond"),
  ]);
  const frames: GeometryFrame[] = notes.map((note, gen) =>
    trajFrame(points, "S", gen, CMA_LAMBDA, bestOf(steps[gen].map(cmaObjective)),
      gen === 0
        ? `初期状態: 平均 m=(${means[0][0]}, ${means[0][1]})、σ=1.60、C=単位行列(等方的な円)。目的関数は ◆(${CMA_CENTER[0]}, ${CMA_CENTER[1]}) を通る細長い谷(方向で曲率12倍差)。${note}`
        : note,
      { [`M${gen}`]: "current", OPT: "hull" }, ellipses[gen]),
  );
  const lastMean = means[means.length - 1];
  frames.push(trajFrame(points, "S", CMA_GENS, CMA_LAMBDA, 0,
    `結論: ${CMA_GENS}世代で平均 m=(${f2(lastMean[0])}, ${f2(lastMean[1])})、f(m)=${f3(cmaObjective(lastMean))}、σ=${f3(sigma)}。共分散の楕円が谷の向き(45°)に伸びて地形に適応したのが、等方的な進化戦略との違い`,
    { [`M${CMA_GENS}`]: "hull", OPT: "hull" }, ellipses[CMA_GENS]));
  return { points, frames };
}

// ===========================================================================
// 共役勾配法: Ax=b を A共役な方向で解く
// ===========================================================================
export const CG_A: [V, V] = [[5, 2], [2, 4]];
export const CG_B: V = [9, 8];
export const CG_X0: V = [0, 0];
const matVec = (A: [V, V], x: V): V => [dot(A[0], x), dot(A[1], x)];
function cgRun(): Run {
  const A = CG_A;
  const b = CG_B;
  let x: V = [...CG_X0] as V;
  let r = sub(b, matVec(A, x));
  let p: V = [...r] as V;
  const xs: V[] = [[...x] as V];
  const details: { alpha: number; beta: number; rNorm: number; conj: number }[] = [];
  const ps: V[] = [];
  for (let k = 0; k < 2; k++) {
    const Ap = matVec(A, p);
    const alpha = dot(r, r) / dot(p, Ap);
    ps.push([...p] as V);
    x = add(x, scale(p, alpha));
    const rNew = sub(r, scale(Ap, alpha));
    const beta = dot(rNew, rNew) / dot(r, r);
    const pNew = add(rNew, scale(p, beta));
    details.push({
      alpha, beta, rNorm: norm(rNew),
      conj: k === 0 ? 0 : dot(ps[0], matVec(A, p)),
    });
    xs.push([...x] as V);
    r = rNew;
    p = pNew;
  }
  const exact: V = [1.25, 1.375];
  const points: GeometryPoint[] = [
    ...xs.map((v, i) => pt(`X${i}`, v, i === 2 ? "diamond" : "circle")),
    pt("SOL", exact, "diamond"),
    pt("R0", add(xs[0], scale(sub(b, matVec(A, xs[0])), 0.12)), "triangle"),
  ];
  const contour = (c: V, rx: number, ry: number): GeometryOverlay[] =>
    Array.from({ length: 20 }, (_, i) => {
      const a1 = (i / 20) * Math.PI * 2;
      const a2 = ((i + 1) / 20) * Math.PI * 2;
      return lineOv(
        [c[0] + rx * Math.cos(a1), c[1] + ry * Math.sin(a1)],
        [c[0] + rx * Math.cos(a2), c[1] + ry * Math.sin(a2)],
        "guide",
      );
    });
  const ovs = [...contour(exact, 1.6, 1.15), ...contour(exact, 0.8, 0.58)];
  const frames: GeometryFrame[] = [
    fr(points, { X0: "current", SOL: "hull", R0: "candidate" }, [seg("X0", "R0", "active")],
      `初期状態: A=[[5,2],[2,4]]、b=(9, 8) を x₀=(0, 0) から解く。Ax=b は二次形式 ½xᵀAx−bᵀx の最小化と等しく、等高線は ◆ 解 (${exact[0]}, ${exact[1]}) を中心とする楕円。初期残差 r₀=b−Ax₀=(9, 8)、|r₀|=${f2(norm(b))}、探索方向 p₀=r₀`,
      ovs),
    fr(points, { X0: "candidate", X1: "current", SOL: "hull" }, [seg("X0", "X1", "active")],
      `反復1: α₀=(r₀ᵀr₀)/(p₀ᵀAp₀)=${f3(details[0].alpha)} だけ p₀ 方向へ進み x₁=(${f3(xs[1][0])}, ${f3(xs[1][1])})。残差は |r₁|=${f3(details[0].rNorm)} まで減り、p₀ 方向ではこれ以上進んでも改善しない(直線上の最小点)`,
      ovs),
    fr(points, { X0: "candidate", X1: "current", SOL: "hull" }, [seg("X0", "X1", "rejected")],
      `次の方向は残差そのものではなく p₁=r₁+β₀p₀(β₀=(r₁ᵀr₁)/(r₀ᵀr₀)=${f3(details[0].beta)})。これで p₀ と A共役(p₀ᵀAp₁=0)になり、前の方向の改善を壊さずに進める`,
      ovs),
    fr(points, { X0: "candidate", X1: "candidate", X2: "current", SOL: "hull" },
      [seg("X0", "X1", "rejected"), seg("X1", "X2", "active")],
      `反復2: α₁=${f3(details[1].alpha)} で x₂=(${f3(xs[2][0])}, ${f3(xs[2][1])})、残差 |r₂|=${details[1].rNorm.toExponential(2)}。共役性の確認 p₀ᵀAp₁=${details[1].conj.toExponential(2)}≈0`,
      ovs),
    fr(points, { X0: "candidate", X1: "candidate", X2: "hull", SOL: "hull" },
      [seg("X0", "X1", "final"), seg("X1", "X2", "final")],
      `結論: 2次元なので理論どおり高々2反復で厳密解 (${exact[0]}, ${exact[1]}) に到達(Ax₂=(${f3(matVec(A, xs[2])[0])}, ${f3(matVec(A, xs[2])[1])})=b)。大規模疎行列では行列ベクトル積だけで済むのが強み`,
      ovs),
  ];
  return { points, frames };
}

// ===========================================================================
// 制約付きドロネー: 制約辺と交わる三角形を取り除き、空洞を再分割
// ===========================================================================
export const CDT_POINTS: V[] = [
  [0.5, 1], [3, 0.3], [7, 0.6], [9.5, 2], [9, 7], [6, 9.2],
  [2, 8.6], [0.4, 5], [3.5, 4], [6.5, 4.6], [5, 2.4], [5, 6.6],
];
export const CDT_CONSTRAINT: [number, number] = [7, 3];
const segIntersectProper = (a: V, b: V, c: V, d: V): boolean => {
  const d1 = cross(c, d, a);
  const d2 = cross(c, d, b);
  const d3 = cross(a, b, c);
  const d4 = cross(a, b, d);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) &&
    ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
};
function triangulatePolygon(pts: V[], poly: number[]): Tri[] {
  // 最小角を最大化する最適三角形分割(DP)。対角線が多角形内にあるものだけ許す。
  const n = poly.length;
  if (n < 3) return [];
  if (n === 3) return [[poly[0], poly[1], poly[2]]];
  const inside = (p: V): boolean => {
    let c = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const a = pts[poly[i]];
      const b = pts[poly[j]];
      if (a[1] > p[1] !== b[1] > p[1] &&
        p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  };
  const diagonalOk = (i: number, j: number): boolean => {
    if (Math.abs(i - j) <= 1 || (i === 0 && j === n - 1)) return true;
    const a = pts[poly[i]];
    const b = pts[poly[j]];
    for (let k = 0; k < n; k++) {
      const c = pts[poly[k]];
      const d = pts[poly[(k + 1) % n]];
      if (segIntersectProper(a, b, c, d)) return false;
    }
    return inside(scale(add(a, b), 0.5));
  };
  const minAngle = (t: Tri): number => {
    const angles = t.map((v, i) => {
      const a = sub(pts[t[(i + 1) % 3]], pts[v]);
      const b = sub(pts[t[(i + 2) % 3]], pts[v]);
      return Math.acos(clamp(dot(a, b) / (norm(a) * norm(b)), -1, 1));
    });
    return Math.min(...angles);
  };
  const memo = new Map<string, { score: number; tris: Tri[] } | null>();
  const solve = (i: number, j: number): { score: number; tris: Tri[] } | null => {
    if (j - i < 2) return { score: Infinity, tris: [] };
    if (j - i === 2) {
      const t: Tri = [poly[i], poly[i + 1], poly[j]];
      return { score: minAngle(t), tris: [t] };
    }
    const key = `${i}-${j}`;
    if (memo.has(key)) return memo.get(key)!;
    let best: { score: number; tris: Tri[] } | null = null;
    for (let k = i + 1; k < j; k++) {
      if (!diagonalOk(i, k) || !diagonalOk(k, j)) continue;
      const left = solve(i, k);
      const right = solve(k, j);
      if (!left || !right) continue;
      const t: Tri = [poly[i], poly[k], poly[j]];
      const score = Math.min(minAngle(t), left.score, right.score);
      if (!best || score > best.score)
        best = { score, tris: [t, ...left.tris, ...right.tris] };
    }
    memo.set(key, best);
    return best;
  };
  return solve(0, n - 1)?.tris ?? [];
}
function cdtRun(): Run {
  const pts = CDT_POINTS;
  const [ca, cb] = CDT_CONSTRAINT;
  const points = pts.map((p, i) =>
    pt(`P${i}`, p, i === ca || i === cb ? "diamond" : "circle"),
  );
  const tris = delaunay(pts);
  const crossing = tris.filter((t) =>
    [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]].some(
      ([a, b]) =>
        a !== ca && a !== cb && b !== ca && b !== cb &&
        segIntersectProper(pts[ca], pts[cb], pts[a], pts[b]),
    ),
  );
  const kept = tris.filter((t) => !crossing.includes(t));
  const edgeUse = new Map<string, { a: number; b: number; count: number }>();
  for (const t of crossing)
    for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]] as const) {
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      const e = edgeUse.get(key) ?? { a, b, count: 0 };
      e.count++;
      edgeUse.set(key, e);
    }
  const boundary = [...edgeUse.values()].filter((e) => e.count === 1);
  // 境界をたどって空洞の輪郭を作り、制約辺の両端で2つの多角形に分ける
  const adj = new Map<number, number[]>();
  boundary.forEach(({ a, b }) => {
    adj.set(a, [...(adj.get(a) ?? []), b]);
    adj.set(b, [...(adj.get(b) ?? []), a]);
  });
  const cycle: number[] = [ca];
  let prev = -1;
  let cur = ca;
  for (let guard = 0; guard < 100; guard++) {
    const nexts = (adj.get(cur) ?? []).filter((v) => v !== prev);
    if (nexts.length === 0) break;
    const next = nexts[0];
    if (next === ca) break;
    cycle.push(next);
    prev = cur;
    cur = next;
  }
  const cbPos = cycle.indexOf(cb);
  const polyA = cycle.slice(0, cbPos + 1);
  const polyB = [...cycle.slice(cbPos), ca];
  const newTris = [
    ...triangulatePolygon(pts, polyA),
    ...triangulatePolygon(pts, polyB),
  ];
  const finalTris = [...kept, ...newTris];
  const constraintSeg = seg(`P${ca}`, `P${cb}`, "active");
  const frames: GeometryFrame[] = [
    fr(points, { [`P${ca}`]: "current", [`P${cb}`]: "current",
      ...Object.fromEntries(pts.map((_, i) => [`P${i}`, "candidate" as const])) },
      [constraintSeg],
      `初期状態: ${pts.length}点と、必ず辺として含めたい制約辺 P${ca}−P${cb}(壁・境界線)。まず制約を無視して通常のドロネー分割を作る`),
    fr(points, Object.fromEntries(pts.map((_, i) => [`P${i}`, "candidate" as const])),
      [...triEdges(tris).map(([a, b]) => seg(`P${a}`, `P${b}`, "rejected")), constraintSeg],
      `通常のドロネー分割は${tris.length}三角形だが、制約辺を横切る辺を持つ三角形が${crossing.length}個ある。このままでは壁を跨ぐ三角形ができてしまう`),
    fr(points, Object.fromEntries(pts.map((_, i) => [`P${i}`, "candidate" as const])),
      [...triEdges(kept).map(([a, b]) => seg(`P${a}`, `P${b}`, "rejected")),
       ...boundary.map(({ a, b }) => seg(`P${a}`, `P${b}`, "active")), constraintSeg],
      `制約辺と交わる${crossing.length}三角形を取り除くと空洞ができ、輪郭は ${cycle.map((i) => `P${i}`).join("→")}。制約辺で空洞を ${polyA.length}頂点と ${polyB.length}頂点 の2つの多角形に分ける`),
    fr(points, Object.fromEntries(pts.map((_, i) => [`P${i}`, "candidate" as const])),
      [...triEdges(kept).map(([a, b]) => seg(`P${a}`, `P${b}`, "rejected")),
       ...triEdges(newTris).map(([a, b]) => seg(`P${a}`, `P${b}`, "active"))],
      `2つの多角形を、最小角が最大になる三角形分割(ドロネー条件に最も近い質)で埋め戻す。新しい三角形は${newTris.length}個で、制約辺 P${ca}−P${cb} が辺として組み込まれた`),
  ];
  const partial: Record<string, GeometryPointState> = {};
  pts.forEach((_, i) => (partial[`P${i}`] = i === ca || i === cb ? "current" : "hull"));
  frames.push(fr(points, partial,
    triEdges(finalTris).map(([a, b]) =>
      seg(`P${a}`, `P${b}`, (a === ca && b === cb) || (a === cb && b === ca) ? "active" : "final")),
    `結論: 制約辺を保持したまま${finalTris.length}三角形・${triEdges(finalTris).length}辺の分割が完成。制約辺以外の部分はドロネーに近い質を保ち、壁を跨ぐ三角形は0個`));
  return { points, frames };
}

// ===========================================================================
// 凸包層分解: 凸包を求めては取り除く
// ===========================================================================
export const LAYERS_POINTS: V[] = [
  [1, 5], [3, 8.8], [6.5, 9.3], [9.3, 6], [8, 1.8], [4.5, 0.7], [1.6, 2.2],
  [3, 6.8], [6.8, 7.2], [7.6, 3.8], [4.2, 2.6], [2.8, 4.4],
  [4.6, 5.8], [6, 4.6], [5, 4], [5.4, 5.2],
];
function convexLayersRun(): Run {
  const pts = LAYERS_POINTS;
  const points = pts.map((p, i) => pt(`P${i}`, p));
  const frames: GeometryFrame[] = [
    fr(points, Object.fromEntries(points.map((p) => [p.id, "candidate" as const])), [],
      `初期状態: ${pts.length}点。凸包を求めて取り除く操作を繰り返し、外側から内側へ「深さ」の層に分解する`),
  ];
  let remaining = pts.map((_, i) => i);
  const layers: number[][] = [];
  const doneSegs: GeometrySegment[] = [];
  while (remaining.length > 0) {
    const hull = remaining.length <= 2 ? [...remaining] : monotoneHull(pts, remaining);
    layers.push(hull);
    const partial: Record<string, GeometryPointState> = {};
    layers.slice(0, -1).flat().forEach((i) => (partial[`P${i}`] = "rejected"));
    remaining.forEach((i) => (partial[`P${i}`] = "candidate"));
    hull.forEach((i) => (partial[`P${i}`] = "current"));
    const hullSegs = hull.length >= 3
      ? hull.map((v, i) => seg(`P${v}`, `P${hull[(i + 1) % hull.length]}`, "active"))
      : hull.length === 2 ? [seg(`P${hull[0]}`, `P${hull[1]}`, "active")] : [];
    frames.push(fr(points, partial, [...doneSegs, ...hullSegs],
      `第${layers.length}層: 残り${remaining.length}点の凸包は ${hull.map((i) => `P${i}`).join("→")}(${hull.length}点)。これを取り除いて次へ進む`));
    doneSegs.push(...hullSegs.map((s) => ({ ...s, state: "rejected" as const })));
    remaining = remaining.filter((i) => !hull.includes(i));
  }
  const partial: Record<string, GeometryPointState> = {};
  layers.forEach((layer, li) =>
    layer.forEach((i) => (partial[`P${i}`] = li === layers.length - 1 ? "hull" : "candidate")),
  );
  frames.push(fr(points, partial,
    doneSegs.map((s) => ({ ...s, state: "final" as const })),
    `結論: ${pts.length}点が${layers.length}層(${layers.map((l) => l.length).join("・")}点)に分解できた。最内層の点ほど分布の「深い」中心部にあり、外れ値検出の深さ指標に使える`));
  return { points, frames };
}

// ===========================================================================
// 3次スプライン軌道: 自然スプライン(三重対角をThomas法で解く)
// ===========================================================================
export const SPLINE_KNOTS: V[] = [[0, 2], [2.5, 6.5], [5, 3.5], [7.5, 7.5], [10, 4.5]];
export const SPLINE_SAMPLES_PER_SEG = 8;
function naturalSpline(knots: V[]): { m: number[] } {
  const n = knots.length;
  const h = knots.slice(1).map((k, i) => k[0] - knots[i][0]);
  // 内部の2階微分 m[1..n-2] に対する三重対角系をThomas法で解く(自然境界 m0=mn-1=0)
  const size = n - 2;
  const a = new Array<number>(size).fill(0);
  const b = new Array<number>(size).fill(0);
  const c = new Array<number>(size).fill(0);
  const d = new Array<number>(size).fill(0);
  for (let i = 0; i < size; i++) {
    a[i] = h[i];
    b[i] = 2 * (h[i] + h[i + 1]);
    c[i] = h[i + 1];
    d[i] = 6 * ((knots[i + 2][1] - knots[i + 1][1]) / h[i + 1] -
      (knots[i + 1][1] - knots[i][1]) / h[i]);
  }
  for (let i = 1; i < size; i++) {
    const wgt = a[i] / b[i - 1];
    b[i] -= wgt * c[i - 1];
    d[i] -= wgt * d[i - 1];
  }
  const inner = new Array<number>(size).fill(0);
  for (let i = size - 1; i >= 0; i--)
    inner[i] = (d[i] - (i + 1 < size ? c[i] * inner[i + 1] : 0)) / b[i];
  return { m: [0, ...inner, 0] };
}
function splineEval(knots: V[], m: number[], x: number): { y: number; dy: number; ddy: number } {
  let i = knots.length - 2;
  for (let k = 0; k + 1 < knots.length; k++)
    if (x <= knots[k + 1][0]) { i = k; break; }
  const h = knots[i + 1][0] - knots[i][0];
  const A = (knots[i + 1][0] - x) / h;
  const B = (x - knots[i][0]) / h;
  const y = A * knots[i][1] + B * knots[i + 1][1] +
    ((A ** 3 - A) * m[i] + (B ** 3 - B) * m[i + 1]) * (h * h) / 6;
  const dy = (knots[i + 1][1] - knots[i][1]) / h +
    ((3 * B * B - 1) * m[i + 1] - (3 * A * A - 1) * m[i]) * h / 6;
  const ddy = A * m[i] + B * m[i + 1];
  return { y, dy, ddy };
}
function cubicSplineRun(): Run {
  const knots = SPLINE_KNOTS;
  const { m } = naturalSpline(knots);
  const samples: V[] = [];
  for (let s = 0; s + 1 < knots.length; s++)
    for (let i = 0; i < SPLINE_SAMPLES_PER_SEG; i++) {
      const x = knots[s][0] + ((knots[s + 1][0] - knots[s][0]) * i) / SPLINE_SAMPLES_PER_SEG;
      samples.push([x, splineEval(knots, m, x).y]);
    }
  samples.push([knots[knots.length - 1][0], knots[knots.length - 1][1]]);
  const points: GeometryPoint[] = [
    ...knots.map((p, i) => pt(`W${i}`, p, "diamond")),
    ...samples.map((p, i) => pt(`S${i}`, p)),
  ];
  const frames: GeometryFrame[] = [
    fr(points,
      Object.fromEntries(knots.map((_, i) => [`W${i}`, "current" as const])),
      knots.slice(1).map((_, i) => seg(`W${i}`, `W${i + 1}`, "rejected")),
      `初期状態: 経由点 ${knots.map((k) => `(${k[0]}, ${k[1]})`).join("・")}。折れ線のままだと経由点で速度・加速度が跳ねるので、区間ごとに3次多項式を割り当て、速度と加速度まで連続に繋ぐ`),
    fr(points,
      Object.fromEntries(knots.map((_, i) => [`W${i}`, "candidate" as const])),
      knots.slice(1).map((_, i) => seg(`W${i}`, `W${i + 1}`, "rejected")),
      `連続条件から各経由点の2階微分 m に対する三重対角の連立方程式が得られ、Thomas法で解くと m=(${m.map(f3).join(", ")})。両端は自然境界 m=0(加速度ゼロで出発・停止)`),
  ];
  for (let s = 0; s + 1 < knots.length; s++) {
    const upto = (s + 1) * SPLINE_SAMPLES_PER_SEG;
    const partial: Record<string, GeometryPointState> = {};
    knots.forEach((_, i) => (partial[`W${i}`] = i <= s + 1 ? "hull" : "candidate"));
    const segs: GeometrySegment[] = [];
    for (let i = 0; i <= upto; i++) partial[`S${i}`] = "hull";
    for (let i = 0; i < upto; i++) segs.push(seg(`S${i}`, `S${i + 1}`, "final"));
    const atKnot = splineEval(knots, m, knots[s + 1][0]);
    frames.push(fr(points, partial, segs,
      `区間${s + 1}(x=${knots[s][0]}→${knots[s + 1][0]})の3次多項式を描く。右端 W${s + 1} で位置 ${f2(atKnot.y)}・速度 ${f3(atKnot.dy)}・加速度 ${f3(atKnot.ddy)} となり、次の区間と滑らかに接続する`));
  }
  const partial: Record<string, GeometryPointState> = {};
  knots.forEach((_, i) => (partial[`W${i}`] = "hull"));
  samples.forEach((_, i) => (partial[`S${i}`] = "hull"));
  const maxAccel = Math.max(...m.map(Math.abs));
  frames.push(fr(points, partial,
    samples.slice(1).map((_, i) => seg(`S${i}`, `S${i + 1}`, "final")),
    `結論: 全経由点を正確に通り、速度・加速度まで連続な軌道が得られた。加速度の最大絶対値は ${f3(maxAccel)} で、折れ線のような衝撃(無限大の加速度)がない`));
  return { points, frames };
}

// ===========================================================================
// カッコウ探索: レヴィ飛行 + 托卵 + 巣の放棄
// ===========================================================================
export const CUCKOO_SEED = 4404;
export const CUCKOO_NESTS = 8;
export const CUCKOO_GENS = 10;
export const CUCKOO_PA = 0.25;
function cuckooRun(): Run {
  const rng = makeRng(CUCKOO_SEED);
  const nests: V[] = Array.from({ length: CUCKOO_NESTS }, () => [rng() * 10, rng() * 10]);
  const levy = (): number => {
    const beta = 1.5;
    // Mantegna法の σ_u(β=1.5 の既知値 ≈0.6966)
    const sigmaU = 0.6966;
    const u = gauss(rng) * sigmaU;
    const v = gauss(rng);
    return u / Math.abs(v) ** (1 / beta);
  };
  const steps: V[][] = [nests.map((p) => [...p] as V)];
  const notes: string[] = [];
  let abandonedTotal = 0;
  for (let g = 0; g < CUCKOO_GENS; g++) {
    const i = Math.floor(rng() * CUCKOO_NESTS);
    const cand = clampV(add(nests[i], [0.35 * levy(), 0.35 * levy()]), 0, 10);
    const j = Math.floor(rng() * CUCKOO_NESTS);
    let replaced = false;
    if (sphere(cand) < sphere(nests[j])) { nests[j] = cand; replaced = true; }
    const order = nests.map((_, k) => k).sort((a, b) => sphere(nests[b]) - sphere(nests[a]));
    let abandoned = 0;
    for (const k of order.slice(0, Math.floor(CUCKOO_NESTS * CUCKOO_PA)))
      if (rng() < CUCKOO_PA * 2) {
        nests[k] = [rng() * 10, rng() * 10];
        abandoned++;
      }
    abandonedTotal += abandoned;
    steps.push(nests.map((p) => [...p] as V));
    notes.push(
      `世代${g + 1}: 巣${i} からレヴィ飛行(β=1.5、裾の重い分布)で新しい卵を生成し、巣${j} と比較して${replaced ? "托卵成功(置換)" : "托卵失敗"}。悪い巣の放棄は${abandoned}件。最良 f=${f3(Math.min(...nests.map(sphere)))}`,
    );
  }
  const points = trajPoints("N", steps, [optimumPoint()]);
  const frames: GeometryFrame[] = [
    trajFrame(points, "N", 0, CUCKOO_NESTS, bestOf(steps[0].map(sphere)),
      `初期状態: 巣(候補解)${CUCKOO_NESTS}個(固定シード ${CUCKOO_SEED})、発見確率 p_a=${CUCKOO_PA}。◆(${G1_OPTIMUM[0]}, ${G1_OPTIMUM[1]}) への距離² を最小化。初期最良 f=${f3(Math.min(...steps[0].map(sphere)))}`,
      { OPT: "hull" }, contourOvs()),
  ];
  notes.forEach((note, g) =>
    frames.push(trajFrame(points, "N", g + 1, CUCKOO_NESTS, bestOf(steps[g + 1].map(sphere)), note,
      { OPT: "hull" }, contourOvs())),
  );
  const last = steps[steps.length - 1];
  const bi = bestOf(last.map(sphere));
  frames.push(trajFrame(points, "N", steps.length - 1, CUCKOO_NESTS, bi,
    `結論: ${CUCKOO_GENS}世代で最良 f=${f3(sphere(last[bi]))}(位置 ${f2(last[bi][0])}, ${f2(last[bi][1])})。レヴィ飛行の稀な大跳躍と、合計${abandonedTotal}件の巣の放棄が多様性を保った`,
    { OPT: "hull" }, contourOvs()));
  return { points, frames };
}

// ===========================================================================
// DBSCAN: 密度で連結したクラスタとノイズ
// ===========================================================================
export const DBSCAN_POINTS: V[] = [
  [1.5, 7.5], [2.2, 8.2], [2.8, 7.2], [2, 6.4], [3.2, 8.4], [1.2, 6.8],
  [6.8, 3], [7.6, 3.8], [8.4, 2.8], [7.2, 2], [8.8, 4.2], [6.2, 4],
  [5, 8.6], [9.2, 8.4], [0.8, 1.2], [5.2, 5.4],
];
export const DBSCAN_EPS = 1.6;
export const DBSCAN_MIN_PTS = 3;
function dbscanRun(): Run {
  const pts = DBSCAN_POINTS;
  const points = pts.map((p, i) => pt(`P${i}`, p));
  const neighbors = pts.map((p) =>
    pts.map((q, j) => (dist(p, q) <= DBSCAN_EPS ? j : -1)).filter((j) => j >= 0),
  );
  const core = neighbors.map((nb) => nb.length >= DBSCAN_MIN_PTS);
  const frames: GeometryFrame[] = [
    fr(points, Object.fromEntries(points.map((p) => [p.id, "candidate" as const])), [],
      `初期状態: ${pts.length}点、近傍半径 ε=${DBSCAN_EPS}、最小点数 minPts=${DBSCAN_MIN_PTS}(自分を含む)。クラスタ数は指定せず、密度の連結だけで決める`),
  ];
  const corePartial: Record<string, GeometryPointState> = {};
  pts.forEach((_, i) => (corePartial[`P${i}`] = core[i] ? "current" : "rejected"));
  frames.push(fr(points, corePartial, [],
    `コア点の判定: ε=${DBSCAN_EPS} 以内に${DBSCAN_MIN_PTS}点以上ある点がコア点で、${core.filter(Boolean).length}点が該当。残り${core.filter((c) => !c).length}点は境界点かノイズのどちらかになる`));
  const label = new Array<number>(pts.length).fill(-1);
  let cluster = 0;
  for (let i = 0; i < pts.length; i++) {
    if (label[i] !== -1 || !core[i]) continue;
    const queue = [i];
    label[i] = cluster;
    const members: number[] = [];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      members.push(cur);
      if (!core[cur]) continue;
      for (const nb of neighbors[cur])
        if (label[nb] === -1) { label[nb] = cluster; queue.push(nb); }
    }
    const partial: Record<string, GeometryPointState> = {};
    pts.forEach((_, j) => {
      if (label[j] === cluster) partial[`P${j}`] = core[j] ? "hull" : "candidate";
      else if (label[j] >= 0) partial[`P${j}`] = "sweep";
      else partial[`P${j}`] = "idle";
    });
    partial[`P${i}`] = "current";
    const segs = members
      .filter((j) => j !== i)
      .map((j) => seg(`P${i}`, `P${j}`, "active"));
    frames.push(fr(points, partial, segs,
      `クラスタ${cluster + 1}: コア点 P${i}(ε近傍に${neighbors[i].length}点)から密度連結を辿り、${members.length}点が集まった(■=コア点、●=境界点)。球状でなくても密度が繋がれば1クラスタになる`,
      [circleOv(pts[i], DBSCAN_EPS, "active", `ε=${DBSCAN_EPS}`)]));
    cluster++;
  }
  const noise = pts.map((_, i) => i).filter((i) => label[i] === -1);
  const partial: Record<string, GeometryPointState> = {};
  pts.forEach((_, i) => {
    partial[`P${i}`] = label[i] === 0 ? "hull" : label[i] === 1 ? "candidate" : label[i] > 1 ? "sweep" : "rejected";
  });
  const segs: GeometrySegment[] = [];
  for (let c = 0; c < cluster; c++) {
    const members = pts.map((_, i) => i).filter((i) => label[i] === c);
    members.slice(1).forEach((j) => segs.push(seg(`P${members[0]}`, `P${j}`, "final")));
  }
  frames.push(fr(points, partial, segs,
    `結論: ${cluster}クラスタ(点数 ${Array.from({ length: cluster }, (_, c) => label.filter((l) => l === c).length).join("・")})とノイズ${noise.length}点(${noise.map((i) => `P${i}`).join("・")})。どのコア点のε近傍にも入らない点は自動的に外れ値として切り分けられる`));
  return { points, frames };
}

// ===========================================================================
// 差分進化: v=a+F(b−c)、交叉、選択
// ===========================================================================
export const DE_SEED = 5505;
export const DE_POP = 10;
export const DE_GENS = 8;
export const DE_F = 0.7;
export const DE_CR = 0.9;
function deRun(): Run {
  const rng = makeRng(DE_SEED);
  let pop: V[] = Array.from({ length: DE_POP }, () => [rng() * 10, rng() * 10]);
  const steps: V[][] = [pop.map((p) => [...p] as V)];
  const notes: string[] = [];
  let firstTrial: V | null = null;
  for (let g = 0; g < DE_GENS; g++) {
    let replaced = 0;
    const next = pop.map((target, i) => {
      const pick = () => {
        let k = Math.floor(rng() * DE_POP);
        while (k === i) k = Math.floor(rng() * DE_POP);
        return k;
      };
      const a = pop[pick()];
      const b = pop[pick()];
      const c = pop[pick()];
      const mutant = add(a, scale(sub(b, c), DE_F));
      const jRand = Math.floor(rng() * 2);
      const trial: V = [
        rng() < DE_CR || jRand === 0 ? mutant[0] : target[0],
        rng() < DE_CR || jRand === 1 ? mutant[1] : target[1],
      ];
      const clamped = clampV(trial, 0, 10);
      if (g === 0 && i === 0) firstTrial = clamped;
      if (sphere(clamped) <= sphere(target)) { replaced++; return clamped; }
      return target;
    });
    pop = next;
    steps.push(pop.map((p) => [...p] as V));
    notes.push(
      `世代${g + 1}: 各個体で v=a+${DE_F}(b−c) の変異ベクトルを作り、交叉率 CR=${DE_CR} で試行ベクトルを生成。${replaced}/${DE_POP}個体が置換され、最良 f=${f3(Math.min(...pop.map(sphere)))}。差分ベクトルが集団の広がりに応じて自動で縮む`,
    );
  }
  const points = trajPoints("D", steps, [
    optimumPoint(),
    pt("TRIAL", firstTrial ?? [0, 0], "triangle"),
  ]);
  const frames: GeometryFrame[] = [
    trajFrame(points, "D", 0, DE_POP, bestOf(steps[0].map(sphere)),
      `初期状態: 集団${DE_POP}個体(固定シード ${DE_SEED})、F=${DE_F}、CR=${DE_CR}。◆(${G1_OPTIMUM[0]}, ${G1_OPTIMUM[1]}) への距離² を最小化。初期最良 f=${f3(Math.min(...steps[0].map(sphere)))}。勾配は使わない`,
      { OPT: "hull" }, contourOvs()),
    trajFrame(points, "D", 0, DE_POP, bestOf(steps[0].map(sphere)),
      `変異の例: 個体0の試行ベクトル ▲ は (${f2((firstTrial ?? [0, 0])[0])}, ${f2((firstTrial ?? [0, 0])[1])})、f=${f3(sphere(firstTrial ?? [0, 0]))}。対象個体より良ければ次世代に残る(選択は1対1の貪欲比較)`,
      { OPT: "hull", TRIAL: "current" }, contourOvs(),
      [seg("D0_0", "TRIAL", "active")]),
  ];
  notes.forEach((note, g) =>
    frames.push(trajFrame(points, "D", g + 1, DE_POP, bestOf(steps[g + 1].map(sphere)), note,
      { OPT: "hull" }, contourOvs())),
  );
  const last = steps[steps.length - 1];
  const bi = bestOf(last.map(sphere));
  frames.push(trajFrame(points, "D", steps.length - 1, DE_POP, bi,
    `結論: ${DE_GENS}世代で最良 f=${f3(sphere(last[bi]))}(位置 ${f2(last[bi][0])}, ${f2(last[bi][1])})。集団が収束するほど差分が小さくなり、探索が自動で微調整へ移る`,
    { OPT: "hull" }, contourOvs()));
  return { points, frames };
}

// ===========================================================================
// デュアルクォータニオンスキニング: 回転を保ったままブレンド
// ===========================================================================
export const DQS_JOINT: V = [5, 5];
export const DQS_RADIUS = 2.2;
export const DQS_ANGLE = (120 * Math.PI) / 180;
export const DQS_RING = 8;
function dqsRun(): Run {
  const joint = DQS_JOINT;
  const ring: V[] = Array.from({ length: DQS_RING }, (_, i) => {
    const a = (i / DQS_RING) * Math.PI * 2;
    return add(joint, [DQS_RADIUS * Math.cos(a), DQS_RADIUS * Math.sin(a)]);
  });
  // 2Dでは双四元数の回転部は複素数。重み0.5ずつの平均を正規化すると角度はちょうど中間になる。
  const weights = ring.map((_, i) => 0.5 + 0.35 * Math.cos((i / DQS_RING) * Math.PI * 2));
  const rot = (p: V, angle: number): V => {
    const d = sub(p, joint);
    return add(joint, [
      d[0] * Math.cos(angle) - d[1] * Math.sin(angle),
      d[0] * Math.sin(angle) + d[1] * Math.cos(angle),
    ]);
  };
  const lbs = ring.map((p, i) =>
    add(scale(p, 1 - weights[i]), scale(rot(p, DQS_ANGLE), weights[i])),
  );
  const dqs = ring.map((p, i) => {
    // 双四元数 (qr, qd) の加重平均→正規化。2D簡略では回転部の平均方向が補間角を与える。
    const qr: V = [
      (1 - weights[i]) + weights[i] * Math.cos(DQS_ANGLE / 2),
      weights[i] * Math.sin(DQS_ANGLE / 2),
    ];
    const angle = 2 * Math.atan2(qr[1], qr[0]);
    return rot(p, angle);
  });
  const points: GeometryPoint[] = [
    pt("J", joint, "diamond"),
    ...ring.map((p, i) => pt(`V${i}`, p)),
    ...lbs.map((p, i) => pt(`L${i}`, p, "triangle")),
    ...dqs.map((p, i) => pt(`Q${i}`, p, "square")),
  ];
  const ringSegs = (prefix: string, state: GeometrySegment["state"]) =>
    ring.map((_, i) => seg(`${prefix}${i}`, `${prefix}${(i + 1) % DQS_RING}`, state));
  const lbsRadii = lbs.map((p) => dist(p, joint));
  const dqsRadii = dqs.map((p) => dist(p, joint));
  const frames: GeometryFrame[] = [
    fr(points, { J: "current", ...Object.fromEntries(ring.map((_, i) => [`V${i}`, "candidate" as const])) },
      ringSegs("V", "rejected"),
      `初期状態: 関節 ◆(${joint[0]}, ${joint[1]}) の周りの断面リング${DQS_RING}頂点(半径${DQS_RADIUS})。ボーンAは回転0°、ボーンBは${Math.round(DQS_ANGLE * 180 / Math.PI)}°回転し、各頂点は重み w=0.15〜0.85 で両ボーンに属する`),
    fr(points, { J: "current", ...Object.fromEntries(lbs.map((_, i) => [`L${i}`, "current" as const])) },
      ringSegs("L", "active"),
      `線形ブレンドスキニング(LBS): 変換後の座標をそのまま加重平均すると、半径は最小 ${f2(Math.min(...lbsRadii))} まで縮む(元の${DQS_RADIUS}の${f2(Math.min(...lbsRadii) / DQS_RADIUS * 100)}%)。回転行列の線形補間が断面を潰す「キャンディラッパー」現象`),
    fr(points, { J: "current", ...Object.fromEntries(ring.map((_, i) => [`V${i}`, "candidate" as const])) },
      ringSegs("V", "rejected"),
      `重みの分布: 頂点ごとにボーンBの重み w は ${weights.map(f2).join("・")}。双四元数では変換を (q_r, q_d) の8成分で持ち、w で加重平均してから正規化するのが要点で、座標そのものは平均しない`),
    fr(points, { J: "current", ...Object.fromEntries(dqs.map((_, i) => [`Q${i}`, "current" as const])) },
      ringSegs("Q", "active"),
      `デュアルクォータニオン: 各ボーンの剛体変換を (q_r, q_d) で表し、成分を加重平均してから正規化する。回転部は球面補間に近い性質を持ち、補間角は重みに応じて 0°〜${Math.round(DQS_ANGLE * 180 / Math.PI)}° を滑らかに移る`),
    fr(points,
      { J: "current",
        ...Object.fromEntries(lbs.map((_, i) => [`L${i}`, "rejected" as const])),
        ...Object.fromEntries(dqs.map((_, i) => [`Q${i}`, "hull" as const])) },
      [...ringSegs("L", "rejected"), ...ringSegs("Q", "final")],
      `結論: DQSの半径は ${f3(Math.min(...dqsRadii))}〜${f3(Math.max(...dqsRadii))} と元の${DQS_RADIUS}をほぼ保持し、LBS(最小${f2(Math.min(...lbsRadii))})のような潰れがない。肘・膝を深く曲げても体積が保たれる`),
  ];
  return { points, frames };
}

// ===========================================================================
// fastText: 文字n-gramベクトルの和で単語を表す
// ===========================================================================
export const FASTTEXT_WORD = "running";
export const FASTTEXT_OOV = "runner";
export const FASTTEXT_VOCAB = ["run", "runs", "running", "walk", "walking", "jump"];
export const FASTTEXT_SEED = 18;
export function ngrams(word: string, n = 3): string[] {
  const padded = `<${word}>`;
  const out: string[] = [];
  for (let i = 0; i + n <= padded.length; i++) out.push(padded.slice(i, i + n));
  return out;
}
function ngramVector(gram: string): V {
  let h = FASTTEXT_SEED;
  for (const ch of gram) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
  const rng = makeRng(h);
  return [rng() * 2 - 1, rng() * 2 - 1];
}
export const wordVector = (word: string): V =>
  ngrams(word).reduce<V>((s, g) => add(s, ngramVector(g)), [0, 0]);
function fasttextRun(): Run {
  const grams = ngrams(FASTTEXT_WORD);
  const gramVecs = grams.map(ngramVector);
  const partialSums: V[] = [];
  let acc: V = [0, 0];
  for (const v of gramVecs) { acc = add(acc, v); partialSums.push([...acc] as V); }
  const vocabVecs = FASTTEXT_VOCAB.map((w) => wordVector(w));
  const oovVec = wordVector(FASTTEXT_OOV);
  const origin: V = [0, 0];
  const points: GeometryPoint[] = [
    pt("O", origin, "diamond"),
    ...gramVecs.map((v, i) => pt(`G${i}`, v, "triangle")),
    ...partialSums.map((v, i) => pt(`S${i}`, v)),
    ...vocabVecs.map((v, i) => pt(`W${i}`, v, "square")),
    pt("OOV", oovVec, "diamond"),
  ];
  const frames: GeometryFrame[] = [
    fr(points, { O: "current" }, [],
      `初期状態: 単語 "${FASTTEXT_WORD}" を境界記号付き <${FASTTEXT_WORD}> にし、文字3-gram に分解する: ${grams.join("・")} の${grams.length}個。単語そのものではなく部分文字列が学習単位になる`),
  ];
  grams.forEach((g, i) => {
    const partial: Record<string, GeometryPointState> = { O: "current" };
    for (let k = 0; k <= i; k++) partial[`S${k}`] = k === i ? "current" : "candidate";
    partial[`G${i}`] = "sweep";
    const segs = [seg("O", "S0", "active")];
    for (let k = 1; k <= i; k++) segs.push(seg(`S${k - 1}`, `S${k}`, "active"));
    frames.push(fr(points, partial, segs,
      `ベクトルの和 ${i + 1}/${grams.length}: "${g}" のベクトル (${f2(gramVecs[i][0])}, ${f2(gramVecs[i][1])}) を足し、累積は (${f2(partialSums[i][0])}, ${f2(partialSums[i][1])})`));
  });
  const cosine = (a: V, b: V) => dot(a, b) / (norm(a) * norm(b));
  const ranked = FASTTEXT_VOCAB
    .map((w, i) => ({ w, i, c: cosine(oovVec, vocabVecs[i]) }))
    .sort((a, b) => b.c - a.c);
  const partial: Record<string, GeometryPointState> = { O: "candidate", OOV: "current" };
  vocabVecs.forEach((_, i) => (partial[`W${i}`] = "candidate"));
  partial[`W${ranked[0].i}`] = "hull";
  frames.push(fr(points, partial,
    [seg("O", "OOV", "active"), seg("OOV", `W${ranked[0].i}`, "final")],
    `未知語 "${FASTTEXT_OOV}" は訓練語彙に無いが、3-gram ${ngrams(FASTTEXT_OOV).join("・")} からベクトル (${f2(oovVec[0])}, ${f2(oovVec[1])}) を組み立てられる。コサイン類似度の上位は ${ranked.slice(0, 3).map((r) => `${r.w}=${f3(r.c)}`).join("・")}`));
  const finalPartial: Record<string, GeometryPointState> = { O: "candidate", OOV: "hull" };
  vocabVecs.forEach((_, i) => (finalPartial[`W${i}`] = i === ranked[0].i ? "hull" : "candidate"));
  frames.push(fr(points, finalPartial,
    vocabVecs.map((_, i) => seg("O", `W${i}`, "rejected")),
    `結論: "${FASTTEXT_WORD}" のベクトルは${grams.length}個のn-gramベクトルの和 (${f2(acc[0])}, ${f2(acc[1])})。語形変化や未知語でも、共有する部分文字列を通じて意味の近さが保たれる(ここでは2次元に簡略化し、ベクトルは固定シードで生成)`));
  return { points, frames };
}

// ===========================================================================
// ホタルアルゴリズム: 明るさへの引力 β=β₀e^(−γr²)
// ===========================================================================
export const FIREFLY_SEED = 7707;
export const FIREFLY_COUNT = 8;
export const FIREFLY_GENS = 8;
export const FIREFLY_GAMMA = 0.08;
function fireflyRun(): Run {
  const rng = makeRng(FIREFLY_SEED);
  let pos: V[] = Array.from({ length: FIREFLY_COUNT }, () => [rng() * 10, rng() * 10]);
  const steps: V[][] = [pos.map((p) => [...p] as V)];
  const notes: string[] = [];
  for (let g = 0; g < FIREFLY_GENS; g++) {
    const next = pos.map((p) => [...p] as V);
    let moves = 0;
    let maxBeta = 0;
    for (let i = 0; i < FIREFLY_COUNT; i++)
      for (let j = 0; j < FIREFLY_COUNT; j++) {
        if (sphere(pos[j]) >= sphere(pos[i])) continue;
        const r = dist(pos[i], pos[j]);
        const beta = Math.exp(-FIREFLY_GAMMA * r * r);
        maxBeta = Math.max(maxBeta, beta);
        next[i] = clampV(
          add(next[i], add(scale(sub(pos[j], pos[i]), beta * 0.45),
            [(rng() - 0.5) * 0.3, (rng() - 0.5) * 0.3])),
          0, 10,
        );
        moves++;
      }
    pos = next;
    steps.push(pos.map((p) => [...p] as V));
    notes.push(
      `世代${g + 1}: 全${FIREFLY_COUNT * (FIREFLY_COUNT - 1)}ペアを調べ、暗い方が明るい方へ β=e^(−${FIREFLY_GAMMA}r²) の引力で移動(引力作用${moves}回、最大 β=${f3(maxBeta)})。最良 f=${f3(Math.min(...pos.map(sphere)))}。単一の全体最良ではなく近くの明るさに引かれるので多峰性に強い`,
    );
  }
  const points = trajPoints("F", steps, [optimumPoint()]);
  const frames: GeometryFrame[] = [
    trajFrame(points, "F", 0, FIREFLY_COUNT, bestOf(steps[0].map(sphere)),
      `初期状態: ホタル${FIREFLY_COUNT}匹(固定シード ${FIREFLY_SEED})、明るさ=−f(◆への距離²)。初期最良 f=${f3(Math.min(...steps[0].map(sphere)))}`,
      { OPT: "hull" }, contourOvs()),
  ];
  notes.forEach((note, g) =>
    frames.push(trajFrame(points, "F", g + 1, FIREFLY_COUNT, bestOf(steps[g + 1].map(sphere)), note,
      { OPT: "hull" }, contourOvs())),
  );
  const last = steps[steps.length - 1];
  const bi = bestOf(last.map(sphere));
  frames.push(trajFrame(points, "F", steps.length - 1, FIREFLY_COUNT, bi,
    `結論: ${FIREFLY_GENS}世代で最良 f=${f3(sphere(last[bi]))}(位置 ${f2(last[bi][0])}, ${f2(last[bi][1])})。距離で減衰する引力が、近い有望領域への集中と遠方への無関心を両立させた`,
    { OPT: "hull" }, contourOvs()));
  return { points, frames };
}

// ===========================================================================
// 魚群ミリング: 反発・整列・引力のゾーンモデル
// ===========================================================================
export const FISH_COUNT = 12;
export const FISH_STEPS = 24;
export const FISH_ZONES = { repulsion: 0.7, orientation: 1.8, attraction: 3.2 };
function fishRun(): Run {
  let pos: V[] = Array.from({ length: FISH_COUNT }, (_, i) => {
    const a = (i / FISH_COUNT) * Math.PI * 2;
    return [5 + 2.2 * Math.cos(a), 5 + 2.2 * Math.sin(a)] as V;
  });
  let vel: V[] = pos.map((_, i) => {
    const a = (i / FISH_COUNT) * Math.PI * 2;
    return [-Math.sin(a), Math.cos(a)] as V;
  });
  const steps: V[][] = [pos.map((p) => [...p] as V)];
  const stats: { pol: number; ang: number; radius: number }[] = [];
  const measure = () => {
    const c: V = [
      pos.reduce((s, p) => s + p[0], 0) / FISH_COUNT,
      pos.reduce((s, p) => s + p[1], 0) / FISH_COUNT,
    ];
    const pol = norm([
      vel.reduce((s, v) => s + v[0], 0) / FISH_COUNT,
      vel.reduce((s, v) => s + v[1], 0) / FISH_COUNT,
    ]);
    const ang = pos.reduce((s, p, i) => {
      const d = sub(p, c);
      return s + cross([0, 0], d, vel[i]) / (norm(d) || 1);
    }, 0) / FISH_COUNT;
    const radius = pos.reduce((s, p) => s + dist(p, c), 0) / FISH_COUNT;
    stats.push({ pol, ang, radius });
  };
  measure();
  for (let step = 0; step < FISH_STEPS; step++) {
    const nextVel = vel.map((v, i) => {
      let rep: V = [0, 0];
      let ori: V = [0, 0];
      let att: V = [0, 0];
      let nOri = 0;
      let nAtt = 0;
      let hasRep = false;
      for (let j = 0; j < FISH_COUNT; j++) {
        if (i === j) continue;
        const d = sub(pos[j], pos[i]);
        const r = norm(d);
        if (r < FISH_ZONES.repulsion) { hasRep = true; rep = sub(rep, scale(d, 1 / (r || 1))); }
        else if (r < FISH_ZONES.orientation) { ori = add(ori, vel[j]); nOri++; }
        else if (r < FISH_ZONES.attraction) { att = add(att, scale(d, 1 / r)); nAtt++; }
      }
      let desired: V;
      if (hasRep) desired = rep;
      else {
        desired = [0, 0];
        if (nOri > 0) desired = add(desired, scale(ori, 1 / nOri));
        if (nAtt > 0) desired = add(desired, scale(att, 0.6 / nAtt));
        if (norm(desired) === 0) desired = v;
      }
      const cur = Math.atan2(v[1], v[0]);
      const des = Math.atan2(desired[1], desired[0]);
      let diff = (des - cur + Math.PI) % (Math.PI * 2) - Math.PI;
      if (diff < -Math.PI) diff += Math.PI * 2;
      diff = clamp(diff, -0.35, 0.35);
      return [Math.cos(cur + diff), Math.sin(cur + diff)] as V;
    });
    vel = nextVel;
    pos = pos.map((p, i) => add(p, scale(vel[i], 0.18)));
    steps.push(pos.map((p) => [...p] as V));
    measure();
  }
  const points = trajPoints("S", steps);
  const frames: GeometryFrame[] = [];
  for (let s = 0; s <= FISH_STEPS; s += 3) {
    const st = stats[s];
    frames.push(trajFrame(points, "S", s, FISH_COUNT, -1,
      s === 0
        ? `初期状態: 魚${FISH_COUNT}匹を半径2.2の円に配置し接線方向へ泳がせる。各個体は距離帯で行動を切り替える: 反発<${FISH_ZONES.repulsion}、整列<${FISH_ZONES.orientation}、引力<${FISH_ZONES.attraction}。極性(向きの揃い)=${f3(st.pol)}、角運動量=${f3(st.ang)}`
        : `ステップ${s}: 極性=${f3(st.pol)}(0に近い=全員が同じ向きではない)、角運動量=${f3(st.ang)}(1に近い=中心を回る向きに揃う)、平均半径=${f2(st.radius)}。ドーナツ状に回転し続けるミリング状態`,
      {}, [circleOv([5, 5], st.radius)]));
  }
  const last = stats[stats.length - 1];
  frames.push(trajFrame(points, "S", FISH_STEPS, FISH_COUNT, -1,
    `結論: ${FISH_STEPS}ステップ後も角運動量=${f3(last.ang)}・極性=${f3(last.pol)}・平均半径=${f2(last.radius)} で渦巻きが維持された。ゾーンの切り替えだけで、極性群れとは質的に違う集団パターンが創発する`,
    {}, [circleOv([5, 5], last.radius)]));
  return { points, frames };
}

// ===========================================================================
// 分裂統合動態: 活動状態の一致で小集団が分かれ、揃うと合流
// ===========================================================================
export const FISSION_SEED = 8808;
export const FISSION_COUNT = 14;
export const FISSION_STEPS = 18;
export const FISSION_ACTIVITIES = ["採食", "休息", "移動"] as const;
function fissionRun(): Run {
  const rng = makeRng(FISSION_SEED);
  let pos: V[] = Array.from({ length: FISSION_COUNT }, () => [3 + rng() * 4, 3 + rng() * 4]);
  const activity = Array.from({ length: FISSION_COUNT }, () => Math.floor(rng() * 3));
  const steps: V[][] = [pos.map((p) => [...p] as V)];
  const actHistory: number[][] = [[...activity]];
  const subgroupCount = (ps: V[], act: number[]): number => {
    const seen = new Array<boolean>(FISSION_COUNT).fill(false);
    let groups = 0;
    for (let i = 0; i < FISSION_COUNT; i++) {
      if (seen[i]) continue;
      groups++;
      const queue = [i];
      seen[i] = true;
      while (queue.length > 0) {
        const cur = queue.pop()!;
        for (let j = 0; j < FISSION_COUNT; j++)
          if (!seen[j] && act[j] === act[cur] && dist(ps[cur], ps[j]) < 1.8) {
            seen[j] = true;
            queue.push(j);
          }
      }
    }
    return groups;
  };
  const counts: number[] = [subgroupCount(pos, activity)];
  for (let step = 0; step < FISSION_STEPS; step++) {
    for (let i = 0; i < FISSION_COUNT; i++)
      if (rng() < 0.12) activity[i] = Math.floor(rng() * 3);
    const next = pos.map((p, i) => {
      let force: V = [0, 0];
      for (let j = 0; j < FISSION_COUNT; j++) {
        if (i === j) continue;
        const d = sub(pos[j], p);
        const r = norm(d) || 1;
        if (activity[j] === activity[i]) force = add(force, scale(d, 0.05 / Math.max(r, 0.5)));
        else if (r < 2) force = sub(force, scale(d, 0.03 / r));
      }
      // 活動ごとの好む場所へも弱く引かれる(採食場・休息場・移動路)
      const home: V = activity[i] === 0 ? [2.5, 7.5] : activity[i] === 1 ? [7.5, 7] : [5, 2.5];
      force = add(force, scale(sub(home, p), 0.02));
      return clampV(add(p, force), 0.5, 9.5);
    });
    pos = next;
    steps.push(pos.map((p) => [...p] as V));
    actHistory.push([...activity]);
    counts.push(subgroupCount(pos, activity));
  }
  const points = trajPoints("A", steps);
  const stateFor = (act: number): GeometryPointState =>
    act === 0 ? "candidate" : act === 1 ? "current" : "hull";
  const frames: GeometryFrame[] = [];
  for (let s = 0; s <= FISSION_STEPS; s += 2) {
    const act = actHistory[s];
    const partial: Record<string, GeometryPointState> = {};
    const segs: GeometrySegment[] = [];
    for (let i = 0; i < FISSION_COUNT; i++) {
      partial[`A${s}_${i}`] = stateFor(act[i]);
      if (s > 0) segs.push(seg(`A${s - 1}_${i}`, `A${s}_${i}`, "rejected"));
      for (let j = i + 1; j < FISSION_COUNT; j++)
        if (act[j] === act[i] && dist(steps[s][i], steps[s][j]) < 1.8)
          segs.push(seg(`A${s}_${i}`, `A${s}_${j}`, "active"));
    }
    const tally = [0, 1, 2].map((a) => act.filter((x) => x === a).length);
    frames.push(fr(points, partial, segs,
      s === 0
        ? `初期状態: ${FISSION_COUNT}個体(固定シード ${FISSION_SEED})。活動は採食${tally[0]}・休息${tally[1]}・移動${tally[2]}。同じ活動の近傍には引き寄せられ、違う活動からは離れる。小集団数は${counts[s]}`
        : `ステップ${s}: 採食${tally[0]}・休息${tally[1]}・移動${tally[2]}、小集団数は${counts[s]}。活動が揃った個体同士が集まり(分裂)、状態が変化すると別の集団へ移る(統合)`));
  }
  const s = FISSION_STEPS;
  const act = actHistory[s];
  const partial: Record<string, GeometryPointState> = {};
  const segs: GeometrySegment[] = [];
  for (let i = 0; i < FISSION_COUNT; i++) {
    partial[`A${s}_${i}`] = stateFor(act[i]);
    for (let j = i + 1; j < FISSION_COUNT; j++)
      if (act[j] === act[i] && dist(steps[s][i], steps[s][j]) < 1.8)
        segs.push(seg(`A${s}_${i}`, `A${s}_${j}`, "final"));
  }
  frames.push(fr(points, partial, segs,
    `結論: 小集団数は ${counts.join("→")} と変動し、最終的には${counts[s]}集団。群れの構成員が固定されず、活動状態の一致・不一致だけで分裂と統合が創発する`));
  return { points, frames };
}

// ===========================================================================
// ファネルアルゴリズム: ポータル列から最短の折れ線を復元
// ===========================================================================
export const FUNNEL_START: V = [0, 2];
export const FUNNEL_GOAL: V = [10, 2];
export const FUNNEL_PORTALS: { left: V; right: V }[] = [
  { left: [3, 6], right: [3, 0] },
  { left: [6, 8], right: [6, 5] },
  { left: [8, 4], right: [8, 1] },
];
function funnelRun(): Run {
  const portals = [
    { left: FUNNEL_START, right: FUNNEL_START },
    ...FUNNEL_PORTALS,
    { left: FUNNEL_GOAL, right: FUNNEL_GOAL },
  ];
  const points: GeometryPoint[] = [
    pt("S", FUNNEL_START, "diamond"),
    pt("G", FUNNEL_GOAL, "diamond"),
    ...FUNNEL_PORTALS.flatMap((p, i) => [
      pt(`L${i}`, p.left, "square"),
      pt(`R${i}`, p.right, "triangle"),
    ]),
  ];
  const idOf = (p: V): string => {
    if (p === FUNNEL_START) return "S";
    if (p === FUNNEL_GOAL) return "G";
    for (let i = 0; i < FUNNEL_PORTALS.length; i++) {
      if (p === FUNNEL_PORTALS[i].left) return `L${i}`;
      if (p === FUNNEL_PORTALS[i].right) return `R${i}`;
    }
    return "S";
  };
  const portalSegs = FUNNEL_PORTALS.map((_, i) => seg(`L${i}`, `R${i}`, "rejected"));
  const frames: GeometryFrame[] = [
    fr(points, { S: "current", G: "hull",
      ...Object.fromEntries(FUNNEL_PORTALS.flatMap((_, i) => [[`L${i}`, "candidate" as const], [`R${i}`, "candidate" as const]])) },
      portalSegs,
      `初期状態: スタート S(${FUNNEL_START[0]}, ${FUNNEL_START[1]}) からゴール G(${FUNNEL_GOAL[0]}, ${FUNNEL_GOAL[1]}) へ。三角形の列が与える共有辺(ポータル、■=左端・▲=右端)を順に処理し、漏斗の開口部を狭めていく`),
  ];
  let apex: V = FUNNEL_START;
  let left: V = FUNNEL_START;
  let right: V = FUNNEL_START;
  let apexIndex = 0;
  let leftIndex = 0;
  let rightIndex = 0;
  const path: V[] = [FUNNEL_START];
  let i = 1;
  while (i < portals.length) {
    const { left: l, right: r } = portals[i];
    let restarted = false;
    if (cross(apex, right, r) > 0 || apex === right) {
      if (apex !== left && cross(apex, left, r) >= 0) {
        path.push(left);
        frames.push(fr(points,
          { [idOf(apex)]: "hull", [idOf(left)]: "current", [idOf(right)]: "candidate", G: "hull" },
          [...portalSegs, seg(idOf(apex), idOf(left), "final")],
          `ポータル${i}: 右端が左の境界を追い越した → 左端 (${left[0]}, ${left[1]}) が経路の頂点として確定し、そこを新しい apex にして漏斗を作り直す`));
        apex = left;
        apexIndex = leftIndex;
        left = right = apex;
        leftIndex = rightIndex = apexIndex;
        i = apexIndex + 1;
        restarted = true;
      } else if (r !== right) {
        right = r;
        rightIndex = i;
      }
    }
    if (restarted) continue;
    if (cross(apex, left, l) < 0 || apex === left) {
      if (apex !== right && cross(apex, right, l) <= 0) {
        path.push(right);
        frames.push(fr(points,
          { [idOf(apex)]: "hull", [idOf(right)]: "current", [idOf(left)]: "candidate", G: "hull" },
          [...portalSegs, seg(idOf(apex), idOf(right), "final")],
          `ポータル${i}: 左端が右の境界を追い越した → 右端 (${right[0]}, ${right[1]}) が経路の頂点として確定し、そこを新しい apex にして漏斗を作り直す`));
        apex = right;
        apexIndex = rightIndex;
        left = right = apex;
        leftIndex = rightIndex = apexIndex;
        i = apexIndex + 1;
        restarted = true;
      } else if (l !== left) {
        left = l;
        leftIndex = i;
      }
    }
    if (restarted) continue;
    const partial: Record<string, GeometryPointState> = { G: "hull" };
    partial[idOf(apex)] = "hull";
    partial[idOf(left)] = "candidate";
    partial[idOf(right)] = "candidate";
    const segs = [...portalSegs];
    if (left !== apex) segs.push(seg(idOf(apex), idOf(left), "active"));
    if (right !== apex) segs.push(seg(idOf(apex), idOf(right), "active"));
    frames.push(fr(points, partial, segs,
      `ポータル${i}を処理: 漏斗は apex(${apex[0]}, ${apex[1]}) から左境界 (${left[0]}, ${left[1]})・右境界 (${right[0]}, ${right[1]}) へ狭まった。まだどちらの境界も追い越されていないので頂点は確定しない`));
    i++;
  }
  if (path[path.length - 1] !== FUNNEL_GOAL) path.push(FUNNEL_GOAL);
  const pathLen = path.slice(1).reduce((s, p, k) => s + dist(path[k], p), 0);
  const centroids: V[] = [
    FUNNEL_START,
    ...FUNNEL_PORTALS.map((p) => scale(add(p.left, p.right), 0.5)),
    FUNNEL_GOAL,
  ];
  const centroidLen = centroids.slice(1).reduce((s, p, k) => s + dist(centroids[k], p), 0);
  const partial: Record<string, GeometryPointState> = { S: "hull", G: "hull" };
  path.forEach((p) => (partial[idOf(p)] = "hull"));
  frames.push(fr(points, partial,
    [...portalSegs, ...path.slice(1).map((p, k) => seg(idOf(path[k]), idOf(p), "final"))],
    `結論: 経路は ${path.map((p) => `(${p[0]}, ${p[1]})`).join("→")}、長さ ${f3(pathLen)}。ポータル中心を結ぶジグザグ経路 ${f3(centroidLen)} より短く、紐を引っ張ったような最短の折れ線が得られた`));
  return { points, frames };
}

// ===========================================================================
// 混合ガウスEM: 責任度とパラメータ更新を交互に
// ===========================================================================
export const GMM_POINTS: V[] = [
  [2, 7], [3, 8.2], [3.8, 6.6], [2.6, 5.8], [4.4, 7.8], [3.4, 7.4],
  [6.6, 3.4], [7.6, 2.4], [8.4, 3.8], [7, 4.4], [8, 2], [6.2, 2.6],
  [5.2, 5.2], [4.8, 4.2],
];
export const GMM_INIT_MEANS: V[] = [[3, 6], [7, 4]];
export const GMM_ITERS = 6;
function gmmRun(): Run {
  const pts = GMM_POINTS;
  let means: V[] = GMM_INIT_MEANS.map((m) => [...m] as V);
  let vars: V[] = [[2, 2], [2, 2]];
  let pis = [0.5, 0.5];
  const meanHistory: V[][] = [means.map((m) => [...m] as V)];
  const varHistory: V[][] = [vars.map((v) => [...v] as V)];
  const notes: string[] = [];
  const density = (p: V, j: number) =>
    Math.exp(-((p[0] - means[j][0]) ** 2 / (2 * vars[j][0]) +
      (p[1] - means[j][1]) ** 2 / (2 * vars[j][1]))) /
    (2 * Math.PI * Math.sqrt(vars[j][0] * vars[j][1]));
  for (let iter = 0; iter < GMM_ITERS; iter++) {
    const resp = pts.map((p) => {
      const a = pis[0] * density(p, 0);
      const b = pis[1] * density(p, 1);
      return [a / (a + b), b / (a + b)];
    });
    const loglik = pts.reduce(
      (s, p) => s + Math.log(pis[0] * density(p, 0) + pis[1] * density(p, 1)),
      0,
    );
    const border = resp.reduce((best, r, i) =>
      Math.abs(r[0] - 0.5) < Math.abs(resp[best][0] - 0.5) ? i : best, 0);
    const newMeans: V[] = [0, 1].map((j) => {
      const denom = resp.reduce((s, r) => s + r[j], 0);
      return [
        resp.reduce((s, r, i) => s + r[j] * pts[i][0], 0) / denom,
        resp.reduce((s, r, i) => s + r[j] * pts[i][1], 0) / denom,
      ] as V;
    });
    const newVars: V[] = [0, 1].map((j) => {
      const denom = resp.reduce((s, r) => s + r[j], 0);
      return [
        resp.reduce((s, r, i) => s + r[j] * (pts[i][0] - newMeans[j][0]) ** 2, 0) / denom,
        resp.reduce((s, r, i) => s + r[j] * (pts[i][1] - newMeans[j][1]) ** 2, 0) / denom,
      ] as V;
    });
    pis = [0, 1].map((j) => resp.reduce((s, r) => s + r[j], 0) / pts.length);
    means = newMeans;
    vars = newVars;
    meanHistory.push(means.map((m) => [...m] as V));
    varHistory.push(vars.map((v) => [...v] as V));
    notes.push(
      `反復${iter + 1}: E-stepで責任度を計算(最も曖昧な P${border} は成分0に ${f3(resp[border][0])}・成分1に ${f3(resp[border][1])} のソフト所属)。M-stepで平均を (${f2(means[0][0])}, ${f2(means[0][1])}) と (${f2(means[1][0])}, ${f2(means[1][1])})、混合比率を ${f2(pis[0])}/${f2(pis[1])} に更新。対数尤度=${f3(loglik)}`,
    );
  }
  const points: GeometryPoint[] = [
    ...pts.map((p, i) => pt(`P${i}`, p)),
    ...meanHistory.flatMap((ms, s) => ms.map((m, j) => pt(`M${s}_${j}`, m, "diamond"))),
  ];
  const ellipse = (m: V, v: V): GeometryOverlay[] =>
    Array.from({ length: 20 }, (_, i) => {
      const a1 = (i / 20) * Math.PI * 2;
      const a2 = ((i + 1) / 20) * Math.PI * 2;
      return lineOv(
        [m[0] + 2 * Math.sqrt(v[0]) * Math.cos(a1), m[1] + 2 * Math.sqrt(v[1]) * Math.sin(a1)],
        [m[0] + 2 * Math.sqrt(v[0]) * Math.cos(a2), m[1] + 2 * Math.sqrt(v[1]) * Math.sin(a2)],
        "active",
      );
    });
  const frames: GeometryFrame[] = [
    fr(points,
      { ...Object.fromEntries(pts.map((_, i) => [`P${i}`, "candidate" as const])),
        M0_0: "current", M0_1: "current" },
      [],
      `初期状態: ${pts.length}点を2成分の混合ガウスで表す。初期平均 ◆(${GMM_INIT_MEANS[0].join(", ")})・◆(${GMM_INIT_MEANS[1].join(", ")})、分散(2, 2)、混合比率0.5ずつ。楕円は2σ等高線`,
      [...ellipse(meanHistory[0][0], varHistory[0][0]), ...ellipse(meanHistory[0][1], varHistory[0][1])]),
  ];
  notes.forEach((note, iter) => {
    const s = iter + 1;
    const respHard = pts.map((p) =>
      dist(p, meanHistory[s][0]) <= dist(p, meanHistory[s][1]) ? 0 : 1,
    );
    const partial: Record<string, GeometryPointState> = {};
    pts.forEach((_, i) => (partial[`P${i}`] = respHard[i] === 0 ? "hull" : "candidate"));
    partial[`M${s}_0`] = "current";
    partial[`M${s}_1`] = "current";
    frames.push(fr(points, partial, [], note,
      [...ellipse(meanHistory[s][0], varHistory[s][0]), ...ellipse(meanHistory[s][1], varHistory[s][1])]));
  });
  const s = GMM_ITERS;
  const partial: Record<string, GeometryPointState> = {};
  pts.forEach((p, i) => (partial[`P${i}`] =
    dist(p, meanHistory[s][0]) <= dist(p, meanHistory[s][1]) ? "hull" : "candidate"));
  partial[`M${s}_0`] = "hull";
  partial[`M${s}_1`] = "hull";
  frames.push(fr(points, partial, [],
    `結論: ${GMM_ITERS}反復で平均は (${f2(meanHistory[s][0][0])}, ${f2(meanHistory[s][0][1])}) と (${f2(meanHistory[s][1][0])}, ${f2(meanHistory[s][1][1])}) に収束し、楕円が各クラスタの伸びを捉えた。境界付近の点は硬い割り当てではなく確率で所属する`,
    [...ellipse(meanHistory[s][0], varHistory[s][0]), ...ellipse(meanHistory[s][1], varHistory[s][1])]));
  return { points, frames };
}

// ===========================================================================
// GloVe: 共起行列の対数を内積で再現するよう学習
// ===========================================================================
export const GLOVE_VOCAB = ["cat", "dog", "pet", "king", "queen", "royal"];
export const GLOVE_CORPUS: string[][] = [
  ["cat", "pet"], ["dog", "pet"], ["cat", "dog"], ["pet", "cat"],
  ["king", "royal"], ["queen", "royal"], ["king", "queen"], ["royal", "king"],
  ["cat", "pet"], ["dog", "pet"], ["king", "royal"], ["queen", "royal"],
];
export const GLOVE_SEED = 17;
export const GLOVE_EPOCHS = 240;
function gloveRun(): Run {
  const vocab = GLOVE_VOCAB;
  const idx = new Map(vocab.map((w, i) => [w, i]));
  const cooc: number[][] = vocab.map(() => vocab.map(() => 0));
  for (const [a, b] of GLOVE_CORPUS) {
    cooc[idx.get(a)!][idx.get(b)!]++;
    cooc[idx.get(b)!][idx.get(a)!]++;
  }
  const rng = makeRng(GLOVE_SEED);
  const W: V[] = vocab.map(() => [rng() - 0.5, rng() - 0.5]);
  const C: V[] = vocab.map(() => [rng() - 0.5, rng() - 0.5]);
  const biasW = vocab.map(() => 0);
  const biasC = vocab.map(() => 0);
  const pairs: [number, number, number][] = [];
  vocab.forEach((_, i) =>
    vocab.forEach((_, j) => {
      if (cooc[i][j] > 0) pairs.push([i, j, cooc[i][j]]);
    }),
  );
  const loss = () =>
    pairs.reduce((s, [i, j, x]) => {
      const f = Math.min(1, (x / 3) ** 0.75);
      return s + f * (dot(W[i], C[j]) + biasW[i] + biasC[j] - Math.log(x)) ** 2;
    }, 0);
  const checkpoints: V[][] = [W.map((v) => [...v] as V)];
  const losses: number[] = [loss()];
  const lr = 0.08;
  for (let epoch = 1; epoch <= GLOVE_EPOCHS; epoch++) {
    for (const [i, j, x] of pairs) {
      const f = Math.min(1, (x / 3) ** 0.75);
      const err = dot(W[i], C[j]) + biasW[i] + biasC[j] - Math.log(x);
      const g = 2 * f * err;
      const wi = W[i];
      const cj = C[j];
      W[i] = sub(wi, scale(cj, lr * g));
      C[j] = sub(cj, scale(wi, lr * g));
      biasW[i] -= lr * g;
      biasC[j] -= lr * g;
    }
    if (epoch % 60 === 0) {
      checkpoints.push(W.map((v) => [...v] as V));
      losses.push(loss());
    }
  }
  const points = trajPoints("W", checkpoints, [pt("O", [0, 0], "diamond")]);
  const frames: GeometryFrame[] = checkpoints.map((cp, s) => {
    const partial: Record<string, GeometryPointState> = { O: "candidate" };
    cp.forEach((_, i) => (partial[`W${s}_${i}`] = i < 3 ? "hull" : "candidate"));
    const segs = cp.map((_, i) => seg("O", `W${s}_${i}`, "rejected"));
    return fr(points, partial, segs,
      s === 0
        ? `初期状態: 語彙 ${vocab.join("・")} の共起行列(非零${pairs.length}ペア)を数え、2次元ベクトルをランダム初期化(固定シード ${GLOVE_SEED})。損失 Σ f(X)(w·c+b+b̃−log X)²=${f3(losses[0])}`
        : `エポック${s * 60}: 勾配降下で損失が ${f3(losses[s])} まで低下。共起の多い cat・dog・pet(■)と king・queen・royal(●)がそれぞれ集まり始める`);
  });
  const finalW = checkpoints[checkpoints.length - 1];
  const cosine = (a: V, b: V) => dot(a, b) / (norm(a) * norm(b) || 1);
  const partial: Record<string, GeometryPointState> = { O: "candidate" };
  finalW.forEach((_, i) => (partial[`W${checkpoints.length - 1}_${i}`] = i < 3 ? "hull" : "candidate"));
  frames.push(fr(points, partial,
    finalW.map((_, i) => seg("O", `W${checkpoints.length - 1}_${i}`, "final")),
    `結論: ${GLOVE_EPOCHS}エポックで損失 ${f3(losses[0])} → ${f3(losses[losses.length - 1])}。コサイン類似度は cat-dog=${f3(cosine(finalW[0], finalW[1]))}、king-queen=${f3(cosine(finalW[3], finalW[4]))} に対し cat-king=${f3(cosine(finalW[0], finalW[3]))}。コーパス全体の共起統計が意味の近さをベクトルに写した`));
  return { points, frames };
}

// ===========================================================================
// 勾配ブースティング: 残差を決定株で近似して足す
// ===========================================================================
export const GB_DATA: V[] = [
  [0.5, 2.1], [1.5, 3.2], [2.5, 4.8], [3.5, 5.4], [4.5, 5.9],
  [5.5, 6.1], [6.5, 6.8], [7.5, 8.2], [8.5, 9.1], [9.5, 9.6],
];
export const GB_STAGES = 6;
export const GB_ETA = 0.5;
export type GbStump = { threshold: number; left: number; right: number };
function gbRun(): Run & { stumps: GbStump[]; init: number } {
  const data = GB_DATA;
  const init = data.reduce((s, p) => s + p[1], 0) / data.length;
  let pred = data.map(() => init);
  const stumps: GbStump[] = [];
  const predHistory: number[][] = [[...pred]];
  const notes: string[] = [];
  const mse = (pr: number[]) =>
    pr.reduce((s, v, i) => s + (data[i][1] - v) ** 2, 0) / data.length;
  for (let stage = 0; stage < GB_STAGES; stage++) {
    const residual = data.map((p, i) => p[1] - pred[i]);
    let best: GbStump | null = null;
    let bestSse = Infinity;
    for (let k = 0; k + 1 < data.length; k++) {
      const threshold = (data[k][0] + data[k + 1][0]) / 2;
      const leftVals = residual.slice(0, k + 1);
      const rightVals = residual.slice(k + 1);
      const left = leftVals.reduce((a, b) => a + b, 0) / leftVals.length;
      const right = rightVals.reduce((a, b) => a + b, 0) / rightVals.length;
      const sse =
        leftVals.reduce((s, v) => s + (v - left) ** 2, 0) +
        rightVals.reduce((s, v) => s + (v - right) ** 2, 0);
      if (sse < bestSse) { bestSse = sse; best = { threshold, left, right }; }
    }
    const stump = best!;
    stumps.push(stump);
    pred = pred.map((v, i) =>
      v + GB_ETA * (data[i][0] <= stump.threshold ? stump.left : stump.right),
    );
    predHistory.push([...pred]);
    notes.push(
      `段階${stage + 1}: 残差 r=y−F(x)(二乗誤差の負の勾配)を x≤${f2(stump.threshold)} で分ける決定株で近似(左の平均残差 ${f3(stump.left)}、右 ${f3(stump.right)})。学習率 η=${GB_ETA} で足し、MSE=${f3(mse(pred))}`,
    );
  }
  const points: GeometryPoint[] = [
    ...data.map((p, i) => pt(`D${i}`, p)),
    ...predHistory.flatMap((pr, s) => pr.map((v, i) => pt(`P${s}_${i}`, [data[i][0], v], "square"))),
  ];
  const stepOvs = (s: number): GeometryOverlay[] => {
    const pr = predHistory[s];
    const ovs: GeometryOverlay[] = [];
    for (let i = 0; i + 1 < data.length; i++) {
      const midX = (data[i][0] + data[i + 1][0]) / 2;
      ovs.push(lineOv([i === 0 ? 0 : (data[i - 1][0] + data[i][0]) / 2, pr[i]], [midX, pr[i]], "active"));
      ovs.push(lineOv([midX, pr[i]], [midX, pr[i + 1]], "guide"));
    }
    ovs.push(lineOv([(data[8][0] + data[9][0]) / 2, pr[9]], [10, pr[9]], "active"));
    return ovs;
  };
  const frames: GeometryFrame[] = [
    fr(points,
      { ...Object.fromEntries(data.map((_, i) => [`D${i}`, "candidate" as const])),
        ...Object.fromEntries(data.map((_, i) => [`P0_${i}`, "current" as const])) },
      data.map((_, i) => seg(`D${i}`, `P0_${i}`, "rejected")),
      `初期状態: 初期モデル F₀ は定数(目的変数の平均 ${f3(init)})。MSE=${f3(mse(predHistory[0]))}。ここから残差を浅い決定株で近似して少しずつ足していく`,
      stepOvs(0)),
  ];
  notes.forEach((note, stage) => {
    const s = stage + 1;
    const partial: Record<string, GeometryPointState> = {};
    data.forEach((_, i) => {
      partial[`D${i}`] = "candidate";
      partial[`P${s}_${i}`] = "current";
    });
    frames.push(fr(points, partial,
      data.map((_, i) => seg(`D${i}`, `P${s}_${i}`, "rejected")), note, stepOvs(s)));
  });
  const s = GB_STAGES;
  const partial: Record<string, GeometryPointState> = {};
  data.forEach((_, i) => {
    partial[`D${i}`] = "hull";
    partial[`P${s}_${i}`] = "hull";
  });
  frames.push(fr(points, partial,
    data.map((_, i) => seg(`D${i}`, `P${s}_${i}`, "final")),
    `結論: ${GB_STAGES}段階で MSE は ${f3(mse(predHistory[0]))} → ${f3(mse(predHistory[s]))}。各株は残差の一部しか直さないが、関数空間での勾配降下として積み重なると滑らかな非線形の形を捉える`,
    stepOvs(s)));
  return { points, frames, stumps, init };
}

// ===========================================================================
// レジストリ
// ===========================================================================
const RUNS: Record<string, () => Run> = {
  adaboost: adaboostRun,
  "alpha-shapes": alphaShapesRun,
  "annoy-random-projection-forest": annoyRun,
  "artificial-bee-colony": abcRun,
  "ball-tree-nearest-neighbor": ballRun,
  "bat-algorithm": batRun,
  "bezier-curve-trajectory": bezierRun,
  "bfgs-quasi-newton": bfgsRun,
  "catmull-clark-subdivision": catmullClarkRun,
  "chan-algorithm": chanRun,
  "cma-es": cmaRun,
  "conjugate-gradient-method": cgRun,
  "constrained-delaunay-triangulation": cdtRun,
  "convex-layers-onion-peeling": convexLayersRun,
  "cubic-spline-trajectory": cubicSplineRun,
  "cuckoo-search-optimization": cuckooRun,
  dbscan: dbscanRun,
  "differential-evolution": deRun,
  "dual-quaternion-skinning": dqsRun,
  "fasttext-subword-embeddings": fasttextRun,
  "firefly-algorithm": fireflyRun,
  "fish-schooling-milling": fishRun,
  "fission-fusion-dynamics": fissionRun,
  "funnel-algorithm-path-smoothing": funnelRun,
  "gaussian-mixture-model-em": gmmRun,
  "glove-word-embeddings": gloveRun,
  "gradient-boosting": gbRun,
};

export const MORE_GEOMETRY_1_VISUALIZERS: Record<string, () => GeometryFrame[]> =
  Object.fromEntries(Object.entries(RUNS).map(([id, run]) => [id, () => run().frames]));

export const MORE_GEOMETRY_1_DATASETS: Record<string, GeometryDataset> =
  Object.fromEntries(
    Object.entries(RUNS).map(([id, run]) => [id, { points: run().points }]),
  );

const swarmMeta = (chips: string[]): GeometryMeta => ({
  chips,
  bounds: { minX: -0.5, maxX: 10.5, minY: -0.5, maxY: 10.5 },
  equalAspect: true,
  dense: true,
  hideIdle: true,
  labelIds: ["OPT"],
  legend: [
    { glyph: "◆", label: "最適解(目的関数の中心)" },
    { glyph: "▬", label: "現在の候補解", state: "candidate" },
    { glyph: "▬", label: "現在の最良", state: "hull" },
  ],
});

export const MORE_GEOMETRY_1_META: Record<string, GeometryMeta> = {
  adaboost: {
    chips: ["12点(2クラス)", `決定株${ADABOOST_ROUNDS}本`, "α=½ln((1−ε)/ε)"],
    bounds: { minX: 0.5, maxX: 9.5, minY: 1, maxY: 9.5 },
    legend: [
      { glyph: "●", label: "+1クラス" },
      { glyph: "■", label: "−1クラス" },
      { glyph: "▬", label: "その株が間違えた点", state: "current" },
      { glyph: "▬", label: "最終判定が正解", state: "hull" },
    ],
  },
  "alpha-shapes": {
    chips: [`${ALPHA_POINTS.length}点`, "ドロネー分割から外接円半径で選別", `最終 α=${ALPHA_FINAL}`],
    equalAspect: true,
    legend: [{ glyph: "▬", label: "残った三角形の辺", state: "hull" }],
  },
  "annoy-random-projection-forest": {
    chips: [`${ANNOY_POINTS.length}点`, `木${ANNOY_TREES}本`, `葉は最大${ANNOY_LEAF}点`, `固定シード ${ANNOY_SEED}`],
    equalAspect: true,
    legend: [
      { glyph: "◆", label: "問い合わせ Q" },
      { glyph: "▬", label: "分割の片側/候補", state: "candidate" },
      { glyph: "▬", label: "上位3点", state: "hull" },
    ],
  },
  "artificial-bee-colony": swarmMeta([`蜜源${ABC_SOURCES}個`, `${ABC_GENS}世代`, `停滞上限${ABC_LIMIT}回`, `固定シード ${ABC_SEED}`]),
  "ball-tree-nearest-neighbor": {
    chips: [`${BALL_POINTS.length}点`, `葉は最大${BALL_LEAF}点`, "三角不等式で枝刈り"],
    equalAspect: true,
    legend: [
      { glyph: "◆", label: "問い合わせ Q" },
      { glyph: "▬", label: "枝刈りされた点", state: "rejected" },
      { glyph: "▬", label: "最近傍", state: "hull" },
    ],
  },
  "bat-algorithm": swarmMeta([`コウモリ${BAT_COUNT}匹`, `${BAT_ITERS}反復`, `固定シード ${BAT_SEED}`]),
  "bezier-curve-trajectory": {
    chips: ["制御点4個(3次)", "de Casteljau", `${BEZIER_SAMPLES}分割で描画`],
    equalAspect: true,
    legend: [
      { glyph: "◆", label: "両端の制御点(曲線が通る)" },
      { glyph: "■", label: "中間の制御点(引力)" },
      { glyph: "▲", label: "補間の中間点" },
    ],
  },
  "bfgs-quasi-newton": {
    chips: ["Rosenbrock関数", `開始点 (${BFGS_START[0]}, ${BFGS_START[1]})`, "Armijo直線探索"],
    bounds: { minX: -1.6, maxX: 1.5, minY: -0.3, maxY: 1.6 },
    legend: [
      { glyph: "◆", label: "最適解 (1, 1)" },
      { glyph: "▬", label: "反復の軌跡", state: "candidate" },
    ],
  },
  "catmull-clark-subdivision": {
    chips: ["立方体(頂点8・面6)", "細分割1回", "等角投影で表示"],
    legend: [
      { glyph: "■", label: "元の頂点" },
      { glyph: "◆", label: "面点" },
      { glyph: "▲", label: "辺点" },
      { glyph: "●", label: "更新後の頂点" },
    ],
  },
  "chan-algorithm": {
    chips: [`${CHAN_POINTS.length}点`, `グループサイズ m=${CHAN_GROUP}`, "部分凸包+ギフト包装"],
    equalAspect: true,
    legend: [{ glyph: "▬", label: "凸包の頂点", state: "hull" }],
  },
  "cma-es": {
    chips: [`λ=${CMA_LAMBDA}・μ=${CMA_MU}`, `${CMA_GENS}世代`, `固定シード ${CMA_SEED}`, "楕円は2σ等高線"],
    bounds: { minX: -0.5, maxX: 10.5, minY: -0.5, maxY: 10.5 },
    equalAspect: true,
    dense: true,
    hideIdle: true,
    labelIds: ["OPT"],
    legend: [
      { glyph: "◆", label: "平均 m / 最適解" },
      { glyph: "▬", label: "サンプル", state: "candidate" },
    ],
  },
  "conjugate-gradient-method": {
    chips: ["A=[[5,2],[2,4]]", "b=(9, 8)", "x₀=(0, 0)"],
    bounds: { minX: -0.6, maxX: 2.6, minY: -0.6, maxY: 2.6 },
    equalAspect: true,
    legend: [
      { glyph: "◆", label: "解" },
      { glyph: "▲", label: "残差の向き" },
    ],
  },
  "constrained-delaunay-triangulation": {
    chips: [`${CDT_POINTS.length}点`, `制約辺 P${CDT_CONSTRAINT[0]}−P${CDT_CONSTRAINT[1]}`],
    equalAspect: true,
    legend: [{ glyph: "◆", label: "制約辺の両端" }],
  },
  "convex-layers-onion-peeling": {
    chips: [`${LAYERS_POINTS.length}点`, "凸包を求めては取り除く"],
    equalAspect: true,
    legend: [
      { glyph: "▬", label: "いまの層", state: "current" },
      { glyph: "▬", label: "取り除き済みの層", state: "rejected" },
    ],
  },
  "cubic-spline-trajectory": {
    chips: [`経由点${SPLINE_KNOTS.length}個`, "自然スプライン(両端の加速度0)", "Thomas法"],
    bounds: { minX: -0.5, maxX: 10.5, minY: 1, maxY: 9 },
    legend: [{ glyph: "◆", label: "経由点" }],
  },
  "cuckoo-search-optimization": swarmMeta([`巣${CUCKOO_NESTS}個`, `${CUCKOO_GENS}世代`, `p_a=${CUCKOO_PA}`, `固定シード ${CUCKOO_SEED}`]),
  dbscan: {
    chips: [`${DBSCAN_POINTS.length}点`, `ε=${DBSCAN_EPS}`, `minPts=${DBSCAN_MIN_PTS}`],
    equalAspect: true,
    legend: [
      { glyph: "▬", label: "クラスタ1", state: "hull" },
      { glyph: "▬", label: "クラスタ2", state: "candidate" },
      { glyph: "▬", label: "ノイズ", state: "rejected" },
    ],
  },
  "differential-evolution": swarmMeta([`集団${DE_POP}個体`, `${DE_GENS}世代`, `F=${DE_F}・CR=${DE_CR}`, `固定シード ${DE_SEED}`]),
  "dual-quaternion-skinning": {
    chips: [`断面リング${DQS_RING}頂点`, `ボーン回転0°/${Math.round(DQS_ANGLE * 180 / Math.PI)}°`, "2Dに簡略化"],
    equalAspect: true,
    legend: [
      { glyph: "◆", label: "関節" },
      { glyph: "▲", label: "LBSの結果(潰れる)" },
      { glyph: "■", label: "DQSの結果(半径保持)" },
    ],
  },
  "fasttext-subword-embeddings": {
    chips: [`"${FASTTEXT_WORD}" の文字3-gram`, `未知語 "${FASTTEXT_OOV}"`, "2次元に簡略化"],
    equalAspect: true,
    legend: [
      { glyph: "▲", label: "n-gramベクトル" },
      { glyph: "■", label: "語彙の単語ベクトル" },
      { glyph: "◆", label: "原点 / 未知語" },
    ],
  },
  "firefly-algorithm": swarmMeta([`ホタル${FIREFLY_COUNT}匹`, `${FIREFLY_GENS}世代`, `γ=${FIREFLY_GAMMA}`, `固定シード ${FIREFLY_SEED}`]),
  "fish-schooling-milling": {
    chips: [`魚${FISH_COUNT}匹`, `${FISH_STEPS}ステップ`, `ゾーン ${FISH_ZONES.repulsion}/${FISH_ZONES.orientation}/${FISH_ZONES.attraction}`],
    bounds: { minX: 1.5, maxX: 8.5, minY: 1.5, maxY: 8.5 },
    equalAspect: true,
    dense: true,
    hideIdle: true,
    legend: [{ glyph: "▬", label: "現在の魚", state: "candidate" }],
  },
  "fission-fusion-dynamics": {
    chips: [`${FISSION_COUNT}個体`, `${FISSION_STEPS}ステップ`, `固定シード ${FISSION_SEED}`],
    bounds: { minX: 0, maxX: 10, minY: 0, maxY: 10 },
    equalAspect: true,
    dense: true,
    hideIdle: true,
    legend: [
      { glyph: "▬", label: "採食中", state: "candidate" },
      { glyph: "▬", label: "休息中", state: "current" },
      { glyph: "▬", label: "移動中", state: "hull" },
    ],
  },
  "funnel-algorithm-path-smoothing": {
    chips: [`ポータル${FUNNEL_PORTALS.length}個`, "外積による左右判定"],
    bounds: { minX: -0.7, maxX: 10.7, minY: -0.7, maxY: 8.7 },
    equalAspect: true,
    legend: [
      { glyph: "◆", label: "スタート / ゴール" },
      { glyph: "■", label: "ポータル左端" },
      { glyph: "▲", label: "ポータル右端" },
    ],
  },
  "gaussian-mixture-model-em": {
    chips: [`${GMM_POINTS.length}点`, "2成分", `${GMM_ITERS}反復`, "楕円は2σ等高線"],
    equalAspect: true,
    legend: [
      { glyph: "◆", label: "成分の平均" },
      { glyph: "▬", label: "成分0に近い点", state: "hull" },
      { glyph: "▬", label: "成分1に近い点", state: "candidate" },
    ],
  },
  "glove-word-embeddings": {
    chips: [`語彙${GLOVE_VOCAB.length}語`, `${GLOVE_EPOCHS}エポック`, "2次元に簡略化", `固定シード ${GLOVE_SEED}`],
    bounds: { minX: -0.85, maxX: 0.85, minY: -0.85, maxY: 0.85 },
    equalAspect: true,
    dense: true,
    hideIdle: true,
    legend: [
      { glyph: "▬", label: "cat・dog・pet", state: "hull" },
      { glyph: "▬", label: "king・queen・royal", state: "candidate" },
    ],
  },
  "gradient-boosting": {
    chips: [`${GB_DATA.length}点の回帰`, `決定株${GB_STAGES}段階`, `学習率 η=${GB_ETA}`],
    bounds: { minX: -0.5, maxX: 10.5, minY: 1, maxY: 10.5 },
    legend: [
      { glyph: "●", label: "訓練データ" },
      { glyph: "■", label: "現在の予測" },
    ],
  },
};
