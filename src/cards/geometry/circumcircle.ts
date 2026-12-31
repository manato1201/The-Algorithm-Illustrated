import { $, Plane, f, near, type Card, type int, type float } from "../kit.ts";

function circles(tri: int[][][]): float[][] {
  const out: float[][] = [];
  for (const t of tri) {
    const bx = t[1][0] - t[0][0], by = t[1][1] - t[0][1], cx = t[2][0] - t[0][0], cy = t[2][1] - t[0][1];
    const d = 2 * (bx * cy - by * cx);
    const b2 = bx * bx + by * by, c2 = cx * cx + cy * cy;
    const x = (cy * b2 - by * c2) / d, y = (bx * c2 - cx * b2) / d;
    const r = Math.sqrt(x * x + y * y);
    out.push([t[0][0] + x, t[0][1] + y, r]);
    const $box: [number, number, number, number] = [-1, -1, 11, 9], $m = [[t[0], t[1]], [t[0], t[2]]].map(([a, b]) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (a[1] - b[1]) / l, uy = (b[0] - a[0]) / l; return [mx - ux * 5, my - uy * 5, mx + ux * 5, my + uy * 5] as [number, number, number, number]; });
    $("2 本の辺の、垂直二等分線を引く。", Plane("三角形と円", { box: $box, poly: { i: [t] }, seg: { p: $m }, pt: { i: t } }));
    $(`交点 (${f(t[0][0] + x, 2)}, ${f(t[0][1] + y, 2)}) が中心。`, Plane("三角形と円", { box: $box, poly: { i: [t] }, seg: { p: $m, c: t.map((q) => [t[0][0] + x, t[0][1] + y, q[0], q[1]]) }, pt: { i: t, c: [[t[0][0] + x, t[0][1] + y]] } }), { 半径: f(r, 2) });
    $("どの頂点までも同じ距離なので、3 点を通る円になる。", Plane("三角形と円", { box: $box, poly: { i: [t] }, circ: { d: [[t[0][0] + x, t[0][1] + y, r]] }, pt: { i: t, c: [[t[0][0] + x, t[0][1] + y]] } }), { 半径: f(r, 2) });
  }
  return out;
}

export const card: Card = {
  id: "circumcircle",
  name: "外接円の計算",
  category: "計算幾何",
  sub: "三角形分割・分割図",
  cost: "O(1)",
  summary: "3 つの点を通るただ 1 つの円の、中心と半径を求める。",
  about: [
    "ドロネー三角形分割や最小包含円の中で、何度も呼ばれる小さな部品。中心は「2 辺の垂直二等分線の交点」なので、どの頂点からも同じ距離にある。連立方程式を解いた式を使えば、割り算 1 回で済む。",
  ],
  steps: [
    "1 つの頂点を原点にずらす",
    "2 本の垂直二等分線の交点を、行列式で求める",
    "中心から頂点までの距離が半径",
  ],
  traits: [
    "計算量: 定数回の計算",
    "一直線のとき: 行列式が 0 になり、円は決まらない",
    "仲間: 内接円(3 辺に触れる円)",
  ],
  legend: { p: "垂直二等分線", c: "中心", d: "外接円" },
  input: () => [[[[1, 1], [7, 1], [4, 6]], [[2, 1], [9, 3], [3, 7]], [[1, 5], [5, 1], [9, 5]]]],
  main: circles,
  check: (out: float[][], tri: int[][][]) => out.every((c, i) => tri[i].every((q) => near(Math.hypot(q[0] - c[0], q[1] - c[1]), c[2]))),
};
