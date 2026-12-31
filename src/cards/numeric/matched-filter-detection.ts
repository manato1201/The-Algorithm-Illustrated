import { $, Plot, nextRand, series, type Card, type int } from "../kit.ts";

function matched(shape: int[], n: int, at: int, seed: int): int {
  const a: int[] = [], m = shape.length;
  let s = seed;
  for (let i = 0; i < n + m; i++) {
    s = nextRand(s);
    let v = (Math.floor(s / 512) % 5) - 2;
    if (i >= at && i < at + m) v += shape[i - at];
    a.push(v);
  }
  const score: int[] = [];
  let best = 0;
  for (let i = 0; i <= n; i++) {
    let v = 0;
    for (let k = 0; k < m; k++) v += a[i + k] * shape[k];
    score.push(v);
    if (v > score[best]) best = i;
    $(`形を場所 ${i} に重ねると、掛けて足した値は ${v}。${best === i ? "いままででいちばん大きい。" : ""}`, Plot("信号と、重ねた形", { line: { i: [series(a)], p: [series(shape, i)] } }), Plot("掛けて足した値(横はずらした量)", { line: { c: [series(score)], i: [[[0, 0], [n, 0]], [[0, 34], [0, 34]]] }, pt: { d: [[best, score[best]]] } }));
  }
  return best;
}

export const card: Card = {
  id: "matched-filter-detection",
  name: "整合フィルタ(探す形と重ねる)",
  category: "数値計算",
  sub: "信号処理",
  cost: "O(長さ × 形の長さ)",
  summary: "探したい形を少しずつずらして掛け合わせ、雑音にうもれた信号の場所を、山として浮かび上がらせる。",
  about: [
    "1943 年、レーダーの研究をしていたノースは、雑音の中の弱い反射を見つけるのに最も良いフィルタは何かを考えた。答えは「送った形そのものを重ねて掛ける」こと。同じ形なら全部がプラスで足され、雑音は打ち消し合う。重力波の発見でも、同じ考えが使われた。",
  ],
  steps: [
    "探す形を、信号の上に重ねる",
    "重なった所を掛けて、全部足す",
    "形を 1 つずらしてくり返し、いちばん大きい所を答えにする",
  ],
  traits: [
    "なぜ強いか: 形の長さの分だけ、信号が足し合わされる",
    "注意: 探す形が分かっていないと使えない",
  ],
  legend: { i: "受け取った信号", p: "重ねている形", c: "いまの答え", d: "いちばん大きい所" },
  big: true,
  input: () => [[1, 2, 3, -2, -3, 1], 22, 13, 6],
  main: matched,
  check: (out: int) => out === 13,
};
