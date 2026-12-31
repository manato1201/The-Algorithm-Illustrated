import { $, Plane, near, sum, type Card, type int } from "../kit.ts";

function fan(p: int[][]): int[][] {
  const out: int[][] = [];
  $("頂点 0 を扇の要にする。", Plane("多角形", { poly: { i: [p] }, pt: { p: [p[0]], i: p.slice(1) } }));
  for (let i = 1; i + 1 < p.length; i++) {
    out.push([0, i, i + 1]);
    $(`頂点 0・${i}・${i + 1} で三角形を作る。`, Plane("多角形", { poly: { i: [p], d: out.slice(0, -1).map((t) => t.map((v) => p[v])), c: [[p[0], p[i], p[i + 1]]] }, pt: { p: [p[0]], i: p.slice(1) } }), { 三角形の数: out.length });
  }
  return out;
}

export const card: Card = {
  id: "fan-triangulation",
  name: "扇形の三角形分割",
  category: "計算幾何",
  sub: "三角形分割・分割図",
  cost: "O(n)",
  summary: "凸多角形を、1 つの頂点から対角線を引くだけで三角形に分ける。",
  about: [
    "画像を描く装置は三角形しか扱えないので、多角形はまず三角形に分ける必要がある。凸な形なら、1 つの頂点から他の頂点へ線を引いても外にはみ出さない。だから何も調べずに n − 2 個の三角形にできる。",
  ],
  steps: [
    "頂点 0 を扇の要にする",
    "となり合う 2 頂点と要で、三角形を 1 つ作る",
    "最後の頂点まで続ける。三角形は n − 2 個",
  ],
  traits: [
    "計算量: 頂点の数だけ。調べることは何もない",
    "条件: 凸であること。へこんだ形では耳切り法を使う",
    "弱点: 細長い三角形ができやすい",
  ],
  legend: { c: "いま作った三角形", d: "できた三角形" },
  input: () => [[[2, 0], [7, 0], [10, 3], [9, 7], [5, 9], [1, 6]]],
  main: fan,
  check: (out: int[][], p: int[][]) => out.length === p.length - 2 && near(sum(out.map(([a, b, c]) => ((p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) - (p[b][1] - p[a][1]) * (p[c][0] - p[a][0])) / 2)), sum(p.map((a, i) => { const b = p[(i + 1) % p.length]; return (a[0] * b[1] - a[1] * b[0]) / 2; }))),
};
