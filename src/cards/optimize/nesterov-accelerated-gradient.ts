import { $, Plot, f, series, type Card, type int, type float } from "../kit.ts";

function nesterov(start: int[], rate: float, rounds: int): float[] {
  // f(x, y) = x² ÷ 2 + 4y²。x の向きだけ、谷がゆるい
  let x = start[0] + 0.0, y = start[1] + 0.0, px = x, py = y;
  const $a: number[][] = [[x, y]], $b: number[][] = [[x, y]], $v: number[] = [x * x / 2 + 4 * y * y], $w = [...$v];
  for (let k = 1; k <= rounds; k++) {
    const m = (k - 1) / (k + 2);
    const qx = x + m * (x - px), qy = y + m * (y - py);
    px = x;
    py = y;
    x = qx - rate * qx;
    y = qy - rate * 8 * qy;
    const $g = $b[$b.length - 1];
    $a.push([x, y]);
    $b.push([$g[0] - rate * $g[0], $g[1] - rate * 8 * $g[1]]);
    $v.push(x * x / 2 + 4 * y * y);
    $w.push($b.at(-1)![0] ** 2 / 2 + 4 * $b.at(-1)![1] ** 2);
    $(`${k} 回目。勢い ${f(m, 2)} を足した先の勾配で進む。`, Plot("通った道", { line: { p: [$b as [number, number][]], c: [$a as [number, number][]] }, pt: { c: [[x, y]], d: [[0, 0]] } }), Plot("関数の値", { line: { p: [series($w)], c: [series($v)] } }), { 加速あり: f($v.at(-1)!, 3), 加速なし: f($w.at(-1)!, 3) });
  }
  return [x, y];
}

export const card: Card = {
  id: "nesterov-accelerated-gradient",
  name: "ネステロフの加速勾配法",
  category: "最適化・確率的手法",
  sub: "厳密最適化",
  cost: "O(1/√ε)",
  summary: "勢いで進んだ先の傾きを先に見てから曲がり、勾配降下法より速く底に着く。",
  about: [
    "勢いをつけると速いが、通りすぎて戻るのに時間がかかる。「勢いで進んだら着く場所」の傾きを使えば、行きすぎる前にブレーキがかかる。1983 年に、勾配だけを使う方法の中でこれより本質的に速いものはないと示された。",
  ],
  steps: [
    "いまの勢いで進んだ、仮の場所を求める",
    "仮の場所の勾配で、次の場所を決める",
    "前の場所との差を、次の勢いにする",
  ],
  traits: [
    "計算量: 誤差が回数の 2 乗に反比例して減る(勾配降下法は 1 乗)",
    "使いどころ: 機械学習の最適化",
  ],
  legend: { c: "加速あり", p: "加速なし(比べるため)" },
  input: () => [[-4, 3], 0.1, 20],
  main: nesterov,
  check: (out: float[]) => Math.hypot(...out) < 0.6,
};
