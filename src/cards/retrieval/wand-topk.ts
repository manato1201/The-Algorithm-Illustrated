import { $, Table, fill, maxOf, range, sortBy, type Card, type int } from "../kit.ts";

function wand(docs: int[][], score: int[][]): int {
  const n = docs.length, pos = fill(n, 0), top: int[] = [];
  for (let i = 0; i < n; i++) top.push(maxOf(score[i]));
  let best = 0, who = -1;
  const $calc: number[] = [], $see = (c: number) => Table("語ごとに、含む文書と点", docs.map((r, i) => [`最大${top[i]}`, ...range(1, 10).map((d) => (r.includes(d) ? score[i][r.indexOf(d)] : null))]), { c: c < 0 ? [] : range(n).map((i) => [docs[i].includes(c) ? i : -1, c]), s: range(n).flatMap((i) => docs[i].map((d, k) => [k < pos[i] && !$calc.includes(d) ? i : -1, d])), d: who < 0 || who === c ? [] : range(n).map((i) => [docs[i].includes(who) ? i : -1, who]) }, range(n).map((i) => `語${i}`), ["", ...range(1, 10).map((d) => `文${d}`)]);
  while (true) {
    const order: int[] = [];
    for (let i = 0; i < n; i++) {
      if (pos[i] < docs[i].length) order.push(i);
    }
    sortBy(order, (i) => docs[i][pos[i]]);
    let sum = 0, k = 0;
    while (k < order.length && sum + top[order[k]] <= best) {
      sum += top[order[k]];
      k++;
    }
    if (k === order.length) break;
    const pivot = docs[order[k]][pos[order[k]]];
    let total = 0;
    for (const i of order) {
      while (pos[i] < docs[i].length && docs[i][pos[i]] < pivot) pos[i]++;
      if (pos[i] < docs[i].length && docs[i][pos[i]] === pivot) {
        total += score[i][pos[i]];
        pos[i]++;
      }
    }
    $calc.push(pivot);
    const $b = best;
    if (total > best) {
      best = total;
      who = pivot;
    }
    $(`いまの下限 ${$b} を超えられるのは文書 ${pivot} から。計算すると ${total} 点。${total > $b ? "1 位になる。" : ""}`, $see(pivot), { いまの1位: `文書 ${who}(${best} 点)` });
  }
  $("残りの語の最大を全部足しても届かないので、終わり。", $see(-1), { 点を計算した文書: $calc.length });
  return who;
}

export const card: Card = {
  id: "wand-topk",
  name: "WAND 法",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "結果の数による",
  summary: "「どう頑張っても上位に入れない文書」を、点数を計算せずに飛ばす。",
  about: [
    "検索のたびに、語を含む文書すべての点数を計算するのは無駄が多い。語ごとに「この語で取れる最大の点」を覚えておけば、合計しても今の上位に届かない文書は飛ばせる。2003 年の方法で、大きな検索エンジンの基本になっている。",
  ],
  steps: [
    "語ごとの文書の列を、いまの文書番号の順に並べる",
    "最大の点を前から足し、いまの下限を超える所(軸)を探す",
    "軸の文書だけ点を計算し、その前の文書は飛ばす",
  ],
  traits: [
    "長所: 答えは全部計算したときと同じ",
    "発展: かたまりごとの最大を使う Block-Max WAND",
  ],
  legend: { c: "点を計算した文書", s: "飛ばした", d: "いまの 1 位" },
  input: () => [[[1, 3, 6, 9], [2, 3, 5, 9], [1, 5, 9]], [[2, 1, 2, 1], [1, 4, 2, 3], [1, 2, 3]]],
  main: wand,
  check: (out: int) => out === 9,
};
