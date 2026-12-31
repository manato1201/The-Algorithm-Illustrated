import { $, Plane, Plot, grid, range, series, type Card, type int, type float } from "../kit.ts";

function softmaxTrain(x: int[][], y: int[], rounds: int): int {
  const w: float[][] = grid(3, 3, 0.0);
  let right = 0;
  const $loss: number[] = [];
  for (let t = 0; t < rounds; t++) {
    right = 0;
    let loss = 0.0;
    const step: float[][] = grid(3, 3, 0.0);
    for (let i = 0; i < x.length; i++) {
      const v: float[] = [x[i][0] / 8, x[i][1] / 8, 1.0], e: float[] = [];
      let all = 0.0, best = 0;
      for (let k = 0; k < 3; k++) {
        e.push(Math.exp(w[k][0] * v[0] + w[k][1] * v[1] + w[k][2] * v[2]));
        all += e[k];
        if (e[k] > e[best]) best = k;
      }
      if (best === y[i]) right++;
      loss -= Math.log(e[y[i]] / all);
      for (let k = 0; k < 3; k++) {
        for (let j = 0; j < 3; j++) step[k][j] += ((k === y[i] ? 1 : 0) - e[k] / all) * v[j];
      }
    }
    $loss.push(loss / x.length);
    const $who = (a: number, b: number) => { const s = w.map((r) => (r[0] * a) / 8 + (r[1] * b) / 8 + r[2]); return s.indexOf(Math.max(...s)); }, $g = range(81).map((k) => [(k % 9) + 0.5, Math.floor(k / 9) + 0.5]);
    $(`${t + 1} 回目。${x.length} 個のうち ${right} 個を正しく選べた。`, Plane("データ(■)と、場所ごとに選ばれる組(小さい点)", { box: [0, 0, 9, 9], pt: { c: x.filter((_, i) => y[i] === 0), s: x.filter((_, i) => y[i] === 1), p: x.filter((_, i) => y[i] === 2) }, text: $g.map(([a, b]) => [a, b, $who(a, b)] as [number, number, number]) }), Plot("交差エントロピー", { line: { c: [series($loss, 1)] } }), { 正解: `${right}/${x.length}` });
    for (let k = 0; k < 3; k++) {
      for (let j = 0; j < 3; j++) w[k][j] += 0.8 * step[k][j];
    }
  }
  return right;
}

export const card: Card = {
  id: "softmax-regression",
  name: "ソフトマックス回帰",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "1 回が O(n × 組の数)",
  summary: "3 つ以上の組から 1 つを選ぶ確率を、組ごとの点数から求めて学習する。",
  about: [
    "ロジスティック回帰は「はい・いいえ」の 2 択しか扱えない。組ごとに点数を出し、指数関数で正の数にしてから合計で割れば、足して 1 の確率になる。いまのニューラルネットワークの最後の段は、ほとんどがこの形をしている。",
  ],
  steps: [
    "組ごとに、重みを掛けた点数を出す",
    "exp(点数) を合計で割り、確率にする",
    "正解の組の確率が上がる向きへ、重みを動かす",
  ],
  traits: [
    "計算量: データの数 × 組の数 × 変数の数",
    "学習の目標: 正解の確率の対数(交差エントロピー)",
  ],
  legend: { c: "組 0", s: "組 1", p: "組 2", d: "当たった数" },
  input: () => [[[1, 1], [2, 1], [1, 2], [7, 2], [8, 1], [8, 3], [4, 8], [5, 7], [3, 8]], [0, 0, 0, 1, 1, 1, 2, 2, 2], 12],
  main: softmaxTrain,
  check: (out: int) => out === 9,
};
