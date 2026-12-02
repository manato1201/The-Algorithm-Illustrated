import type { StateColorKey } from "./design-tokens";
import type { SearchFrame } from "./search-visualizers";

/**
 * 整列ネットワークなど「配列の中身を書き換えていく」アルゴリズムの可視化
 * (配列の棒グラフ+状態色の kind。SearchVisualizer が描画する)。
 * 棒は「並べ替え中の配列」「DPの表」など、アルゴリズムごとに意味が違う(説明文に書く)。
 * 色の意味: comparing=読んでいる・比べている要素 / pivot=いま注目・書き込む要素 / swapping=入れ替える・書き換える・除外する要素 / settled=確定
 */

type Highlight = Partial<Record<number, StateColorKey>>;

function frame(array: number[], highlight: Highlight, description: string): SearchFrame {
  return { array: [...array], highlight, description };
}

// ===========================================================================
// バイトニックソート: 入力に依らず比較する組が決まっている(8要素)
// ===========================================================================

export const BITONIC_INPUT = [6, 2, 7, 3, 8, 1, 5, 4];

/** 比較交換の段数。ブロック長 2,4,...,n の各段で、距離 k/2,...,1 の比較交換を行う。 */
export function bitonicStageCount(n: number): number {
  const log = Math.round(Math.log2(n));
  return (log * (log + 1)) / 2;
}

export function bitonicSortSteps(): SearchFrame[] {
  const a = [...BITONIC_INPUT];
  const n = a.length;
  const frames = [
    frame(
      a,
      {},
      `${n}要素のバイトニックソート。「どの2つを比べるか」は値に関係なく最初から決まっていて、同じ距離の比較交換は全部同時に実行できる(${bitonicStageCount(n)}段)`,
    ),
  ];
  let stage = 0;
  let compares = 0;
  for (let k = 2; k <= n; k *= 2) {
    for (let j = k / 2; j >= 1; j = Math.floor(j / 2)) {
      stage++;
      for (let i = 0; i < n; i++) {
        const l = i ^ j;
        if (l <= i) continue;
        const ascending = (i & k) === 0;
        const swap = ascending ? a[i] > a[l] : a[i] < a[l];
        compares++;
        if (swap) [a[i], a[l]] = [a[l], a[i]];
        frames.push(
          frame(
            a,
            { [i]: swap ? "swapping" : "comparing", [l]: swap ? "swapping" : "comparing" },
            `第${stage}段(ブロック長${k}・距離${j}): 位置${i}と${l}を${ascending ? "昇順" : "降順"}に比較交換 → ${swap ? "入れ替えた" : "そのまま"}`,
          ),
        );
      }
    }
  }
  const all: Highlight = {};
  a.forEach((_, i) => (all[i] = "settled"));
  frames.push(
    frame(
      a,
      all,
      `完了: ${stage}段・${compares}回の比較交換で整列。比較の組は入力に依らず固定なので、各段の${n / 2}組は並列に実行できる`,
    ),
  );
  return frames;
}

export const STRUCTURE_VISUALIZERS: Record<string, () => SearchFrame[]> = {
  "bitonic-sort": bitonicSortSteps,
};
