import { $, Plot, curve, f, near, type Card, type int, type float } from "../kit.ts";

function quintic(from: int[], to: int[], t: float): float[] {
  const a0 = from[0] + 0.0, a1 = from[1] + 0.0, a2 = from[2] / 2;
  // 終わりの条件から、初めの 3 つで足りない分を求める
  const p = to[0] - (a0 + a1 * t + a2 * t * t), v = to[1] - (a1 + 2 * a2 * t), a = to[2] - 2 * a2;
  const a3 = (20 * p - 8 * v * t + a * t * t) / (2 * t * t * t);
  const a4 = (-30 * p + 14 * v * t - 2 * a * t * t) / (2 * t * t * t * t);
  const a5 = (12 * p - 6 * v * t + a * t * t) / (2 * t * t * t * t * t);
  const $x = (s: number) => a0 + a1 * s + a2 * s ** 2 + a3 * s ** 3 + a4 * s ** 4 + a5 * s ** 5, $v = (s: number) => a1 + 2 * a2 * s + 3 * a3 * s ** 2 + 4 * a4 * s ** 3 + 5 * a5 * s ** 4, $a = (s: number) => 2 * a2 + 6 * a3 * s + 12 * a4 * s ** 2 + 20 * a5 * s ** 3;
  for (let $k = 1; $k <= 9; $k++) { const $s = (t * $k) / 9; $($k === 1 ? "始めの速さは 1。もう動いている状態から始まる。" : $k === 9 ? "位置は 4、速さも加速も 0 で、ぴたりと止まる。" : "式のとおりに、なめらかに動く。", Plot("位置(横は時間)", { line: { d: [curve($x, 0, $s, 50)], i: [[[0, to[0]], [t, to[0]]]] } }), Plot("速さと加速(横は時間)", { line: { c: [curve($v, 0, $s, 50)], p: [curve($a, 0, $s, 50)], i: [[[0, 0], [t, 0]]] } }), { 位置: f($x($s)), 速さ: f($v($s)), 加速: f($a($s)) }); }
  return [a0, a1, a2, a3, a4, a5];
}

export const card: Card = {
  id: "quintic-polynomial-trajectory",
  name: "5 次多項式軌道",
  category: "制御・ロボティクス",
  sub: "姿勢・軌道生成",
  cost: "O(1)",
  summary: "始めと終わりの位置・速さ・加速をすべて指定し、5 次の式 1 本でなめらかにつなぐ。",
  about: [
    "ロボットの腕を急に動かすと、揺れたり壊れたりする。始めと終わりの両方で、位置・速さ・加速の 3 つを決めたいので、条件は 6 つ。係数が 6 個ある 5 次の式を使えば、ちょうど決まる。動いている途中から、別の動きへなめらかに移るときにも使える。",
  ],
  steps: [
    "始めの 3 つの条件から、低い方の 3 つの係数を決める",
    "終わりの 3 つの条件を、3 元の連立方程式として解く",
    "できた式で、時刻ごとの位置を求める",
  ],
  traits: [
    "特別な場合: 始めと終わりで止まっていれば、最小躍度の軌道と同じになる",
    "弱点: 途中の速さが上限を超えないか、別に調べる必要がある",
  ],
  legend: { d: "位置", c: "速さ", p: "加速", i: "終わりの条件" },
  input: () => [[0, 1, 0], [4, 0, 0], 3],
  main: quintic,
  check: (out: float[]) => near(out[0] + out[1] * 3 + out[2] * 9 + out[3] * 27 + out[4] * 81 + out[5] * 243, 4),
};
