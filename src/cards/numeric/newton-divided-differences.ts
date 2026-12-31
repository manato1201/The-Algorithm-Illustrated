import { $, Plot, Table, curve, f, grid, near, range, type Card, type float } from "../kit.ts";

function dividedDifferences(xs: float[], ys: float[]): float[] {
  const n = xs.length, t = grid(n, n, 0.0), out: float[] = [];
  for (let i = 0; i < n; i++) t[i][0] = ys[i];
  out.push(t[0][0]);
  const $see = (say: string, m: object) => $(say, Table("差分商の表", t.map((r, i) => r.map((v, j) => (i + j < n && (j === 0 || $k.includes(`${i},${j}`)) ? f(v) : ""))), m, xs.map((x) => `x = ${x}`)), Plot("いまの曲線", { line: { d: [curve((x) => { let v = 0; for (let k = out.length - 1; k >= 0; k--) v = v * (x - xs[k]) + out[k]; return v; }, 0, 6, 60)] }, pt: { c: xs.map((x, q) => [x, ys[q]]) } })), $k: string[] = [];
  $see("1 段目に、点の値を並べる。", { d: [[0, 0]] });
  for (let j = 1; j < n; j++) {
    for (let i = 0; i + j < n; i++) {
      t[i][j] = (t[i + 1][j - 1] - t[i][j - 1]) / (xs[i + j] - xs[i]);
      $k.push(`${i},${j}`);
      if (i === 0) out.push(t[0][j]);
      $see(`(${f(t[i + 1][j - 1])} − ${f(t[i][j - 1])}) ÷ (${xs[i + j]} − ${xs[i]}) = ${f(t[i][j])}。${i ? "" : "先頭なので、式の係数になる。"}`, { c: [[i, j]], p: [[i, j - 1], [i + 1, j - 1]], d: range(j).map((q) => [0, q]).filter(([, q]) => !(i === 0 && q === j - 1)) });
    }
  }
  return out;
}

export const card: Card = {
  id: "newton-divided-differences",
  name: "ニュートンの差分商補間",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "表に O(点の数²)",
  summary: "となりとの差を割った表を 1 段ずつ作り、点が増えても前の計算を捨てずに、曲線を育てていく。",
  about: [
    "ラグランジュの形は、点を 1 つ足すと全部作り直しになる。ニュートンが 17 世紀に使っていた差分商の形なら、表に 1 列足すだけで済み、式の最後に 1 つの項が加わる。計算する回数も少なく、手で計算していた時代から長く使われてきた。",
  ],
  steps: [
    "1 段目に点の値を並べる",
    "となりの差 ÷ x の差 を、次の段に書く",
    "表の先頭の数が、そのまま式の係数になる",
    "入れ子にして、内側から計算する",
  ],
  traits: [
    "長所: 点を足しても、前の計算がそのまま使える",
    "関係: 係数は、その次数の微分に近い値になる",
  ],
  legend: { c: "いま計算した所", p: "使った 2 つ", d: "式の係数" },
  input: () => [[0, 1, 3, 4, 6], [2, 4, 1, 3, 5]],
  main: dividedDifferences,
  check: (out: float[], xs: float[], ys: float[]) => xs.every((x, i) => { let v = 0; for (let k = 4; k >= 0; k--) v = v * (x - xs[k]) + out[k]; return near(v, ys[i]); }),
};
