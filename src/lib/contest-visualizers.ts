import type { StateColorKey } from "./design-tokens";
import type { SearchFrame } from "./search-visualizers";

/**
 * 競技プログラミングの定番テクニックの可視化(配列の棒グラフ+状態色の kind。SearchVisualizer が描画する)。
 * 棒は「差分配列」「並べ替え中の配列」など、アルゴリズムごとに意味が違う。
 * 色の意味: pivot=いま書き換える・注目する要素 / comparing=読んでいる要素・進行中 / swapping=引く・入れ替える・使い切る / settled=確定
 */

type Highlight = Partial<Record<number, StateColorKey>>;

function frame(
  array: number[],
  highlight: Highlight,
  description: string,
): SearchFrame {
  return { array: [...array], highlight, description };
}

// ===========================================================================
// いもす法: 区間への加算を、差分の2点更新+最後の累積和でまとめて処理する
// ===========================================================================

export const IMOS_N = 12;
/** 加算する区間 [l, r](両端を含む)。それぞれ +1。 */
export const IMOS_RANGES: [number, number][] = [
  [1, 5],
  [3, 8],
  [4, 10],
  [7, 11],
];

export function imosMethodSteps(): SearchFrame[] {
  const diff = Array<number>(IMOS_N + 1).fill(0);
  const frames = [
    frame(
      diff,
      {},
      `${IMOS_N}マスに、区間 ${IMOS_RANGES.map(([l, r]) => `[${l}, ${r}]`).join("・")} をそれぞれ +1 する。1マスずつ足さず、差分配列の2点(始点に+1・終点の次に−1)だけを書き換える`,
    ),
  ];
  for (const [l, r] of IMOS_RANGES) {
    diff[l] += 1;
    diff[r + 1] -= 1;
    frames.push(
      frame(
        diff,
        { [l]: "pivot", [r + 1]: "swapping" },
        `区間 [${l}, ${r}]: diff[${l}] に +1、diff[${r + 1}] に −1。区間の中のマスは触らない`,
      ),
    );
  }
  const settled: Highlight = {};
  for (let i = 1; i <= IMOS_N - 1; i++) {
    diff[i] += diff[i - 1];
    settled[i - 1] = "settled";
    frames.push(
      frame(
        diff,
        { ...settled, [i]: "pivot", [i - 1]: "comparing" },
        `累積和: マス${i} に 直前の値を足して ${diff[i]}(マス${i}を覆う区間の数)`,
      ),
    );
  }
  settled[IMOS_N - 1] = "settled";
  frames.push(
    frame(
      diff,
      { ...settled },
      `完了: 各マスの値が、そのマスを覆う区間の数。区間が ${IMOS_RANGES.length} つでも、書き換えは各区間につき2回+累積和1周で済む(O(N + 区間数))。右端の余分な要素は終点の次の番兵`,
    ),
  );
  return frames;
}

// ===========================================================================
// Fisher-Yates シャッフル: 末尾から、残りの範囲のランダムな位置と入れ替える
// ===========================================================================

export const FISHER_YATES_SIZE = 10;
export const FISHER_YATES_SEED = 77;

function lcg(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** 選択列 choices[k](i = n−1−k のときの j、0 ≤ j ≤ i)を使って、配列を並べ替える。 */
export function fisherYatesWith(
  array: readonly number[],
  choices: readonly number[],
): number[] {
  const a = [...array];
  for (let i = a.length - 1, k = 0; i >= 1; i--, k++) {
    const j = choices[k];
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function fisherYatesChoices(): number[] {
  const rng = lcg(FISHER_YATES_SEED);
  const choices: number[] = [];
  for (let i = FISHER_YATES_SIZE - 1; i >= 1; i--)
    choices.push(Math.floor(rng() * (i + 1)));
  return choices;
}

export function fisherYatesShuffleSteps(): SearchFrame[] {
  const a = Array.from({ length: FISHER_YATES_SIZE }, (_, i) => i + 1);
  const choices = fisherYatesChoices();
  const frames = [
    frame(
      a,
      {},
      `1〜${FISHER_YATES_SIZE}の並びを、末尾 i から順に「0〜i のランダムな位置 j」と入れ替えて混ぜる。入れ替えた末尾は、もう動かさない`,
    ),
  ];
  const settled: Highlight = {};
  for (let i = a.length - 1, k = 0; i >= 1; i--, k++) {
    const j = choices[k];
    frames.push(
      frame(
        a,
        { ...settled, [i]: "pivot", [j]: i === j ? "pivot" : "comparing" },
        `i=${i}: 0〜${i} から j=${j} を選ぶ${i === j ? "(自分自身。そのまま)" : `。a[${i}]=${a[i]} と a[${j}]=${a[j]} を入れ替える`}`,
      ),
    );
    [a[i], a[j]] = [a[j], a[i]];
    settled[i] = "settled";
    if (i !== j)
      frames.push(
        frame(
          a,
          { ...settled, [j]: "swapping" },
          `a[${i}] は ${a[i]} に確定。a[${j}] には ${a[j]} が来た`,
        ),
      );
  }
  settled[0] = "settled";
  frames.push(
    frame(
      a,
      { ...settled },
      `完了: ${a.join(" ")}。選び方は 10×9×…×2 = ${choices.reduce((p, _, k) => p * (FISHER_YATES_SIZE - k), 1)} 通りで、どの並びもちょうど1通りずつ対応するので、一様に混ざる(各並びが同じ確率)`,
    ),
  );
  return frames;
}

export const CONTEST_VISUALIZERS: Record<string, () => SearchFrame[]> = {
  "imos-method": imosMethodSteps,
  "fisher-yates-shuffle": fisherYatesShuffleSteps,
};
