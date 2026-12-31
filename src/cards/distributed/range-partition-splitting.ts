import { $, Table, range, sortAsc, sorted, type Card, type int } from "../kit.ts";

function rangeSplit(keys: int[], cap: int): int[][] {
  const part: int[][] = [[]];
  const low = [0];
  for (const key of keys) {
    let lo = 0, hi = low.length;
    while (hi - lo > 1) {
      const m = Math.floor((lo + hi) / 2);
      if (low[m] <= key) lo = m;
      else hi = m;
    }
    part[lo].push(key);
    sortAsc(part[lo]);
    const $draw = (say: string, m: object) => $(say, Table("区間(行)と、その中のキー", part.map((r) => range(cap + 1).map((j) => r[j] ?? "")), m, low.map((v, i) => `${v}〜${i + 1 < low.length ? low[i + 1] - 1 : ""}`)), { 区間の数: part.length });
    $draw(`${key} は、${low[lo]} から始まる区間に入る。`, { c: [[lo, part[lo].indexOf(key)]] });
    if (part[lo].length > cap) {
      const half = Math.floor(part[lo].length / 2);
      const right = part[lo].slice(half);
      part[lo] = part[lo].slice(0, half);
      part.splice(lo + 1, 0, right);
      low.splice(lo + 1, 0, right[0]);
      $draw(`あふれたので真ん中で割り、${right[0]} からを新しい区間にする。`, { p: right.map((_, j) => [lo + 1, j]) });
    }
  }
  return part;
}

export const card: Card = {
  id: "range-partition-splitting",
  name: "範囲パーティションの分割",
  category: "分散システム",
  sub: "データ分散・整合性",
  cost: "探すのに O(log 区間の数)",
  summary: "キーの順番で区間に分けて台に置き、あふれた区間を真ん中で 2 つに割って、混んだ所だけを広げる。",
  about: [
    "ハッシュで散らすと均等にはなるが、「1 月から 3 月まで」のような範囲の検索が全部の台に広がってしまう。2006 年に発表されたグーグルの Bigtable は、キーの順番を保ったまま区間に切り、大きくなった区間だけを割って別の台へ移す方法を採った。",
  ],
  steps: [
    "キーの入る区間を、境目から二分探索で探す",
    "区間がいっぱいになったら、真ん中で 2 つに割る",
    "割れた片方を、空いている台へ移す",
  ],
  traits: [
    "長所: 範囲の検索が、続いた区間だけで済む",
    "弱点: 時刻のように増え続けるキーだと、最後の区間だけが混む",
  ],
  legend: { c: "入れた区間", p: "割れた新しい区間" },
  input: () => [[42, 17, 63, 8, 55, 71, 29, 90, 58, 60, 12, 66, 57, 95, 61, 35], 4],
  main: rangeSplit,
  check: (out: int[][]) => sorted(out.flat()) && out.flat().length === 16 && out.every((r) => r.length <= 4),
};
