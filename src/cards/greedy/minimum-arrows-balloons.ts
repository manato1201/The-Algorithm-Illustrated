import { $, Lanes, sortBy, type Card, type int } from "../kit.ts";

function arrows(list: int[][]): int {
  sortBy(list, (x) => x[1]);
  let count = 0, at = -1;
  const $hit: number[] = [];
  for (let i = 0; i < list.length; i++) {
    const miss = list[i][0] > at;
    if (miss) {
      at = list[i][1];
      count++;
    }
    $hit.push(i);
    $(miss ? `まだ割れていないので、右端の ${at} を撃つ。` : `この風船は、${at} の矢でもう割れている。`, Lanes("風船", list.map((x, k) => [`${x[0]}〜${x[1]}`, [[x[0], x[1], "", k === i && miss ? "c" : $hit.includes(k) ? "d" : "i"]]]), at), { 矢の数: count });
  }
  return count;
}

export const card: Card = {
  id: "minimum-arrows-balloons",
  name: "風船を割る矢の数",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n log n)",
  summary: "横に広がる風船を、縦に撃つ矢で全部割るとき、矢の数を最小にする。",
  about: [
    "いちばん早く終わる風船は、どこかで必ず割らなければならない。それなら、その右端を撃つのがいちばん得で、重なる風船を最も多く巻き込める。点で区間を刺す問題の、わかりやすい言いかえ。",
  ],
  steps: [
    "風船を右端の順に並べる",
    "まだ割れていない最初の風船の、右端を撃つ",
    "その矢が当たる風船は、全部飛ばす",
  ],
  traits: [
    "計算量: 並べ替えの O(n log n)",
    "同じ問題: 区間点被覆問題",
    "矢の数: 互いに重ならない風船の最大の数と等しい",
  ],
  legend: { d: "割れた風船", c: "いま狙う風船" },
  input: () => [[[10, 16], [2, 8], [1, 6], [7, 12], [13, 18], [5, 7]]],
  main: arrows,
  check: (out: int) => out === 3,
};
