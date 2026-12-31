import { $, Plot, f, near, range, series, sum, type Card, type int, type float } from "../kit.ts";

function movingAverage(a: int[], w: int): float[] {
  const out: float[] = [];
  let total = 0;
  for (let i = 0; i < a.length; i++) {
    total += a[i];
    if (i >= w) total -= a[i - w];
    if (i >= w - 1) out.push(total / w);
    if (i >= w - 1) $(i >= w ? `${a[i]} を足し、${a[i - w]} を引く。合計 ${total} ÷ ${w} = ${f(total / w, 1)}。` : `初めの ${w} 個の合計は ${total}。平均は ${f(total / w, 1)}。`, Plot("値(横は時間)", { line: { i: [series(a)], d: [series(out, Math.floor(w / 2))] }, pt: { c: range(w).map((k) => [i - k, a[i - k]]), d: [[i - Math.floor(w / 2), total / w]] } }), { 合計: total });
  }
  return out;
}

export const card: Card = {
  id: "moving-average-filter",
  name: "移動平均フィルタ",
  category: "数値計算",
  sub: "信号処理",
  cost: "O(長さ)",
  summary: "近くの値の平均に置きかえて、ざらつきを取る。窓を 1 つずらすたび、入る値を足し、出る値を引くだけで済む。",
  about: [
    "測った値は、いつも細かく揺れている。まわりといっしょに平均すると、でたらめな揺れは打ち消し合い、ゆっくりした動きだけが残る。毎回足し直すと窓の広さだけ時間がかかるので、合計を持ち回る工夫が昔から使われてきた。",
  ],
  steps: [
    "初めの窓の合計を出す",
    "窓を 1 つずらし、入る値を足して、出る値を引く",
    "合計 ÷ 窓の広さ を答えにする",
  ],
  traits: [
    "窓が広い: なめらかになるが、変化がぼやけて遅れる",
    "弱点: 1 つの大きな外れ値に引っぱられる",
  ],
  legend: { i: "元の値", c: "いまの窓", d: "平均した値" },
  input: () => [[4, 6, 5, 9, 7, 12, 8, 10, 15, 11, 14, 18, 13, 17, 16, 20], 5],
  main: movingAverage,
  check: (out: float[], a: int[]) => out.every((v, i) => near(v, sum(a.slice(i, i + 5)) / 5)),
};
