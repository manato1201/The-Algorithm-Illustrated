import { $, Plot, f, maxOf, near, range, series, type Card, type int, type float } from "../kit.ts";

function schedule(steps: int, warm: int): float[] {
  const out: float[] = [];
  let x = 6.0;
  const $x = [6];
  for (let t = 0; t < steps; t++) {
    const rate = t < warm ? (0.9 * (t + 1)) / warm : 0.45 * (1 + Math.cos((Math.PI * (t - warm + 1)) / (steps - warm)));
    out.push(rate);
    x -= rate * x * 0.5;
    $x.push(x);
    $(t < warm ? `${t + 1} 回目。まだ慣らしの間。学習率を ${f(rate)} に上げる。` : `${t + 1} 回目。余弦の形で ${f(rate)} まで下げた。`, Plot("学習率", { line: { p: [series(out.slice(0, warm))], c: t < warm ? [] : [series(out.slice(warm - 1), warm - 1)] }, pt: { c: [[t, rate]] } }), Plot("学習中の値(0 が目標)", { line: { d: [series($x)] } }));
  }
  return out;
}

export const card: Card = {
  id: "learning-rate-warmup-cosine",
  name: "ウォームアップと余弦減衰",
  category: "機械学習",
  sub: "最適化基礎",
  cost: "O(1)",
  summary: "学習率を、初めは少しずつ上げ、あとは余弦の形でなめらかに下げる。",
  about: [
    "学習の初めは重みがでたらめなので、大きく動かすと壊れてしまう。終わりに近づくと、大きいままでは底の周りを行ったり来たりする。だから、上げてから下げる。大きな言語モデルの学習でも、ほぼこの形が使われている。",
  ],
  steps: [
    "初めの w 回は、0 から最大まで直線で上げる",
    "そのあとは (1 + cos) ÷ 2 の形で、最小まで下げる",
    "毎回、その学習率で重みを動かす",
  ],
  traits: [
    "余弦の理由: 初めと終わりがゆるやかで、途中で急に変わらない",
    "仲間: 段階的に下げる、直線で下げる、何度も上げ直す",
  ],
  legend: { c: "いまの学習率", p: "上げている間", d: "学習した値" },
  input: () => [20, 5],
  main: schedule,
  check: (out: float[], steps: int, warm: int) => near(maxOf(out), 0.9) && out[0] < 0.2 && out[steps - 1] < 0.05 && range(warm, steps - 1).every((i) => out[i] >= out[i + 1]),
};
