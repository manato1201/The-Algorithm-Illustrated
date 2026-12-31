import { $, Bars, fill, range, type Card, type int } from "../kit.ts";

function climb(n: int, steps: int[]): int {
  const ways = fill(n + 1, 0);
  ways[0] = 1;
  $("0 段目にいる方法は 1 通り。", Bars("その段までの通り数", ways, { d: 0 }));
  for (let i = 1; i <= n; i++) {
    for (const s of steps) {
      if (i >= s) ways[i] += ways[i - s];
    }
    $(`${i} 段目は ${steps.filter((s) => i >= s).map((s) => ways[i - s]).join(" + ")} = ${ways[i]} 通り。`, Bars("その段までの通り数", ways, { d: range(i), c: steps.map((s) => i - s), s: i }));
  }
  return ways[n];
}

export const card: Card = {
  id: "stairs-climbing-dp",
  name: "階段の上り方",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n × 1 歩の種類)",
  summary: "1 段か 2 段ずつ上るとき、上まで行く方法は何通りあるか。",
  about: [
    "動的計画法の最初の例としてよく使われる。最後の 1 歩だけを考えると、「1 段下から来た」か「2 段下から来た」のどちらか。だから通り数は前の 2 つの和になり、フィボナッチ数が出てくる。",
  ],
  steps: [
    "0 段目は「何もしない」の 1 通り",
    "n 段目 = 1 段下の通り数 + 2 段下の通り数",
    "下から順に足していく",
  ],
  traits: [
    "計算量: 段の数だけ足せばよい",
    "なぜ再帰だけだと遅いか: 同じ段を何度も数え直し、指数的に増える",
    "一般化: 歩幅の種類を増やすと、コインの数え上げと似た形になる",
  ],
  legend: { c: "足し合わせる段", s: "いま求めた段", d: "求めた段" },
  input: () => [8, [1, 2]],
  main: climb,
  check: (out: int) => out === 34,
};
