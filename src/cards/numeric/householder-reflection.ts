import { $, Plane, Table, f, fill, grid, near, range, type Card, type int, type float } from "../kit.ts";

function householder(a: int[][]): float[][] {
  const n = a.length, m: float[][] = grid(n, n, 0.0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) m[i][j] = a[i][j] + 0.0;
  }
  $("対角より下を、列ごとに 0 にしていく。", Table("行列", m.map((r) => r.map((v) => f(v)))));
  for (let k = 0; k < n - 1; k++) {
    const v: float[] = fill(n, 0.0);
    let len = 0.0;
    for (let i = k; i < n; i++) len += m[i][k] * m[i][k];
    len = Math.sqrt(len);
    for (let i = k; i < n; i++) v[i] = m[i][k];
    const $x = [v[k], v[k + 1]];
    v[k] += m[k][k] >= 0 ? len : -len;
    let vv = 0.0;
    for (const q of v) vv += q * q;
    $(`${k} 列目の長さは ${f(len)}。軸の上へ映す鏡を決める。`, Table("行列", m.map((r) => r.map((q) => f(q))), { c: range(k, n).map((i) => [i, k]) }), Plane("上の 2 つの成分で見た鏡", { box: [-6, -6, 6, 6], seg: { c: [[0, 0, $x[0], $x[1]]], d: [[0, 0, $x[0] - v[k], 0]], p: [[-v[k + 1] * 0.8, v[k] * 0.8, v[k + 1] * 0.8, -v[k] * 0.8]] } }));
    for (let j = k; j < n; j++) {
      let dot = 0.0;
      for (let i = k; i < n; i++) dot += v[i] * m[i][j];
      for (let i = k; i < n; i++) m[i][j] -= (2 * dot * v[i]) / vv;
    }
    $(`全部の列を同じ鏡に映した。${k} 列目は、対角より下が 0 になった。`, Table("行列", m.map((r) => r.map((q) => f(q))), { d: range(k, n).map((i) => [i, k]) }));
  }
  return m;
}

export const card: Card = {
  id: "householder-reflection",
  name: "ハウスホルダー変換",
  category: "数値計算",
  sub: "線形代数計算",
  cost: "O(n²)",
  summary: "鏡に映すように向きを変え、ベクトルの 2 つ目より下を一度に 0 にする。",
  about: [
    "グラム・シュミットの方法は、誤差がたまると直角が崩れてしまう。1958 年にハウスホルダーは、「ちょうどよい鏡」を置けば、どんなベクトルも 1 本の軸の上に映せることを使った。鏡に映しても長さが変わらないので、誤差が増えない。",
  ],
  steps: [
    "ベクトルと、同じ長さの軸の上のベクトルとの真ん中に、鏡を置く",
    "鏡に映すと、1 つ目だけに値が残り、あとは 0 になる",
    "これを列ごとにくり返すと、QR 分解になる",
  ],
  traits: [
    "計算量: 1 回の鏡が O(n²)",
    "安定: 映しても長さが変わらない",
  ],
  legend: { c: "映す前", p: "鏡", d: "映した後" },
  input: () => [[[4, 1, 2], [3, 5, 1], [0, 2, 3]]],
  main: householder,
  check: (out: float[][]) => range(3).every((i) => range(i).every((j) => near(out[i][j], 0))) && near(Math.abs(out[0][0] * out[1][1] * out[2][2]), 55),
};
