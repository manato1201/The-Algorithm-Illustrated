import { $, Plot, curve, f, near, type Card, type int, type float } from "../kit.ts";

function halley(start: float, a: int): float {
  let x = start;
  const $e: [number, number][] = [];
  for (let t = 0; t < 8; t++) {
    const v = x * x * x - a, d1 = 3 * x * x, d2 = 6 * x;
    $e.push([t, Math.log10(Math.abs(v) + 1e-16)]);
    const next = x - (2 * v * d1) / (2 * d1 * d1 - v * d2);
    $(`x = ${f(x, 8)}。値は ${v.toExponential(1)}。次は ${f(next, 8)} へ。`, Plot(`y = x³ − ${a}`, { line: { i: [curve((u) => u ** 3 - a, 3, 5.5, 40)] }, pt: { c: [[x, v]], p: [[next, 0]] } }), Plot("値の大きさの桁(下がるほど正確)", { line: { c: [$e] }, pt: { c: $e } }));
    if (Math.abs(next - x) < 1e-12) break;
    x = next;
  }
  $(`${a} の 3 乗根は ${f(x, 10)}。`, Plot(`y = x³ − ${a}`, { line: { i: [curve((u) => u ** 3 - a, 3, 5.5, 40)] }, pt: { d: [[x, 0]] } }));
  return x;
}

export const card: Card = {
  id: "halley-method",
  name: "ハレー法",
  category: "数値計算",
  sub: "求根アルゴリズム",
  cost: "1 回が O(1)",
  summary: "曲がり具合まで使って根に近づき、1 回ごとに正しい桁が 3 倍になる。",
  about: [
    "ハレー彗星で知られるハレーが 1694 年に見つけた。ニュートン法は接線を使うが、2 階微分まで使って、曲線にもっとよく寄り添う曲線の交点を使えば、さらに速い。桁数の多い計算や、三角関数の表作りに役立つ。",
  ],
  steps: [
    "いまの場所で、値・傾き・曲がり具合を求める",
    "x から 2·f·f′ ÷ (2f′² − f·f″) を引く",
    "変わらなくなるまでくり返す",
  ],
  traits: [
    "速さ: 正しい桁が、1 回で約 3 倍(ニュートン法は 2 倍)",
    "弱点: 2 階微分がいる",
  ],
  legend: { c: "いまの場所", p: "次の場所", d: "求めた根" },
  input: () => [5, 100],
  main: halley,
  check: (out: float, _start: float, a: int) => near(out ** 3, a, 1e-6),
};
