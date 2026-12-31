import { $, Bars, Plot, grid, near, nextRand, series, sum, type Card, type int } from "../kit.ts";

function minority(people: int, memory: int, rounds: int, seed: int): int[] {
  let s = seed, past = 0;
  const size = 1 << memory, plan: int[][] = [], point = grid(people, 2, 0), out: int[] = [];
  for (let k = 0; k < people * 2; k++) {
    const row: int[] = [];
    for (let h = 0; h < size; h++) {
      s = nextRand(nextRand(s));
      row.push(Math.floor(s / 16) % 2);
    }
    plan.push(row);
  }
  for (let t = 1; t <= rounds; t++) {
    let a = 0;
    for (let k = 0; k < people; k++) {
      const use = point[k][0] >= point[k][1] ? 0 : 1;
      if (plan[k * 2 + use][past] === 1) a++;
    }
    const win = a * 2 < people ? 1 : 0;
    for (let k = 0; k < people; k++) {
      for (let j = 0; j < 2; j++) {
        if (plan[k * 2 + j][past] === win) point[k][j]++;
      }
    }
    const $past = past;
    past = ((past << 1) | win) & (size - 1);
    out.push(a);
    if (t <= 6 || t % 6 === 0) $(`${t} 回目。前の 3 回の勝ちは ${[2, 1, 0].map((b) => (($past >> b) & 1 ? "A" : "B")).join("")}。A に ${a} 人、B に ${people - a} 人で、少ない ${win ? "A" : "B"} の勝ち。`, Bars("選んだ人数(A・B)", [a, people - a], { [win ? "d" : "c"]: 0, [win ? "p" : "d"]: 1 }), Plot("A を選んだ人数(横は回数)", { line: { i: [[[0, people / 2], [rounds, people / 2]]], c: out.length > 1 ? [series(out, 1, 1)] : [] }, pt: { c: [[t, a]] }, box: [0, 0, rounds, people] }));
  }
  return out;
}

export const card: Card = {
  id: "minority-game",
  name: "少数派ゲーム(すいている方を選ぶ)",
  category: "シミュレーション・群知能",
  sub: "群れ行動シミュレーション",
  cost: "1 回が O(人数 × 作戦)",
  summary: "みんなが「少ない方」に入ろうとするとき、過去の結果だけを手がかりに作戦を替える人々の動きを調べる。",
  about: [
    "1994 年、経済学者のアーサーは「60 人より少なければ楽しい酒場に、行くかどうか」という問題を出した。みんなが同じ予想をすれば、その予想は必ず外れる。1997 年、チャレとチャンは、これを簡単な少数派ゲームにまとめ、市場の値動きのような揺れが、単純な人々の集まりから生まれることを示した。",
  ],
  steps: [
    "最近の結果の並びを見る",
    "手持ちの作戦のうち、いちばん当たってきた物で A か B を選ぶ",
    "人数の少ない方が勝ち",
    "当たった作戦に点を付け、結果を覚える",
  ],
  traits: [
    "おもしろい所: 覚えておく長さがちょうどよいと、くじよりもうまく分かれる",
  ],
  legend: { c: "A を選んだ人数", p: "B を選んだ人数", d: "勝った側", i: "半分の線" },
  big: true,
  input: () => [21, 3, 60, 8],
  main: minority,
  check: (out: int[]) => out.length === 60 && near(sum(out) / 60, 10.5, 1.5),
};
