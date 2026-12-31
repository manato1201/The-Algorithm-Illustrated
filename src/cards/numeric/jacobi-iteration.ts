import { $, Cells, Plot, Table, f, fill, near, range, series, sum, type Card, type int, type float } from "../kit.ts";

function jacobi(a: int[][], b: int[], rounds: int): float[] {
  const n = b.length;
  let x: float[] = fill(n, 0.0);
  const $e: number[] = [];
  for (let t = 0; t < rounds; t++) {
    const next: float[] = [];
    let moved = 0.0;
    for (let i = 0; i < n; i++) {
      let s = b[i] + 0.0;
      for (let j = 0; j < n; j++) {
        if (j !== i) s -= a[i][j] * x[j];
      }
      next.push(s / a[i][i]);
      moved = Math.max(moved, Math.abs(next[i] - x[i]));
    }
    x = next;
    $e.push(moved);
    $(`${t + 1} 回目。前の回の値だけを使って、全部の変数を同時に直した。`, Table("連立方程式(右端が右辺)", a.map((r, i) => [...r, b[i]]), { p: range(n).map((i) => [i, i]) }), Cells("いまの値", x.map((v) => f(v, 3)), { c: range(n) }), Plot("1 回の変化の大きさ", { line: { c: [series($e, 1)] } }), { 変化: f(moved, 4) });
  }
  return x;
}

export const card: Card = {
  id: "jacobi-iteration",
  name: "ヤコビ法",
  category: "数値計算",
  sub: "線形代数計算",
  cost: "1 回が O(n²)",
  summary: "連立方程式を、全部の変数を前の回の値だけから同時に直して解く。",
  about: [
    "大きな連立方程式を消去法で解くと、0 だったところが埋まって場所も時間も足りなくなる。1 つの式を 1 つの変数について解き、ほかには前の回の値を入れるだけなら、0 の多い行列でも場所が増えない。全部同時に計算できるので、並列計算にも合う。",
  ],
  steps: [
    "i 番目の式を、i 番目の変数について解いた形にする",
    "前の回の値を代入して、全部の変数を同時に直す",
    "変化が小さくなるまでくり返す",
  ],
  traits: [
    "条件: 対角の値が、同じ行のほかの合計より大きいと必ず収束する",
    "仲間: 直した値をすぐ使うのがガウス・ザイデル法",
  ],
  legend: { c: "直した値", p: "対角の値" },
  input: () => [[[5, 1, 1, 0], [1, 6, 0, 2], [1, 0, 4, 1], [0, 2, 1, 5]], [10, 15, 8, 12], 10],
  main: jacobi,
  check: (out: float[], a: int[][], b: int[]) => range(4).every((i) => near(sum(range(4).map((j) => a[i][j] * out[j])), b[i], 0.02)),
};
