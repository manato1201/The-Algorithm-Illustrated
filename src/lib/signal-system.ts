import {
  panel,
  revealed,
  round,
  signalFrame,
  type SignalFrame,
  type SignalMeta,
} from "./signal-math.ts";
import { rangeOf } from "./series-frames.ts";

/**
 * 信号kind(パネル列)で見せる、反復と時間割の2つ: ガウス・ザイデル法(連立方程式の反復解法)・ストライドスケジューリング。
 * 状態色の対応(信号の図と共通): comparing = いま読んでいる値 / pivot = 基準・選ばれたもの / swapping = いま書き込む値 / settled = 確定。
 */

type Hl = Partial<
  Record<number, "comparing" | "pivot" | "swapping" | "settled">
>;

// ===========================================================================
// ガウス・ザイデル法: 各成分を、更新したばかりの値を使って1つずつ更新する
// ===========================================================================

export const GS_MATRIX = [
  [10, -1, 2, 0],
  [-1, 11, -1, 3],
  [2, -1, 10, -1],
  [0, 3, -1, 8],
];
export const GS_RHS = [6, 25, -11, 15];
/** 厳密解(各式に代入して確かめられる)。 */
export const GS_EXACT = [1, 2, -1, 1];
export const GS_TOLERANCE = 1e-4;
export const GS_MAX_SWEEPS = 100;

/** 残差のノルム ‖b − A·x‖₂。 */
export function gsResidualNorm(x: readonly number[]): number {
  return Math.hypot(
    ...GS_RHS.map(
      (b, i) => b - GS_MATRIX[i].reduce((s, a, j) => s + a * x[j], 0),
    ),
  );
}

export type GaussSeidelRun = {
  frames: SignalFrame[];
  /** 周の終わりの解(初期値は含まない)。 */
  sweeps: number[][];
  /** 周ごとの残差ノルム(添字0は初期値 x=0、以降は各周の終わり)。 */
  residuals: number[];
  /** 成分を1つ更新するごとの解(初期値を含まない。長さ = 周数 × 4)。 */
  updates: number[][];
};

export function gaussSeidelRun(): GaussSeidelRun {
  const n = GS_RHS.length;
  // 先に全体を計算して、縦軸の範囲と周の数を固定する(再生中に軸が動かないように)
  const x = Array<number>(n).fill(0);
  const updates: number[][] = [];
  const sweeps: number[][] = [];
  const trace: {
    sweep: number;
    i: number;
    value: number;
    changeSoFar: number;
  }[] = [];
  for (let sweep = 1; sweep <= GS_MAX_SWEEPS; sweep++) {
    let change = 0;
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let j = 0; j < n; j++) if (j !== i) s += GS_MATRIX[i][j] * x[j];
      const next = (GS_RHS[i] - s) / GS_MATRIX[i][i];
      change = Math.max(change, Math.abs(next - x[i]));
      x[i] = next;
      updates.push([...x]);
      trace.push({ sweep, i, value: next, changeSoFar: change });
    }
    sweeps.push([...x]);
    if (change < GS_TOLERANCE) break;
  }
  const residuals = [
    gsResidualNorm(Array(n).fill(0)),
    ...sweeps.map((s) => gsResidualNorm(s)),
  ];
  const logRes = residuals.map((r) => Math.log10(r));
  const xRange = rangeOf([...updates.flat(), ...GS_EXACT, 0], 0.15);
  const resRange = rangeOf(logRes, 0.1);

  const frames: SignalFrame[] = [];
  const make = (
    description: string,
    current: number[],
    sweepIndex: number,
    xHighlight: Hl,
    resHighlight: Hl,
    liveResidual: number | null,
  ) => {
    const resValues = revealed(logRes, sweepIndex + 1);
    if (liveResidual !== null) resValues[sweepIndex] = Math.log10(liveResidual);
    frames.push(
      signalFrame(
        description,
        panel("x", "解ベクトル x(棒=いまの値、○=厳密解)", current, {
          range: xRange,
          style: "stem",
          reference: GS_EXACT,
          highlight: xHighlight,
          xLabel: "成分  x1  x2  x3  x4",
        }),
        panel(
          "residual",
          "残差 log10 ‖b − A·x‖(周ごと。下へ行くほど正確)",
          resValues,
          {
            range: resRange,
            style: "line",
            highlight: resHighlight,
            xLabel: "周(0 = 初期値 x=0)",
          },
        ),
      ),
    );
  };

  make(
    `連立方程式 A·x = b(4元・対角優位)を反復で解く。各式を x_i について解き直し、i=1,2,3,4 の順に更新する。更新したばかりの値を、後ろの成分の計算にすぐ使うのがガウス・ザイデル法。棒は x の4成分(初期値0)、○は厳密解 (${GS_EXACT.join(", ")})。下の図は周ごとの残差(初期値の残差 ${residuals[0].toFixed(2)})`,
    Array(n).fill(0),
    0,
    {},
    { 0: "pivot" },
    null,
  );
  trace.forEach((t, k) => {
    const current = updates[k];
    const xHighlight: Hl = {};
    for (let j = 0; j < n; j++)
      xHighlight[j] = j === t.i ? "swapping" : "comparing";
    const resNow = gsResidualNorm(current);
    const finishedSweep = t.i === n - 1;
    make(
      `${t.sweep}周目: x${t.i + 1} = (${GS_RHS[t.i]} − Σ他の項) / ${GS_MATRIX[t.i][t.i]} = ${round(t.value, 4)}(他の成分は ${t.i > 0 ? `x1〜x${t.i} は今回更新した新しい値、` : ""}${t.i < n - 1 ? `x${t.i + 2}〜x${n} は前回の値` : "すべて今回の新しい値"}を使う)。残差 ${resNow.toExponential(2)}${finishedSweep ? `。${t.sweep}周が終わった(周の最大の変化 ${t.changeSoFar.toExponential(1)})` : ""}`,
      current,
      t.sweep,
      xHighlight,
      { [t.sweep]: "swapping" },
      resNow,
    );
  });
  const last = sweeps[sweeps.length - 1];
  const error = Math.max(...last.map((v, i) => Math.abs(v - GS_EXACT[i])));
  const allX: Hl = {};
  last.forEach((_, i) => (allX[i] = "settled"));
  const allRes: Hl = {};
  logRes.forEach((_, i) => (allRes[i] = "settled"));
  make(
    `完了: ${sweeps.length}周で、1周の変化が ${GS_TOLERANCE} 未満になった。解は (${last.map((v) => round(v, 4)).join(", ")})、厳密解 (${GS_EXACT.join(", ")}) との最大の差は ${error.toExponential(1)}、残差は ${residuals[residuals.length - 1].toExponential(1)}。対角優位なので、周を重ねるごとに残差がほぼ一定の割合で減る`,
    last,
    sweeps.length,
    allX,
    allRes,
    null,
  );
  return { frames, sweeps, residuals, updates };
}

export const gaussSeidelSteps = (): SignalFrame[] => gaussSeidelRun().frames;

// ===========================================================================
// ストライドスケジューリング: pass 値が最小のプロセスを実行して、歩幅(= L ÷ チケット数)だけ進める
// ===========================================================================

export const STRIDE_TICKETS: { name: string; tickets: number }[] = [
  { name: "A", tickets: 3 },
  { name: "B", tickets: 2 },
  { name: "C", tickets: 1 },
];
/** 歩幅 = STRIDE_L / チケット数(割り切れる小さな定数にして、表示を整数に保つ)。 */
export const STRIDE_L = 6;
export const STRIDE_QUANTA = 12;

export type StrideRun = {
  frames: SignalFrame[];
  /** 時間枠ごとに実行したプロセスの添字。 */
  schedule: number[];
  /** 時間枠を実行した直後の pass 値(長さ = 時間枠の数)。 */
  passes: number[][];
};

export function strideRun(): StrideRun {
  const procs = STRIDE_TICKETS;
  const stride = procs.map((p) => STRIDE_L / p.tickets);
  const total = procs.reduce((s, p) => s + p.tickets, 0);
  const schedule: number[] = [];
  const passes: number[][] = [];
  // pass の履歴: history[p][t] = 時間枠 t を始める時点の pass(t = 0..Q)
  const pass = procs.map(() => 0);
  const history = procs.map(() => [0]);
  const countsAfter: number[][] = [procs.map(() => 0)];
  for (let q = 0; q < STRIDE_QUANTA; q++) {
    const chosen = pass.reduce((best, v, i) => (v < pass[best] ? i : best), 0);
    pass[chosen] += stride[chosen];
    schedule.push(chosen);
    passes.push([...pass]);
    pass.forEach((v, i) => history[i].push(v));
    const next = [...countsAfter[q]];
    next[chosen]++;
    countsAfter.push(next);
  }
  const maxPass = Math.max(...history.flat());
  const passRange: [number, number] = [-0.5, maxPass + 1];
  const countRange: [number, number] = [
    0,
    rangeOf(countsAfter.flat(), 0.15, [0])[1],
  ];

  const frames: SignalFrame[] = [];
  const make = (
    description: string,
    shown: number,
    done: number,
    phase: "start" | "choose" | "run" | "end",
    chosen: number,
    q: number,
  ) => {
    const panels = procs.map((p, i) => {
      const hl: Hl = {};
      if (phase === "choose") hl[q] = i === chosen ? "pivot" : "comparing";
      else if (phase === "run" && i === chosen) hl[q + 1] = "swapping";
      else if (phase === "end") hl[STRIDE_QUANTA] = "settled";
      return panel(
        `pass${p.name}`,
        `プロセス ${p.name} の pass 値(チケット${p.tickets}・歩幅${stride[i]})`,
        revealed(history[i], shown),
        {
          range: passRange,
          style: "line",
          highlight: hl,
          xLabel: "時間枠 k(各点 = その枠を始める時点の pass)",
        },
      );
    });
    const countHl: Hl = {};
    if (phase === "run") countHl[chosen] = "swapping";
    if (phase === "end") procs.forEach((_, i) => (countHl[i] = "settled"));
    const ideal = procs.map((p) => (done * p.tickets) / total);
    panels.push(
      panel(
        "counts",
        `実行回数(棒)と理想の配分(○ = ${done}枠 × チケット ÷ ${total})`,
        countsAfter[done],
        {
          range: countRange,
          style: "stem",
          reference: ideal,
          highlight: countHl,
          xLabel: `プロセス  ${procs.map((p) => p.name).join("  ")}`,
        },
      ),
    );
    frames.push(signalFrame(description, ...panels));
  };

  make(
    `3つのプロセス(チケット ${procs.map((p) => `${p.name}=${p.tickets}`).join("・")})に、チケット比どおりにCPU時間を配る。歩幅 = ${STRIDE_L} ÷ チケット数(${procs.map((p, i) => `${p.name}=${stride[i]}`).join("・")})。各プロセスの pass 値の最小のものを実行し、その pass を歩幅だけ進める(乱数は使わない)。上の3枚が pass 値、下の棒が実行回数`,
    1,
    0,
    "start",
    -1,
    0,
  );
  for (let q = 0; q < STRIDE_QUANTA; q++) {
    const chosen = schedule[q];
    const before = history.map((h) => h[q]);
    make(
      `時間枠${q + 1}: pass 値は ${procs.map((p, i) => `${p.name}=${before[i]}`).join("・")}。最小の ${procs[chosen].name}(${before[chosen]})を選ぶ${before.filter((v) => v === before[chosen]).length > 1 ? "(同点は先に並んだほう)" : ""}`,
      q + 1,
      q,
      "choose",
      chosen,
      q,
    );
    make(
      `${procs[chosen].name} を1枠実行 → ${procs[chosen].name} の pass を歩幅 ${stride[chosen]} だけ進めて ${history[chosen][q + 1]}。ここまでの回数 ${procs.map((p, i) => `${p.name}=${countsAfter[q + 1][i]}`).join("・")}(理想は ${procs.map((p) => `${p.name}=${(((q + 1) * p.tickets) / total).toFixed(1)}`).join("・")})`,
      q + 2,
      q + 1,
      "run",
      chosen,
      q,
    );
  }
  make(
    `完了: ${STRIDE_QUANTA}枠の割り当ては ${procs.map((p, i) => `${p.name}=${countsAfter[STRIDE_QUANTA][i]}回`).join("・")}で、チケット比 ${procs.map((p) => p.tickets).join(":")} のとおり。どの時点でも、理想の配分からのずれは1枠未満。宝くじスケジューリングのような乱数の偏りがない`,
    STRIDE_QUANTA + 1,
    STRIDE_QUANTA,
    "end",
    -1,
    STRIDE_QUANTA,
  );
  return { frames, schedule, passes };
}

export const strideSchedulingSteps = (): SignalFrame[] => strideRun().frames;

// ===========================================================================
// 登録
// ===========================================================================

export const SIGNAL_SYSTEM_VISUALIZERS: Record<string, () => SignalFrame[]> = {
  "gauss-seidel-method": gaussSeidelSteps,
  "stride-scheduling": strideSchedulingSteps,
};

export const SIGNAL_SYSTEM_META: Record<string, SignalMeta> = {
  "gauss-seidel-method": {
    chips: [
      "4元の連立方程式 A·x=b",
      "対角優位(収束が保証される)",
      "初期値 x=0",
      `厳密解 (${GS_EXACT.join(", ")})`,
      `停止: 1周の最大の変化 < ${GS_TOLERANCE}`,
    ],
  },
  "stride-scheduling": {
    chips: [
      `チケット ${STRIDE_TICKETS.map((p) => `${p.name}=${p.tickets}`).join("・")}`,
      `歩幅 = ${STRIDE_L} ÷ チケット数`,
      `${STRIDE_QUANTA}時間枠`,
      "最小の pass を実行(乱数なし)",
    ],
  },
};
