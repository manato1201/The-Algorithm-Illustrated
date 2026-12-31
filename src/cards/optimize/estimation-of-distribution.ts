import { $, Bars, Table, fill, nextRand, range, sortBy, type Card, type int, type float } from "../kit.ts";

function eda(goal: int[], rounds: int, size: int, seed: int): float[] {
  const n = goal.length, prob: float[] = fill(n, 0.5);
  let s = seed;
  for (let r = 0; r < rounds; r++) {
    const pop: int[][] = [];
    for (let k = 0; k < size; k++) {
      const x: int[] = [];
      let score = 0;
      for (let i = 0; i < n; i++) {
        s = nextRand(s);
        const bit = (s % 1000) / 1000 < prob[i] ? 1 : 0;
        x.push(bit);
        if (bit === goal[i]) score++;
      }
      x.push(score);
      pop.push(x);
    }
    sortBy(pop, (x) => -x[n]);
    const top = Math.floor(size / 2);
    for (let i = 0; i < n; i++) {
      let one = 0;
      for (let k = 0; k < top; k++) one += pop[k][i];
      prob[i] = 0.3 * prob[i] + (0.7 * one) / top;
    }
    $(`${r + 1} 世代目。点数の上位 ${top} 個で 1 の割合を数え、確率を近づけた。`, Table("作った解(右端が点数)", pop, { c: range(top).flatMap((k) => range(n + 1).map((i) => [k, i])) }), Bars("1 になる確率(%)", prob.map((v) => Math.round(v * 100)), { d: range(n).filter((i) => prob[i] > 0.9 || prob[i] < 0.1) }), { いちばんよい点: pop[0][n] });
  }
  return prob;
}

export const card: Card = {
  id: "estimation-of-distribution",
  name: "分布推定アルゴリズム",
  category: "最適化・確率的手法",
  sub: "進化的・確率的手法",
  cost: "世代 × 人数 × ビット数",
  summary: "よい解に共通する傾向を確率で覚え、その確率から次の解を作る。",
  about: [
    "遺伝的アルゴリズムは、交叉でよい並びを壊してしまうことがある。親を混ぜる代わりに「よい解では、この場所が 1 の割合は何 % か」を数え、その確率で次の世代をくじ引きすれば、よい傾向だけが受け継がれる。",
  ],
  steps: [
    "各場所が 1 になる確率を 50% から始める",
    "確率に従って解をいくつも作り、点数を付ける",
    "上位の解で 1 の割合を数え、確率を近づける",
  ],
  traits: [
    "長所: 学んだ確率を見れば、何が大切かが分かる",
    "弱点: 場所どうしの関係は見ていない。関係も学ぶ版(BOA など)がある",
  ],
  legend: { c: "上位の解", d: "確率がほぼ決まった場所" },
  big: true,
  input: () => [[1, 0, 1, 1, 0, 1, 0, 1], 6, 8, 5],
  main: eda,
  check: (out: float[], goal: int[]) => out.every((v, i) => (goal[i] === 1 ? v > 0.6 : v < 0.4)),
};
