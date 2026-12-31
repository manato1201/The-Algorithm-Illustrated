import { $, Bars, Plot, fill, series, type Card, type int, type float } from "../kit.ts";

function phaseCorrelation(a: float[], move: int): int {
  const n = a.length, b = fill(n, 0.0), peak = fill(n, 0.0);
  // b は、a を move だけずらして、明るさを 2 倍にした物
  for (let i = 0; i < n; i++) b[(i + move) % n] = 2 * a[i];
  const $see = (say: string, k: number, d: number) => $(say, Plot("2 つの信号", { line: { i: [series(a, 0, 1)], p: [series(b, 0, 1)] }, box: [0, 0, n - 1, 20] }), Bars("戻した値(× 100)", peak.map((v) => Math.round((v * 100) / n)), d >= 0 ? { d } : { c: k % n }));
  $see("青い信号は、もとの信号をずらして、明るさを 2 倍にした物。どれだけずれたかを調べる。", 0, -1);
  for (let k = 0; k < n; k++) {
    let ar = 0.0, ai = 0.0, br = 0.0, bi = 0.0;
    for (let i = 0; i < n; i++) {
      const w = (-2 * Math.PI * k * i) / n;
      ar += a[i] * Math.cos(w);
      ai += a[i] * Math.sin(w);
      br += b[i] * Math.cos(w);
      bi += b[i] * Math.sin(w);
    }
    // b × a の共役。大きさで割って、向きだけにする
    let re = br * ar + bi * ai, im = bi * ar - br * ai;
    const len = Math.hypot(re, im);
    if (len > 1e-9) {
      re /= len;
      im /= len;
    }
    for (let i = 0; i < n; i++) {
      const w = (2 * Math.PI * k * i) / n;
      peak[i] += re * Math.cos(w) - im * Math.sin(w);
    }
    if (k < 6 || k % 2 === 1) $see(`周波数 ${k} まで足した。向きだけを元に戻すと、同じ所で山が強め合う。`, peak.indexOf(Math.max(...peak)), -1);
  }
  let best = 0;
  for (let i = 1; i < n; i++) {
    if (peak[i] > peak[best]) best = i;
  }
  $see(`${best} の所に、とがった山が 1 本立った。ずれは ${best}。`, 0, best);
  return best;
}

export const card: Card = {
  id: "phase-correlation",
  name: "位相限定相関(ずれを山にする)",
  category: "コンピュータビジョン",
  sub: "ロバスト推定",
  cost: "O(n log n)",
  summary: "2 枚の写真の周波数の「向き」だけを比べて元に戻すと、ずれた量の所に、とがった 1 本の山が立つ。",
  about: [
    "2 枚の写真のずれを、1 つずつずらして比べると、とても時間がかかり、明るさの違いにも弱い。1975 年、クグリンとハインズは、ずらすことが、周波数の世界では「向きが回る」だけになる性質を使った。大きさを捨てて向きだけを残すので、明るさが違っても 1 回で分かる。衛星写真や手ぶれの補正に使われている。",
  ],
  steps: [
    "2 枚をフーリエ変換する",
    "片方と、もう片方の複素共役を掛ける",
    "大きさで割って、向きだけにする",
    "逆変換すると、ずれの量の所に山が立つ",
  ],
  traits: [
    "明るさ: 2 枚の明るさが違っても、山の場所は変わらない",
  ],
  legend: { i: "もとの信号", p: "ずれた信号", d: "山", c: "足している周波数" },
  model: "横 1 列の信号で、フーリエ変換は式どおりに計算している。",
  input: () => [[1, 2, 6, 9, 5, 2, 1, 1, 3, 1, 1, 1], 5],
  main: phaseCorrelation,
  check: (out: int) => out === 5,
};
