import { $, Heat, type Card, type int } from "../kit.ts";

function findPeak2D(g: int[][]): int[] {
  let lo = 0, hi = g[0].length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    let top = 0;
    for (let r = 1; r < g.length; r++) {
      if (g[r][mid] > g[top][mid]) top = r;
    }
    $(`${mid} 列で最も高いのは ${top} 行の ${g[top][mid]}。`, Heat("高さ", g, { c: g.map((_, r) => [r, mid]), s: [[top, mid]] }), { 列の範囲: `${lo}〜${hi}` });
    const left = mid > 0 ? g[top][mid - 1] : -1, right = mid + 1 < g[0].length ? g[top][mid + 1] : -1;
    if (g[top][mid] > left && g[top][mid] > right) {
      $(`左右のどちらより高いので、ここが山。`, Heat("高さ", g, { d: [[top, mid]] }));
      return [top, mid];
    }
    $(`${left > g[top][mid] ? "左" : "右"}の隣が高い。そちらの半分に山がある。`, Heat("高さ", g, { p: [[top, left > g[top][mid] ? mid - 1 : mid + 1]] }));
    if (left > g[top][mid]) hi = mid - 1;
    else lo = mid + 1;
  }
  return [-1, -1];
}

export const card: Card = {
  id: "peak-finding-2d",
  name: "2 次元のピーク探索",
  category: "探索",
  sub: "配列探索",
  cost: "O(行 · log 列)",
  summary: "格子の中から、上下左右のどれよりも高い場所を 1 つ見つける。",
  about: [
    "1 次元の山さがしを格子に広げたもの。真ん中の列の中で最も高い場所を選び、左右の隣が高ければそちらの半分に山がある。列の最大を選ぶことが大事で、列の中の山を選ぶだけでは正しくない。",
  ],
  steps: [
    "真ん中の列で、最も高い行を選ぶ",
    "左右の隣と比べ、高い方の半分へ進む",
    "どちらより高ければ、そこが山",
  ],
  traits: [
    "計算量: 列を半分にするのが log 回、1 回に 1 列を見るので O(行 · log 列)",
    "理由: 進んだ先の最大は、いまの列の最大より高い。だから外へは戻らない",
    "よりよい方法: 縦と横を交互に分けると O(行 + 列) になる",
  ],
  input: () => [[[4, 5, 6, 3, 2, 1], [3, 9, 7, 2, 8, 4], [5, 2, 11, 12, 6, 3], [1, 4, 8, 13, 10, 5], [2, 3, 5, 7, 6, 4]]],
  main: findPeak2D,
  check: (out: int[], g: int[][]) => [[0, 1], [1, 0], [0, -1], [-1, 0]].every(([r, c]) => (g[out[0] + r]?.[out[1] + c] ?? -1) < g[out[0]][out[1]]),
};
