import { $, Bars, Cells, eq, range, type Card, type int } from "../kit.ts";

function hotstuff(n: int, votes: int[]): int[] {
  const need = Math.floor((2 * n) / 3) + 1;
  const good: int[] = [], out: int[] = [];
  let run = 0;
  for (let v = 0; v < votes.length; v++) {
    const ok = votes[v] >= need;
    if (ok) {
      good.push(v);
      run++;
    } else run = 0;
    if (run >= 3) {
      // 3 つ続いた先頭より前の、証明付きの提案をまとめて確定する
      for (const g of good) {
        if (g <= v - 2 && !out.includes(g)) out.push(g);
      }
    }
    const $chain = good.filter((g) => g !== v), $all = range(votes.length);
    $(ok ? `提案 ${v} に ${votes[v]} 票。${need} 票以上なので証明が付く。${run >= 3 ? `3 つ続いたので、提案 ${v - 2} までを確定。` : `続いているのは ${run} つ。`}` : `提案 ${v} には ${votes[v]} 票しか集まらない。つながりが切れ、まとめ役を替える。`, Cells("提案のつながり", $all.map((i) => (i <= v ? `#${i}` : "")), { c: ok ? v : -1, s: $all.filter((i) => i <= v && !good.includes(i)), d: out.filter((i) => i !== v), p: $chain.filter((i) => !out.includes(i)) }), Bars("集まった票", votes.map((x, i) => (i <= v ? x : 0)), { c: ok ? v : -1, s: $all.filter((i) => i <= v && !good.includes(i)) }), { まとめ役: `台 ${v % n}`, 確定した提案: out.join(" ") || "なし" });
  }
  return out;
}

export const card: Card = {
  id: "hotstuff-chained-voting",
  name: "ホットスタッフ(つなげて決める合意)",
  category: "分散システム",
  sub: "合意形成",
  cost: "1 段の知らせは O(台数)",
  summary: "まとめ役が集めた賛成の束を次の提案に付け、3 段続けてつながったら、いちばん古い提案を確定する。",
  about: [
    "ビザンチンに強い昔の合意は、全員が全員へ知らせるので、台数が増えると急に重くなる。2019 年、インらは、賛成をまとめ役に集めて 1 つの証明にし、全部の段を同じ形にそろえた。前の段の証明を次の提案に乗せるので、流れ作業のように毎段 1 つずつ決まっていく。",
  ],
  steps: [
    "まとめ役が、前の証明を付けて新しい提案を出す",
    "全体の 2/3 を超える賛成が集まると、証明になる",
    "証明付きが 3 つ続いたら、その先頭を確定する",
    "まとめ役は、段ごとに交代する",
  ],
  traits: [
    "長所: 知らせの数が台数に比例するだけ",
    "賛成が足りない段: つながりが切れ、確定が先に延びる",
  ],
  legend: { c: "いまの提案", p: "証明が付いた", d: "確定した", s: "賛成が足りない" },
  input: () => [4, [4, 3, 4, 2, 3, 4, 3, 4]],
  main: hotstuff,
  check: (out: int[]) => eq(out, [0, 1, 2, 4, 5]),
};
