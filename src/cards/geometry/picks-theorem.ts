import { $, Plane, range, type Card, type int } from "../kit.ts";

function gcd(a: int, b: int): int {
  return b === 0 ? a : gcd(b, a % b);
}
function insidePoints(p: int[][]): int {
  const n = p.length;
  let twice = 0, edge = 0;
  const $e: number[][] = [];
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n];
    twice += a[0] * b[1] - a[1] * b[0];
    const g = gcd(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    edge += g;
    for (let $k = 0; $k < g; $k++) $e.push([a[0] + ((b[0] - a[0]) * $k) / g, a[1] + ((b[1] - a[1]) * $k) / g]);
    $(`辺 ${i} の上の格子点は、最大公約数の ${g} 個ずつ数える。`, Plane("格子と多角形", { box: [0, 0, 8, 8], poly: { i: [p] }, seg: { c: [[a[0], a[1], b[0], b[1]]] }, pt: { p: $e } }), { 縁の点: edge });
  }
  const inside = Math.floor((twice - edge) / 2) + 1;
  $(`面積 ${twice / 2} − ${edge} ÷ 2 + 1 = ${inside}。中の点は ${inside} 個。`, Plane("格子と多角形", { box: [0, 0, 8, 8], poly: { i: [p] }, pt: { p: $e, d: range(9).flatMap((x) => range(9).map((y) => [x, y])).filter(([x, y]) => p.every((a, i) => { const b = p[(i + 1) % n]; return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) > 0; })) } }), { 面積: twice / 2, 中の点: inside });
  return inside;
}

export const card: Card = {
  id: "picks-theorem",
  name: "ピックの定理",
  category: "計算幾何",
  sub: "凸包・多角形",
  cost: "O(n log 座標)",
  summary: "格子点の多角形の面積を、中と縁の点の数だけから求める。",
  about: [
    "1899 年に見つかった、数えるだけで面積が分かるふしぎな定理。面積 = 中の点 + 縁の点 ÷ 2 − 1。逆に使えば、面積と縁の点から中の点の数が分かる。縁の点は、辺ごとに最大公約数で数えられる。",
  ],
  steps: [
    "靴ひも公式で面積を求める",
    "辺ごとに gcd(|dx|, |dy|) を足して、縁の点の数を求める",
    "中の点 = 面積 − 縁の点 ÷ 2 + 1",
  ],
  traits: [
    "条件: 頂点が全部格子点にあること",
    "3 次元では: 同じ形の定理は成り立たない",
  ],
  legend: { c: "数えている辺", p: "縁の点", d: "中の点" },
  input: () => [[[0, 0], [6, 1], [8, 6], [3, 8], [1, 5]]],
  main: insidePoints,
  check: (out: int, p: int[][]) => out === (() => { let n = 0; for (let x = 0; x <= 8; x++) for (let y = 0; y <= 8; y++) if (p.every((a, i) => { const b = p[(i + 1) % p.length]; return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) > 0; })) n++; return n; })(),
};
