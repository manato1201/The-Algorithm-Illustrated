import { $, Table, eq, grid, range, type Card, type int } from "../kit.ts";

function cannon(a: int[][], b: int[][]): int[][] {
  const n = a.length, c = grid(n, n, 0);
  let x = grid(n, n, 0), y = grid(n, n, 0);
  $("掛ける 2 つの行列。計算機も 3 × 3 に並べる。", Table("手元の A", a), Table("手元の B", b));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      x[i][j] = a[i][(j + i) % n];
      y[i][j] = b[(i + j) % n][j];
    }
  }
  const $all = range(n * n).map((k) => [Math.floor(k / n), k % n]);
  $("初めに、A の i 行目を左へ i 回、B の j 列目を上へ j 回ずらす。", Table("手元の A", x, { c: $all.filter(([i]) => i) }), Table("手元の B", y, { p: $all.filter(([, j]) => j) }));
  for (let t = 0; t < n; t++) {
    const nx = grid(n, n, 0), ny = grid(n, n, 0);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        c[i][j] += x[i][j] * y[i][j];
        nx[i][j] = x[i][(j + 1) % n];
        ny[i][j] = y[(i + 1) % n][j];
      }
    }
    $(`${t + 1} 回目: 9 台が同時に、手元の 2 つを掛けて足す。`, Table("手元の A", x, { c: $all }), Table("手元の B", y, { p: $all }), Table("答え", c, { d: $all }));
    x = nx;
    y = ny;
    if (t < n - 1) $("A は左どなりへ、B は上どなりへ、1 つずつ送る。", Table("手元の A", x), Table("手元の B", y), Table("答え", c));
  }
  return c;
}

export const card: Card = {
  id: "cannon-matrix-multiplication",
  name: "キャノンのアルゴリズム",
  category: "並行処理・並列アルゴリズム",
  sub: "並列計算パターン",
  cost: "O(n³ ÷ p)",
  summary: "行列のかけらを、横と縦に 1 つずつ回しながら掛けることで、となりとの通信だけで行列の積を求める。",
  about: [
    "大きな行列は 1 台のメモリに入らない。1969 年、キャノンは、かけらを持った計算機を格子に並べ、まずずらしておいてから、A は左へ、B は上へと回せば、いつもちょうど掛け合わせるべき相手が手元に来ることを示した。メモリも通信も少なくて済む。",
  ],
  steps: [
    "i 行目の A を左へ i 回、j 列目の B を上へ j 回ずらしておく",
    "手元の A と B を掛けて足す",
    "A を左へ、B を上へ 1 つ回す。これを n 回",
  ],
  traits: [
    "通信: いつも、となりの計算機とだけ",
    "条件: 計算機を正方形に並べる",
  ],
  legend: { c: "手元の A", p: "手元の B", d: "足していく答え" },
  input: () => [[[1, 2, 0], [3, 1, 1], [0, 2, 1]], [[2, 1, 1], [0, 1, 3], [1, 0, 2]]],
  main: cannon,
  check: (out: int[][], a: int[][], b: int[][]) => eq(out, a.map((r) => b[0].map((_, j) => r.reduce((s, v, k) => s + v * b[k][j], 0)))),
};
