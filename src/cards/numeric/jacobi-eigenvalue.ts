import { $, Plot, Table, f, grid, near, range, series, sum, type Card, type int, type float } from "../kit.ts";

function jacobiEigen(a: int[][]): float[] {
  const n = a.length, m: float[][] = grid(n, n, 0.0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) m[i][j] = a[i][j] + 0.0;
  }
  const $e: number[] = [];
  for (let t = 0; t < 30; t++) {
    let p = 0, q = 1;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (Math.abs(m[i][j]) > Math.abs(m[p][q])) {
          p = i;
          q = j;
        }
      }
    }
    $e.push(Math.abs(m[p][q]));
    if (Math.abs(m[p][q]) < 1e-9) break;
    const $v = m[p][q];
    if (t < 5) $(`対角の外でいちばん大きいのは ${f($v, 3)}。ここを消す。`, Table("行列", m.map((r) => r.map((v) => f(v, 3))), { c: [[p, q], [q, p]] }), Plot("いちばん大きいはみ出し", { line: { c: [series($e)] } }));
    const w = Math.atan2(2 * m[p][q], m[p][p] - m[q][q]) / 2, c = Math.cos(w), s = Math.sin(w);
    for (let k = 0; k < n; k++) {
      const u = m[k][p], v = m[k][q];
      m[k][p] = c * u + s * v;
      m[k][q] = c * v - s * u;
    }
    for (let k = 0; k < n; k++) {
      const u = m[p][k], v = m[q][k];
      m[p][k] = c * u + s * v;
      m[q][k] = c * v - s * u;
    }
    if (t < 5) $(`${f((w * 180) / Math.PI, 1)} 度回すと、そのマスが 0 になった。`, Table("行列", m.map((r) => r.map((v) => f(v, 3))), { s: [[p, q], [q, p]] }));
  }
  const out: float[] = [];
  for (let i = 0; i < n; i++) out.push(m[i][i]);
  $("対角だけが残った。並んだ値が固有値。", Table("行列", m.map((r) => r.map((v) => f(v, 3))), { d: range(n).map((i) => [i, i]) }), Plot("いちばん大きいはみ出し", { line: { c: [series($e)] } }));
  return out;
}

export const card: Card = {
  id: "jacobi-eigenvalue",
  name: "ヤコビ法(固有値)",
  category: "数値計算",
  sub: "線形代数計算",
  cost: "1 周が O(n³)",
  summary: "対称な行列のいちばん大きいはみ出しを回転で消し続け、対角だけにする。",
  about: [
    "1846 年、ヤコビは惑星の軌道の計算のために、対称な行列の固有値を求める方法を考えた。対角の外で最も大きい値を、ちょうどよい回転で 0 にする。ほかの所は少し戻るが、全体のはみ出しは必ず減り、最後は対角に固有値が並ぶ。",
  ],
  steps: [
    "対角の外で、絶対値が最も大きいマスを選ぶ",
    "そのマスが 0 になる角度で、行と列を回す",
    "はみ出しがなくなるまでくり返す",
  ],
  traits: [
    "計算量: 1 回が O(n)。数周で終わる",
    "長所: とても正確。並列にもしやすい",
  ],
  legend: { c: "消すマス", s: "0 になったマス", d: "固有値" },
  input: () => [[[4, 2, 1], [2, 5, 3], [1, 3, 6]]],
  main: jacobiEigen,
  check: (out: float[]) => near(sum(out), 15, 1e-6) && near(out[0] * out[1] * out[2], 4 * (30 - 9) - 2 * (12 - 3) + 1 * (6 - 5), 1e-6),
};
