import { $, Lanes, Plot, f, near, series, sum, type Card, type int, type float } from "../kit.ts";

function sir(spread: float, heal: float, days: int): float[][] {
  let s = 99.0, i = 1.0, r = 0.0;
  const out: float[][] = [[s, i, r]];
  for (let t = 1; t <= days; t++) {
    const sick = (spread * s * i) / 100, well = heal * i;
    s -= sick;
    i += sick - well;
    r += well;
    out.push([s, i, r]);
    if (t % 4 === 0) $(sick > well ? `${t} 日目。新しくかかる人(${f(sick, 1)})が、治る人(${f(well, 1)})より多い。` : `${t} 日目。治る人(${f(well, 1)})の方が多くなり、流行がおさまっていく。`, Plot("人数の割合(青: まだ、赤: 感染中、緑: 治った)", { line: { p: [series(out.map((v) => v[0]))], s: [series(out.map((v) => v[1]))], d: [series(out.map((v) => v[2]))] } }), Lanes("いまの内訳(%)", [["全員", [[0, s, "まだ", "p"], [s, s + i, "感染中", "s"], [s + i, 100, "治った", "d"]]]]), { 感染中: f(i, 1) });
  }
  return out;
}

export const card: Card = {
  id: "sir-epidemic-model",
  name: "SIR モデル",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "O(歩数)",
  summary: "人を「まだ・感染中・治った」の 3 つに分け、流行の山がどうできるかを計算する。",
  about: [
    "1927 年、ケルマックとマッケンドリックは、流行がなぜ全員にかかる前に終わるのかを、簡単な式で説明した。治った人が増えて、感染中の人が次にうつす相手に出会えなくなるからだ。1 人が何人にうつすかで、流行の山の高さが決まる。",
  ],
  steps: [
    "まだの人と感染中の人が出会う数に比例して、感染が広がる",
    "感染中の人は、決まった割合で治る",
    "3 つの人数を、少しずつ進めて計算する",
  ],
  traits: [
    "基本再生産数: うつす速さ ÷ 治る速さ。1 より大きいと流行する",
    "対策の意味: うつす速さを下げると、山が低く、遅くなる",
  ],
  legend: { p: "まだの人", s: "感染中の人", d: "治った人" },
  model: "実際の流行はもっと複雑です。しくみを知るための簡単な計算で、予測には使えません。",
  input: () => [0.5, 0.15, 60],
  main: sir,
  check: (out: float[][]) => near(sum(out.at(-1)!), 100, 1e-6) && Math.max(...out.map((v) => v[1])) > 25 && out.at(-1)![1] < 5,
};
