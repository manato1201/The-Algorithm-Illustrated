import { $, Plane, f, range, sum, type Card, type int, type float } from "../kit.ts";

function negativeSampling(pair: int[][], fake: int[], rounds: int): float[][] {
  // 0〜3 が「中心」側の言葉、4 と 5 が「相手」側の言葉(1 → 4、3 → 5)
  const v: float[][] = [[0.3, 0.1], [0.0, 0.0], [0.1, 0.3], [0.0, 0.0], [0.2, -0.2], [-0.2, 0.2]];
  const rate = 0.5;
  const $see = (c: number, d: number, s: number) => Plane("言葉のベクトル", { box: [-2, -2, 2, 2], seg: { c: [[0, 0, v[c][0], v[c][1]]], d: [[0, 0, v[d][0], v[d][1]]], s: [[0, 0, v[s][0], v[s][1]]] }, text: [[v[0][0], v[0][1], "犬"], [v[2][0], v[2][1], "本"], [v[4][0], v[4][1], "ほえる"], [v[5][0], v[5][1], "読む"]] });
  for (let t = 0; t < rounds; t++) {
    const p = pair[t % pair.length], c = p[0], good = p[1] === 1 ? 4 : 5, bad = fake[t % fake.length] === 3 ? 5 : 4;
    for (const o of [good, bad]) {
      const want = o === good ? 1 : 0;
      const dot: float = v[c][0] * v[o][0] + v[c][1] * v[o][1];
      const g = rate * (want - 1 / (1 + Math.exp(-dot)));
      for (let k = 0; k < 2; k++) {
        const a = v[c][k], b = v[o][k];
        v[c][k] = a + g * b;
        v[o][k] = b + g * a;
      }
    }
    if (t < 6 || t % 4 === 1) $(`「${c ? "本" : "犬"}」を、本物の「${good === 4 ? "ほえる" : "読む"}」に近づけ、にせ物の「${bad === 4 ? "ほえる" : "読む"}」から遠ざけた。`, $see(c, good, bad), { 本物の内積: f(v[c][0] * v[good][0] + v[c][1] * v[good][1]), にせ物の内積: f(v[c][0] * v[bad][0] + v[c][1] * v[bad][1]) });
  }
  return v;
}

export const card: Card = {
  id: "skip-gram-negative-sampling",
  name: "負例サンプリング",
  category: "自然言語処理",
  sub: "言語モデル・分散表現",
  cost: "1 組が O(負例の数)",
  summary: "本物の組は近づけ、でたらめな組は遠ざけるだけで、言葉のベクトルを速く学ぶ。",
  about: [
    "言葉の続きを当てる学習では、答え合わせのたびに何万語もの確率を計算しなければならない。2013 年、ミコロフたちは「この組は本物か、でたらめか」を見分ける問題に変えた。本物 1 つと、でたらめ数個だけを計算すればよくなり、何十億語でも学べるようになった。",
  ],
  steps: [
    "文章で近くに出た 2 語を、本物の組とする",
    "適当に選んだ言葉を、にせ物の組として数個用意する",
    "本物は内積が大きく、にせ物は小さくなるようにベクトルを動かす",
  ],
  traits: [
    "計算量: 語彙の数によらず、1 組につき負例の数だけ",
    "選び方: 出やすさの 3/4 乗に比例して選ぶとよい",
  ],
  legend: { c: "中心の言葉", d: "本物の相手", s: "にせ物の相手" },
  input: () => [[[0, 1], [2, 3], [0, 1], [2, 3]], [3, 1], 30],
  main: negativeSampling,
  check: (out: float[][]) => sum(range(2).map((k) => out[0][k] * out[4][k])) > 0.5 && sum(range(2).map((k) => out[0][k] * out[5][k])) < 0,
};
