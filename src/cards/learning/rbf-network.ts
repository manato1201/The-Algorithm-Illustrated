import { $, Bars, Plot, curve, f, fill, grid, range, sum, type Card, type float, type Pt } from "../kit.ts";

function rbfFit(xs: float[], ys: float[], mid: float[], wide: float): float[] {
  const m = mid.length, a = grid(m, m + 1, 0.0);
  for (let k = 0; k < xs.length; k++) {
    const h: float[] = [];
    for (const c of mid) h.push(Math.exp(-((xs[k] - c) * (xs[k] - c)) / (2 * wide * wide)));
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < m; j++) a[i][j] += h[i] * h[j];
      a[i][m] += h[i] * ys[k];
    }
  }
  for (let i = 0; i < m; i++) a[i][i] += 1e-6;
  for (let c = 0; c < m; c++) {
    for (let r = 0; r < m; r++) {
      if (r === c) continue;
      const q = a[r][c] / a[c][c];
      for (let k = c; k <= m; k++) a[r][k] -= q * a[c][k];
    }
  }
  const w: float[] = [];
  for (let i = 0; i < m; i++) w.push(a[i][m] / a[i][i]);
  const $h = (k: number, x: number) => Math.exp(-((x - mid[k]) ** 2) / (2 * wide * wide)), $d = xs.map((x, i) => [x, ys[i]] as Pt);
  $("データの上に、5 つの山を等しい間で並べる。", Plot("山とデータ", { line: { p: mid.map((_, k) => curve((x) => $h(k, x), 0, 6.4, 40)) }, pt: { i: $d }, box: [0, -2, 6.4, 2] }), Bars("重み(× 10)", fill(m, 0), {}));
  for (let $k = 0; $k < m; $k++) $(`${$k} 番の山に、重み ${f(w[$k])} を掛けて足す。`, Plot("山とデータ", { line: { p: range($k).map((q) => curve((x) => w[q] * $h(q, x), 0, 6.4, 40)), c: [curve((x) => w[$k] * $h($k, x), 0, 6.4, 40)], d: [curve((x) => sum(range($k + 1).map((q) => w[q] * $h(q, x))), 0, 6.4, 50)] }, pt: { i: $d }, box: [0, -2, 6.4, 2] }), Bars("重み(× 10)", w.map((v, q) => (q <= $k ? Math.round(v * 10) : 0)), { c: $k, p: range($k) }));
  return w;
}

export const card: Card = {
  id: "rbf-network",
  name: "放射基底関数ネットワーク",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "O(データ × 山の数²)",
  summary: "入力の近くの山ほど強く反応する部品を並べ、その重み付きの和で関数を表す。重みは連立方程式で一度に決まる。",
  about: [
    "1988 年、ブルームヘッドとロウは、離れた点の間を山形の関数で埋める補間の方法を、3 層の神経回路とみなせることを示した。山の場所を決めてしまえば、重みは最小二乗法で一度に解け、少しずつ学ぶ必要がない。どの山が効いているかが分かりやすいのも長所。",
  ],
  steps: [
    "入力の上に、山(中心と幅)を並べる",
    "データごとに、それぞれの山の反応を計算する",
    "ずれの 2 乗が最小になる重みを、連立方程式で解く",
    "重みを掛けた山を足すと、予想の曲線になる",
  ],
  traits: [
    "幅: 狭いとデータの間がへこみ、広いと細かい形が出ない",
  ],
  legend: { p: "重みを掛けた山", d: "足した曲線", c: "いま足した山", i: "データ" },
  input: () => [[0, 0.8, 1.6, 2.4, 3.2, 4, 4.8, 5.6, 6.4], [0.1, 0.8, 1, 0.6, 0, -0.7, -1, -0.6, 0.1], [0, 1.6, 3.2, 4.8, 6.4], 1.2],
  main: rbfFit,
  check: (out: float[], xs: float[], ys: float[], mid: float[], wide: float) => sum(xs.map((x, i) => (sum(out.map((w, k) => w * Math.exp(-((x - mid[k]) ** 2) / (2 * wide * wide)))) - ys[i]) ** 2)) < 0.05,
};
