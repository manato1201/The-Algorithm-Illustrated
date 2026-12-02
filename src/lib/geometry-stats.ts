import type {
  GeometryDataset,
  GeometryFrame,
  GeometryMeta,
  GeometryOverlay,
  GeometryPoint,
  GeometryPointState,
  GeometrySegment,
} from "./geometry-visualizers.ts";
import { makeRng } from "./signal-math.ts";

/**
 * 幾何kind(点と線)で見せる、統計・機械学習の3つ: k近傍法・モンテカルロ積分(π の推定)・Isolation Forest。
 * 点は固定のデータ(乱数は固定シード)。アルゴリズムの計算はここで実際に行い、描画側は座標と状態を描くだけ。
 *   k近傍法: 3クラスの点と問い合わせ点。全点との距離を測り、近い k 点の多数決でクラスを決める
 *   モンテカルロ積分: 単位正方形に点を打ち、四分円の内側に入った割合から π を推定する
 *   Isolation Forest: ランダムな軸平行の分割を繰り返し、外れ値が正常な点より少ない回数で孤立する様子を見せる
 */

const f2 = (v: number) => v.toFixed(2);

function frame(
  pointStates: Record<string, GeometryPointState>,
  segments: GeometrySegment[],
  description: string,
  overlays?: GeometryOverlay[],
): GeometryFrame {
  return { pointStates: { ...pointStates }, segments: segments.map((s) => ({ ...s })), overlays, description };
}

// ===========================================================================
// k近傍法(k=5): 問い合わせ点 Q から近い5点の多数決でクラスを決める
// ===========================================================================

export const KNN_K = 5;
export const KNN_QUERY: GeometryPoint = { id: "Q", x: 5.2, y: 4.4, shape: "diamond" };
export type KnnClass = "A" | "B" | "C";
const KNN_SHAPES = { A: "circle", B: "square", C: "triangle" } as const;
const KNN_RAW: [KnnClass, number, number][] = [
  ["A", 1.5, 8],
  ["A", 3, 7.5],
  ["A", 2, 5.5],
  ["A", 4.2, 6.4],
  ["B", 7, 8.5],
  ["B", 8.5, 6.5],
  ["B", 6.4, 5.6],
  ["B", 9, 8],
  ["C", 4.5, 1.5],
  ["C", 6, 2.5],
  ["C", 3.6, 3.2],
  ["C", 7.4, 1.2],
];
export type KnnTrainingPoint = GeometryPoint & { label: KnnClass };
/** 学習データ(クラスごとに4点。id はクラス記号+番号)。 */
export const KNN_TRAINING: KnnTrainingPoint[] = KNN_RAW.map(([label, x, y], i) => ({
  id: `${label}${(i % 4) + 1}`,
  x,
  y,
  label,
  shape: KNN_SHAPES[label],
}));
export const KNN_POINTS: GeometryPoint[] = [...KNN_TRAINING.map(({ id, x, y, shape }) => ({ id, x, y, shape })), KNN_QUERY];

export type KnnRun = {
  frames: GeometryFrame[];
  /** 学習データ順の、Q までのユークリッド距離。 */
  distances: number[];
  /** 近い順に並べた学習データの添字(同じ距離は並びの先を優先)。 */
  order: number[];
  /** 近い k 点の票。 */
  votes: Record<KnnClass, number>;
  predicted: KnnClass;
};

export function knnRun(): KnnRun {
  const data = KNN_TRAINING;
  const q = KNN_QUERY;
  const k = KNN_K;
  const states: Record<string, GeometryPointState> = {};
  for (const p of KNN_POINTS) states[p.id] = "idle";
  states[q.id] = "current";
  const frames: GeometryFrame[] = [
    frame(
      states,
      [],
      `k近傍法(k=${k})。3つのクラス A(●)・B(■)・C(▲)の学習データ12点と、クラスが分からない問い合わせ点 Q(${q.x}, ${q.y})がある。Q から全点までの距離を測り、近い${k}点の多数決で Q のクラスを決める(学習はせず、問い合わせのたびに全部の距離を測る)`,
    ),
  ];

  const distances: number[] = [];
  data.forEach((p, i) => {
    const d = Math.hypot(p.x - q.x, p.y - q.y);
    distances.push(d);
    states[p.id] = "candidate";
    frames.push(
      frame(
        states,
        [{ from: q.id, to: p.id, state: "active" }],
        `距離 ${i + 1}/${data.length}: Q と ${p.id}(クラス${p.label})= √((${q.x}−${p.x})² + (${q.y}−${p.y})²) = ${f2(d)}`,
      ),
    );
  });

  const order = data.map((_, i) => i).sort((a, b) => distances[a] - distances[b] || a - b);
  const nearest = order.slice(0, k);
  const list = order.map((i) => `${data[i].id} ${f2(distances[i])}`);
  for (const p of data) states[p.id] = "rejected";
  for (const i of nearest) states[data[i].id] = "hull";
  frames.push(
    frame(
      states,
      nearest.map((i) => ({ from: q.id, to: data[i].id, state: "final" as const })),
      `距離の近い順に並べる: ${list.slice(0, k).join(" → ")} | 以降 ${list.slice(k).join(" → ")}。近い${k}点(線でつないだ点)を近傍とし、残り${data.length - k}点は除外する`,
    ),
  );

  const votes: Record<KnnClass, number> = { A: 0, B: 0, C: 0 };
  nearest.forEach((i, rank) => {
    const p = data[i];
    votes[p.label] += 1;
    states[p.id] = "current";
    frames.push(
      frame(
        states,
        nearest.map((j) => ({ from: q.id, to: data[j].id, state: j === i ? ("active" as const) : ("final" as const) })),
        `投票 ${rank + 1}/${k}: ${rank + 1}番目に近い ${p.id}(距離 ${f2(distances[i])})はクラス${p.label}に1票。ここまで A=${votes.A}・B=${votes.B}・C=${votes.C}`,
      ),
    );
    states[p.id] = "hull";
  });

  const ranked = (Object.keys(votes) as KnnClass[]).sort((a, b) => votes[b] - votes[a]);
  const predicted = ranked[0];
  const nearestOne = data[order[0]].label;
  states[q.id] = "hull";
  frames.push(
    frame(
      states,
      nearest.map((i) => ({ from: q.id, to: data[i].id, state: "final" as const })),
      `完了: k=${k} の多数決は A=${votes.A}・B=${votes.B}・C=${votes.C} で、Q はクラス ${predicted} と判定。${
        nearestOne === predicted
          ? `最も近い1点(${data[order[0]].id})も同じクラス`
          : `最も近い1点(${data[order[0]].id}, クラス${nearestOne})だけを見る k=1 なら ${nearestOne} になり、結果が変わる。k の選び方が結果を左右する`
      }`,
    ),
  );
  return { frames, distances, order, votes, predicted };
}

export const knnSteps = (): GeometryFrame[] => knnRun().frames;

// ===========================================================================
// モンテカルロ積分: 単位正方形に点を打ち、四分円の内側の割合から π を推定する
// ===========================================================================

export const MC_SEED = 1;
export const MC_COUNT = 80;
/** 点を打つ単位: 最初の8点は1点ずつ、その後は8点ずつ。 */
export const MC_BATCHES: number[] = [...Array(8).fill(1), ...Array(9).fill(8)];

/** 固定シードで打つ点(単位正方形の中)。 */
export function monteCarloPoints(): { x: number; y: number }[] {
  const rng = makeRng(MC_SEED);
  return Array.from({ length: MC_COUNT }, () => ({ x: rng(), y: rng() }));
}

const MC_ORIGIN: GeometryPoint = { id: "O", x: 0, y: 0 };
export const MC_POINTS: GeometryPoint[] = [MC_ORIGIN, ...monteCarloPoints().map((p, i) => ({ id: `p${i + 1}`, x: p.x, y: p.y }))];

const MC_OVERLAYS: GeometryOverlay[] = [
  { kind: "rect", x1: 0, y1: 0, x2: 1, y2: 1, state: "guide", label: "面積 1" },
  { kind: "arc", cx: 0, cy: 0, r: 1, from: 0, to: Math.PI / 2, state: "final" },
];

export type MonteCarloRun = {
  frames: GeometryFrame[];
  /** 点ごとの内外(x²+y² ≤ 1 なら true)。 */
  inside: boolean[];
  /** バッチを打ち終えるごとの累計(内側の数, 打った数, 推定値)。 */
  progress: { inside: number; total: number; estimate: number }[];
};

export function monteCarloRun(): MonteCarloRun {
  const pts = monteCarloPoints();
  const inside = pts.map((p) => p.x * p.x + p.y * p.y <= 1);
  const states: Record<string, GeometryPointState> = { O: "idle" };
  for (let i = 0; i < pts.length; i++) states[`p${i + 1}`] = "idle";
  const frames: GeometryFrame[] = [
    frame(
      states,
      [],
      `モンテカルロ積分で π を推定する。1辺1の正方形(面積1)に一様な乱数で点を打つと、四分円(半径1・面積 π/4)に入る点の割合は π/4 に近づく。だから 4 ×(内側の数 ÷ 打った数)が π の推定値。${MC_COUNT}点を、最初は1点ずつ、のちに8点ずつ打つ(乱数は固定シード)`,
      MC_OVERLAYS,
    ),
  ];
  const progress: MonteCarloRun["progress"] = [];
  let done = 0;
  let inCount = 0;
  let previous: number[] = [];
  for (const size of MC_BATCHES) {
    // 前のバッチは内外を確定させる
    for (const i of previous) states[`p${i + 1}`] = inside[i] ? "hull" : "rejected";
    const batch = Array.from({ length: size }, (_, j) => done + j);
    let batchIn = 0;
    for (const i of batch) {
      states[`p${i + 1}`] = "current";
      if (inside[i]) batchIn++;
    }
    done += size;
    inCount += batchIn;
    const estimate = (4 * inCount) / done;
    progress.push({ inside: inCount, total: done, estimate });
    const first = batch[0] + 1;
    const last = batch[batch.length - 1] + 1;
    const judged =
      size === 1
        ? `p${first} = (${f2(pts[first - 1].x)}, ${f2(pts[first - 1].y)}): x²+y² = ${f2(pts[first - 1].x ** 2 + pts[first - 1].y ** 2)} ${inside[first - 1] ? "≤ 1 → 円の内側" : "> 1 → 円の外側"}`
        : `p${first}〜p${last}: 内側 ${batchIn}個・外側 ${size - batchIn}個`;
    frames.push(
      frame(
        states,
        batch.map((i) => ({ from: "O", to: `p${i + 1}`, state: "active" as const })),
        `${judged}。累計 内側 ${inCount} / 打った ${done} → 推定 π ≈ 4×${inCount}/${done} = ${estimate.toFixed(3)}(真の値との差 ${Math.abs(estimate - Math.PI).toFixed(3)})`,
        MC_OVERLAYS,
      ),
    );
    previous = batch;
  }
  for (let i = 0; i < pts.length; i++) states[`p${i + 1}`] = inside[i] ? "hull" : "rejected";
  const final = progress[progress.length - 1];
  frames.push(
    frame(
      states,
      [],
      `完了: ${MC_COUNT}点のうち内側 ${final.inside} 点(■)・外側 ${MC_COUNT - final.inside} 点(▲)。π ≈ 4×${final.inside}/${MC_COUNT} = ${final.estimate.toFixed(3)}(真の値 ${Math.PI.toFixed(3)}、差 ${Math.abs(final.estimate - Math.PI).toFixed(3)})。誤差は点の数の平方根に反比例してしか縮まない(100倍の点で誤差は約1/10)ので、精度が要る低次元の積分には向かず、次元が高いときに強い`,
      MC_OVERLAYS,
    ),
  );
  return { frames, inside, progress };
}

export const monteCarloIntegrationSteps = (): GeometryFrame[] => monteCarloRun().frames;

// ===========================================================================
// Isolation Forest: ランダムな軸平行の分割で、外れ値は少ない回数で孤立する
// ===========================================================================

export const IFOREST_SEED = 7;
export const IFOREST_TREES = 4;
export const IFOREST_REGION = { minX: 0, maxX: 10, minY: 0, maxY: 10 };
const IFOREST_NORMAL: [number, number][] = [
  [3.6, 4.2],
  [4.1, 5.3],
  [4.6, 3.7],
  [5.0, 4.9],
  [5.4, 5.8],
  [4.4, 4.5],
  [5.8, 4.1],
  [3.9, 5.9],
  [5.2, 3.5],
  [6.1, 5.2],
  [4.9, 6.2],
  [3.4, 5.0],
];
export const IFOREST_OUTLIER: GeometryPoint = { id: "OUT", x: 8.8, y: 8.6, shape: "diamond" };
/** 経路長を比べる、正常な点(クラスタの中ほど)。 */
export const IFOREST_NORMAL_TRACKED = "P6";
export const IFOREST_POINTS: GeometryPoint[] = [
  ...IFOREST_NORMAL.map(([x, y], i) => ({ id: `P${i + 1}`, x, y })),
  IFOREST_OUTLIER,
];

/** n 点の二分探索木で、1点を探すときの平均的な比較回数 c(n) = 2H(n−1) − 2(n−1)/n(H は調和数。H(i) ≈ ln i + 0.5772)。 */
export function isolationC(n: number): number {
  return n <= 1 ? 0 : 2 * (Math.log(n - 1) + 0.5772156649) - (2 * (n - 1)) / n;
}

export type IsolationSplit = {
  /** 0 = x 軸、1 = y 軸。 */
  dim: 0 | 1;
  value: number;
  /** 分割した領域(この分割線はこの領域を横切る)。 */
  rect: { x1: number; y1: number; x2: number; y2: number };
  /** 領域の点(IFOREST_POINTS の添字)。 */
  members: number[];
  /** 根からの深さ(根の分割 = 0)。 */
  depth: number;
};
export type IsolationTree = {
  splits: IsolationSplit[];
  /** 外れ値・注目した正常な点が孤立するまでの分割の回数(経路長)。 */
  outlierDepth: number;
  normalDepth: number;
};
export type IsolationForestRun = {
  frames: GeometryFrame[];
  trees: IsolationTree[];
  meanOutlier: number;
  meanNormal: number;
  scoreOutlier: number;
  scoreNormal: number;
};

type Cell = {
  members: number[];
  rect: IsolationSplit["rect"];
  depth: number;
  split?: IsolationSplit;
  low?: Cell;
  high?: Cell;
};

export function isolationForestRun(): IsolationForestRun {
  const pts = IFOREST_POINTS;
  const n = pts.length;
  const outIdx = pts.findIndex((p) => p.id === IFOREST_OUTLIER.id);
  const normIdx = pts.findIndex((p) => p.id === IFOREST_NORMAL_TRACKED);
  const coord = (i: number, dim: number) => (dim === 0 ? pts[i].x : pts[i].y);
  const rng = makeRng(IFOREST_SEED);
  const R = IFOREST_REGION;
  const cn = isolationC(n);
  const frames: GeometryFrame[] = [];
  const trees: IsolationTree[] = [];

  const guide: GeometryOverlay = { kind: "rect", x1: R.minX, y1: R.minY, x2: R.maxX, y2: R.maxY, state: "guide" };
  const initial: Record<string, GeometryPointState> = {};
  for (const p of pts) initial[p.id] = "candidate";
  initial[IFOREST_OUTLIER.id] = "current";
  initial[IFOREST_NORMAL_TRACKED] = "current";
  frames.push(
    frame(
      initial,
      [],
      `Isolation Forest。${n}点の中に1つ外れ値(OUT)がある。領域の中で「軸(x か y)と、その軸の範囲内の値」をランダムに選んで線を引き、点を左右(上下)に分ける。これを点が1つだけになるまで繰り返し、孤立するまでの分割の回数(経路長)を数える。外れ値(◆ OUT)と正常な点(◆ ${IFOREST_NORMAL_TRACKED})の経路長を、${IFOREST_TREES}本の木で比べる`,
      [guide],
    ),
  );

  for (let t = 0; t < IFOREST_TREES; t++) {
    const root: Cell = { members: pts.map((_, i) => i), rect: { x1: R.minX, y1: R.minY, x2: R.maxX, y2: R.maxY }, depth: 0 };
    const splits: IsolationSplit[] = [];
    const drawn: IsolationSplit[] = [];
    const ensureSplit = (cell: Cell): boolean => {
      if (cell.split) return false;
      const spans = ([0, 1] as const).map((d) => {
        const values = cell.members.map((i) => coord(i, d));
        return { d, lo: Math.min(...values), hi: Math.max(...values) };
      });
      const usable = spans.filter((s) => s.hi > s.lo);
      const pick = usable[Math.min(usable.length - 1, Math.floor(rng() * usable.length))];
      const value = pick.lo + rng() * (pick.hi - pick.lo);
      const split: IsolationSplit = { dim: pick.d, value, rect: { ...cell.rect }, members: [...cell.members], depth: cell.depth };
      cell.split = split;
      const lowRect = { ...cell.rect };
      const highRect = { ...cell.rect };
      if (pick.d === 0) {
        lowRect.x2 = value;
        highRect.x1 = value;
      } else {
        lowRect.y2 = value;
        highRect.y1 = value;
      }
      cell.low = { members: cell.members.filter((i) => coord(i, pick.d) < value), rect: lowRect, depth: cell.depth + 1 };
      cell.high = { members: cell.members.filter((i) => coord(i, pick.d) >= value), rect: highRect, depth: cell.depth + 1 };
      splits.push(split);
      return true;
    };
    const lineOf = (s: IsolationSplit, state: "active" | "final"): GeometryOverlay =>
      s.dim === 0
        ? { kind: "line", x1: s.value, y1: s.rect.y1, x2: s.value, y2: s.rect.y2, state }
        : { kind: "line", x1: s.rect.x1, y1: s.value, x2: s.rect.x2, y2: s.value, state };

    const isolated = new Set<number>();
    const depths: Record<number, number> = {};
    const walk = (target: number, label: string, other: string) => {
      let cell = root;
      let shared = 0;
      let announced = false;
      while (cell.members.length > 1) {
        const created = ensureSplit(cell);
        const s = cell.split!;
        cell = coord(target, s.dim) < s.value ? cell.low! : cell.high!;
        if (!created) {
          shared++;
          continue;
        }
        drawn.push(s);
        const states: Record<string, GeometryPointState> = {};
        pts.forEach((p, i) => {
          if (isolated.has(i)) states[p.id] = "hull";
          else if (cell.members.includes(i)) states[p.id] = "candidate";
          else states[p.id] = "idle";
        });
        states[pts[target].id] = cell.members.length === 1 ? "hull" : "current";
        const isLast = cell.members.length === 1;
        if (isLast) {
          isolated.add(target);
          depths[target] = s.depth + 1;
        }
        const axis = s.dim === 0 ? `x = ${f2(s.value)}` : `y = ${f2(s.value)}`;
        const intro = !announced && shared > 0 ? `${other}と共通の分割${shared}本を通った先で、` : "";
        announced = true;
        frames.push(
          frame(
            states,
            [],
            `木${t + 1}・${label}: ${intro}${s.members.length}点の領域を ${axis} で分割(${s.depth + 1}回目)。${label}の側に ${cell.members.length}点が残る${isLast ? `。${label}は${s.depth + 1}回の分割で孤立した(経路長 ${s.depth + 1})` : ""}`,
            [guide, ...drawn.map((d) => lineOf(d, d === s ? "active" : "final"))],
          ),
        );
      }
      if (depths[target] === undefined) {
        // 他の点の分割だけで孤立していた(この図の入力では起きない)
        depths[target] = cell.depth;
        isolated.add(target);
      }
    };
    walk(outIdx, "OUT", IFOREST_NORMAL_TRACKED);
    walk(normIdx, IFOREST_NORMAL_TRACKED, "OUT");
    trees.push({ splits, outlierDepth: depths[outIdx], normalDepth: depths[normIdx] });
  }

  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const meanOutlier = mean(trees.map((t) => t.outlierDepth));
  const meanNormal = mean(trees.map((t) => t.normalDepth));
  const scoreOutlier = 2 ** (-meanOutlier / cn);
  const scoreNormal = 2 ** (-meanNormal / cn);
  const finalStates: Record<string, GeometryPointState> = {};
  for (const p of pts) finalStates[p.id] = "idle";
  finalStates[IFOREST_OUTLIER.id] = "hull";
  finalStates[IFOREST_NORMAL_TRACKED] = "hull";
  frames.push(
    frame(
      finalStates,
      [],
      `完了(${IFOREST_TREES}本の平均): 経路長は OUT が ${trees.map((t) => t.outlierDepth).join("・")} → 平均 ${meanOutlier.toFixed(2)}、${IFOREST_NORMAL_TRACKED} が ${trees.map((t) => t.normalDepth).join("・")} → 平均 ${meanNormal.toFixed(2)}。異常スコア s = 2^(−平均経路長 / c(${n})) で、c(${n}) = 2H(${n - 1}) − 2×${n - 1}/${n} = ${cn.toFixed(2)}。OUT は s = ${scoreOutlier.toFixed(2)}、${IFOREST_NORMAL_TRACKED} は s = ${scoreNormal.toFixed(2)}(1 に近いほど異常、0.5 より小さければ正常寄り)。孤立しやすい点ほど外れ値`,
      [guide],
    ),
  );
  return { frames, trees, meanOutlier, meanNormal, scoreOutlier, scoreNormal };
}

export const isolationForestSteps = (): GeometryFrame[] => isolationForestRun().frames;

// ===========================================================================
// 登録
// ===========================================================================

export const GEOMETRY_STATS_VISUALIZERS: Record<string, () => GeometryFrame[]> = {
  knn: knnSteps,
  "monte-carlo-integration": monteCarloIntegrationSteps,
  "isolation-forest": isolationForestSteps,
};

export const GEOMETRY_STATS_DATASETS: Record<string, GeometryDataset> = {
  knn: { points: KNN_POINTS },
  "monte-carlo-integration": { points: MC_POINTS },
  "isolation-forest": { points: IFOREST_POINTS },
};

export const GEOMETRY_STATS_META: Record<string, GeometryMeta> = {
  knn: {
    chips: [`学習データ ${KNN_TRAINING.length}点(3クラス)`, `k=${KNN_K}`, `問い合わせ点 Q=(${KNN_QUERY.x}, ${KNN_QUERY.y})`, "距離はユークリッド距離", "多数決"],
    bounds: { minX: 0.5, maxX: 9.5, minY: 0.5, maxY: 9 },
    legend: [
      { glyph: "●", label: "クラス A" },
      { glyph: "■", label: "クラス B" },
      { glyph: "▲", label: "クラス C" },
      { glyph: "◆", label: "問い合わせ点 Q" },
      { glyph: "▬", label: "距離を測った点(色=状態)", state: "candidate" },
      { glyph: "▬", label: "近傍の k 点(線でつなぐ)", state: "hull" },
      { glyph: "▬", label: "除外した点", state: "rejected" },
      { glyph: "▬", label: "いま投票中・測定中", state: "current" },
    ],
  },
  "monte-carlo-integration": {
    chips: [`${MC_COUNT}点`, "単位正方形(1×1)・四分円 x²+y²≤1", `固定シード ${MC_SEED}`, "推定 π ≈ 4×内側/全体"],
    bounds: { minX: -0.06, maxX: 1.06, minY: -0.06, maxY: 1.06 },
    equalAspect: true,
    dense: true,
    hideIdle: true,
    stateShapes: true,
    labelIds: ["O"],
    legend: [
      { glyph: "■", label: "円の内側(x²+y²≤1)", state: "hull" },
      { glyph: "▲", label: "円の外側", state: "rejected" },
      { glyph: "◆", label: "いま打った点", state: "current" },
    ],
  },
  "isolation-forest": {
    chips: [`${IFOREST_POINTS.length}点(外れ値1つ)`, "ランダムな軸平行の分割", `${IFOREST_TREES}本の木`, `固定シード ${IFOREST_SEED}`, "孤立するまでの分割の数=経路長"],
    bounds: { minX: IFOREST_REGION.minX - 0.2, maxX: IFOREST_REGION.maxX + 0.2, minY: IFOREST_REGION.minY - 0.2, maxY: IFOREST_REGION.maxY + 0.2 },
    stateShapes: true,
    labelIds: ["OUT", IFOREST_NORMAL_TRACKED],
    legend: [
      { glyph: "●", label: "いまの領域に残っている点", state: "candidate" },
      { glyph: "◆", label: "経路長を数えている点(OUT・P6)", state: "current" },
      { glyph: "●", label: "分割で領域の外へ分かれた点(灰色)", state: "idle" },
      { glyph: "■", label: "孤立した点", state: "hull" },
      { glyph: "━", label: "分割線(今引いた線を強調)" },
    ],
  },
};
