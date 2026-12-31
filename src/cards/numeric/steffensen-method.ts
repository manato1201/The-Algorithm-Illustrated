import { $, Cells, Plot, curve, f, near, type Card, type float } from "../kit.ts";

function steffensen(start: float): float {
  let x = start;
  const $g = (u: number) => Math.cos(u) - u, $way = [f(x, 7)];
  for (let t = 0; t < 12; t++) {
    const v = Math.cos(x) - x;
    if (Math.abs(v) < 1e-13) break;
    const w = Math.cos(x + v) - (x + v);
    const slope = (w - v) / v;
    $(`x = ${f(x, 6)} での値は ${v.toExponential(1)}。その分だけずらした点と結ぶと、傾きは ${f(slope, 3)}。`, Plot("y = cos x − x", { line: { i: [curve($g, -0.2, 1.5, 40)], c: [[[x, v], [x - v / slope, 0]]] }, pt: { c: [[x, v]], p: [[x + v, w]] } }));
    x -= v / slope;
    $way.push(f(x, 7));
    $(`直線が軸を横切る ${f(x, 6)} へ移る。`, Plot("y = cos x − x", { line: { i: [curve($g, -0.2, 1.5, 40)] }, pt: { c: [[x, 0]] } }), Cells("たどった場所", $way, { c: $way.length - 1 }));
  }
  $(`cos x = x になるのは x = ${f(x, 8)}。`, Plot("y = cos x − x", { line: { i: [curve($g, -0.2, 1.5, 40)] }, pt: { d: [[x, 0]] } }));
  return x;
}

export const card: Card = {
  id: "steffensen-method",
  name: "ステッフェンセン法",
  category: "数値計算",
  sub: "求根アルゴリズム",
  cost: "1 回が O(1)",
  summary: "微分を使わないのに、ニュートン法と同じ速さで根に近づく。",
  about: [
    "ニュートン法は速いが、微分の式がいる。値 f(x) そのものを「少しだけずらす幅」に使って傾きを見積もると、根に近づくほど幅も小さくなるので、見積もりがどんどん正確になる。1933 年の、とても短い工夫。",
  ],
  steps: [
    "f(x) を求め、x + f(x) での値も求める",
    "2 つの値の差から傾きを見積もる",
    "x − f(x) ÷ 傾き へ移る",
  ],
  traits: [
    "速さ: 正しい桁が 1 回で約 2 倍",
    "弱点: 初めの場所が遠いと、とんでもない所へ飛ぶ",
  ],
  legend: { c: "いまの場所", p: "ずらした点", d: "求めた根" },
  input: () => [1.2],
  main: steffensen,
  check: (out: float) => near(Math.cos(out), out, 1e-9),
};
