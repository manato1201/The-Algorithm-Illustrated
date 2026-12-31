import { $, Plot, curve, f, near, type Card, type int, type float } from "../kit.ts";

function subgradient(start: float, rounds: int): float {
  // f(x) = |x − 2| + |x + 1| ÷ 2 の最小は x = 2
  let x = start, best = start, low = Math.abs(x - 2) + Math.abs(x + 1) / 2;
  const $f = (t: number) => Math.abs(t - 2) + Math.abs(t + 1) / 2;
  for (let k = 1; k <= rounds; k++) {
    const g = (x > 2 ? 1 : -1) + (x > -1 ? 0.5 : -0.5);
    $(`x = ${f(x, 2)} での劣勾配は ${g}。${g > 0 ? "左" : "右"}へ ${f(Math.abs((2 * g) / k), 2)} 進む。`, Plot("角のある関数", { line: { i: [curve($f, -4, 7, 44)], p: [[[x - 2, $f(x) - 2 * g], [x + 2, $f(x) + 2 * g]]] }, pt: { c: [[x, $f(x)]], d: [[best, $f(best)]] } }), { いちばんよい値: f(low, 2) });
    x -= (2 * g) / k;
    const v = Math.abs(x - 2) + Math.abs(x + 1) / 2;
    if (v < low) {
      low = v;
      best = x;
    }
  }
  $(`いちばんよかったのは x = ${f(best, 2)}。`, Plot("角のある関数", { line: { i: [curve($f, -4, 7, 44)] }, pt: { d: [[best, $f(best)]] } }), { いちばんよい値: f(low, 2) });
  return best;
}

export const card: Card = {
  id: "subgradient-method",
  name: "劣勾配法",
  category: "最適化・確率的手法",
  sub: "厳密最適化",
  cost: "O(1/ε²)",
  summary: "角があって微分できない関数を、角でも使える「劣勾配」で下っていく。",
  about: [
    "絶対値のように角のある関数では、いちばん低い所に微分がない。角の所では「下から支える直線の傾き」のどれかを使い、歩幅を少しずつ小さくすれば、値は上下しながらも底に近づく。1960 年代にショアが考えた。",
  ],
  steps: [
    "いまの場所で、下から支える直線の傾きを 1 つ選ぶ",
    "その逆向きへ、だんだん小さくする歩幅で進む",
    "上がることもあるので、いちばんよかった場所を覚えておく",
  ],
  traits: [
    "歩幅: 合計は無限、でも 0 に近づくように(1/k など)",
    "弱点: 遅い。勾配降下法より多くの回数がいる",
  ],
  legend: { c: "いまの場所", p: "劣勾配の直線", d: "いちばんよい場所" },
  input: () => [6, 12],
  main: subgradient,
  check: (out: float) => near(out, 2, 0.35),
};
