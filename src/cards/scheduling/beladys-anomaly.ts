import { $, Bars, Cells, eq, type Card, type int } from "../kit.ts";

function belady(request: int[]): int[] {
  const out: int[] = [];
  for (const size of [3, 4]) {
    const q: int[] = [];
    let miss = 0;
    for (let t = 0; t < request.length; t++) {
      const hit = q.includes(request[t]);
      if (!hit) {
        miss++;
        q.push(request[t]);
        if (q.length > size) q.shift();
      }
      $(hit ? `枠 ${size} つ: ${request[t]} はある。` : `枠 ${size} つ: ${request[t]} がない。読みこむ(${miss} 回目)。`, Cells("要求", request, { c: t }), Cells(`枠 ${size} つの中(左が先に入った)`, q, { [hit ? "d" : "s"]: q.indexOf(request[t]) }), Bars("読みこんだ回数(枠 3 つ、枠 4 つ)", [...out, miss], { c: out.length }));
    }
    out.push(miss);
  }
  $(`枠を増やしたのに、読みこみが ${out[0]} 回から ${out[1]} 回に増えた。`, Bars("読みこんだ回数(枠 3 つ、枠 4 つ)", out, { s: 1, d: 0 }));
  return out;
}

export const card: Card = {
  id: "beladys-anomaly",
  name: "ベラディの異常",
  category: "スケジューリング",
  sub: "キャッシュ置換ポリシー",
  cost: "O(要求 × 枠)",
  summary: "先に入れた順に追い出す FIFO では、メモリを増やしたのに読みこみの回数が増えることがある。",
  about: [
    "メモリを増やせば遅くなるはずがない、と誰もが思っていた。1969 年、ベラディたちは、FIFO では枠を 3 から 4 に増やすと読みこみが 9 回から 10 回に増える並びを見つけた。LRU や最適な方法では決して起こらず、「よい方法」の条件を考えるきっかけになった。",
  ],
  steps: [
    "同じ要求の並びを、枠 3 つと枠 4 つで試す",
    "どちらも、いちばん先に入った物を追い出す",
    "読みこんだ回数を比べる",
  ],
  traits: [
    "起こらない方法: 枠を増やしたとき、中身が必ず前の中身を含むもの",
    "例: LRU、最適な置き換え",
  ],
  legend: { s: "読みこんだ", d: "すでにあった", c: "いまの要求" },
  input: () => [[1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]],
  main: belady,
  check: (out: int[]) => eq(out, [9, 10]),
};
