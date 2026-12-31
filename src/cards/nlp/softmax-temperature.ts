import { $, Bars, f, range, type Card, type float } from "../kit.ts";

function temperature(score: float[], temps: float[]): float[] {
  const out: float[] = [];
  for (const t of temps) {
    const p: float[] = [];
    let all = 0.0, h = 0.0;
    for (const v of score) {
      p.push(Math.exp(v / t));
      all += Math.exp(v / t);
    }
    for (let i = 0; i < p.length; i++) {
      p[i] /= all;
      h -= p[i] * Math.log2(p[i]);
    }
    out.push(h);
    $(`温度 ${t}。いちばんの語が選ばれる確率は ${f(p[0] * 100, 1)}%。${t < 1 ? "差が広がる。" : t > 1 ? "差が縮まる。" : "元の点数のまま。"}`, Bars("点数", score, {}), Bars("確率(%)", p.map((v) => Math.round(v * 100)), { c: 0, p: range(4).map((k) => k + 1) }), Bars("ばらつき(ビット × 10)", out.map((v) => Math.round(v * 10)), { d: out.length - 1 }));
  }
  return out;
}

export const card: Card = {
  id: "softmax-temperature",
  name: "温度つきソフトマックス",
  category: "自然言語処理",
  sub: "言語モデル・分散表現",
  cost: "O(語の種類)",
  summary: "点数を「温度」で割ってから確率に直す。温度が低いと決まった答えに、高いと変化のある答えになる。",
  about: [
    "統計力学で、熱いほど粒がいろいろな状態を取ることを表す式が、19 世紀にボルツマンによって作られた。点数を確率に直すソフトマックスは、これと同じ形をしている。文章を作る AI でも、同じ点数の表のまま、温度を変えるだけで、堅い文と自由な文を作り分けられる。",
  ],
  steps: [
    "点数を温度で割る",
    "それぞれ e の何乗かを計算する",
    "合計で割って、確率にする",
  ],
  traits: [
    "温度 → 0: いちばん点の高い物だけが選ばれる",
    "温度 → 大: どれも同じ確率に近づく",
  ],
  legend: { c: "いちばん確率の高い語", p: "ほかの語の確率", d: "ばらつき" },
  input: () => [[3, 2, 1.5, 0.5, 0], [0.2, 0.5, 1, 1.5, 3, 10]],
  main: temperature,
  check: (out: float[]) => out.every((v, i) => i === 0 || v > out[i - 1]) && out[5] < Math.log2(5) + 1e-9,
};
