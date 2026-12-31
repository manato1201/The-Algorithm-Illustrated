import { $, Bars, Plot, Table, fill, near, range, series, sum, type Card, type int, type float } from "../kit.ts";

function metaGame(rate: int[][], steps: int): float[] {
  const n = rate.length;
  let p: float[] = [0.4, 0.2, 0.1, 0.3];
  const $h = p.map((v) => [v]);
  for (let t = 0; t < steps; t++) {
    const w = fill(n, 0.0);
    let mean = 0.0;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) w[i] += (rate[i][j] / 100) * p[j];
      mean += w[i] * p[i];
    }
    const q: float[] = [];
    let total = 0.0;
    for (let i = 0; i < n; i++) {
      q.push(p[i] * (1 + 4 * (w[i] - mean)));
      total += q[i];
    }
    for (let i = 0; i < n; i++) q[i] /= total;
    p = q;
    $h.forEach((a, i) => a.push(p[i]));
    if (t % 3 === 2) $(`${t + 1} 回目。平均より強いキャラが増え、弱い ${w.indexOf(Math.min(...w))} 番が減る。`, Table("勝率の表(%)", rate, {}, range(n).map((i) => `${i} 番`), range(n).map((i) => `${i} 番`)), Bars("使う人の割合(%)", p.map((v) => Math.round(v * 100)), { c: range(n).filter((i) => w[i] >= mean), s: range(n).filter((i) => w[i] < mean) }), Plot("割合の動き(横は回数)", { line: { c: [series($h[0])], p: [series($h[1])], d: [series($h[2])], s: [series($h[3])] } }));
  }
  return p;
}

export const card: Card = {
  id: "replicator-balance-simulation",
  name: "相性表の強さ検査",
  category: "ゲーム/競技プログラミング",
  sub: "ゲームバランス・乱数制御",
  cost: "O(回数 × n²)",
  summary: "勝率の表から「みんなが少しずつ強い方へ移る」計算をくり返し、使われなくなるキャラクターを見つける。",
  about: [
    "キャラクターごとの平均の勝率だけを見ても、釣り合いは分からない。弱い相手にだけ強いキャラは、弱い相手が消えたら使われなくなる。生き物の増え方の式(1978 年のレプリケータ方程式)を使えば、環境がどこへ落ち着くかを、公開する前に試せる。",
  ],
  steps: [
    "使っている人の割合から、各キャラの平均の勝率を求める",
    "全体の平均より強いキャラの割合を増やし、弱いキャラを減らす",
    "落ち着くまでくり返し、0 に近づくキャラを直す",
  ],
  traits: [
    "読み方: 生き残ったキャラの中で、三すくみができている",
    "直し方: 消えるキャラに、有利な相手を 1 つ作る",
  ],
  legend: { c: "増えている", s: "減っている", p: "割合" },
  input: () => [[[50, 60, 40, 55], [40, 50, 60, 55], [60, 40, 50, 55], [45, 45, 45, 50]], 24],
  main: metaGame,
  check: (out: float[]) => out[3] < 0.1 && near(sum(out), 1, 1e-6),
};
