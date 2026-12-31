import { $, Bars, Plot, curve, f, fill, nextRand, sum, type Card, type int, type float } from "../kit.ts";

function exponential(n: int, seed: int): float[] {
  const out: float[] = [], bin = fill(8, 0);
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    const u = s / 2147483647;
    const x = -Math.log(1 - u);
    out.push(x);
    bin[Math.min(7, Math.floor(x * 2))]++;
    $(`乱数 ${f(u)} の高さから横へ進むと、値は ${f(x)}。`, Plot("累積した確率", { line: { p: [curve((t) => 1 - Math.exp(-t), 0, 4.5, 60)], c: [[[0, u], [Math.min(4.5, x), u], [Math.min(4.5, x), 0]]] }, pt: { d: out.filter((v) => v < 4.5).map((v) => [v, 0]) } }), Bars("出てきた値の数(0.5 ごと)", bin, { d: Math.min(7, Math.floor(x * 2)) }));
  }
  return out;
}

export const card: Card = {
  id: "inverse-transform-sampling",
  name: "逆関数法",
  category: "ゲーム/競技プログラミング",
  sub: "ゲームバランス・乱数制御",
  cost: "1 回が O(1)",
  summary: "一様な乱数を「累積した確率」の高さとみなし、横に進んでぶつかった所を答えにして、好きな分布の乱数を作る。",
  about: [
    "計算機がくれるのは、0〜1 の平らな乱数だけ。電話が鳴る間隔のような「短いほど多い」乱数がほしいとき、累積した確率のグラフを逆に読めばよい。グラフの急な所(よく起こる値)ほど、多くの高さがそこへ集まる。どの分布でも使える、最も基本の方法。",
  ],
  steps: [
    "0〜1 の乱数 u を作る",
    "累積した確率が u になる値 x を求める",
    "指数分布なら x = −log(1 − u) ÷ 割合",
  ],
  traits: [
    "条件: 累積した確率の逆の式が書けること",
    "使いどころ: 敵が現れる間隔、壊れるまでの時間",
  ],
  legend: { c: "いまの乱数", p: "累積した確率", d: "出てきた値" },
  big: true,
  input: () => [16, 5],
  main: exponential,
  check: (out: float[]) => out.every((v) => v >= 0) && Math.abs(sum(out) / 16 - 1) < 0.5,
};
