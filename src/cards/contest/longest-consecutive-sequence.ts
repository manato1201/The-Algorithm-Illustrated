import { $, Cells, range, type Card, type int } from "../kit.ts";

function longestRun(data: int[]): int {
  const all = new Set<int>();
  for (const v of data) all.add(v);
  let best = 0;
  for (const v of data) {
    if (all.has(v - 1)) {
      $(`${v} には、1 つ小さい ${v - 1} がある。出発点ではないので飛ばす。`, Cells("数", data, { s: data.indexOf(v) }), { 最長: best });
      continue;
    }
    let len = 1;
    while (all.has(v + len)) len++;
    best = Math.max(best, len);
    $(`${v} は出発点。${v}〜${v + len - 1} の ${len} 個が続く。`, Cells("数", data, { c: data.indexOf(v), d: range(1, len).map((k) => data.indexOf(v + k)) }), { 最長: best });
  }
  return best;
}

export const card: Card = {
  id: "longest-consecutive-sequence",
  name: "最長の連続する整数",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n)",
  summary: "並べ替えずに、1 つ小さい数がない数だけを始まりとして数え上げ、連番の最長を求める。",
  about: [
    "並べれば簡単だが、並べ替えの O(n log n) もいらない。表に入れておけば「次の数があるか」は一瞬で分かる。すべての数から数え始めると遅いが、「前の数がない数」からだけ数えれば、どの数も 1 回しか通らない。むだな出発点を捨てる、という考え方の練習。",
  ],
  steps: [
    "全部の数を表に入れる",
    "1 つ小さい数が表にない数だけを、出発点にする",
    "そこから 1 ずつ増やして、続く長さを数える",
  ],
  traits: [
    "計算量: 数え上げは、全部合わせて n 回",
    "別の方法: 区間の両端に長さを書いておく方法もある",
  ],
  legend: { c: "出発点", d: "続いている数", s: "出発点にしない数" },
  input: () => [[12, 4, 7, 5, 11, 3, 6, 20, 13]],
  main: longestRun,
  check: (out: int) => out === 5,
};
