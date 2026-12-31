import { $, Bars, Lanes, fill, nextRand, sum, type Card, type int } from "../kit.ts";

function roulette(score: int[], times: int, seed: int): int[] {
  const n = score.length, picked = fill(n, 0);
  let total = 0, s = seed;
  for (const v of score) total += v;
  const $e = score.reduce((o: number[][], v) => [...o, [(o.at(-1)?.[1] ?? 0), (o.at(-1)?.[1] ?? 0) + v]], []);
  for (let t = 0; t < times; t++) {
    s = nextRand(s);
    const ball = s % total;
    let i = 0, seen = score[0];
    while (seen <= ball) {
      i++;
      seen += score[i];
    }
    picked[i]++;
    $(`くじは ${ball}。${$e[i][0]}〜${$e[i][1] - 1} の広さを持つ ${i} 番が選ばれた。`, Lanes("円盤をまっすぐに伸ばしたもの", [["広さ = 点数", $e.map(([a, b], k) => [a, b, `${k}番`, k === i ? "c" : "i"])]], ball), Bars("選ばれた回数", picked, { p: i }));
  }
  return picked;
}

export const card: Card = {
  id: "roulette-wheel-selection",
  name: "ルーレット選択",
  category: "最適化・確率的手法",
  sub: "進化的・確率的手法",
  cost: "O(n)",
  summary: "点数に比例した広さの円盤を回して、よい解ほど多く、でも偶然も残して選ぶ。",
  about: [
    "いちばんよいものだけを選び続けると、みな同じになって進歩が止まる。点数の割合を広さにしたルーレットを回せば、よいものは選ばれやすく、悪いものにも少しだけ機会が残る。遺伝的アルゴリズムの選び方の基本。",
  ],
  steps: [
    "点数の合計を求める",
    "0 から合計までの数をくじで引く",
    "点数を前から足していき、くじを超えた所の解を選ぶ",
  ],
  traits: [
    "計算量: 1 回 O(n)。累積和と二分探索なら O(log n)",
    "弱点: 飛び抜けた 1 つがいると、それだけになる(順位で決める方法もある)",
  ],
  legend: { c: "くじの当たった所", p: "選ばれた回数" },
  big: true,
  input: () => [[2, 8, 5, 1, 4], 8, 3],
  main: roulette,
  check: (out: int[], _score: int[], times: int) => sum(out) === times && out[1] === Math.max(...out),
};
