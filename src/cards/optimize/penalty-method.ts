import { $, Plot, curve, f, near, type Card, type int, type float } from "../kit.ts";

function penalty(limit: float, rounds: int): float {
  // (x − 1)² を、x ≥ limit の条件で最小にする
  let mu = 0.5, x = 0.0;
  const $g = (t: number, m: number) => (t - 1) ** 2 + m * Math.max(0, limit - t) ** 2;
  $("条件がなければ、最小は x = 1。でも x は 3 以上でないといけない。", Plot("関数", { line: { i: [curve((t) => (t - 1) ** 2, -1, 5, 40)], d: [[[limit, 0], [5, 0]]] }, pt: { s: [[1, 0]] } }));
  for (let k = 0; k < rounds; k++) {
    // 罰を足した関数の微分 2(x − 1) − 2μ(limit − x) = 0 を解く
    x = (1 + mu * limit) / (1 + mu);
    $(`罰の重さ ${mu} では、最小は x = ${f(x, 2)}。条件まであと ${f(limit - x, 2)}。`, Plot("関数", { line: { i: [curve((t) => (t - 1) ** 2, -1, 5, 40)], p: [curve((t) => Math.min(25, $g(t, mu)), -1, 5, 60)], d: [[[limit, 0], [5, 0]]] }, pt: { c: [[x, $g(x, mu)]] } }), { 罰の重さ: mu });
    mu *= 4;
  }
  return x;
}

export const card: Card = {
  id: "penalty-method",
  name: "ペナルティ法",
  category: "最適化・確率的手法",
  sub: "厳密最適化",
  cost: "外側の回数 × 内側の最小化",
  summary: "守ってほしい条件を「破ると高くつく罰」に変え、罰をだんだん重くする。",
  about: [
    "条件つきの最小化は扱いにくいが、条件なしなら方法がたくさんある。条件を破った量の 2 乗に大きな数を掛けて足せば、条件なしの問題になる。初めから罰を大きくすると谷が急になって解きにくいので、少しずつ重くする。",
  ],
  steps: [
    "条件を破った量の 2 乗 × 重さ μ を、目的に足す",
    "条件なしの問題として最小を求める",
    "μ を大きくして、前の答えから続ける",
  ],
  traits: [
    "結果: 答えは条件の外側から近づく",
    "弱点: μ が大きいほど解きにくい。拡張ラグランジュ法で改善できる",
  ],
  legend: { c: "いまの最小", p: "罰を足した関数", s: "条件を守っていない", d: "条件を守る範囲" },
  input: () => [3, 6],
  main: penalty,
  check: (out: float, limit: float) => near(out, limit, 0.05),
};
