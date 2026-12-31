import { $, INF, Plane, type Card, type int } from "../kit.ts";

function farthest(p: int[][]): int {
  let uMax = -INF, uMin = INF, vMax = -INF, vMin = INF;
  const $uv: number[][] = [];
  for (const [x, y] of p) {
    uMax = Math.max(uMax, x + y);
    uMin = Math.min(uMin, x + y);
    vMax = Math.max(vMax, x - y);
    vMin = Math.min(vMin, x - y);
    $uv.push([x + y, x - y]);
    $(`(${x}, ${y}) は、回すと (${x + y}, ${x - y})。`, Plane("もとの図", { box: [0, 0, 9, 9], pt: { i: p, c: [[x, y]] } }), Plane("45 度回した図(u, v)", { box: [2, -6, 13, 7], pt: { i: $uv.slice(0, -1), c: [$uv.at(-1)!] }, poly: { p: [[[uMin, vMin], [uMax, vMin], [uMax, vMax], [uMin, vMax]]] } }), { "u の幅": uMax - uMin, "v の幅": vMax - vMin });
  }
  const out = Math.max(uMax - uMin, vMax - vMin);
  const $k = uMax - uMin >= vMax - vMin ? 0 : 1, $e = [$uv.findIndex((q) => q[$k] === ($k ? vMin : uMin)), $uv.findIndex((q) => q[$k] === ($k ? vMax : uMax))];
  $(`幅の大きい方 ${out} が、最も遠い 2 点の距離。`, Plane("もとの図", { box: [0, 0, 9, 9], pt: { i: p, d: $e.map((i) => p[i]) } }), Plane("45 度回した図(u, v)", { box: [2, -6, 13, 7], pt: { i: $uv, d: $e.map((i) => $uv[i]) }, poly: { p: [[[uMin, vMin], [uMax, vMin], [uMax, vMax], [uMin, vMax]]] } }), { "u の幅": uMax - uMin, "v の幅": vMax - vMin });
  return out;
}

export const card: Card = {
  id: "manhattan-rotation-45",
  name: "45 度回転によるマンハッタン距離",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n)",
  summary: "(x, y) を (x+y, x−y) に置きかえると、縦横の合計の距離が「大きい方の差」に変わり、最大を一瞬で求められる。",
  about: [
    "碁盤の目の道を歩く距離は |x の差| + |y の差|。絶対値が 2 つあると場合分けが 4 通りになる。図を 45 度回すと、同じ距離の点が作るひし形が正方形になり、x と y を別々に考えられるようになる。いちばん遠い 2 点なら、最大と最小だけ見ればよい。",
  ],
  steps: [
    "それぞれの点で u = x + y、v = x − y を計算する",
    "u の最大と最小、v の最大と最小を求める",
    "差の大きい方が、最も遠い 2 点の距離",
  ],
  traits: [
    "計算量: O(n)。全部の組なら O(n²)",
    "応用: ひし形の範囲の合計を、累積和で求められる",
  ],
  legend: { c: "いまの点", p: "u の両端", d: "最も遠い 2 点" },
  input: () => [[[1, 2], [4, 6], [7, 1], [3, 8], [6, 5], [2, 4]]],
  main: farthest,
  check: (out: int, p: int[][]) => out === Math.max(...p.flatMap((a) => p.map((b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])))),
};
