import { $, Bars, Cells, nextRand, sum, type Card, type int } from "../kit.ts";

function tournament(score: int[], k: int, times: int, seed: int): int[] {
  const out: int[] = [];
  let s = seed;
  for (let t = 0; t < times; t++) {
    let win = -1;
    const $in: number[] = [];
    for (let i = 0; i < k; i++) {
      s = nextRand(s);
      const v = s % score.length;
      $in.push(v);
      if (win < 0 || score[v] > score[win]) win = v;
    }
    out.push(win);
    $(`くじで ${$in.join("・")} 番を選ぶ。いちばん高い ${win} 番(${score[win]} 点)が勝つ。`, Bars("点数", score, { c: $in.filter((v) => v !== win), d: win }), Cells("選ばれた親", out, { d: out.length - 1 }));
  }
  return out;
}

export const card: Card = {
  id: "tournament-selection",
  name: "トーナメント選択",
  category: "最適化・確率的手法",
  sub: "進化的・確率的手法",
  cost: "O(k)",
  summary: "でたらめに数個を選び、その中でいちばんよいものだけを親にする。",
  about: [
    "ルーレット選択は、点数の合計を計算し直す手間があり、点数の付け方で強さも変わってしまう。くじで選んだ数個を戦わせるだけなら、順位しか使わず、人数で厳しさも調節できる。いまの遺伝的アルゴリズムでいちばんよく使われる。",
  ],
  steps: [
    "k 個をくじで選ぶ",
    "いちばん点数の高いものを親にする",
    "ほしい数だけくり返す",
  ],
  traits: [
    "厳しさ: k が大きいほど、よいものに片寄る",
    "長所: 合計がいらず、並列にできる。負の点数でもよい",
  ],
  legend: { c: "くじで選ばれた", d: "勝ったもの" },
  big: true,
  input: () => [[12, 35, 8, 27, 41, 19, 5, 30], 3, 6, 17],
  main: tournament,
  check: (out: int[], score: int[], _k: int, times: int) => out.length === times && sum(out.map((i) => score[i])) / times > sum(score) / 8,
};
