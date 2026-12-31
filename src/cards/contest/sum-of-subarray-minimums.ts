import { $, Bars, Cells, fill, range, sum, type Card, type int } from "../kit.ts";

function sumOfMins(data: int[]): int {
  const n = data.length, left = fill(n, -1), right = fill(n, n);
  const st: int[] = [];
  for (let i = 0; i < n; i++) {
    while (st.length > 0 && data[st[st.length - 1]] >= data[i]) {
      const j = st.pop()!;
      right[j] = i;
    }
    if (st.length > 0) left[i] = st[st.length - 1];
    st.push(i);
    $(`${data[i]} を積む。大きい数は、ここで右の限界が決まって降りる。`, Bars("数の列", data, { c: i, p: st.filter((k) => k !== i) }), Cells("スタック(場所)", st));
  }
  let out = 0;
  for (let i = 0; i < n; i++) {
    const ways = (i - left[i]) * (right[i] - i);
    out += data[i] * ways;
    $(`${data[i]} が最小になる区間は、左 ${i - left[i]} 通り × 右 ${right[i] - i} 通り = ${ways} 個。`, Bars("数の列", data, { c: i, p: range(left[i] + 1, right[i]).filter((k) => k !== i), s: [left[i], right[i]].filter((k) => k >= 0 && k < n) }), { 合計: out });
  }
  return out;
}

export const card: Card = {
  id: "sum-of-subarray-minimums",
  name: "区間の最小値の合計(貢献度)",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n)",
  summary: "区間ごとではなく「この数が最小になる区間はいくつか」と見方を変え、スタックで一気に数える。",
  about: [
    "すべての区間の最小値を足したい。区間は n² 個もあるが、値は n 個しかない。それぞれの値が何回足されるか(貢献度)を考えれば、左右にどこまで伸ばせるかを掛けるだけで済む。「足す順番を入れ替える」という、数え上げでいちばん大切な見方の 1 つ。",
  ],
  steps: [
    "左へ、自分より小さい数が現れるまでの長さを求める",
    "右へ、自分以下の数が現れるまでの長さを求める",
    "値 × 左の長さ × 右の長さ を、すべて足す",
  ],
  traits: [
    "計算量: 増える順のスタックで、両方とも O(n)",
    "注意: 同じ値の区間を 2 度数えないよう、片方だけ「以下」にする",
  ],
  legend: { c: "いまの数", p: "自分が最小でいられる範囲", s: "止めた数" },
  input: () => [[3, 1, 4, 2, 5, 2, 6]],
  main: sumOfMins,
  check: (out: int, data: int[]) => out === sum(range(7).flatMap((i) => range(i + 1, 8).map((j) => Math.min(...data.slice(i, j))))),
};
