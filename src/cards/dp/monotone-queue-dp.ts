import { $, Cells, fill, range, sum, type Card, type int } from "../kit.ts";

function bestJump(score: int[], k: int): int {
  const n = score.length, best = fill(n, 0), line: int[] = [0];
  best[0] = score[0];
  for (let i = 1; i < n; i++) {
    if (line[0] < i - k) line.shift();
    const from = line[0];
    best[i] = best[from] + score[i];
    const $drop: number[] = [];
    while (line.length > 0 && best[line[line.length - 1]] <= best[i]) {
      const gone = line.pop()!;
      const $q = $drop.push(gone);
    }
    line.push(i);
    $(`位置 ${i}。手前 ${k} つの中の最大は、列の先頭 ${from} 番(${best[from]})。${best[from]} + (${score[i]}) = ${best[i]}。${$drop.length ? `${$drop.join("・")} 番は、もう出番がないので捨てる。` : ""}`, Cells("マスの点", score, { c: i }), Cells("そこまでの最大", best.map((v, j) => (j <= i ? v : "")), { c: i, p: from }), Cells("候補の列(位置)", line, { d: 0 }));
  }
  return best[n - 1];
}

export const card: Card = {
  id: "monotone-queue-dp",
  name: "単調な列で速くする DP",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n)",
  summary: "「直前の k 個の中の最大」を何度も使う計算で、役に立たない候補を捨てた列を持ち、毎回の探し直しをなくす。",
  about: [
    "「最大 k 歩まで飛べる」ような問題では、1 か所ごとに k 個の候補を見るので、n × k の手間がかかる。だが、後から来て、しかも値の大きい候補があれば、前の小さい候補はもう使われない。それを捨てておけば、いつも列の先頭が答えになる。",
  ],
  steps: [
    "先頭が範囲の外なら捨てる",
    "先頭の値に、いまのマスの点を足す",
    "いまの値以下の候補を、後ろから捨てる",
    "いまの位置を後ろに入れる",
  ],
  traits: [
    "合計の手間: どの位置も、入るのは 1 回、出るのも 1 回",
    "仲間: スライドする窓の最大と同じ仕組み",
  ],
  legend: { c: "いまの位置", p: "使った候補", i: "候補の列", d: "答え" },
  input: () => [[2, -3, -5, 4, -6, -2, -4, 7, -1, 3], 3],
  main: bestJump,
  check: (out: int, score: int[]) => out === Math.max(...range(256).map((m) => [0, ...range(8).filter((i) => (m >> i) & 1).map((i) => i + 1), 9]).filter((r) => r.every((v, i) => i === 0 || v - r[i - 1] <= 3)).map((r) => sum(r.map((v) => score[v])))),
};
