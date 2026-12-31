import { $, Plot, Table, f, fill, near, range, series, type Card, type int, type float } from "../kit.ts";

function admm(b: float[], lam: float, rounds: int): float[] {
  const n = b.length;
  const x: float[] = fill(n, 0.0), z: float[] = fill(n, 0.0), u: float[] = fill(n, 0.0);
  const $c = (v: number[]) => v.map((t) => f(t, 2));
  const $gap: number[] = [];
  for (let k = 0; k < rounds; k++) {
    let gap = 0.0;
    for (let i = 0; i < n; i++) {
      x[i] = (b[i] + z[i] - u[i]) / 2;
      const v = x[i] + u[i];
      z[i] = v > lam ? v - lam : v < -lam ? v + lam : 0;
      u[i] += x[i] - z[i];
      gap = Math.max(gap, Math.abs(x[i] - z[i]));
    }
    $gap.push(gap);
    $(`${k + 1} 回目。2 つの答えの食い違いは、最大 ${f(gap, 3)}。`, Table("変数ごとの値", [$c(b), $c(x), $c(z), $c(u)], { c: range(n).map((i) => [1, i]), [gap < 0.05 ? "d" : "p"]: range(n).map((i) => [2, i]) }, ["データ", "x", "z", "ためた差"]), Plot("食い違い", { line: { c: [series($gap)] } }), { 食い違い: f(gap, 3) });
    if (gap < 0.003) break;
  }
  return z;
}

export const card: Card = {
  id: "admm",
  name: "ADMM",
  category: "最適化・確率的手法",
  sub: "厳密最適化",
  cost: "O(1/ε)",
  summary: "1 つの問題を 2 つの変数に分け、交互に解きながら、食い違いをならしていく。",
  about: [
    "「データに合わせたい」と「単純にしたい」が 1 つの変数にまとまっていると解きにくい。変数を 2 つに写して別々に解き、2 つがそろうように食い違いをためて押し戻す。部分ごとに分けて解けるので、大きな問題を何台もの計算機で解くのに向く。",
  ],
  steps: [
    "x: データに合わせる問題を解く",
    "z: 単純にする問題を解く(0 へ縮める)",
    "u: 食い違い x − z をためて、次の回に押し戻す",
  ],
  traits: [
    "長所: 部分ごとに簡単な問題になる",
    "弱点: 細かい精度までは時間がかかる",
  ],
  legend: { c: "データに合わせる方", p: "単純にする方", d: "そろった値" },
  input: () => [[3, 0.4, -2, 1.2], 0.6, 16],
  main: admm,
  check: (out: float[], b: float[], lam: float) => out.every((v, i) => near(v, Math.sign(b[i]) * Math.max(0, Math.abs(b[i]) - lam), 0.03)),
};
