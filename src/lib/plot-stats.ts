import type { StateColorKey } from "./design-tokens.ts";
import { fmt, makeLcg } from "./figure-common.ts";
import { BANDIT_PROBS, BANDIT_ROUNDS, BANDIT_SEED } from "./estimate-visualizers.ts";
import { plotFrame, type PlotCurve, type PlotFrame, type PlotMarker, type PlotMeta, type PlotPoint, type PlotXY } from "./plot.ts";

/**
 * 関数のグラフの型(plot)のうち、確率・乱数の 3 件: トンプソンサンプリング・ウィルソンスコア区間・中点変位法。
 * 乱数は固定シードの LCG(figure-common.ts の makeLcg)。verify は同じ式を BigInt で別に書いて再現する。
 * ※ 相対importに拡張子(.ts)を付けているのは、Node の型除去実行(scripts/*.mjs)からも直接読めるようにするため。
 */

// ---------------------------------------------------------------------------
// トンプソンサンプリング: 3 本の腕(真の当たり確率は UCB1 のページと同じ)
// ---------------------------------------------------------------------------

/** Marsaglia–Tsang 法の Gamma(shape, 1) と、それを使った Beta(a, b) の標本。乱数は引数の一様乱数から。 */
export function makeBetaSampler(rng: () => number): (a: number, b: number) => number {
  const normal = () => Math.sqrt(-2 * Math.log(rng() + 1e-12)) * Math.cos(2 * Math.PI * rng());
  const gamma = (shape: number): number => {
    if (shape < 1) return gamma(shape + 1) * rng() ** (1 / shape);
    const d = shape - 1 / 3;
    const c = 1 / Math.sqrt(9 * d);
    for (;;) {
      const x = normal();
      const v = (1 + c * x) ** 3;
      if (v <= 0) continue;
      const u = rng();
      if (Math.log(u + 1e-300) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v;
    }
  };
  return (a, b) => {
    const x = gamma(a);
    return x / (x + gamma(b));
  };
}

/** ln Γ(z)(Lanczos 近似、g = 7)。 */
function logGamma(z: number): number {
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  const x = z - 1;
  let a = c[0];
  const t = x + 7.5;
  for (let i = 1; i < 9; i++) a += c[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

/** Beta(a, b) の確率密度(a, b ≥ 1)。 */
export function betaDensity(p: number, a: number, b: number): number {
  const lnB = logGamma(a) + logGamma(b) - logGamma(a + b);
  const left = a === 1 ? 0 : (a - 1) * Math.log(p);
  const right = b === 1 ? 0 : (b - 1) * Math.log(1 - p);
  return Math.exp(left + right - lnB);
}

export const THOMPSON_SEED = BANDIT_SEED + 100;
const THOMPSON_SAMPLES = 120;

export type ThompsonRound = { round: number; alpha: number[]; beta: number[]; samples: number[]; arm: number; reward: number };
export type ThompsonRun = { frames: PlotFrame[]; rounds: ThompsonRound[]; alpha: number[]; beta: number[] };

/** 乱数の使い方: ラウンドごとに (1) 腕 1・2・3 の Beta 標本 (2) 当たりの判定 の順に引く。alpha/beta は引く前の値。 */
export function thompsonRounds(): ThompsonRound[] {
  const k = BANDIT_PROBS.length;
  const rng = makeLcg(THOMPSON_SEED);
  const sample = makeBetaSampler(rng);
  const alpha = Array<number>(k).fill(1);
  const beta = Array<number>(k).fill(1);
  const rounds: ThompsonRound[] = [];
  for (let t = 1; t <= BANDIT_ROUNDS; t++) {
    const samples = alpha.map((a, i) => sample(a, beta[i]));
    const arm = samples.indexOf(Math.max(...samples));
    const reward = rng() < BANDIT_PROBS[arm] ? 1 : 0;
    rounds.push({ round: t, alpha: [...alpha], beta: [...beta], samples, arm, reward });
    alpha[arm] += reward;
    beta[arm] += 1 - reward;
  }
  return rounds;
}

const densityCurve = (i: number, a: number, b: number, state: StateColorKey): PlotCurve => ({
  id: `arm${i}`,
  label: `腕${i + 1}`,
  state,
  points: Array.from({ length: THOMPSON_SAMPLES + 1 }, (_, j) => {
    const p = j / THOMPSON_SAMPLES;
    return [p, betaDensity(p, a, b)] as PlotXY;
  }),
});

export function thompsonRun(): ThompsonRun {
  const rounds = thompsonRounds();
  const k = BANDIT_PROBS.length;
  const alpha = Array<number>(k).fill(1);
  const beta = Array<number>(k).fill(1);
  const bestP = Math.max(...BANDIT_PROBS);
  const cumulative = [0];
  for (const r of rounds) cumulative.push(cumulative[cumulative.length - 1] + r.reward);
  const panel = (t: number) => ({
    id: "reward",
    current: t,
    series: [
      { id: "sum", label: "当たりの累計", state: "pivot" as StateColorKey, values: cumulative.map((v, i) => (i <= t ? v : null)) },
      { id: "ideal", label: `最良の腕(${bestP})だけを引いた期待値`, state: "idle" as StateColorKey, values: cumulative.map((_, i) => (i <= t ? bestP * i : null)) },
    ],
  });
  const betaText = (a: number[], b: number[]) => a.map((v, i) => `腕${i + 1} Beta(${v}, ${b[i]})`).join("・");

  const frames: PlotFrame[] = [
    plotFrame({
      description: `当たり確率の分からない ${k} 本の腕を ${BANDIT_ROUNDS} 回引く。各腕の当たり確率 p の見込みを Beta(α, β)(α = 1 + 当たり、β = 1 + はずれ)の分布で持つ。最初はどれも Beta(1, 1) = 平らな分布で、3 本の曲線が重なっている`,
      curves: alpha.map((a, i) => densityCurve(i, a, beta[i], "comparing")),
      panels: [panel(0)],
      readout: [
        { label: "各腕の分布", value: betaText(alpha, beta) },
        { label: "ラウンド", value: `0 / ${BANDIT_ROUNDS}` },
        { label: "当たりの累計", value: "0" },
      ],
    }),
  ];

  for (const r of rounds) {
    const curves = r.alpha.map((a, i) => densityCurve(i, a, r.beta[i], i === r.arm ? "pivot" : "comparing"));
    const points: PlotPoint[] = r.samples.map((s, i) => ({ id: `s${i}`, x: s, y: betaDensity(s, r.alpha[i], r.beta[i]), state: i === r.arm ? "pivot" : "comparing", label: `腕${i + 1}` }));
    const a2 = r.alpha[r.arm] + r.reward;
    const b2 = r.beta[r.arm] + 1 - r.reward;
    frames.push(
      plotFrame({
        description: `ラウンド${r.round}: 各腕の分布から 1 つずつ引く → ${r.samples.map((s, i) => `腕${i + 1} ${fmt(s, 3)}`).join("・")}。最大の腕${r.arm + 1}を引いて${r.reward ? "当たり" : "はずれ"} → 腕${r.arm + 1}は Beta(${r.alpha[r.arm]}, ${r.beta[r.arm]}) から Beta(${a2}, ${b2}) へ`,
        curves,
        points,
        markers: [{ id: "chosen", x: r.samples[r.arm], state: "pivot", label: `腕${r.arm + 1}を引く` }],
        panels: [panel(r.round)],
        readout: [
          { label: "引いた前の分布", value: betaText(r.alpha, r.beta) },
          { label: "選んだ腕", value: `腕${r.arm + 1}(標本 ${fmt(r.samples[r.arm], 3)})` },
          { label: "結果", value: r.reward ? "当たり(α + 1)" : "はずれ(β + 1)" },
        ],
      }),
    );
    alpha[r.arm] = a2;
    beta[r.arm] = b2;
  }

  const pulls = BANDIT_PROBS.map((_, i) => rounds.filter((r) => r.arm === i).length);
  const means = alpha.map((a, i) => a / (a + beta[i]));
  const trueMarkers: PlotMarker[] = BANDIT_PROBS.map((p, i) => ({ id: `true${i}`, x: p, state: "idle", label: `腕${i + 1} 真 ${p}` }));
  frames.push(
    plotFrame({
      description: `${BANDIT_ROUNDS} 回で終了。引いた回数は ${pulls.map((c, i) => `腕${i + 1} ${c} 回`).join("・")}、当たりは計 ${cumulative[cumulative.length - 1]} 回。よく引いた腕ほど分布が細く尖る(山の位置が真の確率(点線)からずれるのは、${BANDIT_ROUNDS} 回ぶんの標本のばらつき)。あまり引かない腕は幅が広いまま残る`,
      curves: alpha.map((a, i) => densityCurve(i, a, beta[i], "settled")),
      points: means.map((m, i) => ({ id: `m${i}`, x: m, y: betaDensity(m, alpha[i], beta[i]), state: "settled" as StateColorKey, label: `腕${i + 1}` })),
      markers: trueMarkers,
      panels: [panel(BANDIT_ROUNDS)],
      readout: [
        { label: "最後の分布", value: betaText(alpha, beta) },
        { label: "事後平均", value: means.map((m) => fmt(m, 3)).join(" / ") },
        { label: "引いた回数", value: pulls.join(" / ") },
      ],
    }),
  );
  return { frames, rounds, alpha, beta };
}

/** 全フレームの密度の最大(縦軸を固定するため)。 */
function thompsonYMax(): number {
  const rounds = thompsonRounds();
  const last = rounds[rounds.length - 1];
  const a = [...last.alpha];
  const b = [...last.beta];
  a[last.arm] += last.reward;
  b[last.arm] += 1 - last.reward;
  let max = 1;
  for (const [aa, bb] of [...rounds.flatMap((r) => r.alpha.map((x, i) => [x, r.beta[i]])), ...a.map((x, i) => [x, b[i]])]) {
    const mode = aa + bb > 2 ? (aa - 1) / (aa + bb - 2) : 0.5;
    max = Math.max(max, betaDensity(mode, aa, bb));
  }
  return Math.ceil(max + 0.5);
}

// ---------------------------------------------------------------------------
// ウィルソンスコア区間: 試行を 1 回ずつ足しながら、95% 区間 [下限, 上限] を描く
// ---------------------------------------------------------------------------

export const WILSON_Z = 1.96;
export const WILSON_TRIALS = 40;
export const WILSON_TRUE_P = 0.7;
export const WILSON_SEED = 11;

/** ウィルソンスコア区間 [下限, 上限](n = 0 のときは何も分からないので [0, 1])。 */
export function wilsonInterval(positive: number, total: number, z = WILSON_Z): [number, number] {
  if (total === 0) return [0, 1];
  const p = positive / total;
  const denom = 1 + (z * z) / total;
  const center = p + (z * z) / (2 * total);
  const margin = z * Math.sqrt((p * (1 - p)) / total + (z * z) / (4 * total * total));
  return [(center - margin) / denom, (center + margin) / denom];
}

/** 固定シードで作った 0/1 の試行の列(真の成功率 WILSON_TRUE_P。アルゴリズムは知らない)。 */
export function wilsonTrials(): number[] {
  const rng = makeLcg(WILSON_SEED);
  return Array.from({ length: WILSON_TRIALS }, () => (rng() < WILSON_TRUE_P ? 1 : 0));
}

export type WilsonRun = { frames: PlotFrame[]; trials: number[]; intervals: [number, number][]; ratios: number[] };

export function wilsonRun(): WilsonRun {
  const trials = wilsonTrials();
  const successes = [0];
  for (const t of trials) successes.push(successes[successes.length - 1] + t);
  const intervals = successes.map((k, n) => wilsonInterval(k, n));
  const ratios = successes.map((k, n) => (n === 0 ? Number.NaN : k / n));
  const widths = intervals.map(([lo, hi]) => hi - lo);
  const panel = (n: number) => ({
    id: "width",
    current: n,
    series: [{ id: "w", label: "上限 − 下限", state: "comparing" as StateColorKey, values: widths.map((w, i) => (i <= n ? w : null)) }],
  });
  const ribbon = (n: number, state: StateColorKey) => ({ id: "ci", points: intervals.slice(0, n + 1).map(([lo, hi], i) => [i, lo, hi] as const), state, label: "95% 区間" });
  const ratioCurve = (n: number, state: StateColorKey): PlotCurve[] =>
    n >= 2 ? [{ id: "ratio", label: "観測した割合", points: ratios.slice(1, n + 1).map((r, i) => [i + 1, r] as PlotXY), state }] : [];

  const frames: PlotFrame[] = [
    plotFrame({
      description: `成功・失敗の試行を 1 回ずつ足しながら、成功率の 95% 区間(z = ${WILSON_Z})を描く。0 回では何も分からないので区間は [0, 1] 全体`,
      points: [
        { id: "hi", x: 0, y: 1, state: "comparing", label: "上限 1" },
        { id: "lo", x: 0, y: 0, state: "swapping", label: "下限 0" },
      ],
      segments: [{ id: "ci0", from: [0, 0], to: [0, 1], state: "comparing" }],
      panels: [panel(0)],
      readout: [
        { label: "試行 n", value: "0" },
        { label: "区間", value: "[0, 1]" },
        { label: "幅", value: "1" },
      ],
    }),
  ];

  for (let n = 1; n <= WILSON_TRIALS; n++) {
    const k = successes[n];
    const [lo, hi] = intervals[n];
    const p = ratios[n];
    frames.push(
      plotFrame({
        description: `${n} 回目: ${trials[n - 1] ? "成功" : "失敗"} → 成功 ${k}/${n} = ${fmt(p, 3)}。区間 [${fmt(lo, 3)}, ${fmt(hi, 3)}](幅 ${fmt(hi - lo, 3)})。割合を 0.5 の側へ少し寄せてから幅を取るので、${k === n ? "全部成功でも上限は 1 より下がらず、下限は大きく割り引かれる" : k === 0 ? "全部失敗でも下限は 0 のまま、上限は 0 より上に残る" : "区間の中に観測した割合が入る"}`,
        ribbons: [ribbon(n, "comparing")],
        curves: ratioCurve(n, "pivot"),
        points: [
          { id: "hi", x: n, y: hi, state: "comparing", label: "上限" },
          { id: "p", x: n, y: p, state: "pivot", label: "割合" },
          { id: "lo", x: n, y: lo, state: "swapping", label: "下限" },
        ],
        panels: [panel(n)],
        readout: [
          { label: "成功 / 試行", value: `${k} / ${n}` },
          { label: "観測した割合", value: fmt(p, 4) },
          { label: "95% 区間", value: `[${fmt(lo, 4)}, ${fmt(hi, 4)}]` },
        ],
      }),
    );
  }

  const n = WILSON_TRIALS;
  const [lo, hi] = intervals[n];
  frames.push(
    plotFrame({
      description: `${n} 回で成功 ${successes[n]} 回(${fmt(ratios[n], 3)})。区間は [${fmt(lo, 3)}, ${fmt(hi, 3)}] まで狭まった(幅はおよそ 1/√n で縮む)。ランキングでは下限 ${fmt(lo, 3)} を使い、試行の少ない項目を割り引く。この列を作った真の成功率 ${WILSON_TRUE_P} も区間に入っている`,
      ribbons: [ribbon(n, "settled")],
      curves: ratioCurve(n, "settled"),
      points: [
        { id: "hi", x: n, y: hi, state: "settled", label: "上限" },
        { id: "lo", x: n, y: lo, state: "settled", label: "下限" },
      ],
      panels: [panel(n)],
      readout: [
        { label: "成功 / 試行", value: `${successes[n]} / ${n}` },
        { label: "下限(順位に使う)", value: fmt(lo, 4) },
        { label: "上限", value: fmt(hi, 4) },
      ],
    }),
  );
  return { frames, trials, intervals, ratios };
}

// ---------------------------------------------------------------------------
// 中点変位法(1 次元): 段階ごとに中点を「両端の平均 + 乱数のずれ」で決め、ずれの幅を半分にする
// ---------------------------------------------------------------------------

export const MIDPOINT_LEVELS = 4;
export const MIDPOINT_SIZE = 2 ** MIDPOINT_LEVELS + 1;
export const MIDPOINT_ENDS: readonly [number, number] = [40, 60];
export const MIDPOINT_AMPLITUDE = 40;
export const MIDPOINT_SEED = 5;

export type MidpointLevel = { level: number; amplitude: number; mids: { left: number; mid: number; right: number; average: number; shift: number }[]; heights: (number | null)[] };

/** 段階ごとの中点(左から順に乱数を 1 つずつ使う)と、その段階を終えた高さ(まだ決まらない点は null)。 */
export function midpointLevels(): MidpointLevel[] {
  const rng = makeLcg(MIDPOINT_SEED);
  const heights: (number | null)[] = Array(MIDPOINT_SIZE).fill(null);
  heights[0] = MIDPOINT_ENDS[0];
  heights[MIDPOINT_SIZE - 1] = MIDPOINT_ENDS[1];
  const levels: MidpointLevel[] = [];
  for (let level = 1, span = MIDPOINT_SIZE - 1; span >= 2; level++, span /= 2) {
    const amplitude = MIDPOINT_AMPLITUDE / 2 ** (level - 1);
    const mids = [];
    for (let left = 0; left + span < MIDPOINT_SIZE; left += span) {
      const right = left + span;
      const mid = left + span / 2;
      const average = ((heights[left] as number) + (heights[right] as number)) / 2;
      const shift = (rng() * 2 - 1) * amplitude;
      heights[mid] = average + shift;
      mids.push({ left, mid, right, average, shift });
    }
    levels.push({ level, amplitude, mids, heights: [...heights] });
  }
  return levels;
}

export type MidpointRun = { frames: PlotFrame[]; levels: MidpointLevel[] };

export function midpointRun(): MidpointRun {
  const levels = midpointLevels();
  const known = (h: (number | null)[]): PlotXY[] => h.flatMap((v, i) => (v === null ? [] : [[i, v] as PlotXY]));
  const initial: (number | null)[] = Array(MIDPOINT_SIZE).fill(null);
  initial[0] = MIDPOINT_ENDS[0];
  initial[MIDPOINT_SIZE - 1] = MIDPOINT_ENDS[1];
  const pointsOf = (h: (number | null)[], state: StateColorKey): PlotPoint[] => known(h).map(([x, y]) => ({ id: `h${x}`, x, y, state }));

  const frames: PlotFrame[] = [
    plotFrame({
      description: `両端の高さ(${MIDPOINT_ENDS[0]} と ${MIDPOINT_ENDS[1]})だけが決まっている。段階ごとに、区間の中点を「両端の平均 + ずれ」で決める。ずれの幅は ±${MIDPOINT_AMPLITUDE} から段階ごとに半分にする`,
      curves: [{ id: "terrain", label: "地形", points: known(initial) }],
      points: [
        { id: "h0", x: 0, y: MIDPOINT_ENDS[0], state: "settled", label: "左端" },
        { id: `h${MIDPOINT_SIZE - 1}`, x: MIDPOINT_SIZE - 1, y: MIDPOINT_ENDS[1], state: "settled", label: "右端" },
      ],
      readout: [
        { label: "点の数", value: "2" },
        { label: "最初のずれの幅", value: `±${MIDPOINT_AMPLITUDE}` },
        { label: "シード", value: String(MIDPOINT_SEED) },
      ],
    }),
  ];

  let prev = initial;
  for (const L of levels) {
    const count = known(L.heights).length;
    frames.push(
      plotFrame({
        description: `段階${L.level}: ${L.mids.length} 個の区間の中点(点 ${L.mids.map((m) => m.mid).join("・")})に、まず両端の平均を置く。ここから ±${fmt(L.amplitude, 3)} 以内でずらす`,
        curves: [{ id: "terrain", label: "地形", points: known(prev) }],
        points: [...pointsOf(prev, "idle"), ...L.mids.map((m) => ({ id: `h${m.mid}`, x: m.mid, y: m.average, state: "comparing" as StateColorKey, label: L.mids.length <= 2 ? "平均" : undefined }))],
        readout: [
          { label: "段階", value: `${L.level} / ${MIDPOINT_LEVELS}` },
          { label: "ずれの幅", value: `±${fmt(L.amplitude, 3)}` },
          { label: "平均", value: L.mids.map((m) => fmt(m.average, 3)).join(", ") },
        ],
      }),
    );
    frames.push(
      plotFrame({
        description: `段階${L.level}: 乱数で ${L.mids.map((m) => `${m.shift >= 0 ? "+" : ""}${fmt(m.shift, 3)}`).join("・")} ずらして中点を決める。点は ${count} 個(2^${L.level} + 1)になった。前の段階の形は点線で残す`,
        curves: [
          { id: "prev", label: "前の段階", points: known(prev), tone: "faint" },
          { id: "terrain", label: "地形", points: known(L.heights) },
        ],
        points: [...pointsOf(prev, "idle"), ...L.mids.map((m) => ({ id: `h${m.mid}`, x: m.mid, y: L.heights[m.mid] as number, state: "pivot" as StateColorKey, label: L.mids.length <= 2 ? "新しい点" : undefined }))],
        segments: L.mids.map((m) => ({ id: `s${m.mid}`, from: [m.mid, m.average] as const, to: [m.mid, L.heights[m.mid] as number] as const, state: "comparing" as StateColorKey, dashed: true })),
        readout: [
          { label: "点の数", value: String(count) },
          { label: "ずれ", value: L.mids.map((m) => fmt(m.shift, 3)).join(", ") },
          { label: "ずれの幅", value: `±${fmt(L.amplitude, 3)}` },
        ],
      }),
    );
    prev = L.heights;
  }

  const final = levels[levels.length - 1].heights as number[];
  frames.push(
    plotFrame({
      description: `${MIDPOINT_LEVELS} 段階で ${MIDPOINT_SIZE} 点(2^${MIDPOINT_LEVELS} + 1)の地形ができた。両端は最初の ${MIDPOINT_ENDS.join(" と ")} のまま。段階が進むほどずれの幅が半分になり、大きな起伏の上に細かい凹凸が乗る`,
      curves: [{ id: "terrain", label: "地形", points: known(final), state: "settled" }],
      points: pointsOf(final, "settled"),
      readout: [
        { label: "点の数", value: String(MIDPOINT_SIZE) },
        { label: "最高 / 最低", value: `${fmt(Math.max(...final), 4)} / ${fmt(Math.min(...final), 4)}` },
        { label: "両端", value: `${final[0]} / ${final[MIDPOINT_SIZE - 1]}` },
      ],
    }),
  );
  return { frames, levels };
}

// ---------------------------------------------------------------------------

export const STATS_PLOTS: Record<string, () => PlotFrame[]> = {
  "thompson-sampling": () => thompsonRun().frames,
  "wilson-score-interval": () => wilsonRun().frames,
  "midpoint-displacement": () => midpointRun().frames,
};

export const STATS_PLOT_META: Record<string, PlotMeta> = {
  "thompson-sampling": {
    chips: [`真の確率 ${BANDIT_PROBS.join("・")}(UCB1 と同じ。アルゴリズムは知らない)`, `${BANDIT_ROUNDS} 回`, "最初は Beta(1, 1)", `シード ${THOMPSON_SEED}`],
    x: { min: 0, max: 1, label: "当たり確率 p" },
    y: { min: 0, max: thompsonYMax(), label: "確率密度" },
    panels: [{ id: "reward", title: "当たりの累計", count: BANDIT_ROUNDS + 1, xLabel: "ラウンド", y: { min: 0, max: Math.ceil(Math.max(...BANDIT_PROBS) * BANDIT_ROUNDS), label: "回" } }],
    legend: [
      { key: "idle", label: "真の確率(最後に表示)・理想の累計" },
      { key: "comparing", label: "選ばれなかった腕の分布と標本" },
      { key: "pivot", label: "標本が最大で、引いた腕" },
      { key: "settled", label: "最後の分布" },
    ],
  },
  "wilson-score-interval": {
    chips: [`z = ${WILSON_Z}(95%)`, `${WILSON_TRIALS} 回の試行`, `真の成功率 ${WILSON_TRUE_P}(固定シード ${WILSON_SEED} の模擬データ)`],
    x: { min: 0, max: WILSON_TRIALS, label: "試行の数 n" },
    y: { min: 0, max: 1, label: "成功率" },
    panels: [{ id: "width", title: "区間の幅(上限 − 下限)", count: WILSON_TRIALS + 1, xLabel: "n", y: { min: 0, max: 1, label: "幅" } }],
    legend: [
      { key: "comparing", label: "95% 区間の帯・上限" },
      { key: "pivot", label: "観測した割合" },
      { key: "swapping", label: "下限(順位に使う値)" },
      { key: "settled", label: "最後の区間" },
    ],
  },
  "midpoint-displacement": {
    chips: [`${MIDPOINT_SIZE} 点(${MIDPOINT_LEVELS} 段階)`, `両端 ${MIDPOINT_ENDS.join("・")}`, `ずれ ±${MIDPOINT_AMPLITUDE} から半分ずつ`, `シード ${MIDPOINT_SEED}`],
    x: { min: 0, max: MIDPOINT_SIZE - 1, label: "点の番号" },
    y: { min: 0, max: 100, label: "高さ" },
    panels: [],
    legend: [
      { key: "idle", label: "前の段階までに決まった点" },
      { key: "comparing", label: "両端の平均・ずらす量" },
      { key: "pivot", label: "この段階で決めた点" },
      { key: "settled", label: "両端・完成した地形" },
    ],
  },
};
