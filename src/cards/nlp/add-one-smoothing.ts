import { $, Bars, f, near, range, sum, type Card, type int, type float } from "../kit.ts";

function addOne(count: int[]): float[] {
  let total = 0;
  for (const c of count) total += c;
  $("「私は」の次に来た言葉の回数。2 つの言葉は 1 度も出ていない。", Bars("回数", count, { s: range(count.length).filter((i) => !count[i]) }), Bars("そのままの確率(%)", count.map((c) => Math.round((c * 100) / total)), { s: range(count.length).filter((i) => !count[i]) }));
  const out: float[] = [];
  for (let i = 0; i < count.length; i++) {
    out.push((count[i] + 1) / (total + count.length));
    $(`(${count[i]} + 1) ÷ (${total} + ${count.length}) = ${f(out[i], 3)}。`, Bars("回数", count.map((c, k) => (k <= i ? c + 1 : c)), { c: i }), Bars("平滑化した確率(%)", out.map((v) => Math.round(v * 100)), { c: i }));
  }
  $("どの言葉も 0 ではなくなった。その分、よく出る言葉は少し下がる。", Bars("平滑化した確率(%)", out.map((v) => Math.round(v * 100)), { d: range(out.length) }), { 合計: f(sum(out)) });
  return out;
}

export const card: Card = {
  id: "add-one-smoothing",
  name: "ラプラス平滑化",
  category: "自然言語処理",
  sub: "言語モデル・分散表現",
  cost: "O(語彙の数)",
  summary: "どの言葉も 1 回多く見たことにして、見たことのない言葉の確率を 0 にしない。",
  about: [
    "18 世紀、ラプラスは「太陽が明日も昇る確率」を考え、起きた回数に 1 を足して計算した。言葉の続き方を数えるときも、たまたま出てこなかった組み合わせを「絶対にない」とすると、文全体の確率が 0 になってしまう。1 を足すだけで、それを防げる。",
  ],
  steps: [
    "言葉ごとに、続いた回数を数える",
    "すべての回数に 1 を足す",
    "合計(もとの合計 + 語彙の数)で割って確率にする",
  ],
  traits: [
    "弱点: 語彙が多いと、見ていない言葉に確率を配りすぎる",
    "改良: 足す数を小さくする、ほかの平滑化を使う",
  ],
  legend: { c: "いま計算した言葉", s: "見たことのない言葉", d: "平滑化後" },
  input: () => [[5, 3, 1, 1, 0, 0]],
  main: addOne,
  check: (out: float[]) => near(sum(out), 1) && out[5] > 0 && near(out[0], 6 / 16),
};
