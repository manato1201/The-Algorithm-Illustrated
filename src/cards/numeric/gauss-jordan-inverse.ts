import { $, Table, f, grid, near, range, sum, type Card, type int, type float, type CellMarks } from "../kit.ts";

function inverse(a: int[][]): float[][] {
  const n = a.length, m: float[][] = grid(n, 2 * n, 0.0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) m[i][j] = a[i][j] + 0.0;
    m[i][n + i] = 1.0;
  }
  const $see = (mk: CellMarks) => Table("左: もとの行列、右: 単位行列から始める", m.map((r) => r.map((v) => f(v))), mk);
  $("右側に単位行列を並べた。", $see({}));
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) {
      if (Math.abs(m[i][k]) > Math.abs(m[p][k])) p = i;
    }
    if (p !== k) [m[p], m[k]] = [m[k], m[p]];
    const d = m[k][k];
    for (let j = 0; j < 2 * n; j++) m[k][j] /= d;
    $(`${k} 行目を ${f(d)} で割り、対角を 1 にする。`, $see({ c: range(2 * n).map((j) => [k, j]) }));
    for (let i = 0; i < n; i++) {
      if (i === k) continue;
      const t = m[i][k];
      for (let j = 0; j < 2 * n; j++) m[i][j] -= t * m[k][j];
    }
    $(`ほかの行から引いて、${k} 列目を 0 にする。`, $see({ c: range(2 * n).map((j) => [k, j]), s: range(n).map((i) => [i === k ? -1 : i, k]) }));
  }
  const out: float[][] = [];
  for (const r of m) out.push(r.slice(n, 2 * n));
  $("左が単位行列になった。右が逆行列。", $see({ d: range(n).flatMap((i) => range(n).map((j) => [i, n + j])) }));
  return out;
}

export const card: Card = {
  id: "gauss-jordan-inverse",
  name: "掃き出し法による逆行列",
  category: "数値計算",
  sub: "線形代数計算",
  cost: "O(n³)",
  summary: "行列の右に単位行列を並べ、左を単位行列に直すと、右が逆行列になる。",
  about: [
    "行列で「割る」には逆行列がいる。左を単位行列に変える行の操作は、逆行列を掛けるのと同じこと。だから、同じ操作を単位行列にもしておけば、そのまま逆行列が残る。手で計算するときの、いちばん分かりやすい方法。",
  ],
  steps: [
    "行列の右に、単位行列を並べる",
    "対角が 1、ほかの行が 0 になるように、行を割って引く",
    "左が単位行列になったら、右が逆行列",
  ],
  traits: [
    "計算量: O(n³)",
    "実際には: 連立方程式を解くだけなら、逆行列は作らない方が速く正確",
  ],
  legend: { c: "基準の行", s: "0 にした列", d: "逆行列" },
  input: () => [[[2, 1, 1], [1, 3, 2], [1, 0, 2]]],
  main: inverse,
  check: (out: float[][], a: int[][]) => range(3).every((i) => range(3).every((j) => near(sum(range(3).map((k) => a[i][k] * out[k][j])), i === j ? 1 : 0))),
};
