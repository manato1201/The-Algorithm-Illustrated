import type { StateColorKey } from "./design-tokens.ts";
import { fmt, makeLcg } from "./figure-common.ts";
import type {
  PlotBand,
  PlotCurve,
  PlotFrame,
  PlotMarker,
  PlotMeta,
  PlotPanelFrame,
  PlotPoint,
  PlotXY,
} from "./plot.ts";

/**
 * plot バッチ1(25件)。各手法を小さい固定入力・固定シードで実際に計算し、
 * 曲線・点・帯・推移パネルとして描く。入口(plot-visualizers.ts)へは統合担当が登録する。
 * 状態色: comparing=いま評価/候補、pivot=現在の推定・方策、swapping=却下・悪化・外れ、
 * settled=最良・収束・確定、idle=参照・過去。
 */

// ---- 共通ヘルパー ----------------------------------------------------------
const pf = (p: Partial<PlotFrame> & { description: string }): PlotFrame => ({
  curves: [], points: [], segments: [], bands: [], areas: [], ribbons: [],
  markers: [], panels: [], readout: [], ...p,
});
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const sigmoid = (v: number): number => 1 / (1 + Math.exp(-v));
const sci = (v: number): string => (v !== 0 && Math.abs(v) < 0.001 ? v.toExponential(2) : fmt(v, 4));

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
  series: series.map((s) => ({ id: s.id, label: s.label, state: s.state, values: s.values.map((v, i) => (i <= current ? v : null)) })),
});
const pt = (id: string, x: number, y: number, state: StateColorKey, label?: string): PlotPoint => ({ id, x, y, state, label });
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
const mean = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
const std = (xs: number[]): number => {
  const m = mean(xs);
  return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)));
};

/** 局所探索系で共有する多峰の地形(最大化)。大域最大は x≈7.45 付近。 */
export const PLOT1_LANDSCAPE = (x: number): number =>
  1.6 * Math.sin(1.9 * x) + Math.sin(4.3 * x + 1) + 0.28 * x;
const landscapeCurve = (): PlotCurve =>
  curve("f", "地形 f(x)", PLOT1_LANDSCAPE, 0, 10, { labelAt: 8.6 });
const onLand = (id: string, x: number, state: StateColorKey, label?: string): PlotPoint =>
  pt(id, x, PLOT1_LANDSCAPE(x), state, label);

/** 刻み幅 step の山登り(両隣を見て良い方へ)。通った点の列を返す。 */
function hillClimb(x0: number, step = 0.1, maxSteps = 200): number[] {
  const path = [x0];
  let x = x0;
  for (let i = 0; i < maxSteps; i++) {
    const cand = [x - step, x + step].filter((c) => c >= 0 && c <= 10);
    const best = cand.reduce((a, b) => (PLOT1_LANDSCAPE(b) > PLOT1_LANDSCAPE(a) ? b : a), x);
    if (PLOT1_LANDSCAPE(best) <= PLOT1_LANDSCAPE(x) + 1e-12) break;
    x = best;
    path.push(x);
  }
  return path;
}

// ---- 強化学習の共通環境: 状態0..4、右端4がゴール(+1)、1歩ごとに-0.1 --------
const RL_GAMMA = 0.95;
const rlStep = (s: number, a: number): { ns: number; r: number; done: boolean } => {
  const ns = clamp(s + (a === 1 ? 1 : -1), 0, 4);
  const done = ns === 4;
  return { ns, r: done ? 1 : -0.1, done };
};
const piRight = (theta: number[][], s: number): number => sigmoid(theta[s][1] - theta[s][0]);
/** V(s) と π(右|s) を状態0..4の折れ線で描く(どちらも同じ軸に収まる範囲)。 */
function rlCurves(theta: number[][], v: number[]): PlotCurve[] {
  const xs = [0, 1, 2, 3, 4];
  return [
    lineCurve("v", "V(s) Critic", xs.map((s) => [s, v[s]] as const), { state: "pivot", labelAt: 0.4 }),
    lineCurve("pi", "π(右|s) Actor", xs.map((s) => [s, piRight(theta, s)] as const), { state: "comparing", labelAt: 3.2 }),
  ];
}
const rlGoalMarker: PlotMarker = { id: "goal", x: 4, state: "settled", label: "ゴール s=4 (+1)" };

// ---- Actor-Critic ----------------------------------------------------------
export const ACTOR_CRITIC_SEED = 7;
export const ACTOR_CRITIC_STEPS = 48;
function actorCriticFrames(): PlotFrame[] {
  const rng = makeLcg(ACTOR_CRITIC_SEED);
  const theta = Array.from({ length: 5 }, () => [0, 0]);
  const v = [0, 0, 0, 0, 0];
  const alpha = 0.5, beta = 0.5;
  let s = 1, goals = 0;
  const deltas: number[] = [0];
  const probs: number[] = [piRight(theta, 1)];
  type Rec = { s: number; a: number; r: number; ns: number; delta: number; theta: number[][]; v: number[] };
  const recs: Rec[] = [];
  for (let t = 0; t < ACTOR_CRITIC_STEPS; t++) {
    const p = piRight(theta, s);
    const a = rng() < p ? 1 : 0;
    const { ns, r, done } = rlStep(s, a);
    const delta = r + (done ? 0 : RL_GAMMA * v[ns]) - v[s];
    v[s] += beta * delta;
    for (let k = 0; k < 2; k++) theta[s][k] += alpha * delta * ((k === a ? 1 : 0) - (k === 1 ? p : 1 - p));
    if (done) goals++;
    recs.push({ s, a, r, ns, delta, theta: theta.map((row) => [...row]), v: [...v] });
    deltas.push(delta);
    probs.push(piRight(theta, 1));
    s = done ? 1 : ns;
  }
  const panels = (k: number): PlotPanelFrame[] => [
    panel("delta", k, [{ id: "d", label: "TD誤差 δ", state: "comparing", values: deltas }]),
    panel("prob", k, [{ id: "p", label: "π(右|s=1)", state: "pivot", values: probs }]),
  ];
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 状態0〜4の直線、s=1から開始。θ=0なので π(右|s)=0.5、V(s)=0が全状態。毎ステップ δ=r+γV(s')−V(s) でActorとCriticを同時に更新する(γ=${RL_GAMMA}、α=β=0.5、シード${ACTOR_CRITIC_SEED})`,
    curves: rlCurves(recs[0].theta.map(() => [0, 0]), [0, 0, 0, 0, 0]),
    points: [pt("agent", 1, 0, "pivot", "いま s=1")],
    markers: [rlGoalMarker], panels: panels(0),
    readout: ro(["s", "1"], ["π(右|s)", "0.5"], ["V(s)", "0"]),
  })];
  recs.forEach((rec, i) => {
    const k = i + 1;
    frames.push(pf({
      description: `[ステップ${k}] s=${rec.s}で「${rec.a === 1 ? "右" : "左"}」を選び s'=${rec.ns}、r=${fmt(rec.r, 1)}。TD誤差 δ=${fmt(rec.delta, 3)}(${rec.delta >= 0 ? "期待より良い→この行動の確率を上げる" : "期待より悪い→この行動の確率を下げる"})。V(${rec.s})とθ(${rec.s})をその場で更新`,
      curves: rlCurves(rec.theta, rec.v),
      points: [pt("agent", rec.ns, rec.v[rec.ns], rec.delta >= 0 ? "settled" : "swapping", `s'=${rec.ns}`)],
      segments: [{ id: "move", from: [rec.s, rec.v[rec.s]], to: [rec.ns, rec.v[rec.ns]], state: "comparing", dashed: true }],
      markers: [rlGoalMarker], panels: panels(k),
      readout: ro(["δ", fmt(rec.delta, 4)], ["π(右|s=1)", fmt(probs[k], 3)], ["V(1)", fmt(rec.v[1], 3)]),
    }));
  });
  const last = recs[recs.length - 1];
  frames.push(pf({
    description: `結論: ${ACTOR_CRITIC_STEPS}ステップでゴール到達${goals}回。π(右|s=1)は0.5→${fmt(probs[probs.length - 1], 3)}、V(1)=${fmt(last.v[1], 3)}まで学習した。エピソード終了を待たず毎ステップ更新できるのがREINFORCEとの違い`,
    curves: rlCurves(last.theta, last.v),
    points: [pt("agent", 1, last.v[1], "settled", "学習後の s=1")],
    markers: [rlGoalMarker], panels: panels(ACTOR_CRITIC_STEPS),
    readout: ro(["ゴール到達", `${goals}回`], ["π(右|s=1)", fmt(probs[probs.length - 1], 3)], ["V(1)", fmt(last.v[1], 3)]),
  }));
  return frames;
}

// ---- REINFORCE -------------------------------------------------------------
export const REINFORCE_SEED = 11;
export const REINFORCE_EPISODES = 14;
function reinforceFrames(): PlotFrame[] {
  const rng = makeLcg(REINFORCE_SEED);
  const theta = Array.from({ length: 5 }, () => [0, 0]);
  const alpha = 0.15;
  const returns: number[] = [0];
  const probs: number[] = [piRight(theta, 1)];
  type Ep = { traj: { s: number; a: number; r: number }[]; g0: number; theta: number[][]; steps: number };
  const eps: Ep[] = [];
  for (let e = 0; e < REINFORCE_EPISODES; e++) {
    let s = 1;
    const traj: { s: number; a: number; r: number }[] = [];
    for (let t = 0; t < 30; t++) {
      const a = rng() < piRight(theta, s) ? 1 : 0;
      const { ns, r, done } = rlStep(s, a);
      traj.push({ s, a, r });
      s = ns;
      if (done) break;
    }
    // 収益 G_t を後ろから計算し、エピソード終了後にまとめて更新(Criticなし)
    let g = 0;
    const gs = new Array<number>(traj.length);
    for (let t = traj.length - 1; t >= 0; t--) { g = traj[t].r + RL_GAMMA * g; gs[t] = g; }
    traj.forEach(({ s: st, a }, t) => {
      const p = piRight(theta, st);
      for (let k = 0; k < 2; k++) theta[st][k] += alpha * gs[t] * ((k === a ? 1 : 0) - (k === 1 ? p : 1 - p));
    });
    eps.push({ traj, g0: gs[0], theta: theta.map((row) => [...row]), steps: traj.length });
    returns.push(gs[0]);
    probs.push(piRight(theta, 1));
  }
  const panels = (k: number): PlotPanelFrame[] => [
    panel("ret", k, [{ id: "g", label: "収益 G₀", state: "comparing", values: returns }]),
    panel("prob", k, [{ id: "p", label: "π(右|s=1)", state: "pivot", values: probs }]),
  ];
  const piCurve = (th: number[][]): PlotCurve[] => [
    lineCurve("pi", "π(右|s) Actor", [0, 1, 2, 3, 4].map((s) => [s, piRight(th, s)] as const), { state: "pivot", labelAt: 2.6 }),
  ];
  const frames: PlotFrame[] = [pf({
    description: `初期状態: θ=0で π(右|s)=0.5(全状態)。Criticを持たず、1エピソード走り切って収益G_tが確定してから θ←θ+αΣG_t∇logπ で更新する(α=${alpha}、γ=${RL_GAMMA}、シード${REINFORCE_SEED})`,
    curves: piCurve(theta.map(() => [0, 0])),
    points: [pt("agent", 1, 0.5, "pivot", "開始 s=1")],
    markers: [rlGoalMarker], panels: panels(0),
    readout: ro(["π(右|s=1)", "0.5"], ["エピソード", `0/${REINFORCE_EPISODES}`]),
  })];
  eps.forEach((ep, i) => {
    const k = i + 1;
    const path = [1, ...ep.traj.map(({ s, a }) => clamp(s + (a === 1 ? 1 : -1), 0, 4))];
    frames.push(pf({
      description: `[エピソード${k}] ${ep.steps}ステップで${path[path.length - 1] === 4 ? "ゴール到達" : "打ち切り"}、収益 G₀=${fmt(ep.g0, 3)}。軌跡の全行動をG_tで重み付けして更新し、π(右|s=1)=${fmt(probs[k], 3)}になった。収益のばらつきがそのまま勾配の分散になる`,
      curves: piCurve(ep.theta),
      points: path.map((s, j) => pt(`t${j}`, s, piRight(ep.theta, s), j === path.length - 1 ? "settled" : "idle", j === 0 ? "開始" : undefined)),
      markers: [rlGoalMarker], panels: panels(k),
      readout: ro(["G₀", fmt(ep.g0, 3)], ["ステップ数", String(ep.steps)], ["π(右|s=1)", fmt(probs[k], 3)]),
    }));
  });
  const last = eps[eps.length - 1];
  frames.push(pf({
    description: `結論: ${REINFORCE_EPISODES}エピソード後 π(右|s=1)=${fmt(probs[probs.length - 1], 3)}(開始0.5)。収益G₀は${fmt(Math.min(...returns.slice(1)), 2)}〜${fmt(Math.max(...returns.slice(1)), 2)}と大きく振れ、この高分散をCriticで抑えるのがActor-Critic系`,
    curves: piCurve(last.theta),
    points: [pt("agent", 1, piRight(last.theta, 1), "settled", "学習後の s=1")],
    markers: [rlGoalMarker], panels: panels(REINFORCE_EPISODES),
    readout: ro(["π(右|s=1)", fmt(probs[probs.length - 1], 3)], ["平均G₀(後半)", fmt(mean(returns.slice(8)), 3)]),
  }));
  return frames;
}

// ---- A2C(同期バッチ) ------------------------------------------------------
export const A2C_SEED = 23;
export const A2C_ROUNDS = 14;
export const A2C_ENVS = 4;
export const A2C_ROLLOUT = 5;
function a2cFrames(): PlotFrame[] {
  const rng = makeLcg(A2C_SEED);
  const theta = Array.from({ length: 5 }, () => [0, 0]);
  const v = [0, 0, 0, 0, 0];
  const envS = [0, 1, 2, 1];
  const alpha = 0.5, beta = 0.5;
  const meanAdv: number[] = [0];
  const probs: number[] = [piRight(theta, 1)];
  type Round = { advs: number[]; theta: number[][]; v: number[]; envS: number[]; entropy: number };
  const rounds: Round[] = [];
  for (let round = 0; round < A2C_ROUNDS; round++) {
    // 同期: 4環境×5ステップを集めてから1回だけバッチ更新する
    const batch: { s: number; a: number; adv: number }[] = [];
    for (let e = 0; e < A2C_ENVS; e++) {
      for (let t = 0; t < A2C_ROLLOUT; t++) {
        const s = envS[e];
        const a = rng() < piRight(theta, s) ? 1 : 0;
        const { ns, r, done } = rlStep(s, a);
        const adv = r + (done ? 0 : RL_GAMMA * v[ns]) - v[s];
        batch.push({ s, a, adv });
        envS[e] = done ? 1 : ns;
      }
    }
    for (const { s, a, adv } of batch) {
      v[s] += (beta / batch.length) * adv * 4;
      const p = piRight(theta, s);
      for (let k = 0; k < 2; k++) theta[s][k] += (alpha / batch.length) * 4 * adv * ((k === a ? 1 : 0) - (k === 1 ? p : 1 - p));
    }
    const p1 = piRight(theta, 1);
    const entropy = -(p1 * Math.log(p1) + (1 - p1) * Math.log(1 - p1));
    rounds.push({ advs: batch.map((b) => b.adv), theta: theta.map((r) => [...r]), v: [...v], envS: [...envS], entropy });
    meanAdv.push(mean(batch.map((b) => b.adv)));
    probs.push(p1);
  }
  const panels = (k: number): PlotPanelFrame[] => [
    panel("adv", k, [{ id: "a", label: "平均アドバンテージ", state: "comparing", values: meanAdv }]),
    panel("prob", k, [{ id: "p", label: "π(右|s=1)", state: "pivot", values: probs }]),
  ];
  const frames: PlotFrame[] = [pf({
    description: `初期状態: ${A2C_ENVS}環境を同期させ、各ラウンドで${A2C_ENVS}×${A2C_ROLLOUT}=${A2C_ENVS * A2C_ROLLOUT}ステップ集めてから1回バッチ更新する。θ=0、V=0、π(右|s)=0.5(シード${A2C_SEED})`,
    curves: rlCurves(theta.map(() => [0, 0]), [0, 0, 0, 0, 0]),
    points: [0, 1, 2, 1].map((s, e) => pt(`env${e}`, s, 0, "comparing", `環境${e + 1}`)),
    markers: [rlGoalMarker], panels: panels(0),
    readout: ro(["バッチ", `${A2C_ENVS * A2C_ROLLOUT}ステップ`], ["π(右|s=1)", "0.5"]),
  })];
  rounds.forEach((rd, i) => {
    const k = i + 1;
    const pos = rd.advs.filter((a) => a > 0).length;
    frames.push(pf({
      description: `[ラウンド${k}] ${rd.advs.length}件のアドバンテージ A=r+γV(s')−V(s) は平均${fmt(meanAdv[k], 3)}、正が${pos}件・負が${rd.advs.length - pos}件。平均してからActor/Criticを1回更新し π(右|s=1)=${fmt(probs[k], 3)}、方策エントロピーH=${fmt(rd.entropy, 3)}`,
      curves: rlCurves(rd.theta, rd.v),
      points: rd.envS.map((s, e) => pt(`env${e}`, s, rd.v[s], "comparing", `環境${e + 1}`)),
      markers: [rlGoalMarker], panels: panels(k),
      readout: ro(["平均A", fmt(meanAdv[k], 3)], ["A>0の件数", `${pos}/${rd.advs.length}`], ["π(右|s=1)", fmt(probs[k], 3)]),
    }));
  });
  const last = rounds[rounds.length - 1];
  frames.push(pf({
    description: `結論: ${A2C_ROUNDS}ラウンド(計${A2C_ROUNDS * A2C_ENVS * A2C_ROLLOUT}ステップ)で π(右|s=1)=${fmt(probs[probs.length - 1], 3)}、V(1)=${fmt(last.v[1], 3)}。同期バッチで勾配を平均する分、1ステップ更新より安定する`,
    curves: rlCurves(last.theta, last.v),
    points: [pt("agent", 1, last.v[1], "settled", "学習後の s=1")],
    markers: [rlGoalMarker], panels: panels(A2C_ROUNDS),
    readout: ro(["π(右|s=1)", fmt(probs[probs.length - 1], 3)], ["V(1)", fmt(last.v[1], 3)]),
  }));
  return frames;
}

// ---- A3C(非同期ワーカー) --------------------------------------------------
export const A3C_SEED = 31;
export const A3C_WORKERS = 4;
export const A3C_UPDATES = 24;
function a3cFrames(): PlotFrame[] {
  const rng = makeLcg(A3C_SEED);
  const gTheta = Array.from({ length: 5 }, () => [0, 0]);
  const gV = [0, 0, 0, 0, 0];
  const workerS = [0, 1, 2, 3];
  const alpha = 0.6, beta = 0.6, tMax = 4;
  const probs: number[] = [0.5];
  const gradNorms: number[] = [0];
  type Upd = { worker: number; advMean: number; stale: number; theta: number[][]; v: number[]; workerS: number[] };
  const upds: Upd[] = [];
  // 非同期の到着順を固定シードで決める(ワーカーは待たずにグローバルへ適用)
  let version = 0;
  const workerVersion = [0, 0, 0, 0];
  for (let u = 0; u < A3C_UPDATES; u++) {
    const w = Math.floor(rng() * A3C_WORKERS);
    // ローカルコピーで t_max ステップ集め、N-step収益でアドバンテージを作る
    const lTheta = gTheta.map((r) => [...r]);
    const lV = [...gV];
    const stale = version - workerVersion[w];
    const traj: { s: number; a: number; r: number; ns: number; done: boolean }[] = [];
    let s = workerS[w];
    for (let t = 0; t < tMax; t++) {
      const a = rng() < piRight(lTheta, s) ? 1 : 0;
      const step = rlStep(s, a);
      traj.push({ s, a, r: step.r, ns: step.ns, done: step.done });
      s = step.done ? 1 : step.ns;
      if (step.done) break;
    }
    workerS[w] = s;
    let ret = traj[traj.length - 1].done ? 0 : lV[traj[traj.length - 1].ns];
    const advs: number[] = new Array<number>(traj.length);
    for (let t = traj.length - 1; t >= 0; t--) {
      ret = traj[t].r + RL_GAMMA * ret;
      advs[t] = ret - lV[traj[t].s];
    }
    // 勾配はローカルで計算し、ロックなしでグローバルへ加算(古い勾配もそのまま入る)
    let gn = 0;
    traj.forEach(({ s: st, a }, t) => {
      gV[st] += beta * advs[t] / tMax;
      const p = piRight(lTheta, st);
      for (let k = 0; k < 2; k++) {
        const g = alpha * advs[t] * ((k === a ? 1 : 0) - (k === 1 ? p : 1 - p)) / tMax;
        gTheta[st][k] += g;
        gn += g * g;
      }
    });
    version++;
    workerVersion[w] = version;
    upds.push({ worker: w, advMean: mean(advs), stale, theta: gTheta.map((r) => [...r]), v: [...gV], workerS: [...workerS] });
    probs.push(piRight(gTheta, 1));
    gradNorms.push(Math.sqrt(gn));
  }
  const panels = (k: number): PlotPanelFrame[] => [
    panel("prob", k, [{ id: "p", label: "グローバル π(右|s=1)", state: "pivot", values: probs }]),
    panel("grad", k, [{ id: "g", label: "適用した勾配の大きさ", state: "comparing", values: gradNorms }]),
  ];
  const frames: PlotFrame[] = [pf({
    description: `初期状態: グローバルθ=0、V=0。${A3C_WORKERS}ワーカーが各自の環境コピーで${tMax}ステップ集め、互いを待たずにグローバルへ勾配を適用する(到着順はシード${A3C_SEED}で固定)`,
    curves: rlCurves(gTheta.map(() => [0, 0]), [0, 0, 0, 0, 0]),
    points: workerS.map((s, w) => pt(`w${w}`, s, 0, "comparing", `W${w + 1}`)),
    markers: [rlGoalMarker], panels: panels(0),
    readout: ro(["ワーカー", `${A3C_WORKERS}体`], ["π(右|s=1)", "0.5"]),
  })];
  upds.forEach((up, i) => {
    const k = i + 1;
    frames.push(pf({
      description: `[更新${k}] ワーカー${up.worker + 1}が到着。N-stepアドバンテージ平均${fmt(up.advMean, 3)}の勾配を、${up.stale > 0 ? `${up.stale}回分古いローカルコピーから計算して` : "最新のローカルコピーから計算して"}グローバルへ適用。π(右|s=1)=${fmt(probs[k], 3)}`,
      curves: rlCurves(up.theta, up.v),
      points: up.workerS.map((s, w) => pt(`w${w}`, s, up.v[s], w === up.worker ? "settled" : "comparing", `W${w + 1}`)),
      markers: [rlGoalMarker], panels: panels(k),
      readout: ro(["適用ワーカー", `W${up.worker + 1}`], ["古さ", `${up.stale}更新分`], ["π(右|s=1)", fmt(probs[k], 3)]),
    }));
  });
  const last = upds[upds.length - 1];
  frames.push(pf({
    description: `結論: 非同期${A3C_UPDATES}回の更新で π(右|s=1)=${fmt(probs[probs.length - 1], 3)}、V(1)=${fmt(last.v[1], 3)}。古い勾配が混ざっても、独立な軌跡の混合で相関が切れるため学習が進む。これを同期化したのがA2C`,
    curves: rlCurves(last.theta, last.v),
    points: [pt("agent", 1, last.v[1], "settled", "学習後の s=1")],
    markers: [rlGoalMarker], panels: panels(A3C_UPDATES),
    readout: ro(["π(右|s=1)", fmt(probs[probs.length - 1], 3)], ["V(1)", fmt(last.v[1], 3)]),
  }));
  return frames;
}

// ---- PPO(クリップ付き目的関数) --------------------------------------------
export const PPO_EPS = 0.2;
export const PPO_EPOCHS = 10;
export const PPO_SEED = 41;
function ppoFrames(): PlotFrame[] {
  // 1状態・2行動。旧方策 π_old(右)=0.5、収集バッチのアドバンテージを固定シードで作る
  const rng = makeLcg(PPO_SEED);
  const batch = Array.from({ length: 16 }, () => {
    const a = rng() < 0.5 ? 1 : 0;
    const adv = (a === 1 ? 0.9 : -0.7) + (rng() - 0.5) * 0.6;
    return { a, adv };
  });
  let theta = 0; // π(右)=sigmoid(θ)、旧θ=0
  const lr = 0.55;
  const objectives: number[] = [];
  const ratios: number[] = [];
  const objective = (th: number): number => {
    const p = sigmoid(th);
    return mean(batch.map(({ a, adv }) => {
      const r = (a === 1 ? p : 1 - p) / 0.5;
      return Math.min(r * adv, clamp(r, 1 - PPO_EPS, 1 + PPO_EPS) * adv);
    }));
  };
  type Ep = { theta: number; obj: number; meanRatio: number; clipped: number };
  const epochs: Ep[] = [{ theta, obj: objective(theta), meanRatio: 1, clipped: 0 }];
  objectives.push(epochs[0].obj); ratios.push(1);
  for (let e = 0; e < PPO_EPOCHS; e++) {
    // 数値勾配でクリップ付き目的関数を登る(同じバッチを複数エポック使い回す)
    const h = 1e-5;
    const grad = (objective(theta + h) - objective(theta - h)) / (2 * h);
    theta += lr * grad;
    const p = sigmoid(theta);
    const rs = batch.map(({ a }) => (a === 1 ? p : 1 - p) / 0.5);
    const clipped = rs.filter((r) => r < 1 - PPO_EPS || r > 1 + PPO_EPS).length;
    epochs.push({ theta, obj: objective(theta), meanRatio: mean(rs), clipped });
    objectives.push(objective(theta)); ratios.push(mean(rs));
  }
  const clipCurve = (adv: number): ((r: number) => number) =>
    (r) => Math.min(r * adv, clamp(r, 1 - PPO_EPS, 1 + PPO_EPS) * adv);
  const curves = (): PlotCurve[] => [
    curve("pos", "A=+1 の min(rA, clip(r)A)", clipCurve(1), 0.3, 1.9, { state: "settled", labelAt: 1.55 }),
    curve("neg", "A=−1 の min(rA, clip(r)A)", clipCurve(-1), 0.3, 1.9, { state: "swapping", labelAt: 0.45 }),
    curve("plain", "クリップなし rA (A=+1)", (r) => r, 0.3, 1.9, { tone: "faint", labelAt: 1.8 }),
  ];
  const band: PlotBand = { id: "clip", x0: 1 - PPO_EPS, x1: 1 + PPO_EPS, state: "comparing", label: `信頼区間 [${1 - PPO_EPS}, ${1 + PPO_EPS}]` };
  const panels = (k: number): PlotPanelFrame[] => [
    panel("obj", k, [{ id: "o", label: "クリップ付き目的関数 L", state: "settled", values: objectives }]),
    panel("ratio", k, [{ id: "r", label: "平均確率比 r", state: "pivot", values: ratios }]),
  ];
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 旧方策 π_old(右)=0.5 で${batch.length}件収集済み(平均アドバンテージ${fmt(mean(batch.map((b) => b.adv)), 3)})。横軸は確率比 r=π/π_old、ε=${PPO_EPS} の帯の外では目的関数が頭打ちになる`,
    curves: curves(), bands: [band],
    points: [pt("r", 1, clipCurve(1)(1), "pivot", "r=1 (旧方策)")],
    panels: panels(0),
    readout: ro(["r", "1"], ["L", fmt(objectives[0], 4)], ["ε", String(PPO_EPS)]),
  })];
  epochs.slice(1).forEach((ep, i) => {
    const k = i + 1;
    const p = sigmoid(ep.theta);
    frames.push(pf({
      description: `[エポック${k}] 同じバッチで再更新。θ=${fmt(ep.theta, 3)}、π(右)=${fmt(p, 3)}、平均r=${fmt(ep.meanRatio, 3)}、帯の外に出てクリップされたサンプル${ep.clipped}/${batch.length}件。L=${fmt(ep.obj, 4)}`,
      curves: curves(), bands: [band],
      points: [
        pt("rpos", clamp(p / 0.5, 0.3, 1.9), clipCurve(1)(clamp(p / 0.5, 0.3, 1.9)), "pivot", "右行動のr"),
        pt("rneg", clamp((1 - p) / 0.5, 0.3, 1.9), clipCurve(-1)(clamp((1 - p) / 0.5, 0.3, 1.9)), "comparing", "左行動のr"),
      ],
      panels: panels(k),
      readout: ro(["π(右)", fmt(p, 3)], ["平均r", fmt(ep.meanRatio, 3)], ["クリップ件数", `${ep.clipped}/${batch.length}`]),
    }));
  });
  const last = epochs[epochs.length - 1];
  frames.push(pf({
    description: `結論: ${PPO_EPOCHS}エポック使い回しても π(右)=${fmt(sigmoid(last.theta), 3)}、Lは${fmt(objectives[0], 3)}→${fmt(last.obj, 3)}。帯の外では勾配が消えるため、方策が一気に壊れる方向へ進めない`,
    curves: curves(), bands: [band],
    points: [pt("r", clamp(sigmoid(last.theta) / 0.5, 0.3, 1.9), clipCurve(1)(clamp(sigmoid(last.theta) / 0.5, 0.3, 1.9)), "settled", "最終のr")],
    panels: panels(PPO_EPOCHS),
    readout: ro(["π(右)", fmt(sigmoid(last.theta), 3)], ["L", fmt(last.obj, 4)]),
  }));
  return frames;
}

// ---- TRPO(KL制約・自然勾配・直線探索) --------------------------------------
export const TRPO_DELTA = 0.02;
function trpoFrames(): PlotFrame[] {
  // π_old(右)=0.5、θをずらす量 d に対して代理目的 L(d) と KL(π_old||π_new) を描く
  const advRight = 1.1, advLeft = -0.6;
  const surrogate = (d: number): number => {
    const p = sigmoid(d);
    return 0.5 * (p / 0.5) * advRight + 0.5 * ((1 - p) / 0.5) * advLeft;
  };
  const kl = (d: number): number => {
    const p = sigmoid(d);
    return 0.5 * Math.log(0.5 / p) + 0.5 * Math.log(0.5 / (1 - p));
  };
  // 自然勾配方向(1次元): g=∇L、F=フィッシャー情報量=p(1-p)=0.25、Δ=sqrt(2δ/(ΔᵀFΔ))·F⁻¹g
  const h = 1e-6;
  const g = (surrogate(h) - surrogate(-h)) / (2 * h);
  const fisher = 0.25;
  const nat = g / fisher;
  const stepFull = Math.sqrt((2 * TRPO_DELTA) / (nat * fisher * nat)) * nat;
  type Try = { d: number; kl: number; obj: number; ok: boolean };
  const tries: Try[] = [];
  let d = stepFull * 2.4; // わざと大きめから始めて直線探索で縮める様子を見せる
  for (let i = 0; i < 8; i++) {
    const ok = kl(d) <= TRPO_DELTA && surrogate(d) > surrogate(0);
    tries.push({ d, kl: kl(d), obj: surrogate(d), ok });
    if (ok) break;
    d *= 0.5;
  }
  const accepted = tries[tries.length - 1];
  const objSeries = [surrogate(0), ...tries.map((t) => t.obj)];
  const klSeries = [0, ...tries.map((t) => t.kl)];
  while (objSeries.length < 4) { objSeries.push(objSeries[objSeries.length - 1]); klSeries.push(klSeries[klSeries.length - 1]); }
  // KL≤δ の区間を二分法で求めて帯にする
  let lo = 0, hi = 1.5;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (kl(m) <= TRPO_DELTA) lo = m; else hi = m; }
  const band: PlotBand = { id: "trust", x0: -lo, x1: lo, state: "settled", label: `KL≤δ=${TRPO_DELTA} の信頼領域` };
  const curves = (): PlotCurve[] => [
    curve("surr", "代理目的 L(d)", surrogate, -1.2, 1.2, { state: "pivot", labelAt: 0.85 }),
    curve("kl", "KL(π_old||π_new)", kl, -1.2, 1.2, { state: "swapping", labelAt: -1.0 }),
  ];
  const panels = (k: number): PlotPanelFrame[] => [
    panel("obj", k, [{ id: "o", label: "代理目的 L", state: "pivot", values: objSeries }]),
    panel("kl", k, [{ id: "k", label: "KLダイバージェンス", state: "swapping", values: klSeries }]),
  ];
  const frames: PlotFrame[] = [pf({
    description: `初期状態: π_old(右)=0.5、横軸はロジットのずれ d。勾配 g=${fmt(g, 3)}、フィッシャー情報量 F=${fisher}、自然勾配 F⁻¹g=${fmt(nat, 3)}。KL≤δ=${TRPO_DELTA} の帯の中だけで L を最大化する`,
    curves: curves(), bands: [band],
    points: [pt("old", 0, surrogate(0), "pivot", "旧方策 d=0")],
    panels: panels(0),
    readout: ro(["g", fmt(g, 3)], ["F⁻¹g", fmt(nat, 3)], ["δ", String(TRPO_DELTA)]),
  })];
  tries.forEach((t, i) => {
    const k = i + 1;
    frames.push(pf({
      description: `[直線探索${k}] 候補 d=${fmt(t.d, 3)}: L=${fmt(t.obj, 3)}(旧${fmt(surrogate(0), 3)})、KL=${fmt(t.kl, 4)}。${t.ok ? `KL≤${TRPO_DELTA} かつ改善するので受理` : `KL>${TRPO_DELTA} で制約違反、ステップを半分に縮める`}`,
      curves: curves(), bands: [band],
      points: [
        pt("cand", t.d, t.obj, t.ok ? "settled" : "swapping", t.ok ? "受理" : "棄却"),
        pt("candkl", t.d, t.kl, "comparing", "KL"),
      ],
      segments: [{ id: "step", from: [0, surrogate(0)], to: [t.d, t.obj], state: t.ok ? "settled" : "swapping", dashed: !t.ok }],
      panels: panels(k),
      readout: ro(["d", fmt(t.d, 4)], ["L(d)", fmt(t.obj, 4)], ["KL", fmt(t.kl, 5)]),
    }));
  });
  frames.push(pf({
    description: `結論: d=${fmt(accepted.d, 3)} を受理し π(右)=0.5→${fmt(sigmoid(accepted.d), 3)}、Lは${fmt(surrogate(0), 3)}→${fmt(accepted.obj, 3)}、KL=${fmt(accepted.kl, 4)}≤δ。制約を明示する代わりに計算が重く、クリップで近似したのがPPO`,
    curves: curves(), bands: [band],
    points: [pt("new", accepted.d, accepted.obj, "settled", "新方策")],
    panels: panels(tries.length),
    readout: ro(["π(右)", fmt(sigmoid(accepted.d), 3)], ["L", fmt(accepted.obj, 4)], ["KL", fmt(accepted.kl, 5)]),
  }));
  return frames;
}

// ---- DDPG(決定論的方策・リプレイ・ターゲット) ------------------------------
export const DDPG_SEED = 53;
export const DDPG_ITERS = 24;
function ddpgFrames(): PlotFrame[] {
  // 1状態、連続行動 a∈[-1,1]。真の報酬 r(a)=1-(a-0.6)^2。Q(a)=w2 a^2+w1 a+w0 を学習
  const rng = makeLcg(DDPG_SEED);
  const reward = (a: number): number => 1 - (a - 0.6) ** 2;
  let mu = -0.7; // Actor
  let muT = mu;
  const w = [-0.2, 0, 0.3]; // Critic Q
  const wT = [...w];
  const tau = 0.15, gamma = 0.9;
  const q = (ww: number[], a: number): number => ww[0] * a * a + ww[1] * a + ww[2];
  const replay: { a: number; r: number }[] = [];
  const mus: number[] = [mu];
  const losses: number[] = [0];
  type It = { mu: number; muT: number; w: number[]; wT: number[]; act: number; loss: number; target: number };
  const its: It[] = [];
  for (let i = 0; i < DDPG_ITERS; i++) {
    const noise = (rng() * 2 - 1) * 0.45;
    const act = clamp(mu + noise, -1, 1);
    replay.push({ a: act, r: reward(act) });
    // ミニバッチ(最大8件)でCriticをTD学習: y=r+γQ'(μ')
    const batch = replay.slice(-8);
    const target = mean(batch.map(({ r }) => r + gamma * q(wT, muT)));
    let loss = 0;
    for (const { a, r } of batch) {
      const y = r + gamma * q(wT, muT);
      const err = q(w, a) - y;
      loss += err * err;
      const grad = [2 * err * a * a, 2 * err * a, 2 * err];
      for (let k = 0; k < 3; k++) w[k] -= 0.06 * grad[k] / batch.length;
    }
    loss /= batch.length;
    // Actor: dQ/da を登る決定論的方策勾配
    mu = clamp(mu + 0.25 * (2 * w[0] * mu + w[1]), -1, 1);
    // ターゲットはソフト更新
    muT += tau * (mu - muT);
    for (let k = 0; k < 3; k++) wT[k] += tau * (w[k] - wT[k]);
    its.push({ mu, muT, w: [...w], wT: [...wT], act, loss, target });
    mus.push(mu); losses.push(loss);
  }
  const panels = (k: number): PlotPanelFrame[] => [
    panel("mu", k, [{ id: "m", label: "Actor μ", state: "pivot", values: mus }]),
    panel("loss", k, [{ id: "l", label: "Critic TD損失", state: "comparing", values: losses }]),
  ];
  const curvesOf = (ww: number[], wwT: number[]): PlotCurve[] => [
    curve("r", "真の報酬 r(a)", reward, -1, 1, { tone: "faint", labelAt: -0.85 }),
    curve("q", "Critic Q(a)", (a) => q(ww, a), -1, 1, { state: "comparing", labelAt: 0.75 }),
    curve("qt", "ターゲット Q'(a)", (a) => q(wwT, a), -1, 1, { state: "idle", labelAt: -0.4 }),
  ];
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 連続行動 a∈[-1,1]、最適は a=0.6。Actor μ=${fmt(mus[0], 2)} から開始し、探索ノイズを足して行動、経験をリプレイに貯める(τ=${tau}、γ=${gamma}、シード${DDPG_SEED})`,
    curves: curvesOf([-0.2, 0, 0.3], [-0.2, 0, 0.3]),
    points: [pt("mu", mus[0], q([-0.2, 0, 0.3], mus[0]), "pivot", "μ"), pt("opt", 0.6, reward(0.6), "settled", "最適 a=0.6")],
    panels: panels(0),
    readout: ro(["μ", fmt(mus[0], 3)], ["リプレイ", "0件"]),
  })];
  its.forEach((it, i) => {
    const k = i + 1;
    frames.push(pf({
      description: `[反復${k}] ノイズ付き行動 a=${fmt(it.act, 3)}(r=${fmt(reward(it.act), 3)})をリプレイへ。ミニバッチのTDターゲット平均 y=${fmt(it.target, 3)} でCriticを更新(損失${fmt(it.loss, 4)})、Actorは dQ/da 方向へ μ=${fmt(it.mu, 3)}、ターゲット μ'=${fmt(it.muT, 3)} はτでゆっくり追随`,
      curves: curvesOf(it.w, it.wT),
      points: [
        pt("act", it.act, reward(it.act), "comparing", "実行したa"),
        pt("mu", it.mu, q(it.w, it.mu), "pivot", "μ"),
        pt("mut", it.muT, q(it.wT, it.muT), "idle", "μ'"),
        pt("opt", 0.6, reward(0.6), "settled", "最適"),
      ],
      panels: panels(k),
      readout: ro(["μ", fmt(it.mu, 3)], ["μ'", fmt(it.muT, 3)], ["TD損失", fmt(it.loss, 4)]),
    }));
  });
  const last = its[its.length - 1];
  frames.push(pf({
    description: `結論: ${DDPG_ITERS}反復で μ=${fmt(mus[0], 2)}→${fmt(last.mu, 3)}(最適0.6、r(μ)=${fmt(reward(last.mu), 3)})。決定論的方策+探索ノイズ+リプレイ+ターゲットの組み合わせがDDPG`,
    curves: curvesOf(last.w, last.wT),
    points: [pt("mu", last.mu, q(last.w, last.mu), "settled", "最終μ"), pt("opt", 0.6, reward(0.6), "settled", "最適 a=0.6")],
    panels: panels(DDPG_ITERS),
    readout: ro(["μ", fmt(last.mu, 3)], ["r(μ)", fmt(reward(last.mu), 3)]),
  }));
  return frames;
}

// ---- SAC(最大エントロピー・双子Critic) -------------------------------------
export const SAC_SEED = 61;
export const SAC_ITERS = 30;
export const SAC_ALPHA = 0.2;
function sacFrames(): PlotFrame[] {
  const gauss = makeGauss(SAC_SEED);
  const reward = (a: number): number => 1 - (a - 0.5) ** 2;
  // 双子Q: Q_i(a)=w_i2 a^2+w_i1 a+w_i0、方策は正規分布 N(μ,σ^2)
  const qs = [[-0.3, 0.1, 0.4], [-0.25, -0.1, 0.35]];
  let mu = -0.6, sigma = 0.55;
  const gamma = 0.9;
  const qv = (w: number[], a: number): number => w[0] * a * a + w[1] * a + w[2];
  const entropy = (sg: number): number => 0.5 * Math.log(2 * Math.PI * Math.E * sg * sg);
  const mus: number[] = [mu];
  const ents: number[] = [entropy(sigma)];
  type It = { mu: number; sigma: number; qs: number[][]; target: number; soft: number };
  const its: It[] = [];
  for (let i = 0; i < SAC_ITERS; i++) {
    // 再パラメータ化サンプル a=μ+σε でソフト価値を推定
    const samples = Array.from({ length: 24 }, () => mu + sigma * gauss());
    const softOf = (a: number): number => {
      const logp = -0.5 * ((a - mu) / sigma) ** 2 - Math.log(sigma) - 0.5 * Math.log(2 * Math.PI);
      return Math.min(qv(qs[0], a), qv(qs[1], a)) - SAC_ALPHA * logp;
    };
    const soft = mean(samples.map(softOf));
    const target = mean(samples.map((a) => reward(clamp(a, -1.2, 1.2)))) + gamma * soft;
    // Critic更新: サンプル点で Q_i を y=r+γ(soft) へ寄せる
    for (const w of qs) {
      for (const a of samples) {
        const y = reward(clamp(a, -1.2, 1.2)) + gamma * softOf(a);
        const err = qv(w, a) - y;
        const grad = [2 * err * a * a, 2 * err * a, 2 * err];
        for (let k = 0; k < 3; k++) w[k] -= 0.012 * grad[k] / samples.length;
      }
    }
    // Actor更新: 再パラメータ化 a=μ+σε のサンプルで min Q の勾配を平均し、μを登らせる
    const dq = mean(samples.map((a) => {
      const w = qv(qs[0], a) <= qv(qs[1], a) ? qs[0] : qs[1];
      return 2 * w[0] * a + w[1];
    }));
    mu = clamp(mu + 0.6 * dq, -1.1, 1.1);
    sigma = clamp(sigma + 0.02 * (SAC_ALPHA / Math.max(sigma, 0.05) - 0.35), 0.12, 0.8);
    its.push({ mu, sigma, qs: qs.map((w) => [...w]), target, soft });
    mus.push(mu); ents.push(entropy(sigma));
  }
  const panels = (k: number): PlotPanelFrame[] => [
    panel("mu", k, [{ id: "m", label: "方策の平均 μ", state: "pivot", values: mus }]),
    panel("ent", k, [{ id: "h", label: "エントロピー H(π)", state: "comparing", values: ents }]),
  ];
  const curvesOf = (qq: number[][], m: number, sg: number): PlotCurve[] => [
    curve("r", "真の報酬 r(a)", reward, -1.2, 1.2, { tone: "faint", labelAt: -1.05 }),
    curve("q1", "Q₁(a)", (a) => qv(qq[0], a), -1.2, 1.2, { state: "comparing", labelAt: 0.95 }),
    curve("q2", "Q₂(a)", (a) => qv(qq[1], a), -1.2, 1.2, { state: "idle", labelAt: -0.75 }),
    curve("pi", "方策 π(a) (密度)", (a) => Math.exp(-0.5 * ((a - m) / sg) ** 2) / (sg * Math.sqrt(2 * Math.PI)) * 0.55, -1.2, 1.2, { state: "pivot", labelAt: clamp(m + 0.35, -1.1, 1.1) }),
  ];
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 方策は正規分布 N(μ=${fmt(mus[0], 2)}, σ=0.55)、温度 α=${SAC_ALPHA}。報酬だけでなくエントロピー H(π)=${fmt(ents[0], 3)} も最大化する。Criticは双子Q₁,Q₂で小さい方を使う(シード${SAC_SEED})`,
    curves: curvesOf([[-0.3, 0.1, 0.4], [-0.25, -0.1, 0.35]], mus[0], 0.55),
    points: [pt("mu", mus[0], reward(mus[0]), "pivot", "μ"), pt("opt", 0.5, reward(0.5), "settled", "最適 a=0.5")],
    panels: panels(0),
    readout: ro(["μ", fmt(mus[0], 3)], ["σ", "0.55"], ["H(π)", fmt(ents[0], 3)]),
  })];
  its.forEach((it, i) => {
    const k = i + 1;
    frames.push(pf({
      description: `[反復${k}] a=μ+σε とサンプルし、ソフトターゲット y=r+γ(min(Q₁',Q₂')−αlogπ) の平均${fmt(it.target, 3)} で双子Criticを更新。Actorは μ=${fmt(it.mu, 3)}、σ=${fmt(it.sigma, 3)}(H=${fmt(entropy(it.sigma), 3)})。探索の広さを保ったまま平均が最適へ寄る`,
      curves: curvesOf(it.qs, it.mu, it.sigma),
      points: [pt("mu", it.mu, reward(it.mu), "pivot", "μ"), pt("opt", 0.5, reward(0.5), "settled", "最適")],
      bands: [{ id: "spread", x0: clamp(it.mu - it.sigma, -1.2, 1.2), x1: clamp(it.mu + it.sigma, -1.2, 1.2), state: "comparing", label: "μ±σ" }],
      panels: panels(k),
      readout: ro(["μ", fmt(it.mu, 3)], ["σ", fmt(it.sigma, 3)], ["H(π)", fmt(entropy(it.sigma), 3)]),
    }));
  });
  const last = its[its.length - 1];
  frames.push(pf({
    description: `結論: ${SAC_ITERS}反復で μ=${fmt(mus[0], 2)}→${fmt(last.mu, 3)}(最適0.5)、σ=${fmt(last.sigma, 3)} と潰れきらない。最大エントロピー目的が「決め打ち」を防ぎ、off-policyでサンプル効率を保つ`,
    curves: curvesOf(last.qs, last.mu, last.sigma),
    points: [pt("mu", last.mu, reward(last.mu), "settled", "最終μ"), pt("opt", 0.5, reward(0.5), "settled", "最適 a=0.5")],
    panels: panels(SAC_ITERS),
    readout: ro(["μ", fmt(last.mu, 3)], ["σ", fmt(last.sigma, 3)], ["H(π)", fmt(entropy(last.sigma), 3)]),
  }));
  return frames;
}

// ---- アダムス・バシュフォース法(AB4) ---------------------------------------
export const AB_H = 0.25;
export const AB_STEPS = 8;
function adamsBashforthFrames(): PlotFrame[] {
  // y'=y, y(0)=1。最初の3歩はRK4で起動し、以降 AB4: y+=h/24(55f-59f1+37f2-9f3)
  const h = AB_H;
  const ys = [1];
  const methods: string[] = ["初期値"];
  for (let n = 0; n < AB_STEPS; n++) {
    const y = ys[n];
    if (n < 3) {
      const k1 = y, k2 = y + (h / 2) * k1, k3 = y + (h / 2) * k2, k4 = y + h * k3;
      ys.push(y + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4));
      methods.push("RK4(起動)");
    } else {
      const f = [ys[n], ys[n - 1], ys[n - 2], ys[n - 3]]; // f=y
      ys.push(y + (h / 24) * (55 * f[0] - 59 * f[1] + 37 * f[2] - 9 * f[3]));
      methods.push("AB4");
    }
  }
  const errors = ys.map((y, n) => Math.max(Math.abs(y - Math.exp(n * h)), 1e-9));
  const panels = (k: number): PlotPanelFrame[] => [
    panel("err", k, [{ id: "e", label: "|yₙ − e^x|", state: "comparing", values: errors }]),
  ];
  const exact = curve("exact", "真の解 e^x", Math.exp, 0, 2, { tone: "faint", labelAt: 1.55 });
  const approx = (upTo: number): PlotCurve =>
    lineCurve("approx", "近似解", ys.slice(0, upTo + 1).map((y, n) => [n * h, y] as const), { state: "pivot", labelAt: Math.min(upTo * h, 1.9) });
  const frames: PlotFrame[] = [pf({
    description: `初期状態: y'=y、y(0)=1、刻み h=${h}。多段階法は過去の微分値が要るため、最初の3歩はRK4で起動する。真の解は e^x`,
    curves: [exact, approx(0)],
    points: [pt("y0", 0, 1, "pivot", "y₀=1")],
    panels: panels(0),
    readout: ro(["h", String(h)], ["y₀", "1"]),
  })];
  for (let n = 1; n <= AB_STEPS; n++) {
    const hist = methods[n] === "AB4"
      ? `過去4点の微分値 f=${fmt(ys[n - 1], 3)}, ${fmt(ys[n - 2], 3)}, ${fmt(ys[n - 3], 3)}, ${fmt(ys[n - 4], 3)} を係数(55,−59,37,−9)/24で組み合わせ、新しい関数評価は1回だけ`
      : `起動処理としてRK4で進む(過去の点がまだ揃わない)`;
    frames.push(pf({
      description: `[歩${n}] ${methods[n]}: x=${fmt(n * h, 2)}、y=${fmt(ys[n], 5)}(真の値 e^x=${fmt(Math.exp(n * h), 5)}、誤差${sci(errors[n])})。${hist}`,
      curves: [exact, approx(n)],
      points: [
        ...ys.slice(Math.max(0, n - 4), n).map((y, j) => pt(`hist${j}`, (Math.max(0, n - 4) + j) * h, y, "idle")),
        pt("yn", n * h, ys[n], "comparing", `y${n}`),
      ],
      segments: [{ id: "gap", from: [n * h, ys[n]], to: [n * h, Math.exp(n * h)], state: "swapping", dashed: true }],
      panels: panels(n),
      readout: ro([`y${n}`, fmt(ys[n], 6)], ["誤差", sci(errors[n])], ["方法", methods[n]]),
    }));
  }
  frames.push(pf({
    description: `結論: ${AB_STEPS}歩で y(2)=${fmt(ys[AB_STEPS], 5)}(e²=${fmt(Math.exp(2), 5)}、誤差${sci(errors[AB_STEPS])})。RK4が歩ごとに4回評価するのに対し、AB4は過去の微分値の再利用で1回で済む`,
    curves: [exact, approx(AB_STEPS)],
    points: [pt("yn", 2, ys[AB_STEPS], "settled", "y(2)")],
    panels: panels(AB_STEPS),
    readout: ro(["y(2)", fmt(ys[AB_STEPS], 6)], ["e²", fmt(Math.exp(2), 6)], ["誤差", sci(errors[AB_STEPS])]),
  }));
  return frames;
}

// ---- ブレント法 -------------------------------------------------------------
export const BRENT_ITERS = 9;
function brentFrames(): PlotFrame[] {
  const f = (x: number): number => x * x - 2;
  // Wikipedia の Brent 法: b が現在の最良推定、a が符号を挟む反対側、c が前回の b
  let a = 0, b = 3, c = 3;
  let fa = f(a), fb = f(b), fc = fb;
  let d = b - a, e = d;
  type It = { a: number; b: number; s: number; fs: number; how: string; width: number };
  const its: It[] = [];
  for (let i = 0; i < BRENT_ITERS; i++) {
    if (Math.sign(fb) === Math.sign(fc)) { c = a; fc = fa; d = e = b - a; }
    if (Math.abs(fc) < Math.abs(fb)) {
      [a, b, c] = [b, c, b];
      [fa, fb, fc] = [fb, fc, fb];
    }
    const tol = 2e-12 * Math.abs(b) + 1e-12;
    const m = (c - b) / 2;
    if (Math.abs(m) <= tol || fb === 0) break;
    let s: number;
    let how: string;
    if (Math.abs(e) >= tol && Math.abs(fa) > Math.abs(fb)) {
      const ratio = fb / fa;
      let pp: number, qq: number;
      if (a === c) {
        pp = 2 * m * ratio;
        qq = 1 - ratio;
        how = "割線法";
      } else {
        const q1 = fa / fc, r1 = fb / fc;
        pp = ratio * (2 * m * q1 * (q1 - r1) - (b - a) * (r1 - 1));
        qq = (q1 - 1) * (r1 - 1) * (ratio - 1);
        how = "逆2次補間";
      }
      if (pp > 0) qq = -qq; else pp = -pp;
      const accept = 2 * pp < Math.min(3 * m * qq - Math.abs(tol * qq), Math.abs(e * qq));
      if (accept) { e = d; d = pp / qq; s = b + d; }
      else { d = m; e = d; s = b + d; how = "二分法(補間候補を棄却)"; }
    } else {
      d = m; e = d; s = b + d;
      how = "二分法";
    }
    if (Math.abs(d) < tol) s = b + (m > 0 ? tol : -tol);
    a = b; fa = fb;
    b = s; fb = f(b);
    its.push({ a: Math.min(a, c), b: Math.max(a, c), s, fs: fb, how, width: Math.abs(c - b) });
    if (Math.abs(fb) < 1e-13) break;
  }
  const widths = [3, ...its.map((it) => Math.max(it.width, 1e-13))];
  // パネル長を固定するため不足分は最後の値で埋める(通常は9回で十分小さい)
  while (widths.length < BRENT_ITERS + 1) widths.push(widths[widths.length - 1]);
  const panels = (k: number): PlotPanelFrame[] => [
    panel("width", k, [{ id: "w", label: "区間の幅 |b−a|", state: "comparing", values: widths.slice(0, BRENT_ITERS + 1) }]),
  ];
  const fCurve = curve("f", "f(x) = x² − 2", f, -0.5, 3.5, { labelAt: 2.9 });
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 区間[0, 3]で f(0)=−2、f(3)=7 と符号が違うので根√2を挟む。bを解に近い側に保ち、逆2次補間/割線が怪しければ二分法に切り替える`,
    curves: [fCurve],
    bands: [{ id: "ab", x0: 0, x1: 3, state: "comparing", label: "[a, b]" }],
    points: [pt("pa", 0, f(0), "comparing", "a"), pt("pb", 3, f(3), "pivot", "b")],
    panels: panels(0),
    readout: ro(["区間", "[0, 3]"], ["幅", "3"]),
  })];
  its.forEach((it, i) => {
    const k = i + 1;
    frames.push(pf({
      description: `[反復${k}] ${it.how}で候補 s=${fmt(it.s, 8)}、f(s)=${sci(it.fs)}。符号で区間を更新し幅は${fmt(it.width, 6)}になった(√2との差${sci(Math.abs(it.s - Math.SQRT2))})`,
      curves: [fCurve],
      bands: [{ id: "ab", x0: Math.min(it.a, it.b), x1: Math.max(it.a, it.b), state: "comparing", label: "[a, b]" }],
      points: [
        pt("pa", it.a, f(it.a), "comparing", "a"),
        pt("pb", it.b, f(it.b), "pivot", "b"),
        pt("ps", it.s, it.fs, "settled", "s"),
      ],
      markers: [{ id: "sqrt2", x: Math.SQRT2, state: "settled", label: "√2" }],
      panels: panels(Math.min(k, BRENT_ITERS)),
      readout: ro(["s", fmt(it.s, 10)], ["f(s)", sci(it.fs)], ["幅", sci(it.width)]),
    }));
  });
  const last = its[its.length - 1];
  frames.push(pf({
    description: `結論: ${its.length}回の反復で s=${fmt(last.s, 10)}(√2=${fmt(Math.SQRT2, 10)}、誤差${sci(Math.abs(last.s - Math.SQRT2))})。二分法の確実さと補間の速さを両取りするのがブレント法`,
    curves: [fCurve],
    points: [pt("root", last.s, 0, "settled", "√2の近似")],
    markers: [{ id: "sqrt2", x: Math.SQRT2, state: "settled", label: "x = √2" }],
    panels: panels(BRENT_ITERS),
    readout: ro(["近似値", fmt(last.s, 12)], ["√2", fmt(Math.SQRT2, 12)], ["反復", `${its.length}回`]),
  }));
  return frames;
}

// ---- 不動点反復 -------------------------------------------------------------
export const FIXED_ITERS = 10;
function fixedPointFrames(): PlotFrame[] {
  // x^2-x-2=0 を x=sqrt(x+2) と変形。g'(2)=1/4<1 で収束する
  const g = (x: number): number => Math.sqrt(x + 2);
  const xs = [0.5];
  for (let i = 0; i < FIXED_ITERS; i++) xs.push(g(xs[i]));
  const errors = xs.map((x) => Math.max(Math.abs(x - 2), 1e-9));
  const panels = (k: number): PlotPanelFrame[] => [
    panel("err", k, [{ id: "e", label: "|xₙ − 2|", state: "comparing", values: errors }]),
  ];
  const curves = (): PlotCurve[] => [
    curve("g", "y = g(x) = √(x+2)", g, 0, 3.2, { state: "pivot", labelAt: 2.7 }),
    curve("diag", "y = x", (x) => x, 0, 3.2, { tone: "faint", labelAt: 3.0 }),
  ];
  const frames: PlotFrame[] = [pf({
    description: `初期状態: x²−x−2=0 を x=√(x+2)=g(x) と変形し、x₀=0.5 から反復する。不動点は曲線 y=g(x) と直線 y=x の交点 x=2 で、g'(2)=0.25<1 なので縮小写像として収束する`,
    curves: curves(),
    points: [pt("x0", xs[0], xs[0], "pivot", "x₀=0.5"), pt("fix", 2, 2, "settled", "不動点 (2,2)")],
    panels: panels(0),
    readout: ro(["x₀", "0.5"], ["|x₀−2|", fmt(errors[0], 3)]),
  })];
  for (let i = 0; i < FIXED_ITERS; i++) {
    const x = xs[i], nx = xs[i + 1];
    frames.push(pf({
      description: `[反復${i + 1}] x${i + 1}=g(x${i})=√(${fmt(x, 4)}+2)=${fmt(nx, 6)}。誤差は${sci(errors[i])}→${sci(errors[i + 1])}と約1/4ずつ縮む(クモの巣図の階段)`,
      curves: curves(),
      points: [pt("fix", 2, 2, "settled", "不動点"), pt("cur", nx, nx, "comparing", `x${i + 1}`)],
      segments: [
        { id: "vert", from: [x, x], to: [x, nx], state: "comparing", dashed: true },
        { id: "horiz", from: [x, nx], to: [nx, nx], state: "pivot" },
      ],
      panels: panels(i + 1),
      readout: ro([`x${i + 1}`, fmt(nx, 8)], ["誤差", sci(errors[i + 1])]),
    }));
  }
  frames.push(pf({
    description: `結論: ${FIXED_ITERS}回で x=${fmt(xs[FIXED_ITERS], 8)}(真の解2、誤差${sci(errors[FIXED_ITERS])})。同じ方程式でも x=x²−2 と変形すると |g'(2)|=4>1 で発散する。変形の選び方が全て`,
    curves: curves(),
    points: [pt("fix", 2, 2, "settled", "不動点 (2,2)"), pt("cur", xs[FIXED_ITERS], xs[FIXED_ITERS], "settled", "近似")],
    panels: panels(FIXED_ITERS),
    readout: ro(["近似値", fmt(xs[FIXED_ITERS], 10)], ["誤差", sci(errors[FIXED_ITERS])]),
  }));
  return frames;
}

// ---- 黄金分割探索 -----------------------------------------------------------
export const GOLDEN_ITERS = 11;
function goldenFrames(): PlotFrame[] {
  const f = (x: number): number => (x - 2.3) ** 2 + 0.4 * Math.sin(2 * x) + 1;
  const phi = (Math.sqrt(5) - 1) / 2; // 0.618…
  let a = 0, b = 5;
  let c = b - phi * (b - a), d = a + phi * (b - a);
  let fc = f(c), fd = f(d);
  let evals = 2;
  type It = { a: number; b: number; c: number; d: number; fc: number; fd: number; keepLeft: boolean; evals: number };
  const its: It[] = [];
  const widths = [b - a];
  for (let i = 0; i < GOLDEN_ITERS; i++) {
    const keepLeft = fc < fd;
    its.push({ a, b, c, d, fc, fd, keepLeft, evals });
    if (keepLeft) { b = d; d = c; fd = fc; c = b - phi * (b - a); fc = f(c); }
    else { a = c; c = d; fc = fd; d = a + phi * (b - a); fd = f(d); }
    evals++;
    widths.push(b - a);
  }
  const panels = (k: number): PlotPanelFrame[] => [
    panel("width", k, [{ id: "w", label: "区間の幅 b−a", state: "comparing", values: widths }]),
  ];
  const fCurve = curve("f", "f(x) (単峰)", f, 0, 5, { labelAt: 4.3 });
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 単峰関数を区間[0, 5]で最小化する。黄金比 φ=${fmt(phi, 4)} で内点 c=${fmt(c, 3)}、d=${fmt(d, 3)} を置き、f(c)=${fmt(fc, 3)} と f(d)=${fmt(fd, 3)} を比べる`,
    curves: [fCurve],
    bands: [{ id: "ab", x0: 0, x1: 5, state: "comparing", label: "[a, b]" }],
    points: [pt("pc", its[0].c, its[0].fc, "comparing", "c"), pt("pd", its[0].d, its[0].fd, "pivot", "d")],
    panels: panels(0),
    readout: ro(["区間", "[0, 5]"], ["幅", "5"], ["評価回数", "2"]),
  })];
  its.forEach((it, i) => {
    const k = i + 1;
    const na = it.keepLeft ? it.a : it.c;
    const nb = it.keepLeft ? it.d : it.b;
    frames.push(pf({
      description: `[反復${k}] f(c)=${fmt(it.fc, 4)} ${it.keepLeft ? "<" : "≥"} f(d)=${fmt(it.fd, 4)} なので${it.keepLeft ? "右側" : "左側"}を捨て、区間は[${fmt(na, 4)}, ${fmt(nb, 4)}](幅${fmt(nb - na, 4)})。残った内点は再利用でき、新規評価は1回だけ(累計${it.evals + 1}回)`,
      curves: [fCurve],
      bands: [
        { id: "cut", x0: it.keepLeft ? it.d : it.a, x1: it.keepLeft ? it.b : it.c, state: "swapping", label: "捨てる" },
        { id: "ab", x0: na, x1: nb, state: "pivot", label: "残す" },
      ],
      points: [pt("pc", it.c, it.fc, "comparing", "c"), pt("pd", it.d, it.fd, "pivot", "d")],
      panels: panels(k),
      readout: ro(["新しい区間", `[${fmt(na, 4)}, ${fmt(nb, 4)}]`], ["幅", fmt(nb - na, 5)], ["評価回数", String(it.evals + 1)]),
    }));
  });
  const mid = (a + b) / 2;
  frames.push(pf({
    description: `結論: ${GOLDEN_ITERS}回の反復・評価${evals}回で区間[${fmt(a, 5)}, ${fmt(b, 5)}]、最小点は x≈${fmt(mid, 5)}、f(x)≈${fmt(f(mid), 5)}。幅は毎回×${fmt(phi, 3)}に縮み、三分探索(×2/3)より評価1回あたり効率が良い`,
    curves: [fCurve],
    bands: [{ id: "ab", x0: a, x1: b, state: "settled" }],
    points: [pt("min", mid, f(mid), "settled", "最小点の近似")],
    panels: panels(GOLDEN_ITERS),
    readout: ro(["x≈", fmt(mid, 6)], ["f(x)≈", fmt(f(mid), 6)], ["評価回数", String(evals)]),
  }));
  return frames;
}

// ---- Convex Hull Trick ------------------------------------------------------
export const CHT_LINES: readonly (readonly [number, number])[] = [
  [3, 0], [2, 10], [1, 4], [0, 7], [-1, 12], [-2, 15], [-3, 20],
];
export const CHT_QUERIES: readonly number[] = [-2, -0.5, 1, 2.5, 4, 6];
function convexHullTrickFrames(): PlotFrame[] {
  // dp[i]=min_j (m_j x + b_j)。傾き降順に追加し、不要な直線を除く
  type Line = { m: number; b: number };
  const val = (l: Line, x: number): number => l.m * x + l.b;
  const useless = (l1: Line, l2: Line, l3: Line): boolean =>
    // 交点x(l1,l2) >= 交点x(l1,l3) なら l2 はどこでも最小にならない(除算回避の交差比較)
    (l3.b - l1.b) * (l1.m - l2.m) <= (l2.b - l1.b) * (l1.m - l3.m);
  const hull: Line[] = [];
  const all: Line[] = [];
  type Ev = { kind: "add" | "query"; line?: Line; removed: Line[]; x?: number; best?: Line; hull: Line[] };
  const events: Ev[] = [];
  for (const [m, b] of CHT_LINES) {
    const line = { m, b };
    all.push(line);
    const removed: Line[] = [];
    while (hull.length >= 2 && useless(hull[hull.length - 2], hull[hull.length - 1], line)) {
      removed.push(hull.pop() as Line);
    }
    hull.push(line);
    events.push({ kind: "add", line, removed, hull: [...hull] });
  }
  let head = 0;
  const answers: number[] = [];
  for (const x of CHT_QUERIES) {
    while (head + 1 < hull.length && val(hull[head + 1], x) <= val(hull[head], x)) head++;
    answers.push(val(hull[head], x));
    events.push({ kind: "query", removed: [], x, best: hull[head], hull: [...hull] });
  }
  const total = events.length;
  const hullSize = [0, ...events.map((e) => e.hull.length)];
  const panels = (k: number): PlotPanelFrame[] => [
    panel("hull", k, [{ id: "h", label: "包絡に残る直線の本数", state: "pivot", values: hullSize }]),
  ];
  const envelope = (h: Line[]): PlotCurve => {
    const pts: PlotXY[] = [];
    for (let i = 0; i <= 120; i++) {
      const x = -4 + (12 * i) / 120;
      pts.push([x, Math.min(...h.map((l) => val(l, x)))] as const);
    }
    return lineCurve("env", "下側包絡 min(m x+b)", pts, { state: "settled", labelAt: 5.5 });
  };
  const faintLines = (lines: Line[]): PlotCurve[] =>
    lines.map((l, i) => curve(`l${i}`, `y=${l.m}x+${l.b}`, (x) => val(l, x), -4, 8, { tone: "faint" }));
  const frames: PlotFrame[] = [pf({
    description: `初期状態: dp遷移 dp[i]=min_j(m_j·x+b_j) の直線を傾き降順(${CHT_LINES.map(([m]) => m).join(", ")})に追加していく。どのxでも最小にならない直線は包絡から外す`,
    curves: [], points: [], panels: panels(0),
    readout: ro(["直線", `${CHT_LINES.length}本`], ["クエリ", `${CHT_QUERIES.length}件(昇順)`]),
  })];
  events.forEach((ev, i) => {
    const k = i + 1;
    if (ev.kind === "add" && ev.line) {
      frames.push(pf({
        description: `[追加] 直線 y=${ev.line.m}x+${ev.line.b} を追加。${ev.removed.length > 0 ? ev.removed.map((l) => `y=${l.m}x+${l.b}`).join("、") + " はどこでも最小にならないので除去。" : "除去なし。"}包絡は${ev.hull.length}本`,
        curves: [...faintLines(all.slice(0, CHT_LINES.findIndex(([m, b]) => m === ev.line?.m && b === ev.line?.b) + 1)), envelope(ev.hull)],
        points: ev.removed.map((l, j) => pt(`rm${j}`, 0, clamp(val(l, 0), -14, 26), "swapping", "除去")),
        panels: panels(k),
        readout: ro(["追加", `y=${ev.line.m}x+${ev.line.b}`], ["包絡", `${ev.hull.length}本`]),
      }));
    } else if (ev.x !== undefined && ev.best) {
      frames.push(pf({
        description: `[クエリ] x=${ev.x} では先頭の直線 y=${ev.best.m}x+${ev.best.b} が最小で答えは${fmt(val(ev.best, ev.x), 2)}。xが昇順なので、追い越された直線は二度と必要にならない`,
        curves: [...faintLines(all), envelope(ev.hull)],
        points: [pt("q", ev.x, val(ev.best, ev.x), "settled", `答え ${fmt(val(ev.best, ev.x), 1)}`)],
        markers: [{ id: "qx", x: ev.x, state: "comparing", label: `x=${ev.x}` }],
        panels: panels(k),
        readout: ro(["x", String(ev.x)], ["min", fmt(val(ev.best, ev.x), 3)], ["使った直線", `y=${ev.best.m}x+${ev.best.b}`]),
      }));
    }
  });
  frames.push(pf({
    description: `結論: ${CHT_LINES.length}本中${hull.length}本が包絡に残り、クエリ${CHT_QUERIES.length}件の答えは ${answers.map((a) => fmt(a, 1)).join(", ")}。追加・クエリとも償却O(1)で、素朴な全直線走査O(n)より速い`,
    curves: [...faintLines(all), envelope(hull)],
    points: CHT_QUERIES.map((x, i) => pt(`q${i}`, x, answers[i], "settled")),
    panels: panels(total),
    readout: ro(["包絡", `${hull.length}本`], ["答え", answers.map((a) => fmt(a, 1)).join(", ")]),
  }));
  return frames;
}

// ---- シャミア秘密分散 --------------------------------------------------------
export const SHAMIR_P = 1009;
export const SHAMIR_SECRET = 42;
export const SHAMIR_COEFFS: readonly number[] = [42, 17, 29]; // f(x)=42+17x+29x^2 (mod 1009)
function shamirFrames(): PlotFrame[] {
  const p = SHAMIR_P;
  const f = (x: number): number => (42 + 17 * x + 29 * x * x) % p;
  const shares = [1, 2, 3, 4, 5].map((x) => ({ x, y: f(x) }));
  const chosen = [shares[0], shares[2], shares[4]]; // x=1,3,5
  const modInv = (a: number): number => {
    let [oldR, r] = [((a % p) + p) % p, p];
    let [oldS, s] = [1, 0];
    while (r !== 0) { const q = Math.floor(oldR / r); [oldR, r] = [r, oldR - q * r]; [oldS, s] = [s, oldS - q * s]; }
    return ((oldS % p) + p) % p;
  };
  // ラグランジュ基底の x=0 での重み λ_i = Π x_j/(x_j-x_i) mod p
  const weights = chosen.map((si, i) => {
    let num = 1, den = 1;
    chosen.forEach((sj, j) => { if (i !== j) { num = (num * sj.x) % p; den = (den * (sj.x - si.x)) % p; } });
    return (num * modInv(den)) % p;
  });
  const recovered = chosen.reduce((acc, s, i) => (acc + s.y * weights[i]) % p, 0);
  const contribs = chosen.map((s, i) => (s.y * weights[i]) % p);
  const partials = [0, contribs[0] % p, (contribs[0] + contribs[1]) % p, recovered];
  const panels = (k: number): PlotPanelFrame[] => [
    panel("sum", k, [{ id: "s", label: "Σ λᵢyᵢ mod p の途中経過", state: "settled", values: partials }]),
  ];
  const polyCurve = curve("f", "f(x)=42+17x+29x²", (x) => 42 + 17 * x + 29 * x * x, 0, 5.6, { state: "pivot", labelAt: 4.4 });
  const sharePts = (state: StateColorKey): PlotPoint[] =>
    shares.map((s) => pt(`sh${s.x}`, s.x, s.y, state, `(${s.x}, ${s.y})`));
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 秘密 s=${SHAMIR_SECRET} を定数項に置き、ランダムな係数で2次多項式 f(x)=42+17x+29x² (mod ${p}) を作る。しきい値 k=3、共有は n=5 人に配る`,
    curves: [polyCurve],
    points: [pt("secret", 0, SHAMIR_SECRET, "settled", "秘密 f(0)=42")],
    markers: [{ id: "x0", x: 0, state: "settled", label: "x=0 は配らない" }],
    panels: panels(0),
    readout: ro(["秘密", String(SHAMIR_SECRET)], ["k / n", "3 / 5"], ["法 p", String(p)]),
  })];
  shares.forEach((s, i) => {
    frames.push(pf({
      description: `[共有${i + 1}] x=${s.x} の人に (${s.x}, f(${s.x})=${s.y}) を渡す。1点だけでは曲線は決まらない`,
      curves: [polyCurve],
      points: [...sharePts("idle").slice(0, i), pt(`sh${s.x}`, s.x, s.y, "comparing", `(${s.x}, ${s.y})`)],
      panels: panels(0),
      readout: ro(["共有", `(${s.x}, ${s.y})`], ["配布済み", `${i + 1}/5`]),
    }));
  });
  frames.push(pf({
    description: `共有2つ(x=1,3)だけでは、定数項の違う2次曲線が無数に通る(破線は別の候補)。秘密についての情報はゼロで、k−1=2個以下では復元できない`,
    curves: [
      polyCurve,
      curve("alt", "別の候補曲線 f(x)+40(x−1)(x−3)", (x) => 42 + 17 * x + 29 * x * x + 40 * (x - 1) * (x - 3), 0, 5.6, { tone: "faint", labelAt: 1.2 }),
    ],
    points: [pt("sh1", 1, shares[0].y, "comparing", "(1, 88)"), pt("sh3", 3, shares[2].y, "comparing", "(3, 354)")],
    panels: panels(0),
    readout: ro(["集まった共有", "2個"], ["必要", "3個"]),
  }));
  chosen.forEach((s, i) => {
    frames.push(pf({
      description: `[復元${i + 1}/3] x=${s.x} の共有 y=${s.y} にラグランジュ重み λ=${weights[i]} (mod ${p}) を掛けると寄与は${contribs[i]}。途中和は${partials[i + 1]} (mod ${p})`,
      curves: [polyCurve],
      points: chosen.map((c, j) => pt(`sh${c.x}`, c.x, c.y, j <= i ? "settled" : "comparing", `(${c.x}, ${c.y})`)),
      panels: panels(i + 1),
      readout: ro([`λ${i + 1}`, String(weights[i])], ["寄与", String(contribs[i])], ["途中和", String(partials[i + 1])]),
    }));
  });
  frames.push(pf({
    description: `結論: 3つの共有(1, ${shares[0].y})、(3, ${shares[2].y})、(5, ${shares[4].y})から f(0)=Σλᵢyᵢ mod ${p} = ${recovered} と秘密を復元した。どの3個を選んでも同じ値になる`,
    curves: [polyCurve],
    points: [...sharePts("idle"), pt("secret", 0, recovered, "settled", `復元 f(0)=${recovered}`)],
    markers: [{ id: "x0", x: 0, state: "settled", label: "秘密" }],
    panels: panels(3),
    readout: ro(["復元した秘密", String(recovered)], ["元の秘密", String(SHAMIR_SECRET)]),
  }));
  return frames;
}

// ---- ベイズ最適化(GP + EI) --------------------------------------------------
export const BAYES_ITERS = 7;
function bayesianFrames(): PlotFrame[] {
  const f = (x: number): number => Math.sin(2.2 * x) + 0.55 * Math.sin(5.1 * x + 1) + 0.18 * x;
  const xs: number[] = [0.6, 2.4, 4.6];
  const ys: number[] = xs.map(f);
  const grid = Array.from({ length: 161 }, (_, i) => (6 * i) / 160);
  const kern = (a: number, b: number): number => Math.exp(-((a - b) ** 2) / (2 * 0.85 ** 2));
  const solve = (A: number[][], bvec: number[]): number[] => {
    const n = bvec.length;
    const M = A.map((row, i) => [...row, bvec[i]]);
    for (let col = 0; col < n; col++) {
      let piv = col;
      for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
      [M[col], M[piv]] = [M[piv], M[col]];
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const factor = M[r][col] / M[col][col];
        for (let c2 = col; c2 <= n; c2++) M[r][c2] -= factor * M[col][c2];
      }
    }
    return M.map((row, i) => row[n] / row[i]);
  };
  const posterior = (): { mu: number[]; sd: number[] } => {
    const K = xs.map((a) => xs.map((b) => kern(a, b) + (a === b ? 1e-6 : 0)));
    const alpha = solve(K, ys);
    const mu = grid.map((x) => xs.reduce((acc, xi, i) => acc + kern(x, xi) * alpha[i], 0));
    const sd = grid.map((x) => {
      const kvec = xs.map((xi) => kern(x, xi));
      const w = solve(K, kvec);
      const variance = Math.max(kern(x, x) - kvec.reduce((acc, kv, i) => acc + kv * w[i], 0), 0);
      return Math.sqrt(variance);
    });
    return { mu, sd };
  };
  const normCdf = (z: number): number => 0.5 * (1 + Math.tanh(0.7978845608 * z * (1 + 0.044715 * z * z)));
  const normPdf = (z: number): number => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
  type It = { xs: number[]; ys: number[]; mu: number[]; sd: number[]; nextX: number; ei: number; best: number };
  const its: It[] = [];
  const bests: number[] = [Math.max(...ys)];
  for (let i = 0; i < BAYES_ITERS; i++) {
    const { mu, sd } = posterior();
    const best = Math.max(...ys);
    let nextX = grid[0], bestEI = -1;
    grid.forEach((x, j) => {
      const imp = mu[j] - best;
      const ei = sd[j] < 1e-9 ? Math.max(imp, 0) : imp * normCdf(imp / sd[j]) + sd[j] * normPdf(imp / sd[j]);
      if (ei > bestEI) { bestEI = ei; nextX = x; }
    });
    its.push({ xs: [...xs], ys: [...ys], mu, sd, nextX, ei: bestEI, best });
    xs.push(nextX); ys.push(f(nextX));
    bests.push(Math.max(...ys));
  }
  const panels = (k: number): PlotPanelFrame[] => [
    panel("best", k, [{ id: "b", label: "観測した最良 f(x)", state: "settled", values: bests }]),
  ];
  const frameOf = (it: It, desc: string, k: number, final = false): PlotFrame => pf({
    description: desc,
    curves: [
      curve("f", "真の f(x)(未知)", f, 0, 6, { tone: "faint", labelAt: 5.3 }),
      lineCurve("mu", "GP事後平均 μ(x)", grid.map((x, j) => [x, it.mu[j]] as const), { state: "pivot", labelAt: 1.1 }),
    ],
    ribbons: [{
      id: "ci", state: "comparing", label: "μ±2σ",
      points: grid.map((x, j) => [x, it.mu[j] - 2 * it.sd[j], it.mu[j] + 2 * it.sd[j]] as const),
    }],
    points: [
      ...it.xs.map((x, j) => pt(`obs${j}`, x, it.ys[j], "idle")),
      pt("next", it.nextX, f(it.nextX), final ? "settled" : "comparing", final ? "最良付近" : `次に評価 x=${fmt(it.nextX, 2)}`),
    ],
    panels: panels(k),
    readout: ro(["観測数", String(it.xs.length)], ["最良 f", fmt(it.best, 3)], ["最大EI", fmt(it.ei, 4)]),
  });
  const frames: PlotFrame[] = [frameOf(its[0],
    `初期状態: 初期観測3点 x=${its[0].xs.map((x) => fmt(x, 1)).join(", ")} からガウス過程の事後平均μと不確実性σを作る。観測から遠い所ほど帯(μ±2σ)が広い`, 0)];
  its.forEach((it, i) => {
    const k = i + 1;
    frames.push(frameOf(it,
      `[反復${k}] 獲得関数EI(期待改善量)が最大の x=${fmt(it.nextX, 3)}(EI=${fmt(it.ei, 4)})を次に評価する。予測が良い「活用」とσが大きい「探索」の両方を見る。評価後は最良 f=${fmt(bests[k], 3)}`,
      k));
  });
  const lastIt = its[its.length - 1];
  frames.push(frameOf({ ...lastIt, xs: [...xs], ys: [...ys] },
    `結論: 計${xs.length}回の評価で最良 f=${fmt(Math.max(...ys), 3)}(x=${fmt(xs[ys.indexOf(Math.max(...ys))], 3)})。評価が高価な関数でも、サロゲートとEIで少ない試行で山に近づける`, BAYES_ITERS, true));
  return frames;
}

// ---- 交差エントロピー法 ------------------------------------------------------
export const CEM_SEED = 73;
export const CEM_GENS = 10;
export const CEM_POP = 40;
function crossEntropyFrames(): PlotFrame[] {
  const gauss = makeGauss(CEM_SEED);
  let mu = 3.0, sigma = 2.4;
  const eliteN = Math.floor(CEM_POP * 0.2);
  const mus: number[] = [mu];
  const sigmas: number[] = [sigma];
  type Gen = { samples: number[]; elites: number[]; mu: number; sigma: number; best: number };
  const gens: Gen[] = [];
  for (let g = 0; g < CEM_GENS; g++) {
    const samples = Array.from({ length: CEM_POP }, () => clamp(mu + sigma * gauss(), 0, 10));
    const sorted = [...samples].sort((a, b) => PLOT1_LANDSCAPE(b) - PLOT1_LANDSCAPE(a));
    const elites = sorted.slice(0, eliteN);
    mu = mean(elites);
    sigma = Math.max(std(elites), 0.05);
    gens.push({ samples, elites, mu, sigma, best: sorted[0] });
    mus.push(mu); sigmas.push(sigma);
  }
  const panels = (k: number): PlotPanelFrame[] => [
    panel("mu", k, [{ id: "m", label: "分布の平均 μ", state: "pivot", values: mus }]),
    panel("sigma", k, [{ id: "s", label: "分布の σ", state: "comparing", values: sigmas }]),
  ];
  const density = (m: number, sg: number): PlotCurve =>
    curve("dist", "サンプリング分布 N(μ,σ²)", (x) => -2.2 + 2.4 * Math.exp(-0.5 * ((x - m) / sg) ** 2), 0, 10, { state: "pivot", labelAt: clamp(m + 1.2, 0.5, 9.5) });
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 正規分布 N(μ=${fmt(mus[0], 1)}, σ=${fmt(sigmas[0], 1)}) から${CEM_POP}個サンプルし、上位20%(${eliteN}個)のエリートだけで分布を再推定する(シード${CEM_SEED})`,
    curves: [landscapeCurve(), density(mus[0], sigmas[0])],
    points: [onLand("mu", mus[0], "pivot", "μ")],
    panels: panels(0),
    readout: ro(["μ", fmt(mus[0], 3)], ["σ", fmt(sigmas[0], 3)]),
  })];
  gens.forEach((gen, i) => {
    const k = i + 1;
    frames.push(pf({
      description: `[世代${k}] ${CEM_POP}個中エリート${eliteN}個の平均・標準偏差で μ=${fmt(gen.mu, 3)}、σ=${fmt(gen.sigma, 3)} に更新。世代最良は x=${fmt(gen.best, 3)}、f=${fmt(PLOT1_LANDSCAPE(gen.best), 3)}`,
      curves: [landscapeCurve(), density(gen.mu, gen.sigma)],
      points: [
        ...gen.samples.map((x, j) => onLand(`s${j}`, x, gen.elites.includes(x) ? "settled" : "idle")),
        onLand("mu", gen.mu, "pivot", "新しいμ"),
      ],
      panels: panels(k),
      readout: ro(["μ", fmt(gen.mu, 3)], ["σ", fmt(gen.sigma, 3)], ["世代最良 f", fmt(PLOT1_LANDSCAPE(gen.best), 3)]),
    }));
  });
  const last = gens[gens.length - 1];
  frames.push(pf({
    description: `結論: ${CEM_GENS}世代で μ=${fmt(last.mu, 3)}、σ=${fmt(last.sigma, 3)} まで分布が集束し、f(μ)=${fmt(PLOT1_LANDSCAPE(last.mu), 3)}。勾配なしで「良い標本の平均へ寄せる」だけの単純な反復`,
    curves: [landscapeCurve(), density(last.mu, last.sigma)],
    points: [onLand("mu", last.mu, "settled", "最終μ")],
    panels: panels(CEM_GENS),
    readout: ro(["μ", fmt(last.mu, 3)], ["σ", fmt(last.sigma, 3)], ["f(μ)", fmt(PLOT1_LANDSCAPE(last.mu), 3)]),
  }));
  return frames;
}

// ---- 進化戦略(μ,λ)-ES -------------------------------------------------------
export const ES_SEED = 83;
export const ES_GENS = 12;
export const ES_LAMBDA = 20;
export const ES_MU = 6;
function evolutionStrategiesFrames(): PlotFrame[] {
  const gauss = makeGauss(ES_SEED);
  let m = 2.6, sigma = 2.0;
  // 順位重み w_i ∝ log(μ+0.5)-log(i+1)(CMA-ES風の対数重み、正規化)
  const rawW = Array.from({ length: ES_MU }, (_, i) => Math.log(ES_MU + 0.5) - Math.log(i + 1));
  const weights = rawW.map((w) => w / rawW.reduce((a, b) => a + b, 0));
  const ms: number[] = [m];
  const sigmas: number[] = [sigma];
  type Gen = { samples: number[]; parents: number[]; m: number; sigma: number; best: number; step: number };
  const gens: Gen[] = [];
  for (let g = 0; g < ES_GENS; g++) {
    const samples = Array.from({ length: ES_LAMBDA }, () => clamp(m + sigma * gauss(), 0, 10));
    const sorted = [...samples].sort((a, b) => PLOT1_LANDSCAPE(b) - PLOT1_LANDSCAPE(a));
    const parents = sorted.slice(0, ES_MU);
    const newM = parents.reduce((acc, x, i) => acc + weights[i] * x, 0);
    const step = Math.abs(newM - m) / sigma;
    // ステップが大きい(進展が速い)ほどσを広げ、小さいほど縮める適応
    sigma = clamp(sigma * Math.exp(0.25 * (step - 0.55)), 0.08, 2.5);
    m = newM;
    gens.push({ samples, parents, m, sigma, best: sorted[0], step });
    ms.push(m); sigmas.push(sigma);
  }
  const panels = (k: number): PlotPanelFrame[] => [
    panel("m", k, [{ id: "m", label: "中心 m", state: "pivot", values: ms }]),
    panel("sigma", k, [{ id: "s", label: "ステップ幅 σ", state: "comparing", values: sigmas }]),
  ];
  const frames: PlotFrame[] = [pf({
    description: `初期状態: (μ,λ)=(${ES_MU},${ES_LAMBDA})-ES。中心 m=${fmt(ms[0], 1)}、σ=${fmt(sigmas[0], 1)} から子を${ES_LAMBDA}個作り、上位${ES_MU}個の重み付き平均を次の中心にする(シード${ES_SEED})`,
    curves: [landscapeCurve()],
    points: [onLand("m", ms[0], "pivot", "中心 m")],
    bands: [{ id: "spread", x0: clamp(ms[0] - sigmas[0], 0, 10), x1: clamp(ms[0] + sigmas[0], 0, 10), state: "comparing", label: "m±σ" }],
    panels: panels(0),
    readout: ro(["m", fmt(ms[0], 3)], ["σ", fmt(sigmas[0], 3)]),
  })];
  gens.forEach((gen, i) => {
    const k = i + 1;
    frames.push(pf({
      description: `[世代${k}] 子${ES_LAMBDA}個の上位${ES_MU}個を順位重み(最大${fmt(weights[0], 2)})で平均し m=${fmt(gen.m, 3)}。進展ステップ${fmt(gen.step, 2)}に応じて σ=${fmt(gen.sigma, 3)} に適応。世代最良 f=${fmt(PLOT1_LANDSCAPE(gen.best), 3)}`,
      curves: [landscapeCurve()],
      points: [
        ...gen.samples.map((x, j) => onLand(`s${j}`, x, gen.parents.includes(x) ? "settled" : "idle")),
        onLand("m", gen.m, "pivot", "新しい中心"),
      ],
      bands: [{ id: "spread", x0: clamp(gen.m - gen.sigma, 0, 10), x1: clamp(gen.m + gen.sigma, 0, 10), state: "comparing", label: "m±σ" }],
      panels: panels(k),
      readout: ro(["m", fmt(gen.m, 3)], ["σ", fmt(gen.sigma, 3)], ["世代最良 f", fmt(PLOT1_LANDSCAPE(gen.best), 3)]),
    }));
  });
  const last = gens[gens.length - 1];
  frames.push(pf({
    description: `結論: ${ES_GENS}世代で中心 m=${fmt(last.m, 3)}、f(m)=${fmt(PLOT1_LANDSCAPE(last.m), 3)}、σ=${fmt(last.sigma, 3)}。交差エントロピー法との違いは順位重みとσの適応則で、共分散まで適応するのがCMA-ES`,
    curves: [landscapeCurve()],
    points: [onLand("m", last.m, "settled", "最終中心")],
    panels: panels(ES_GENS),
    readout: ro(["m", fmt(last.m, 3)], ["f(m)", fmt(PLOT1_LANDSCAPE(last.m), 3)], ["σ", fmt(last.sigma, 3)]),
  }));
  return frames;
}

// ---- 重点サンプリング --------------------------------------------------------
export const IS_SEED = 97;
export const IS_BATCHES = 10;
export const IS_BATCH_SIZE = 40;
function importanceSamplingFrames(): PlotFrame[] {
  // P(X>3), X~N(0,1) を提案分布 q=N(3,1) で推定し、素朴な推定と比較
  const gaussQ = makeGauss(IS_SEED);
  const gaussP = makeGauss(IS_SEED + 1);
  const pdf = (x: number, m: number): number => Math.exp(-0.5 * (x - m) ** 2) / Math.sqrt(2 * Math.PI);
  const trueP = 0.0013499;
  let sumIS = 0, hitsNaive = 0, n = 0;
  const estIS: number[] = [0];
  const estNaive: number[] = [0];
  type Batch = { samples: number[]; estIS: number; estNaive: number; hits: number };
  const batches: Batch[] = [];
  for (let b = 0; b < IS_BATCHES; b++) {
    const samples: number[] = [];
    let hits = 0;
    for (let i = 0; i < IS_BATCH_SIZE; i++) {
      const x = 3 + gaussQ();
      samples.push(x);
      if (x > 3) sumIS += pdf(x, 0) / pdf(x, 3);
      const y = gaussP();
      if (y > 3) { hitsNaive++; hits++; }
      n++;
    }
    batches.push({ samples, estIS: sumIS / n, estNaive: hitsNaive / n, hits });
    estIS.push(sumIS / n);
    estNaive.push(hitsNaive / n);
  }
  const panels = (k: number): PlotPanelFrame[] => [
    panel("est", k, [
      { id: "is", label: "重点サンプリング推定", state: "settled", values: estIS },
      { id: "naive", label: "素朴な推定", state: "swapping", values: estNaive },
    ]),
  ];
  const curves = (): PlotCurve[] => [
    curve("p", "目的分布 p=N(0,1)", (x) => pdf(x, 0), -3, 6, { state: "pivot", labelAt: -1.6 }),
    curve("q", "提案分布 q=N(3,1)", (x) => pdf(x, 3), -3, 6, { state: "comparing", labelAt: 4.4 }),
  ];
  const band: PlotBand = { id: "tail", x0: 3, x1: 6, state: "settled", label: "稀な事象 x>3" };
  const frames: PlotFrame[] = [pf({
    description: `初期状態: P(X>3)=${trueP}(X~N(0,1))という稀な事象を推定する。pから引くとほとんど当たらないので、事象の起きやすい q=N(3,1) から引き、重み w=p(x)/q(x) で補正する(シード${IS_SEED})`,
    curves: curves(), bands: [band], panels: panels(0),
    readout: ro(["真の値", String(trueP)], ["標本数", "0"]),
  })];
  batches.forEach((batch, i) => {
    const k = i + 1;
    frames.push(pf({
      description: `[バッチ${k}] 累計${k * IS_BATCH_SIZE}標本。重点サンプリング推定=${fmt(batch.estIS, 5)}、素朴な推定=${fmt(batch.estNaive, 5)}(このバッチの当たり${batch.hits}件)。真の値${trueP}への近さが違う`,
      curves: curves(), bands: [band],
      points: batch.samples.map((x, j) => pt(`s${j}`, clamp(x, -3, 6), pdf(clamp(x, -3, 6), 3), x > 3 ? "settled" : "idle")),
      panels: panels(k),
      readout: ro(["IS推定", fmt(batch.estIS, 6)], ["素朴な推定", fmt(batch.estNaive, 6)], ["標本数", String(k * IS_BATCH_SIZE)]),
    }));
  });
  const last = batches[batches.length - 1];
  frames.push(pf({
    description: `結論: ${IS_BATCHES * IS_BATCH_SIZE}標本で重点サンプリング=${fmt(last.estIS, 5)}、素朴=${fmt(last.estNaive, 5)}、真の値=${trueP}。qが過剰に引いた分を小さい重みで割り戻すことで不偏性を保ちつつ分散を下げる`,
    curves: curves(), bands: [band],
    points: [pt("tail", 3.4, pdf(3.4, 3), "settled", "x>3 を重点的に引く")],
    panels: panels(IS_BATCHES),
    readout: ro(["IS推定", fmt(last.estIS, 6)], ["素朴な推定", fmt(last.estNaive, 6)], ["真の値", String(trueP)]),
  }));
  return frames;
}

// ---- ファジィ論理AI ----------------------------------------------------------
export const FUZZY_HEALTH = 30;
export const FUZZY_DISTANCE = 25;
function fuzzyFrames(): PlotFrame[] {
  const tri = (x: number, a: number, b: number, c: number): number =>
    x <= a || x >= c ? 0 : x < b ? (x - a) / (b - a) : (c - x) / (c - b);
  // 入力メンバーシップ(0..100)
  const healthLow = (x: number): number => clamp((55 - x) / 45, 0, 1);
  const healthMid = (x: number): number => tri(x, 25, 55, 85);
  const distNear = (x: number): number => clamp((60 - x) / 50, 0, 1);
  const distFar = (x: number): number => clamp((x - 40) / 50, 0, 1);
  const hl = healthLow(FUZZY_HEALTH), hm = healthMid(FUZZY_HEALTH);
  const dn = distNear(FUZZY_DISTANCE), df = distFar(FUZZY_DISTANCE);
  // ルール: 低∧近→逃げ強 / 中∧近→逃げ中 / 低∧遠→逃げ中 / 中∧遠→逃げ弱
  const rules = [
    { name: "体力低∧敵近→逃げたい:強", strength: Math.min(hl, dn), out: (y: number): number => tri(y, 55, 85, 100) },
    { name: "体力中∧敵近→逃げたい:中", strength: Math.min(hm, dn), out: (y: number): number => tri(y, 30, 55, 80) },
    { name: "体力低∧敵遠→逃げたい:中", strength: Math.min(hl, df), out: (y: number): number => tri(y, 30, 55, 80) },
    { name: "体力中∧敵遠→逃げたい:弱", strength: Math.min(hm, df), out: (y: number): number => tri(y, 0, 20, 45) },
  ];
  const aggregated = (y: number): number => Math.max(...rules.map((r) => Math.min(r.out(y), r.strength)));
  let num = 0, den = 0;
  for (let y = 0; y <= 100; y += 0.25) { num += y * aggregated(y); den += aggregated(y); }
  const centroid = num / den;
  const strengths = [0, ...rules.map((r) => r.strength)];
  const panels = (k: number): PlotPanelFrame[] => [
    panel("rules", k, [{ id: "r", label: "ルールの発火強度", state: "comparing", values: strengths }]),
  ];
  const inputCurves = (): PlotCurve[] => [
    curve("hl", "体力:低い", healthLow, 0, 100, { state: "swapping", labelAt: 8 }),
    curve("hm", "体力:中くらい", healthMid, 0, 100, { state: "comparing", labelAt: 55 }),
    curve("dn", "敵:近い", distNear, 0, 100, { state: "pivot", labelAt: 30 }),
  ];
  const frames: PlotFrame[] = [pf({
    description: `初期状態: 体力=${FUZZY_HEALTH}%、敵との距離=${FUZZY_DISTANCE}。閾値で切らず、「低い度合い${fmt(hl, 2)}・中くらい度合い${fmt(hm, 2)}」「近い度合い${fmt(dn, 2)}・遠い度合い${fmt(df, 2)}」と0〜1の所属度で表す`,
    curves: inputCurves(),
    points: [
      pt("health", FUZZY_HEALTH, hl, "swapping", `体力${FUZZY_HEALTH}: 低い${fmt(hl, 2)}`),
      pt("dist", FUZZY_DISTANCE, dn, "pivot", `距離${FUZZY_DISTANCE}: 近い${fmt(dn, 2)}`),
    ],
    panels: panels(0),
    readout: ro(["体力:低い", fmt(hl, 3)], ["体力:中", fmt(hm, 3)], ["敵:近い", fmt(dn, 3)]),
  })];
  rules.forEach((rule, i) => {
    const k = i + 1;
    frames.push(pf({
      description: `[ルール${k}] 「${rule.name}」の発火強度はAND=minで${fmt(rule.strength, 3)}。結論側のメンバーシップ関数をこの高さで頭打ちにする`,
      curves: [
        curve("out", "結論のメンバーシップ", rule.out, 0, 100, { tone: "faint", labelAt: 70 }),
        curve("clipped", "頭打ち後", (y) => Math.min(rule.out(y), rule.strength), 0, 100, { state: "comparing", labelAt: 45 }),
      ],
      points: [pt("peak", 55, rule.strength, "comparing", `強度${fmt(rule.strength, 2)}`)],
      panels: panels(k),
      readout: ro(["ルール", rule.name], ["発火強度", fmt(rule.strength, 3)]),
    }));
  });
  frames.push(pf({
    description: `統合: ${rules.length}ルールの頭打ち集合をmaxで重ね合わせ、1つの出力ファジィ集合にする。最も強いのは「${rules.reduce((a, b) => (b.strength > a.strength ? b : a)).name}」(強度${fmt(Math.max(...rules.map((r) => r.strength)), 3)})`,
    curves: [curve("agg", "統合した出力集合", aggregated, 0, 100, { state: "pivot", labelAt: 72 })],
    areas: [{ id: "agg-area", points: sample(aggregated, 0, 100, 100), state: "pivot" }],
    panels: panels(rules.length),
    readout: ro(["最大発火強度", fmt(Math.max(...rules.map((r) => r.strength)), 3)]),
  }));
  frames.push(pf({
    description: `結論: 重心法で非ファジィ化すると「逃げたい度合い」=${fmt(centroid, 1)}/100。入力が少し変わっても出力は滑らかに動き、閾値分岐のような急変がない`,
    curves: [curve("agg", "統合した出力集合", aggregated, 0, 100, { state: "pivot", labelAt: 72 })],
    areas: [{ id: "agg-area", points: sample(aggregated, 0, 100, 100), state: "settled" }],
    points: [pt("centroid", centroid, aggregated(centroid), "settled", `重心 ${fmt(centroid, 1)}`)],
    markers: [{ id: "c", x: centroid, state: "settled", label: `逃げたい度合い ${fmt(centroid, 1)}` }],
    panels: panels(rules.length),
    readout: ro(["逃げたい度合い", fmt(centroid, 2)], ["体力", `${FUZZY_HEALTH}%`], ["距離", String(FUZZY_DISTANCE)]),
  }));
  return frames;
}

// ---- M推定(IRLS・Huber) -----------------------------------------------------
export const MEST_SEED = 103;
export const MEST_ITERS = 8;
export const MEST_DELTA = 1.345;
function mEstimatorFrames(): PlotFrame[] {
  const gauss = makeGauss(MEST_SEED);
  const data = Array.from({ length: 16 }, (_, i) => {
    const x = i * 0.6;
    return { x, y: 1 + 0.8 * x + gauss() * 0.35 };
  });
  data[4] = { x: data[4].x, y: data[4].y + 4.5 }; // 外れ値
  data[12] = { x: data[12].x, y: data[12].y - 4.0 };
  const wls = (weights: number[]): { a: number; b: number } => {
    const sw = weights.reduce((s, w) => s + w, 0);
    const mx = data.reduce((s, d, i) => s + weights[i] * d.x, 0) / sw;
    const my = data.reduce((s, d, i) => s + weights[i] * d.y, 0) / sw;
    const num = data.reduce((s, d, i) => s + weights[i] * (d.x - mx) * (d.y - my), 0);
    const den = data.reduce((s, d, i) => s + weights[i] * (d.x - mx) ** 2, 0);
    const b = num / den;
    return { a: my - b * mx, b };
  };
  let weights = data.map(() => 1);
  let fit = wls(weights);
  const slopes: number[] = [fit.b];
  type It = { a: number; b: number; weights: number[] };
  const its: It[] = [{ ...fit, weights: [...weights] }];
  for (let i = 0; i < MEST_ITERS; i++) {
    const residuals = data.map((d) => d.y - (fit.a + fit.b * d.x));
    const scale = Math.max(1.4826 * [...residuals].map(Math.abs).sort((x, y) => x - y)[Math.floor(residuals.length / 2)], 0.2);
    weights = residuals.map((r) => {
      const u = Math.abs(r) / (MEST_DELTA * scale);
      return u <= 1 ? 1 : 1 / u; // Huber: w=ψ(r)/r
    });
    fit = wls(weights);
    its.push({ ...fit, weights: [...weights] });
    slopes.push(fit.b);
  }
  const panels = (k: number): PlotPanelFrame[] => [
    panel("slope", k, [{ id: "b", label: "推定した傾き b", state: "pivot", values: slopes }]),
  ];
  const frameOf = (it: It, desc: string, k: number, final = false): PlotFrame => pf({
    description: desc,
    curves: [
      curve("true", "真の直線 y=1+0.8x", (x) => 1 + 0.8 * x, 0, 9.6, { tone: "faint", labelAt: 8.2 }),
      curve("fit", `推定直線 y=${fmt(it.a, 2)}+${fmt(it.b, 2)}x`, (x) => it.a + it.b * x, 0, 9.6, { state: final ? "settled" : "pivot", labelAt: 2.2 }),
    ],
    points: data.map((d, i) => pt(`d${i}`, d.x, d.y, it.weights[i] < 0.5 ? "swapping" : "comparing",
      it.weights[i] < 0.5 ? `外れ値 w=${fmt(it.weights[i], 2)}` : undefined)),
    panels: panels(k),
    readout: ro(["切片 a", fmt(it.a, 3)], ["傾き b", fmt(it.b, 3)], ["最小の重み", fmt(Math.min(...it.weights), 3)]),
  });
  const frames: PlotFrame[] = [frameOf(its[0],
    `初期状態: 真の直線 y=1+0.8x の周りに16点、うち2点が大きく外れた外れ値。まず通常の最小二乗で当てはめると傾き b=${fmt(its[0].b, 3)} と外れ値に引っ張られる(シード${MEST_SEED})`, 0)];
  its.slice(1).forEach((it, i) => {
    const k = i + 1;
    frames.push(frameOf(it,
      `[IRLS反復${k}] 残差からHuber重み w=ψ(r)/r を計算(外れ値の重みは${fmt(Math.min(...it.weights), 3)}まで低下)し、重み付き最小二乗で再推定。傾き b=${fmt(it.b, 3)}`,
      k));
  });
  const last = its[its.length - 1];
  frames.push(frameOf(last,
    `結論: ${MEST_ITERS}回のIRLSで y=${fmt(last.a, 3)}+${fmt(last.b, 3)}x(真の値1+0.8x)。二乗損失の代わりにHuber損失ρを使うことで、外れ値の影響が頭打ちになる`, MEST_ITERS, true));
  return frames;
}

// ---- GRASP(貪欲ランダム化構築+局所探索) ------------------------------------
export const GRASP_SEED = 109;
export const GRASP_RESTARTS = 6;
export const GRASP_CAPACITY = 30;
export const GRASP_ITEMS: readonly { w: number; v: number }[] = [
  { w: 6, v: 11 }, { w: 5, v: 9 }, { w: 8, v: 13 }, { w: 4, v: 7 }, { w: 7, v: 10 },
  { w: 3, v: 5 }, { w: 9, v: 14 }, { w: 5, v: 8 }, { w: 6, v: 9 }, { w: 4, v: 6 },
];
function graspFrames(): PlotFrame[] {
  const rng = makeLcg(GRASP_SEED);
  const items = GRASP_ITEMS;
  const valueOf = (sel: number[]): number => sel.reduce((s, i) => s + items[i].v, 0);
  const weightOf = (sel: number[]): number => sel.reduce((s, i) => s + items[i].w, 0);
  type Restart = { built: number[]; improved: number[]; rclSizes: number[] };
  const restarts: Restart[] = [];
  const bestValues: number[] = [0];
  let bestSel: number[] = [];
  for (let r = 0; r < GRASP_RESTARTS; r++) {
    // 構築: 価値/重み比の上位3件をRCLとし、ランダムに1つ選ぶ(適応的に再計算)
    const sel: number[] = [];
    const rclSizes: number[] = [];
    for (;;) {
      const cand = items.map((_, i) => i)
        .filter((i) => !sel.includes(i) && weightOf(sel) + items[i].w <= GRASP_CAPACITY)
        .sort((a, b) => items[b].v / items[b].w - items[a].v / items[a].w);
      if (cand.length === 0) break;
      const rcl = cand.slice(0, Math.min(3, cand.length));
      rclSizes.push(rcl.length);
      sel.push(rcl[Math.floor(rng() * rcl.length)]);
    }
    const built = [...sel];
    // 局所探索: 1対1交換で改善する限り続ける
    for (;;) {
      let improved = false;
      outer: for (const out of [...sel]) {
        for (let inn = 0; inn < items.length; inn++) {
          if (sel.includes(inn)) continue;
          const trial = sel.filter((i) => i !== out).concat(inn);
          if (weightOf(trial) <= GRASP_CAPACITY && valueOf(trial) > valueOf(sel)) {
            sel.splice(0, sel.length, ...trial);
            improved = true;
            break outer;
          }
        }
      }
      if (!improved) break;
    }
    restarts.push({ built, improved: [...sel], rclSizes });
    if (valueOf(sel) > valueOf(bestSel)) bestSel = [...sel];
    bestValues.push(valueOf(bestSel));
  }
  const panels = (k: number): PlotPanelFrame[] => [
    panel("best", k, [{ id: "b", label: "これまでの最良の総価値", state: "settled", values: bestValues }]),
  ];
  const itemPoints = (sel: number[], rcl: number[] = []): PlotPoint[] =>
    items.map((it, i) => pt(`item${i}`, i + 1, it.v / it.w,
      sel.includes(i) ? "settled" : rcl.includes(i) ? "comparing" : "idle",
      sel.includes(i) ? `選択 w=${it.w},v=${it.v}` : undefined));
  const frames: PlotFrame[] = [pf({
    description: `初期状態: ナップサック容量${GRASP_CAPACITY}、品物${items.length}個(横軸=品物番号、縦軸=価値/重み比)。各再スタートでRCL(比の上位3件)からランダムに選んで構築し、1対1交換の局所探索で磨く(シード${GRASP_SEED})`,
    points: itemPoints([]), panels: panels(0),
    readout: ro(["容量", String(GRASP_CAPACITY)], ["品物", `${items.length}個`]),
  })];
  restarts.forEach((rs, i) => {
    const k = i + 1;
    frames.push(pf({
      description: `[再スタート${k}・構築] RCLからランダム選択を繰り返し、品物${rs.built.map((j) => j + 1).join(",")}を選択(重さ${weightOf(rs.built)}/${GRASP_CAPACITY}、価値${valueOf(rs.built)})。純粋な貪欲と違い毎回違う解になる`,
      points: itemPoints(rs.built), panels: panels(k - 1),
      readout: ro(["構築後の価値", String(valueOf(rs.built))], ["重さ", `${weightOf(rs.built)}/${GRASP_CAPACITY}`]),
    }));
    frames.push(pf({
      description: `[再スタート${k}・局所探索] 1対1交換で価値${valueOf(rs.built)}→${valueOf(rs.improved)}(重さ${weightOf(rs.improved)})まで改善。これまでの最良は${bestValues[k]}`,
      points: itemPoints(rs.improved), panels: panels(k),
      readout: ro(["局所探索後の価値", String(valueOf(rs.improved))], ["最良", String(bestValues[k])]),
    }));
  });
  frames.push(pf({
    description: `結論: ${GRASP_RESTARTS}回の再スタートで最良は品物${bestSel.map((j) => j + 1).join(",")}、総価値${valueOf(bestSel)}(重さ${weightOf(bestSel)}/${GRASP_CAPACITY})。構築のランダム性と局所探索の磨き上げを独立に繰り返すのがGRASP`,
    points: itemPoints(bestSel), panels: panels(GRASP_RESTARTS),
    readout: ro(["最良の総価値", String(valueOf(bestSel))], ["重さ", `${weightOf(bestSel)}/${GRASP_CAPACITY}`]),
  }));
  return frames;
}

// ---- 反復局所探索 ILS --------------------------------------------------------
export const ILS_SEED = 113;
export const ILS_ROUNDS = 9;
function ilsFrames(): PlotFrame[] {
  const rng = makeLcg(ILS_SEED);
  let current = hillClimb(1.2).at(-1) as number;
  let best = current;
  const bests: number[] = [PLOT1_LANDSCAPE(best)];
  type Round = { from: number; perturbed: number; local: number; accepted: boolean };
  const rounds: Round[] = [];
  for (let i = 0; i < ILS_ROUNDS; i++) {
    const perturbed = clamp(current + (rng() * 2 - 1) * 4.6, 0, 10);
    const local = hillClimb(perturbed).at(-1) as number;
    const accepted = PLOT1_LANDSCAPE(local) >= PLOT1_LANDSCAPE(current);
    rounds.push({ from: current, perturbed, local, accepted });
    if (accepted) current = local;
    if (PLOT1_LANDSCAPE(current) > PLOT1_LANDSCAPE(best)) best = current;
    bests.push(PLOT1_LANDSCAPE(best));
  }
  const panels = (k: number): PlotPanelFrame[] => [
    panel("best", k, [{ id: "b", label: "最良の f(x)", state: "settled", values: bests }]),
  ];
  const start = hillClimb(1.2).at(-1) as number;
  const frames: PlotFrame[] = [pf({
    description: `初期状態: x=1.2 から山登りして局所最適 x=${fmt(start, 2)}、f=${fmt(PLOT1_LANDSCAPE(start), 3)} に到達。ここから「摂動→局所探索→受理判定」を繰り返す(シード${ILS_SEED})`,
    curves: [landscapeCurve()],
    points: [onLand("cur", start, "pivot", "局所最適")],
    panels: panels(0),
    readout: ro(["x", fmt(start, 3)], ["f(x)", fmt(PLOT1_LANDSCAPE(start), 3)]),
  })];
  rounds.forEach((rd, i) => {
    const k = i + 1;
    frames.push(pf({
      description: `[反復${k}・摂動] 局所最適 x=${fmt(rd.from, 2)} を x=${fmt(rd.perturbed, 2)}(f=${fmt(PLOT1_LANDSCAPE(rd.perturbed), 3)})へ崩す。局所探索の1手では戻れない程度の大きさにする`,
      curves: [landscapeCurve()],
      points: [onLand("from", rd.from, "idle", "元の局所最適"), onLand("pert", rd.perturbed, "swapping", "摂動後")],
      segments: [{ id: "jump", from: [rd.from, PLOT1_LANDSCAPE(rd.from)], to: [rd.perturbed, PLOT1_LANDSCAPE(rd.perturbed)], state: "swapping", dashed: true }],
      panels: panels(k - 1),
      readout: ro(["摂動後 x", fmt(rd.perturbed, 3)], ["f", fmt(PLOT1_LANDSCAPE(rd.perturbed), 3)]),
    }));
    frames.push(pf({
      description: `[反復${k}・局所探索] 山登りで x=${fmt(rd.local, 2)}、f=${fmt(PLOT1_LANDSCAPE(rd.local), 3)} へ。${rd.accepted ? "元の局所最適以上なので乗り換える" : "元の局所最適より悪いので戻る"}。最良 f=${fmt(bests[k], 3)}`,
      curves: [landscapeCurve()],
      points: [onLand("from", rd.from, "idle", "元"), onLand("local", rd.local, rd.accepted ? "settled" : "comparing", "新しい局所最適")],
      panels: panels(k),
      readout: ro(["局所最適 x", fmt(rd.local, 3)], ["判定", rd.accepted ? "乗り換え" : "戻る"], ["最良 f", fmt(bests[k], 3)]),
    }));
  });
  frames.push(pf({
    description: `結論: ${ILS_ROUNDS}回の摂動で最良 x=${fmt(best, 3)}、f=${fmt(PLOT1_LANDSCAPE(best), 3)}(開始の局所最適 f=${fmt(bests[0], 3)})。単純な枠組みでも局所最適の壁を越えられる`,
    curves: [landscapeCurve()],
    points: [onLand("best", best, "settled", "最良")],
    panels: panels(ILS_ROUNDS),
    readout: ro(["最良 x", fmt(best, 3)], ["最良 f", fmt(PLOT1_LANDSCAPE(best), 3)]),
  }));
  return frames;
}

// ---- 遅延受理山登り LAHC -----------------------------------------------------
export const LAHC_SEED = 127;
export const LAHC_L = 5;
export const LAHC_ITERS = 60;
function lahcFrames(): PlotFrame[] {
  const rng = makeLcg(LAHC_SEED);
  let x = 1.2;
  let best = x;
  const history = new Array<number>(LAHC_L).fill(PLOT1_LANDSCAPE(x));
  const currents: number[] = [PLOT1_LANDSCAPE(x)];
  const thresholds: number[] = [history[0]];
  type It = { from: number; cand: number; threshold: number; accepted: boolean; x: number; best: number };
  const its: It[] = [];
  for (let i = 0; i < LAHC_ITERS; i++) {
    const cand = clamp(x + (rng() * 2 - 1) * 2.8, 0, 10);
    const threshold = history[i % LAHC_L];
    const accepted = PLOT1_LANDSCAPE(cand) >= threshold;
    const from = x;
    if (accepted) x = cand;
    history[i % LAHC_L] = PLOT1_LANDSCAPE(x); // 受理・棄却によらず更新
    if (PLOT1_LANDSCAPE(x) > PLOT1_LANDSCAPE(best)) best = x;
    its.push({ from, cand, threshold, accepted, x, best });
    currents.push(PLOT1_LANDSCAPE(x));
    thresholds.push(threshold);
  }
  const panels = (k: number): PlotPanelFrame[] => [
    panel("score", k, [
      { id: "cur", label: "今の f(x)", state: "pivot", values: currents },
      { id: "thr", label: `比較相手 f[i mod ${LAHC_L}]`, state: "comparing", values: thresholds },
    ]),
  ];
  const frames: PlotFrame[] = [pf({
    description: `初期状態: x=1.2、f=${fmt(currents[0], 3)}。長さ L=${LAHC_L} の履歴バッファを初期値で埋め、候補は「直前」ではなく「Lステップ前の値」と比べて受理を決める(シード${LAHC_SEED})`,
    curves: [landscapeCurve()],
    points: [onLand("cur", 1.2, "pivot", "今")],
    panels: panels(0),
    readout: ro(["x", "1.2"], ["f(x)", fmt(currents[0], 3)], ["L", String(LAHC_L)]),
  })];
  its.forEach((it, i) => {
    const k = i + 1;
    if (k % 2 === 1 || k === LAHC_ITERS) {
      frames.push(pf({
        description: `[反復${k}] 候補 x'=${fmt(it.cand, 2)}、f(x')=${fmt(PLOT1_LANDSCAPE(it.cand), 3)} を履歴の値${fmt(it.threshold, 3)}と比較して${it.accepted ? "受理" : "棄却"}。今の x=${fmt(it.x, 2)}、最良 f=${fmt(PLOT1_LANDSCAPE(it.best), 3)}。履歴は受理・棄却によらず今の値で更新する`,
        curves: [landscapeCurve()],
        points: [
          onLand("cur", it.x, "pivot", "今"),
          onLand("cand", it.cand, it.accepted ? "settled" : "swapping", it.accepted ? "受理した候補" : "棄却した候補"),
          onLand("best", it.best, "settled", "最良"),
        ],
        panels: panels(k),
        readout: ro(["候補 f", fmt(PLOT1_LANDSCAPE(it.cand), 3)], ["比較相手", fmt(it.threshold, 3)], ["判定", it.accepted ? "受理" : "棄却"]),
      }));
    }
  });
  frames.push(pf({
    description: `結論: ${LAHC_ITERS}反復で最良 x=${fmt(best, 3)}、f=${fmt(PLOT1_LANDSCAPE(best), 3)}(開始 f=${fmt(currents[0], 3)})。L=1なら通常の山登り、Lを大きくするほど一時的な悪化を許して谷を越えやすい`,
    curves: [landscapeCurve()],
    points: [onLand("best", best, "settled", "最良")],
    panels: panels(LAHC_ITERS),
    readout: ro(["最良 x", fmt(best, 3)], ["最良 f", fmt(PLOT1_LANDSCAPE(best), 3)]),
  }));
  return frames;
}

// ---- Nelder-Mead(1次元単体=区間) -------------------------------------------
export const NM_ITERS = 12;
function nelderMeadFrames(): PlotFrame[] {
  const f = (x: number): number => (x - 2.3) ** 2 + 0.4 * Math.sin(2 * x) + 1;
  // n=1 の単体は2点。反射α=1、拡大γ=2、収縮ρ=0.5、縮小σ=0.5
  let simplex = [4.6, 5.4];
  const bests: number[] = [Math.min(...simplex.map(f))];
  type It = { simplex: number[]; trial: number; how: string };
  const its: It[] = [];
  for (let i = 0; i < NM_ITERS; i++) {
    const sorted = [...simplex].sort((a, b) => f(a) - f(b));
    const [bestPt, worst] = sorted;
    const centroid = bestPt; // 最悪点を除いた重心(1次元では最良点)
    const reflected = centroid + (centroid - worst);
    let trial = reflected;
    let how = "反射";
    if (f(reflected) < f(bestPt)) {
      const expanded = centroid + 2 * (centroid - worst);
      if (f(expanded) < f(reflected)) { trial = expanded; how = "拡大"; }
      simplex = [bestPt, trial];
    } else if (f(reflected) < f(worst)) {
      simplex = [bestPt, reflected];
    } else {
      const contracted = centroid + 0.5 * (worst - centroid);
      trial = contracted;
      how = "収縮";
      if (f(contracted) < f(worst)) simplex = [bestPt, contracted];
      else { simplex = [bestPt, bestPt + 0.5 * (worst - bestPt)]; how = "縮小"; trial = simplex[1]; }
    }
    its.push({ simplex: [...simplex], trial, how });
    bests.push(Math.min(...simplex.map(f)));
  }
  const panels = (k: number): PlotPanelFrame[] => [
    panel("best", k, [{ id: "b", label: "単体の最良 f", state: "settled", values: bests }]),
  ];
  const fCurve = curve("f", "f(x)", f, -1, 6, { labelAt: 5.2 });
  const simplexFrame = (simp: number[], trial: number | null, desc: string, k: number, final = false): PlotFrame => {
    const sorted = [...simp].sort((a, b) => f(a) - f(b));
    return pf({
      description: desc,
      curves: [fCurve],
      points: [
        pt("best", sorted[0], f(sorted[0]), final ? "settled" : "pivot", `最良 ${fmt(sorted[0], 2)}`),
        pt("worst", sorted[1], f(sorted[1]), "swapping", `最悪 ${fmt(sorted[1], 2)}`),
        ...(trial !== null && !simp.includes(trial) ? [pt("trial", trial, f(trial), "comparing", "試した点")] : []),
      ],
      segments: [{ id: "simplex", from: [sorted[0], f(sorted[0])], to: [sorted[1], f(sorted[1])], state: "comparing" }],
      panels: panels(k),
      readout: ro(["最良 x", fmt(sorted[0], 4)], ["最良 f", fmt(f(sorted[0]), 4)], ["単体の幅", fmt(Math.abs(sorted[1] - sorted[0]), 4)]),
    });
  };
  const frames: PlotFrame[] = [simplexFrame([4.6, 5.4], null,
    `初期状態: 1次元では単体は2点{4.6, 5.4}。最悪点を重心(最良点)で反射し、良ければ拡大、悪ければ収縮・縮小する。微分は使わない`, 0)];
  its.forEach((it, i) => {
    const k = i + 1;
    frames.push(simplexFrame(it.simplex, it.trial,
      `[反復${k}] ${it.how}を採用。単体は{${it.simplex.map((x) => fmt(x, 3)).join(", ")}}、最良 f=${fmt(bests[k], 4)}。良い方向には大胆に、悪い方向には慎重に形を変える`,
      k));
  });
  const sorted = [...simplex].sort((a, b) => f(a) - f(b));
  frames.push(simplexFrame(simplex, null,
    `結論: ${NM_ITERS}反復で最良 x=${fmt(sorted[0], 4)}、f=${fmt(f(sorted[0]), 4)}、単体の幅${fmt(Math.abs(sorted[1] - sorted[0]), 4)}まで縮んだ。2次元なら三角形、3次元なら四面体で同じ操作をする`,
    NM_ITERS, true));
  return frames;
}

// ---- VNS(可変近傍探索) ------------------------------------------------------
export const VNS_SEED = 131;
export const VNS_ROUNDS = 10;
export const VNS_KMAX = 3;
function vnsFrames(): PlotFrame[] {
  const rng = makeLcg(VNS_SEED);
  let x = hillClimb(1.2).at(-1) as number;
  let best = x;
  let kLevel = 1;
  const bests: number[] = [PLOT1_LANDSCAPE(best)];
  type Round = { k: number; from: number; shaken: number; local: number; improved: boolean };
  const rounds: Round[] = [];
  for (let i = 0; i < VNS_ROUNDS; i++) {
    const radius = kLevel * 1.9;
    const shaken = clamp(x + (rng() * 2 - 1) * radius, 0, 10);
    const local = hillClimb(shaken).at(-1) as number;
    const improved = PLOT1_LANDSCAPE(local) > PLOT1_LANDSCAPE(x) + 1e-9;
    rounds.push({ k: kLevel, from: x, shaken, local, improved });
    if (improved) { x = local; kLevel = 1; }
    else kLevel = kLevel >= VNS_KMAX ? 1 : kLevel + 1;
    if (PLOT1_LANDSCAPE(x) > PLOT1_LANDSCAPE(best)) best = x;
    bests.push(PLOT1_LANDSCAPE(best));
  }
  const panels = (k: number): PlotPanelFrame[] => [
    panel("best", k, [{ id: "b", label: "最良の f(x)", state: "settled", values: bests }]),
  ];
  const start = hillClimb(1.2).at(-1) as number;
  const frames: PlotFrame[] = [pf({
    description: `初期状態: x=1.2 から山登りした局所最適 x=${fmt(start, 2)}、f=${fmt(PLOT1_LANDSCAPE(start), 3)}。近傍レベル k=1..${VNS_KMAX}(半径 k×1.9)を用意し、改善したら k=1 に戻し、停滞したら k を上げる(シード${VNS_SEED})`,
    curves: [landscapeCurve()],
    points: [onLand("cur", start, "pivot", "局所最適")],
    bands: [{ id: "nbhd", x0: clamp(start - 1.9, 0, 10), x1: clamp(start + 1.9, 0, 10), state: "comparing", label: "N₁(x)" }],
    panels: panels(0),
    readout: ro(["x", fmt(start, 3)], ["f(x)", fmt(PLOT1_LANDSCAPE(start), 3)], ["k", "1"]),
  })];
  rounds.forEach((rd, i) => {
    const idx = i + 1;
    frames.push(pf({
      description: `[反復${idx}] k=${rd.k} の近傍(半径${fmt(rd.k * 1.9, 1)})でシェイキングし x'=${fmt(rd.shaken, 2)} へ飛び、山登りで局所最適 x''=${fmt(rd.local, 2)}、f=${fmt(PLOT1_LANDSCAPE(rd.local), 3)}。${rd.improved ? "改善したので乗り換えて k=1 に戻す" : `改善しないので次の近傍 k=${rd.k >= VNS_KMAX ? 1 : rd.k + 1} へ広げる`}`,
      curves: [landscapeCurve()],
      points: [
        onLand("from", rd.from, "idle", "元の解"),
        onLand("shaken", rd.shaken, "swapping", "シェイキング"),
        onLand("local", rd.local, rd.improved ? "settled" : "comparing", "局所最適"),
      ],
      bands: [{ id: "nbhd", x0: clamp(rd.from - rd.k * 1.9, 0, 10), x1: clamp(rd.from + rd.k * 1.9, 0, 10), state: "comparing", label: `N${rd.k}(x)` }],
      panels: panels(idx),
      readout: ro(["k", String(rd.k)], ["局所最適 f", fmt(PLOT1_LANDSCAPE(rd.local), 3)], ["最良 f", fmt(bests[idx], 3)]),
    }));
  });
  frames.push(pf({
    description: `結論: ${VNS_ROUNDS}反復で最良 x=${fmt(best, 3)}、f=${fmt(PLOT1_LANDSCAPE(best), 3)}(開始の局所最適 f=${fmt(bests[0], 3)})。「ある近傍での局所最適は別の近傍では最適とは限らない」ことを系統的に使う`,
    curves: [landscapeCurve()],
    points: [onLand("best", best, "settled", "最良")],
    panels: panels(VNS_ROUNDS),
    readout: ro(["最良 x", fmt(best, 3)], ["最良 f", fmt(PLOT1_LANDSCAPE(best), 3)]),
  }));
  return frames;
}

// ---- レジストリとメタ情報 ----------------------------------------------------
export const MORE_PLOT_1_VISUALIZERS: Record<string, () => PlotFrame[]> = {
  "a2c": a2cFrames,
  "a3c-asynchronous-advantage-actor-critic": a3cFrames,
  "actor-critic": actorCriticFrames,
  "adams-bashforth-method": adamsBashforthFrames,
  "bayesian-optimization": bayesianFrames,
  "brent-method": brentFrames,
  "convex-hull-trick": convexHullTrickFrames,
  "cross-entropy-method": crossEntropyFrames,
  "ddpg": ddpgFrames,
  "evolution-strategies": evolutionStrategiesFrames,
  "fixed-point-iteration": fixedPointFrames,
  "fuzzy-logic-ai": fuzzyFrames,
  "golden-section-search": goldenFrames,
  "grasp-metaheuristic": graspFrames,
  "importance-sampling-monte-carlo": importanceSamplingFrames,
  "iterated-local-search": ilsFrames,
  "late-acceptance-hill-climbing": lahcFrames,
  "m-estimator": mEstimatorFrames,
  "nelder-mead-simplex-method": nelderMeadFrames,
  "ppo": ppoFrames,
  "reinforce-algorithm": reinforceFrames,
  "sac-soft-actor-critic": sacFrames,
  "shamir-secret-sharing": shamirFrames,
  "trpo": trpoFrames,
  "variable-neighborhood-search": vnsFrames,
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
const RL_LEGEND: [StateColorKey, string][] = [
  ["comparing", "π(右|s)・環境/ワーカーの位置"],
  ["pivot", "V(s)・現在の状態"],
  ["swapping", "TD誤差が負のステップ"],
  ["settled", "ゴール・学習後の状態"],
];
const LAND_LEGEND: [StateColorKey, string][] = [
  ["comparing", "候補・近傍・比較相手"],
  ["pivot", "現在の解・中心"],
  ["swapping", "棄却・摂動"],
  ["settled", "最良・受理"],
  ["idle", "過去・その他の標本"],
];

export const MORE_PLOT_1_META: Record<string, PlotMeta> = {
  "a2c": meta([`${A2C_ENVS}環境×${A2C_ROLLOUT}ステップ同期`, `γ=${RL_GAMMA}`, `シード${A2C_SEED}`],
    [-0.4, 4.4, "状態 s"], [-0.6, 1.6, "V(s) / π(右|s)"],
    [["adv", "平均アドバンテージ", A2C_ROUNDS + 1, "ラウンド", -1, 1], ["prob", "π(右|s=1)", A2C_ROUNDS + 1, "ラウンド", 0, 1]], RL_LEGEND),
  "a3c-asynchronous-advantage-actor-critic": meta([`${A3C_WORKERS}ワーカー非同期`, "N-step収益", `シード${A3C_SEED}`],
    [-0.4, 4.4, "状態 s"], [-0.6, 1.6, "V(s) / π(右|s)"],
    [["prob", "グローバル π(右|s=1)", A3C_UPDATES + 1, "更新", 0, 1], ["grad", "勾配の大きさ", A3C_UPDATES + 1, "更新", 0, 0.6]], RL_LEGEND),
  "actor-critic": meta(["毎ステップ更新", `γ=${RL_GAMMA}`, `シード${ACTOR_CRITIC_SEED}`],
    [-0.4, 4.4, "状態 s"], [-0.6, 1.6, "V(s) / π(右|s)"],
    [["delta", "TD誤差 δ", ACTOR_CRITIC_STEPS + 1, "ステップ", -1, 1.5], ["prob", "π(右|s=1)", ACTOR_CRITIC_STEPS + 1, "ステップ", 0, 1]], RL_LEGEND),
  "adams-bashforth-method": meta(["y'=y", `h=${AB_H}`, "起動はRK4、以降AB4"],
    [0, 2, "x"], [0, 8, "y"],
    [["err", "誤差 |yₙ−e^x|(対数)", AB_STEPS + 1, "歩", 1e-9, 0.1, "log"]],
    [["comparing", "いまの近似値"], ["pivot", "近似解の折れ線"], ["swapping", "真の解とのずれ"], ["settled", "最終値"], ["idle", "再利用する過去の点"]]),
  "bayesian-optimization": meta(["GP(RBF)サロゲート", "獲得関数EI", "初期観測3点"],
    [0, 6, "x"], [-3, 3, "f(x) / μ(x)"],
    [["best", "観測した最良 f(x)", BAYES_ITERS + 1, "反復", -1, 2]],
    [["comparing", "μ±2σの帯・次に評価する点"], ["pivot", "GP事後平均"], ["settled", "最良付近"], ["idle", "観測済みの点"]]),
  "brent-method": meta(["f(x)=x²−2", "区間[0,3]", "逆2次補間/割線/二分法"],
    [-0.5, 3.5, "x"], [-3, 10, "f(x)"],
    [["width", "区間の幅(対数)", BRENT_ITERS + 1, "反復", 1e-13, 10, "log"]],
    [["comparing", "区間[a,b]"], ["pivot", "解に近い端点b"], ["settled", "候補s・根"]]),
  "convex-hull-trick": meta(["傾き降順に追加", "クエリx昇順", "最小値クエリ"],
    [-4, 8, "x"], [-15, 27, "m x + b"],
    [["hull", "包絡の直線数", CHT_LINES.length + CHT_QUERIES.length + 1, "イベント", 0, 7]],
    [["comparing", "クエリ位置"], ["swapping", "除去される直線"], ["settled", "下側包絡・答え"]]),
  "cross-entropy-method": meta([`標本${CEM_POP}個`, "エリート上位20%", `シード${CEM_SEED}`],
    [0, 10, "x"], [-2.5, 5.5, "f(x)"],
    [["mu", "分布の平均 μ", CEM_GENS + 1, "世代", 0, 10], ["sigma", "分布の σ", CEM_GENS + 1, "世代", 0, 3]], LAND_LEGEND),
  "ddpg": meta(["連続行動 a∈[-1,1]", "リプレイ+ターゲット", `τ=0.15`, `シード${DDPG_SEED}`],
    [-1, 1, "行動 a"], [-1.8, 2.6, "Q(a) / r(a)"],
    [["mu", "Actor μ", DDPG_ITERS + 1, "反復", -1, 1], ["loss", "Critic TD損失", DDPG_ITERS + 1, "反復", 0, 3]],
    [["comparing", "Critic Q・実行した行動"], ["pivot", "Actor μ"], ["settled", "最適行動"], ["idle", "ターゲット Q'・μ'"]]),
  "evolution-strategies": meta([`(μ,λ)=(${ES_MU},${ES_LAMBDA})`, "順位重み", `シード${ES_SEED}`],
    [0, 10, "x"], [-2.5, 5.5, "f(x)"],
    [["m", "中心 m", ES_GENS + 1, "世代", 0, 10], ["sigma", "ステップ幅 σ", ES_GENS + 1, "世代", 0, 3]], LAND_LEGEND),
  "fixed-point-iteration": meta(["x=√(x+2)", "x₀=0.5", "g'(2)=0.25"],
    [0, 3.2, "x"], [0, 3.2, "y"],
    [["err", "誤差 |xₙ−2|(対数)", FIXED_ITERS + 1, "反復", 1e-9, 2, "log"]],
    [["comparing", "いまの反復値"], ["pivot", "y=g(x)・水平移動"], ["settled", "不動点"]]),
  "fuzzy-logic-ai": meta([`体力${FUZZY_HEALTH}%`, `距離${FUZZY_DISTANCE}`, "重心法"],
    [0, 100, "入力値 / 逃げたい度合い"], [0, 1.05, "メンバーシップ度"],
    [["rules", "ルールの発火強度", 5, "ルール", 0, 1]],
    [["comparing", "頭打ち後の集合"], ["pivot", "統合した出力集合"], ["swapping", "体力:低い"], ["settled", "重心(最終出力)"]]),
  "golden-section-search": meta(["単峰関数", "区間[0,5]", "内点再利用"],
    [0, 5, "x"], [0, 8.5, "f(x)"],
    [["width", "区間の幅", GOLDEN_ITERS + 1, "反復", 0, 5]],
    [["comparing", "内点c"], ["pivot", "内点d・残す区間"], ["swapping", "捨てる区間"], ["settled", "最小点の近似"]]),
  "grasp-metaheuristic": meta([`容量${GRASP_CAPACITY}`, "RCL上位3件", `${GRASP_RESTARTS}回再スタート`, `シード${GRASP_SEED}`],
    [0, 11, "品物番号"], [0, 2.2, "価値/重み比"],
    [["best", "最良の総価値", GRASP_RESTARTS + 1, "再スタート", 0, 60]],
    [["comparing", "RCL候補"], ["settled", "選択した品物"], ["idle", "未選択の品物"]]),
  "importance-sampling-monte-carlo": meta(["P(X>3)推定", "q=N(3,1)", `シード${IS_SEED}`],
    [-3, 6, "x"], [0, 0.45, "確率密度"],
    [["est", "推定値", IS_BATCHES + 1, "バッチ", 0, 0.004]],
    [["comparing", "提案分布 q"], ["pivot", "目的分布 p"], ["settled", "稀な事象 x>3 の標本"], ["idle", "x≤3 の標本"]]),
  "iterated-local-search": meta(["摂動→山登り→受理判定", `シード${ILS_SEED}`],
    [0, 10, "x"], [-2.5, 5.5, "f(x)"],
    [["best", "最良の f(x)", ILS_ROUNDS + 1, "反復", -2.5, 5.5]], LAND_LEGEND),
  "late-acceptance-hill-climbing": meta([`履歴長 L=${LAHC_L}`, `${LAHC_ITERS}反復`, `シード${LAHC_SEED}`],
    [0, 10, "x"], [-2.5, 5.5, "f(x)"],
    [["score", "今の f(x) と比較相手", LAHC_ITERS + 1, "反復", -2.5, 5.5]], LAND_LEGEND),
  "m-estimator": meta(["Huber損失", "IRLS", "外れ値2点", `シード${MEST_SEED}`],
    [0, 9.6, "x"], [-2, 11, "y"],
    [["slope", "推定した傾き b", MEST_ITERS + 1, "反復", 0, 1.5]],
    [["comparing", "通常のデータ点"], ["pivot", "推定直線"], ["swapping", "重みの下がった外れ値"], ["settled", "最終推定"]]),
  "nelder-mead-simplex-method": meta(["1次元単体(2点)", "反射/拡大/収縮/縮小"],
    [-1, 6, "x"], [0, 11, "f(x)"],
    [["best", "単体の最良 f", NM_ITERS + 1, "反復", 0, 11]],
    [["comparing", "単体の辺・試した点"], ["pivot", "最良点"], ["swapping", "最悪点"], ["settled", "最終の最良点"]]),
  "ppo": meta([`ε=${PPO_EPS}`, `${PPO_EPOCHS}エポック再利用`, `シード${PPO_SEED}`],
    [0.3, 1.9, "確率比 r=π/π_old"], [-1.3, 1.3, "クリップ付き目的関数"],
    [["obj", "目的関数 L", PPO_EPOCHS + 1, "エポック", -0.5, 1], ["ratio", "平均確率比 r", PPO_EPOCHS + 1, "エポック", 0.4, 1.7]],
    [["comparing", "信頼区間[0.8,1.2]・左行動のr"], ["pivot", "右行動のr"], ["swapping", "A=−1の目的関数"], ["settled", "A=+1の目的関数・最終値"]]),
  "reinforce-algorithm": meta(["Criticなし", "収益G_tで更新", `シード${REINFORCE_SEED}`],
    [-0.4, 4.4, "状態 s"], [-0.1, 1.1, "π(右|s)"],
    [["ret", "収益 G₀", REINFORCE_EPISODES + 1, "エピソード", -1, 1.2], ["prob", "π(右|s=1)", REINFORCE_EPISODES + 1, "エピソード", 0, 1]],
    [["pivot", "π(右|s)・開始状態"], ["settled", "ゴール・学習後の状態"], ["idle", "軌跡の途中"]]),
  "sac-soft-actor-critic": meta([`温度 α=${SAC_ALPHA}`, "双子Critic", `シード${SAC_SEED}`],
    [-1.2, 1.2, "行動 a"], [-0.8, 2.6, "Q(a) / π(a)"],
    [["mu", "方策の平均 μ", SAC_ITERS + 1, "反復", -1, 1], ["ent", "エントロピー H(π)", SAC_ITERS + 1, "反復", -0.5, 1.5]],
    [["comparing", "Q₁・μ±σの帯"], ["pivot", "方策 π(a)・μ"], ["settled", "最適行動"], ["idle", "Q₂"]]),
  "shamir-secret-sharing": meta([`秘密${SHAMIR_SECRET}`, "k=3, n=5", `法 p=${SHAMIR_P}`],
    [0, 5.6, "x"], [0, 900, "f(x) mod p"],
    [["sum", "Σλᵢyᵢ mod p", 4, "共有", 0, SHAMIR_P]],
    [["comparing", "配布・復元に使う共有"], ["pivot", "多項式 f(x)"], ["settled", "秘密 f(0)"], ["idle", "その他の共有"]]),
  "trpo": meta([`KL制約 δ=${TRPO_DELTA}`, "自然勾配+直線探索"],
    [-1.2, 1.2, "ロジットのずれ d"], [-0.8, 1, "L(d) / KL"],
    [["obj", "代理目的 L", 4, "試行", -0.2, 0.8], ["kl", "KLダイバージェンス", 4, "試行", 0, 0.1]],
    [["pivot", "代理目的 L(d)"], ["swapping", "KL・制約違反の候補"], ["settled", "信頼領域・受理した候補"], ["comparing", "候補のKL"]]),
  "variable-neighborhood-search": meta([`近傍 k=1..${VNS_KMAX}`, "シェイキング+山登り", `シード${VNS_SEED}`],
    [0, 10, "x"], [-2.5, 5.5, "f(x)"],
    [["best", "最良の f(x)", VNS_ROUNDS + 1, "反復", -2.5, 5.5]], LAND_LEGEND),
};
