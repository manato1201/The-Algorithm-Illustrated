import { $, Plot, Table, f, grid, near, range, series, sum, type Card, type int, type float } from "../kit.ts";

function qrAlgorithm(a: int[][], rounds: int): float[] {
  const n = a.length;
  let m: float[][] = grid(n, n, 0.0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) m[i][j] = a[i][j] + 0.0;
  }
  const $e: number[] = [];
  $("この行列の固有値を、全部求めたい。", Table("行列", m.map((r) => r.map((v) => f(v, 3)))));
  for (let t = 0; t < rounds; t++) {
    const q: float[][] = grid(n, n, 0.0), r: float[][] = grid(n, n, 0.0), next: float[][] = grid(n, n, 0.0);
    for (let j = 0; j < n; j++) {
      const v: float[] = [];
      for (let i = 0; i < n; i++) v.push(m[i][j]);
      for (let k = 0; k < j; k++) {
        for (let i = 0; i < n; i++) r[k][j] += q[i][k] * m[i][j];
        for (let i = 0; i < n; i++) v[i] -= r[k][j] * q[i][k];
      }
      let len = 0.0;
      for (const x of v) len += x * x;
      r[j][j] = Math.sqrt(len);
      for (let i = 0; i < n; i++) q[i][j] = v[i] / r[j][j];
    }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        for (let k = 0; k < n; k++) next[i][j] += r[i][k] * q[k][j];
      }
    }
    m = next;
    $e.push(Math.max(...range(n).flatMap((i) => range(i).map((j) => Math.abs(m[i][j])))));
    if (t < 6 || t === rounds - 1) $(`${t + 1} 回目。対角より下は、大きくても ${f($e[t], 4)}。`, Table("行列", m.map((s) => s.map((v) => f(v, 3))), { c: range(n).flatMap((i) => range(i).map((j) => [i, j])), d: range(n).map((i) => [i, i]) }), Plot("対角より下の、いちばん大きい値", { line: { c: [series($e, 1)] } }));
  }
  const out: float[] = [];
  for (let i = 0; i < n; i++) out.push(m[i][i]);
  return out;
}

export const card: Card = {
  id: "qr-algorithm-eigenvalues",
  name: "QR 法",
  category: "数値計算",
  sub: "線形代数計算",
  cost: "1 回が O(n³)",
  summary: "行列を QR に分けて逆の順に掛け直すだけで、すべての固有値が対角に並ぶ。",
  about: [
    "1961 年にフランシスとクブラノフスカヤが、別々に見つけた。A = QR と分けて RQ と掛け直しても、固有値は変わらない。ふしぎなことに、これをくり返すだけで対角より下が 0 に近づいていく。20 世紀の最も大切な算法の 1 つに選ばれている。",
  ],
  steps: [
    "行列を、直角な行列 Q と上三角の行列 R に分ける",
    "逆の順に R × Q を計算し、新しい行列にする",
    "対角より下が 0 に近づくまでくり返す",
  ],
  traits: [
    "速くする: 先にヘッセンベルク形に直し、ずらし(シフト)を入れる",
    "べき乗法との関係: 全部の向きを同時に行うべき乗法になっている",
  ],
  legend: { c: "対角より下(0 に近づく)", d: "固有値" },
  input: () => [[[4, 1, 2], [1, 3, 0], [2, 0, 5]], 14],
  main: qrAlgorithm,
  check: (out: float[]) => near(sum(out), 12, 1e-6) && near(out[0] * out[1] * out[2], 4 * 15 - 5 - 2 * 6, 1e-2),
};
