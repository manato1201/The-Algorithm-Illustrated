import { $, Plane, Table, f, grid, near, range, type Card, type int, type float } from "../kit.ts";

function givens(a: int[][]): float[][] {
  const n = a.length, m: float[][] = grid(n, n, 0.0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) m[i][j] = a[i][j] + 0.0;
  }
  $("対角より下のマスを、1 つずつ 0 にする。", Table("行列", m.map((r) => r.map((v) => f(v)))));
  for (let k = 0; k < n; k++) {
    for (let i = k + 1; i < n; i++) {
      if (Math.abs(m[i][k]) < 1e-12) continue;
      const r = Math.sqrt(m[k][k] * m[k][k] + m[i][k] * m[i][k]);
      const c = m[k][k] / r, s = m[i][k] / r;
      const $p = [m[k][k], m[i][k]];
      $(`${k} 行と ${i} 行を使う。(${f($p[0])}, ${f($p[1])}) を、横軸の上まで回す。`, Table("行列", m.map((q) => q.map((v) => f(v))), { c: [[k, k], [i, k]] }), Plane("2 つの値を点と見た回転", { box: [-9, -9, 9, 9], circ: { i: [[0, 0, r]] }, seg: { c: [[0, 0, $p[0], $p[1]]], d: [[0, 0, r, 0]] } }));
      for (let j = 0; j < n; j++) {
        const u = m[k][j], v = m[i][j];
        m[k][j] = c * u + s * v;
        m[i][j] = c * v - s * u;
      }
      $(`2 つの行を丸ごと回すと、(${i}, ${k}) が 0 になった。`, Table("行列", m.map((q) => q.map((v) => f(v))), { c: range(n).flatMap((j) => [[k, j], [i, j]]), s: [[i, k]] }));
    }
  }
  return m;
}

export const card: Card = {
  id: "givens-rotation",
  name: "ギブンス回転",
  category: "数値計算",
  sub: "線形代数計算",
  cost: "1 回が O(n)",
  summary: "2 つの行だけを回転させて、狙ったマスを 1 つずつ 0 にする。",
  about: [
    "ハウスホルダー変換は列を丸ごと 0 にするが、もう 0 が多い行列では無駄になる。2 つの行だけを回転させれば、狙った 1 マスだけを 0 にでき、ほかの行には触らない。0 の多い行列や、データが 1 行ずつ増えるときに向く。",
  ],
  steps: [
    "消したいマスと、対角のマスの 2 つを見る",
    "2 つの長さから、回転の角度を決める",
    "2 つの行全体に、その回転を掛ける",
  ],
  traits: [
    "計算量: 1 マスを消すのに O(n)",
    "並列: 離れた行どうしは同時に回せる",
  ],
  legend: { s: "0 にしたマス", c: "回した 2 行" },
  input: () => [[[6, 5, 0], [5, 1, 4], [0, 4, 3]]],
  main: givens,
  check: (out: float[][]) => range(3).every((i) => range(i).every((j) => near(out[i][j], 0))) && near(Math.abs(out[0][0] * out[1][1] * out[2][2]), Math.abs(6 * (3 - 16) - 5 * 15)),
};
