import { $, Plot, f, range, series, type Card, type int, type float } from "../kit.ts";

function symplecticEuler(h: float, steps: int): float[] {
  // ばね: 加速度 = −x
  let x = 1.0, v = 0.0;
  const $a: [number, number][] = [[1, 0]], $b: [number, number][] = [[1, 0]], $ea = [0.5], $eb = [0.5];
  for (let i = 1; i <= steps; i++) {
    v -= h * x;
    x += h * v;
    const $o = $b[$b.length - 1];
    $b.push([$o[0] + h * $o[1], $o[1] - h * $o[0]]);
    $a.push([x, v]);
    $ea.push((x * x + v * v) / 2);
    $eb.push(($b[i][0] ** 2 + $b[i][1] ** 2) / 2);
    if (i % 4 === 0) $(`${i} 歩目。エネルギーは ${f((x * x + v * v) / 2, 3)}。ふつうのオイラー法では ${f($eb[i], 2)} まで増えた。`, Plot("場所(横)と速度(縦)", { line: { s: [$b.filter(([p, q]) => Math.abs(p) < 3 && Math.abs(q) < 3)], c: [$a], i: [range(61).map((k) => [Math.cos(k / 9.5), Math.sin(k / 9.5)] as [number, number])] } }), Plot("エネルギー", { line: { s: [series($eb.filter((e) => e < 4))], c: [series($ea)] } }));
  }
  return [x, v];
}

export const card: Card = {
  id: "symplectic-euler",
  name: "シンプレクティック・オイラー法",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "1 歩が O(1)",
  summary: "速度を先に直し、新しい速度で場所を動かすだけで、エネルギーが増え続けなくなる。",
  about: [
    "惑星の動きをオイラー法で計算すると、軌道がだんだん外へ広がってしまう。速さを直してから場所を動かす、という順番に変えるだけで、エネルギーが増えも減りもせず揺れるだけになる。ゲームの物理計算の多くは、この形で動いている。",
  ],
  steps: [
    "いまの場所での力から、速度を直す",
    "直した速度で、場所を動かす",
    "くり返す",
  ],
  traits: [
    "正確さ: 1 次だが、長く計算しても壊れない",
    "理由: 場所と速度の平面で、面積が変わらない",
  ],
  legend: { c: "この方法", s: "ふつうのオイラー法", i: "正しい軌道" },
  input: () => [0.3, 40],
  main: symplecticEuler,
  check: (out: float[]) => Math.abs((out[0] ** 2 + out[1] ** 2) / 2 - 0.5) < 0.12,
};
