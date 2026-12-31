import { $, Plane, Plot, f, near, type Card, type int, type float } from "../kit.ts";

function easing(steps: int): float[] {
  const out: float[] = [];
  const $a: number[][] = [], $b: number[][] = [], $c: number[][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const stop = 1 - Math.pow(1 - t, 3);
    const both = t * t * (3 - 2 * t);
    out.push(both);
    $a.push([t, t]);
    $b.push([t, stop]);
    $c.push([t, both]);
    $(`時間 ${f(t)}。一定なら ${f(t)}、ゆっくり止まるなら ${f(stop)}、両方ゆっくりなら ${f(both)} の場所。`, Plane("動く点(コマごとの跡)", { box: [-0.05, -0.1, 1.05, 0.5], pt: { i: $a.map(([, v]) => [v, 0.4]), d: $b.map(([, v]) => [v, 0.2]), c: $c.map(([, v]) => [v, 0]) } }), Plot("場所(縦)と時間(横)", { line: { i: [[[0, 0], [1, 1]], $a], d: [$b], c: [$c] } }));
  }
  return out;
}

export const card: Card = {
  id: "easing-functions",
  name: "イージング関数",
  category: "CG・3Dレンダリング",
  sub: "アニメーション",
  cost: "1 コマが O(1)",
  summary: "時間の割合を曲線で引き直し、「ゆっくり始まり、ゆっくり止まる」動きを式 1 つで作る。",
  about: [
    "一定の速さで動く物は、機械のように見える。1930 年代、アニメの会社の描き手たちは、始まりと終わりの絵を多めに描く「間」の付け方を原則としてまとめた。計算機では、0〜1 の時間を別の 0〜1 に変える関数を 1 つはさむだけで、同じ効果が出せる。",
  ],
  steps: [
    "経過した割合 t(0〜1)を求める",
    "曲線で引き直した e(t) を計算する",
    "始まり + (終わり − 始まり) × e(t) に置く",
  ],
  traits: [
    "ゆっくり始まる: t³、ゆっくり止まる: 1 − (1 − t)³",
    "両方: 3t² − 2t³",
  ],
  legend: { i: "一定の速さ", d: "ゆっくり止まる", c: "両方ゆっくり" },
  input: () => [16],
  main: easing,
  check: (out: float[]) => near(out[8], 0.5, 1e-9) && out[16] === 1,
};
