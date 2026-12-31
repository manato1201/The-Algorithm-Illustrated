import { $, Plane, f, type Card, type int, type float } from "../kit.ts";

function meanShift(data: int[][], r: int): float[][] {
  let cur: float[][] = [];
  for (const p of data) cur.push([p[0] + 0.0, p[1] + 0.0]);
  let moved = 1.0, $t = 0;
  $("データと同じ場所に、動く点を置く。", Plane("データと動く点", { box: [0, 0, 10, 10], pt: { p: data } }));
  while (moved > 0.001) {
    moved = 0;
    const next: float[][] = [];
    for (const c of cur) {
      let x = 0.0, y = 0.0, k = 0;
      for (const p of data) {
        if ((p[0] - c[0]) * (p[0] - c[0]) + (p[1] - c[1]) * (p[1] - c[1]) > r * r) continue;
        x += p[0];
        y += p[1];
        k++;
      }
      next.push([x / k, y / k]);
      moved = Math.max(moved, Math.abs(x / k - c[0]) + Math.abs(y / k - c[1]));
    }
    $t++;
    $(`${$t} 回目。黄色の点が、半径 ${r} の中の平均へ動く。`, Plane("データと動く点", { box: [0, 0, 10, 10], circ: { i: [[cur[0][0], cur[0][1], r]] }, seg: { c: cur.map((c, i) => [c[0], c[1], next[i][0], next[i][1]]) }, pt: { p: data, c: next } }), { いちばん大きい動き: f(moved) });
    cur = next;
  }
  $("もう動かない。集まった場所ごとに、1 つの組になった。", Plane("データと動く点", { box: [0, 0, 10, 10], seg: { i: data.map((p, i) => [p[0], p[1], cur[i][0], cur[i][1]]) }, pt: { p: data, d: cur } }));
  return cur;
}

export const card: Card = {
  id: "mean-shift",
  name: "平均値シフト法",
  category: "機械学習",
  sub: "教師なし学習",
  cost: "回数 × n²",
  summary: "各点を、近所の平均の方へ何度も動かし、密な所に集まった点を 1 つの組にする。",
  about: [
    "k-means は、組の数を先に決めなければならない。「まわりのデータの重心へ動く」ことをくり返せば、どの点もいちばん混んだ山の頂上へ登っていき、頂上の数が組の数になる。1975 年に示され、画像の領域分けに使われて広まった。",
  ],
  steps: [
    "各点について、半径 r の中にあるデータの平均を求める",
    "点をその平均へ動かす",
    "動かなくなったら、同じ場所に集まった点を 1 つの組にする",
  ],
  traits: [
    "決めるもの: 組の数ではなく、半径",
    "弱点: 計算が重い。変数が多いと、混み具合が分かりにくい",
  ],
  legend: { c: "動いている点", p: "もとの場所", d: "集まった場所" },
  input: () => [[[5, 5], [0, 3], [3, 3], [1, 3], [8, 4], [5, 3], [3, 1], [7, 7], [3, 2], [1, 0], [8, 7], [1, 1], [0, 4], [2, 9]], 3],
  main: meanShift,
  check: (out: float[][]) => new Set(out.map(([a, b]) => `${a.toFixed(2)},${b.toFixed(2)}`)).size === 3,
};
