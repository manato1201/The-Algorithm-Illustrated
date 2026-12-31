import { $, Cells, Table, eq, range, type Card, type int } from "../kit.ts";

function reply(a: int[], b: int[]): int {
  let hit = 0, near = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) hit++;
    else if (b.includes(a[i])) near++;
  }
  return hit * 10 + near;
}
function mastermind(secret: int[], digits: int): int[] {
  let cand: int[][] = [];
  for (let a = 0; a < digits; a++) {
    for (let b = 0; b < digits; b++) {
      for (let c = 0; c < digits; c++) {
        if (a !== b && b !== c && a !== c) cand.push([a, b, c]);
      }
    }
  }
  const $log: (number | string)[][] = [];
  $(`0〜${digits - 1} から 3 つ選んだ並びは、${cand.length} 通り。`, Cells("候補", cand.map((c) => c.join(""))));
  while (true) {
    const ask = cand[0], r = reply(ask, secret);
    $log.push([ask.join(""), Math.floor(r / 10), r % 10]);
    $(`${ask.join("")} を聞く。場所も合うのが ${Math.floor(r / 10)}、数字だけ合うのが ${r % 10}。`, Cells("候補", cand.map((c) => c.join("")), { c: 0 }), Table("これまでの問い", $log, { c: range(3).map((k) => [$log.length - 1, k]) }, range($log.length).map((i) => `${i + 1} 回目`), ["並び", "場所も", "数字だけ"]));
    if (r === secret.length * 10) return ask;
    const next: int[][] = [];
    for (const c of cand) {
      if (reply(ask, c) === r) next.push(c);
    }
    $(`同じ返事になる候補だけを残す。${cand.length} 通りから ${next.length} 通りに減った。`, Cells("候補", next.map((c) => c.join("")), { d: range(next.length) }), Table("これまでの問い", $log, {}, range($log.length).map((i) => `${i + 1} 回目`), ["並び", "場所も", "数字だけ"]));
    cand = next;
  }
}

export const card: Card = {
  id: "mastermind-elimination",
  name: "マスターマインドの候補の絞りこみ",
  category: "ゲーム",
  sub: "ゲームAI・意思決定",
  cost: "1 手が O(候補の数)",
  summary: "返ってきた「当たりの数」と矛盾する候補を全部消し、残った中から次の問いを選ぶ。",
  about: [
    "4 つの色の並びを当てる遊びで、1977 年、クヌースは「どの返事が来ても、残る候補の最大が最も小さい問い」を選べば、必ず 5 回以内に当てられることを示した。もっと単純に、いままでの返事と矛盾しない候補を順に聞くだけでも、平均 6 回ほどで当たる。",
  ],
  steps: [
    "全部の並びを候補にする",
    "候補から 1 つ選んで聞き、当たりの数を教えてもらう",
    "その候補が答えだったとしたら同じ返事になるか、を全候補で確かめ、違うものを消す",
  ],
  traits: [
    "返事の形: 場所も合う数と、数字だけ合う数",
    "考え方: 情報の多い問いほど、候補が大きく減る",
  ],
  legend: { c: "聞いた並び", d: "残った候補", s: "当たりではない" },
  input: () => [[2, 0, 3], 4],
  main: mastermind,
  check: (out: int[], secret: int[]) => eq(out, secret),
};
