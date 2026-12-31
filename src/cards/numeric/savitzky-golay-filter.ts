import { $, Plot, curve, f, maxOf, range, series, sum, type Card, type int, type float } from "../kit.ts";

function savgol(a: int[], weight: int[], total: int): float[] {
  const h = Math.floor(weight.length / 2), out: float[] = [], $m: number[] = [];
  for (let i = h; i < a.length - h; i++) {
    let v = 0;
    for (let k = -h; k <= h; k++) v += weight[k + h] * a[i + k];
    out.push(v / total);
    const $w = range(5).map((k) => a[i + k - 2]), $y = v / total, $b = (-2 * $w[0] - $w[1] + $w[3] + 2 * $w[4]) / 10, $c = (2 * $w[0] - $w[1] - 2 * $w[2] - $w[3] + 2 * $w[4]) / 14;
    $m.push(sum($w) / 5);
    $(`5 点に放物線を当てはめると、真ん中は ${f($y, 1)}。平均なら ${f(sum($w) / 5, 1)}。`, Plot("値(横は時間)", { line: { i: [series(a)], d: [series(out, h)], s: [series($m, h)], p: [curve((x) => $y + $b * (x - i) + $c * (x - i) * (x - i), i - 2, i + 2, 16)] }, pt: { c: $w.map((q, k) => [i + k - 2, q]), d: [[i, $y]] } }));
  }
  return out;
}

export const card: Card = {
  id: "savitzky-golay-filter",
  name: "サビツキー・ゴーレイ法",
  category: "数値計算",
  sub: "信号処理",
  cost: "O(長さ × 窓)",
  summary: "窓の中の点に放物線を当てはめ、その真ん中の値を採る。山の高さや鋭さをつぶさずに、ざらつきだけを取る。",
  about: [
    "移動平均は、とがった山をつぶしてしまう。1964 年、化学者のサビツキーとゴーレイは、分析の機械が出す山の形を残したまま滑らかにするため、放物線を当てはめる方法を発表した。当てはめは毎回解かなくてもよく、決まった重みを掛けて足すだけで済む。",
  ],
  steps: [
    "窓の 5 点に、放物線を最小二乗で当てはめる",
    "真ん中の値は (−3, 12, 17, 12, −3) ÷ 35 の重み付きの和になる",
    "窓を 1 つずつずらす",
  ],
  traits: [
    "長所: 山の高さと幅が、移動平均よりずっとよく残る",
    "応用: 重みを変えると、なめらかな傾きも出せる",
  ],
  legend: { i: "元の値", c: "窓の 5 点", p: "当てはめた放物線", d: "答え", s: "移動平均なら" },
  input: () => [[2, 3, 2, 4, 3, 8, 19, 30, 18, 9, 4, 3, 4, 2, 3, 2], [-3, 12, 17, 12, -3], 35],
  main: savgol,
  check: (out: float[]) => out.length === 12 && maxOf(out) > 25,
};
