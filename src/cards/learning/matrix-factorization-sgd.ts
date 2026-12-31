import { $, Plot, Table, f, grid, range, series, type Card, type int, type float } from "../kit.ts";

function factorize(rate: int[][], rounds: int): float[][] {
  const n = rate.length, m = rate[0].length;
  const a: float[][] = grid(n, 2, 0.0), b: float[][] = grid(m, 2, 0.0);
  for (let i = 0; i < n; i++) {
    a[i][0] = 0.5 + 0.1 * i;
    a[i][1] = 0.9 - 0.1 * i;
    b[i][0] = 0.4 + 0.15 * i;
    b[i][1] = 1 - 0.15 * i;
  }
  const $err: number[] = [], $all = () => a.map((u) => b.map((v) => f(u[0] * v[0] + u[1] * v[1], 1)));
  $("空いているマスは、だれも点数を付けていない。", Table("もとの点数", rate.map((r) => r.map((v) => (v < 0 ? null : v))), { c: range(n).flatMap((i) => range(m).map((j) => [rate[i][j] < 0 ? -1 : i, j])) }));
  for (let t = 1; t <= rounds; t++) {
    let err = 0.0, seen = 0;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < m; j++) {
        if (rate[i][j] < 0) continue;
        const e = rate[i][j] - a[i][0] * b[j][0] - a[i][1] * b[j][1];
        err += e * e;
        seen++;
        for (let k = 0; k < 2; k++) {
          const u = a[i][k], v = b[j][k];
          a[i][k] += 0.03 * (e * v - 0.02 * u);
          b[j][k] += 0.03 * (e * u - 0.02 * v);
        }
      }
    }
    $err.push(Math.sqrt(err / seen));
    if (t === 1 || t % 40 === 0) $(`${t} 回目。点数との差は平均 ${f(Math.sqrt(err / seen))}。`, Table("積で予想した点数(緑はもともと空いていたマス)", $all(), { d: range(n).flatMap((i) => range(m).map((j) => [rate[i][j] < 0 ? i : -1, j])) }), Plot("差の大きさ", { line: { c: [series($err, 1)] } }));
  }
  const out: float[][] = [];
  for (const u of a) {
    const row: float[] = [];
    for (const v of b) row.push(u[0] * v[0] + u[1] * v[1]);
    out.push(row);
  }
  return out;
}

export const card: Card = {
  id: "matrix-factorization-sgd",
  name: "行列分解(推薦)",
  category: "機械学習",
  sub: "教師なし学習",
  cost: "回数 × 点数の数 × 成分の数",
  summary: "人と品物を、それぞれ少しの数で表し、その積が点数になるように学習する。",
  about: [
    "2006 年に始まった映画の推薦の競技会で、一気に広まった方法。人の「好み」と品物の「特徴」を、名前を付けないまま 2 つほどの数にして、掛け合わせると点数になるように決める。すき間だらけの表でも、付いている点数だけで学べる。",
  ],
  steps: [
    "人ごと、品物ごとに、小さい数を成分の数だけ用意する",
    "付いている点数を 1 つ選び、積との差を求める",
    "差が減る向きへ、両方の数を少し動かす。くり返す",
  ],
  traits: [
    "結果: 空いているマスにも、予想の点数が入る",
    "正則化: 数が大きくなりすぎないように、少しずつ縮める",
  ],
  legend: { c: "付いていた点数", d: "予想した点数" },
  input: () => [[[5, 4, 1, -1], [4, -1, 1, 1], [1, 1, -1, 5], [-1, 1, 5, 4]], 240],
  main: factorize,
  check: (out: float[][], rate: int[][]) => range(4).every((i) => range(4).every((j) => rate[i][j] < 0 || Math.abs(out[i][j] - rate[i][j]) < 0.9)) && out[0][3] < 3 && out[2][2] > 3,
};
