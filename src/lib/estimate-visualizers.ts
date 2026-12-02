import type { StateColorKey } from "./design-tokens";
import type { SearchFrame } from "./search-visualizers";

/**
 * 「値を1つずつ計算・推定していく」アルゴリズムの可視化(配列の棒グラフ+状態色の kind。SearchVisualizer が描画する)。
 * 棒は「Grundy数」「各腕の推定値」など、アルゴリズムごとに意味が違う(説明文に書く)。
 * 色の意味: comparing=計算に使った値・候補 / pivot=いま計算している対象 / swapping=退けられた・減った値 / settled=確定した結果
 * 乱数を使うものは、固定シードの簡易な線形合同法で作る(決定的)。
 */

type Highlight = Partial<Record<number, StateColorKey>>;

function frame(array: number[], highlight: Highlight, description: string): SearchFrame {
  return { array: [...array], highlight, description };
}

/** 固定シードの擬似乱数(0以上1未満)。 */
export function makeRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// ===========================================================================
// スプレイグ・グランディ: 一度に 1・3・4 個取れる石取りの Grundy 数
// ===========================================================================

export const GRUNDY_MOVES = [1, 3, 4];
export const GRUNDY_MAX = 20;

export function mex(values: Iterable<number>): number {
  const set = new Set(values);
  let m = 0;
  while (set.has(m)) m++;
  return m;
}

export function spragueGrundySteps(): SearchFrame[] {
  const g = Array<number>(GRUNDY_MAX + 1).fill(0);
  const done: Highlight = {};
  const frames = [
    frame(
      g,
      {},
      `一度に ${GRUNDY_MOVES.join("・")} 個のどれかを取る石取り(取れなくなった方が負け)。石が n 個の局面の Grundy 数 g(n) を、n=0 から順に「行ける先の g の集合に含まれない最小の非負整数(mex)」として求める。棒は g(n)`,
    ),
  ];
  g[0] = 0;
  done[0] = "settled";
  frames.push(frame(g, { ...done }, "n=0: 動ける手がない(行ける先が空)ので mex{} = 0。手番の者の負け"));
  for (let n = 1; n <= GRUNDY_MAX; n++) {
    const targets = GRUNDY_MOVES.filter((m) => n >= m).map((m) => n - m);
    const values = targets.map((t) => g[t]);
    const highlight: Highlight = { ...done, [n]: "pivot" };
    for (const t of targets) highlight[t] = "comparing";
    g[n] = mex(values);
    frames.push(
      frame(
        g,
        highlight,
        `n=${n}: 行ける先は ${targets.map((t) => `${t}(g=${g[t]})`).join("・")} → g の集合 {${[...new Set(values)].sort((a, b) => a - b).join(",")}} に含まれない最小の数 = ${g[n]}`,
      ),
    );
    done[n] = "settled";
  }
  const losing = g.map((v, n) => (v === 0 ? n : -1)).filter((n) => n >= 0);
  const all: Highlight = {};
  g.forEach((_, n) => (all[n] = "settled"));
  frames.push(
    frame(
      g,
      all,
      `完了: g(n)=0 の n(${losing.join("・")})が手番の者の負け。g は周期7で繰り返している。複数の山を同時に進めるなら、各山の g を XOR して 0 なら負け`,
    ),
  );
  return frames;
}

// ===========================================================================
// UCB1(多腕バンディット): 棒=各腕のUCBスコア = 平均 + √(2·ln n / 回数)。最大の腕を引く
// ===========================================================================

export const BANDIT_PROBS = [0.3, 0.5, 0.7];
export const BANDIT_ROUNDS = 40;
export const BANDIT_SEED = 3;

export type BanditHistory = { arm: number; reward: number }[];
export type BanditRun = { frames: SearchFrame[]; history: BanditHistory };

export function ucb1Run(): BanditRun {
  const k = BANDIT_PROBS.length;
  const rng = makeRng(BANDIT_SEED);
  const counts = Array<number>(k).fill(0);
  const means = Array<number>(k).fill(0);
  const history: BanditHistory = [];
  const frames = [
    frame(
      Array<number>(k).fill(0),
      {},
      `当たり確率が分からない3つの腕(真の確率は ${BANDIT_PROBS.join("・")}。アルゴリズムは知らない)を ${BANDIT_ROUNDS} 回引く。各腕の「平均 + √(2·ln n / 回数)」(UCBスコア)が最大の腕を選ぶ。回数が少ない腕ほど上積みが大きく、自然に試される。棒は引く前のUCBスコア`,
    ),
  ];
  for (let t = 1; t <= BANDIT_ROUNDS; t++) {
    let arm: number;
    let scores: number[];
    let description: string;
    if (t <= k) {
      arm = t - 1;
      scores = Array<number>(k).fill(0);
      description = `ラウンド${t}: まだ引いていない腕${arm + 1}を先に1回引く(回数0ではスコアが定義できないため)`;
    } else {
      scores = means.map((m, i) => m + Math.sqrt((2 * Math.log(t)) / counts[i]));
      arm = scores.indexOf(Math.max(...scores));
      description = `ラウンド${t}: UCBスコア ${scores.map((s) => s.toFixed(2)).join(" / ")} → 最大の腕${arm + 1}を引く`;
    }
    const highlight: Highlight = {};
    scores.forEach((_, i) => (highlight[i] = i === arm ? "pivot" : "comparing"));
    const reward = rng() < BANDIT_PROBS[arm] ? 1 : 0;
    counts[arm]++;
    means[arm] += (reward - means[arm]) / counts[arm];
    history.push({ arm, reward });
    frames.push(
      frame(scores, highlight, `${description}。報酬 ${reward} → 腕${arm + 1}の平均は ${means[arm].toFixed(2)}(${counts[arm]}回)`),
    );
  }
  const all: Highlight = {};
  means.forEach((_, i) => (all[i] = "settled"));
  frames.push(
    frame(
      means,
      all,
      `完了: 引いた回数は 腕1=${counts[0]}・腕2=${counts[1]}・腕3=${counts[2]}。棒は各腕の平均報酬の推定値(真の確率 ${BANDIT_PROBS.join("・")})。当たりやすい腕に集中しつつ、他の腕も忘れずに試している`,
    ),
  );
  return { frames, history };
}

export const ucb1Steps = (): SearchFrame[] => ucb1Run().frames;

export const ESTIMATE_VISUALIZERS: Record<string, () => SearchFrame[]> = {
  "sprague-grundy-nim": spragueGrundySteps,
  "ucb1-bandit": ucb1Steps,
};
