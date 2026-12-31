import { $, Plane, f, near, type Card, type float, type Pt } from "../kit.ts";

function circles(c: float[][]): float[][] {
  const x0 = c[0][0], y0 = c[0][1], r = c[0][2], x1 = c[1][0], y1 = c[1][1], s = c[1][2];
  const $see = (say: string, seg: number[][], pt: Pt[], mid: Pt[], v: object) => $(say, Plane("2 つの円", { box: [-3.2, -3.2, 6.6, 3.6], circ: { i: c as [number, number, number][] }, seg: { p: seg, i: [[x0, y0, x1, y1]] }, pt: { i: [[x0, y0], [x1, y1]], p: mid, c: pt }, text: [[x0 - 0.3, y0 - 0.4, "中心 1"], [x1, y1 - 0.4, "中心 2"]] }), v as Record<string, string>);
  const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy);
  $see(`中心の間は ${f(d)}。半径の差 ${f(Math.abs(r - s))} より大きく、和 ${f(r + s)} より小さいので、2 点で交わる。`, [], [], [], { 距離: f(d) });
  const a = (d * d + r * r - s * s) / (2 * d);
  const mx = x0 + (a * dx) / d, my = y0 + (a * dy) / d;
  $see(`a = (d² + r² − s²) ÷ 2d = ${f(a)}。中心 1 から線の上を a だけ進む。`, [[x0, y0, mx, my]], [], [[mx, my]], { 距離: f(d), a: f(a) });
  const h = Math.sqrt(r * r - a * a);
  $see(`直角三角形なので、横の長さは h = √(r² − a²) = ${f(h)}。`, [[mx, my, mx - (h * dy) / d, my + (h * dx) / d], [x0, y0, mx - (h * dy) / d, my + (h * dx) / d]], [], [[mx, my]], { 距離: f(d), a: f(a), h: f(h) });
  const out = [[mx - (h * dy) / d, my + (h * dx) / d], [mx + (h * dy) / d, my - (h * dx) / d]];
  $see(`片方の側に h だけ出た所が、1 つ目の交点 (${f(out[0][0])}, ${f(out[0][1])})。`, [[mx, my, out[0][0], out[0][1]]], [out[0] as Pt], [[mx, my]], { 距離: f(d), a: f(a), h: f(h) });
  $see(`反対側が 2 つ目の交点 (${f(out[1][0])}, ${f(out[1][1])})。`, [[out[0][0], out[0][1], out[1][0], out[1][1]]], out as Pt[], [[mx, my]], { 距離: f(d), a: f(a), h: f(h) });
  return out;
}

export const card: Card = {
  id: "circle-circle-intersection",
  name: "円と円の交点",
  category: "計算幾何",
  sub: "凸包・多角形",
  cost: "O(1)",
  summary: "2 つの円が交わる点を、中心を結ぶ線の上の 1 点と、そこから横へ出る長さの 2 つで求める。",
  about: [
    "2 つの式をそのまま連立させると、長い 2 次方程式になり、縦の線のときの場合分けも増える。中心どうしを結ぶ線を基準にすれば、直角三角形が 2 つできて、三平方の定理だけで済む。電波の強さから場所を割り出すときなど、「ここからの距離」が 2 つあるときの基本の計算。",
  ],
  steps: [
    "中心の間の距離 d を測る",
    "離れすぎ、または片方が中に入っていれば、交点はない",
    "a = (d² + r² − s²) ÷ 2d だけ、線の上を進む",
    "横へ h = √(r² − a²) 出た 2 点が答え",
  ],
  traits: [
    "ちょうど接するとき: h が 0 になり、答えは 1 つ",
    "3 つ目の円があると: 2 つの答えのどちらかが決まる",
  ],
  legend: { c: "交点", p: "進む長さ a と横の長さ h", i: "円" },
  input: () => [[[0, 0, 3], [4, 1, 2.4]]],
  main: circles,
  check: (out: float[][], c: float[][]) => out.every((p) => c.every(([x, y, r]) => near(Math.hypot(p[0] - x, p[1] - y), r))),
};
