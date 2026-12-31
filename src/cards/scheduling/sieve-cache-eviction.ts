import { $, Cells, type Card, type int, type Marks } from "../kit.ts";

function sieve(request: int[], size: int): int {
  const q: int[] = [], mark: int[] = [];
  let hand = 0, hit = 0;
  for (let t = 0; t < request.length; t++) {
    const p = request[t];
    const $see = (m: Marks) => Cells("並び(左が古い)", q.map((v, i) => `${v}${mark[i] ? "*" : ""}`), m, q.length ? { 針: Math.min(hand, q.length - 1) } : {});
    if (q.includes(p)) {
      hit++;
      const i = q.indexOf(p);
      mark[i] = 1;
      $(`${p} は当たり。印 * を付けるだけで、場所は変えない。`, Cells("要求", request, { c: t }), $see({ c: q.indexOf(p) }), { 当たり: hit });
      continue;
    }
    if (q.length === size) {
      if (hand >= q.length) hand = 0;
      while (mark[hand] === 1) {
        mark[hand] = 0;
        $(`${q[hand]} には印がある。印を消して、針を進める。`, Cells("要求", request, { c: t }), $see({ p: hand }), { 当たり: hit });
        hand = (hand + 1) % size;
      }
      $(`${q[hand]} には印がない。ここを追い出す。`, Cells("要求", request, { c: t }), $see({ s: hand }), { 当たり: hit });
      q.splice(hand, 1);
      mark.splice(hand, 1);
    }
    q.push(p);
    mark.push(0);
    $(`${p} を、いちばん新しい場所に入れる。`, Cells("要求", request, { c: t }), $see({ c: q.length - 1 }), { 当たり: hit });
  }
  return hit;
}

export const card: Card = {
  id: "sieve-cache-eviction",
  name: "SIEVE",
  category: "スケジューリング",
  sub: "キャッシュ置換ポリシー",
  cost: "1 回がならして O(1)",
  summary: "当たっても並べ替えず印だけを付け、古い方から動く針が、印のない物を追い出す。",
  about: [
    "LRU は当たるたびに並びを直すので、何十もの CPU が同時に使うと順番待ちになる。2024 年に発表された SIEVE は、当たったら印を付けるだけ。追い出しの針が印を消しながら進むことで、新しくて人気のない物を素早く捨て、LRU より良い成績を出した。",
  ],
  steps: [
    "当たったら、その物に印を付ける(場所は変えない)",
    "新しい物は、並びの先頭に入れる",
    "追い出すときは、針を古い方から新しい方へ進め、印があれば消し、なければ追い出す",
  ],
  traits: [
    "クロック法との違い: 新しい物を針の場所でなく、必ず先頭に入れる",
    "長所: 短いプログラムで書け、並列にも強い",
  ],
  legend: { c: "いま使った物", p: "印のある物", s: "追い出した物" },
  input: () => [[1, 2, 3, 1, 4, 5, 1, 3, 6, 1], 3],
  main: sieve,
  check: (out: int) => out === 3,
};
