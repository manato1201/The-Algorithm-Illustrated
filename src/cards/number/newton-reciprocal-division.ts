import { $, Plot, f, near, type Card, type int, type float } from "../kit.ts";

function divide(a: int, b: int, steps: int): float {
  let scale = 1;
  while (scale < b) scale *= 2;
  const d = b / scale;
  let x = 48 / 17 - (32 / 17) * d;
  const $e = [Math.abs(x - 1 / d)];
  $(`${b} を ${scale} で割って ${f(d, 4)} にそろえる。逆数のおおよその値は ${f(x, 6)}。`, Plot("近い値(点)と本当の逆数(線)", { line: { p: [[[0, 1 / d], [steps, 1 / d]]] }, pt: { c: [[0, x]] } }), { 誤差: $e[0].toExponential(1) });
  for (let i = 0; i < steps; i++) {
    x = x * (2 - d * x);
    $e.push(Math.abs(x - 1 / d));
    $(`x(2 − bx) で ${f(x, 10)} になった。`, Plot("誤差の大きさ(10 の何乗か)", { line: { i: [$e.map((v, k) => [k, Math.log10(Math.max(v, 1e-16))])] }, pt: { c: [[i + 1, Math.log10(Math.max($e[i + 1], 1e-16))]] } }), { 誤差: $e[i + 1].toExponential(1) });
  }
  $(`${a} に掛けて ${f((a * x) / scale, 10)}。`, { 商: f((a * x) / scale, 12) });
  return (a * x) / scale;
}

export const card: Card = {
  id: "newton-reciprocal-division",
  name: "ニュートン除算",
  category: "数論・暗号",
  sub: "高速演算",
  cost: "O(M(n))",
  summary: "割り算をせずに、掛け算と引き算だけで逆数を求めて割る。",
  about: [
    "回路にとって割り算は掛け算よりずっと重い。逆数の近い値から始めて x を x(2 − bx) に置きかえると、正しい桁が毎回 2 倍に増える。大きな整数の割り算や、割り算の回路を持たない GPU で使われる。",
  ],
  steps: [
    "b を 0.5〜1 の大きさにそろえる",
    "1 次式で、逆数のおおよその値を作る",
    "x = x(2 − bx) を数回くり返す",
    "割られる数に x を掛ける",
  ],
  traits: [
    "計算量: 掛け算と同じ程度",
    "速さ: 誤差が毎回 2 乗になる(桁が倍に増える)",
    "別の名前: 似た形にゴールドシュミット除算がある",
  ],
  legend: { c: "いまの近い値", p: "本当の値" },
  input: () => [355, 113, 5],
  main: divide,
  check: (out: float) => near(out, 355 / 113, 1e-12),
};
