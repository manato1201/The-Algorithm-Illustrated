import { $, Table, lists, type Card, type int } from "../kit.ts";

function countAtMost(a: int[], ask: int[]): int {
  const n = a.length, node: int[][] = lists(2 * n);
  for (let i = 0; i < n; i++) node[n + i].push(a[i]);
  for (let v = n - 1; v > 0; v--) {
    let i = 0, j = 0;
    const x = node[2 * v], y = node[2 * v + 1], row: int[] = [];
    while (i < x.length || j < y.length) {
      if (j === y.length || (i < x.length && x[i] <= y[j])) {
        row.push(x[i]);
        i++;
      } else {
        row.push(y[j]);
        j++;
      }
    }
    node[v] = row;
  }
  const $rows = [[1], [2, 3], [4, 5, 6, 7], [8, 9, 10, 11, 12, 13, 14, 15]], $see = (m: number[], ok: boolean) => Table("各点が持つ列(段ごと)", $rows.map((r) => r.flatMap((v) => node[v])), { c: $rows.flatMap((r, y) => r.flatMap((v, k) => (m.includes(v) ? node[v].map((x, z) => [ok && x <= ask[2] ? -1 : y, k * node[v].length + z]) : []))), d: ok ? $rows.flatMap((r, y) => r.flatMap((v, k) => (m.includes(v) ? node[v].map((x, z) => [x <= ask[2] ? y : -1, k * node[v].length + z]) : []))) : [] }, ["全体", "半分", "4 分の 1", "葉"]);
  $(`下の段から合わせて作った。${ask[0]}〜${ask[1] - 1} 番の中で ${ask[2]} 以下を数える。`, $see([], false));
  let l = ask[0] + n, r = ask[1] + n, count = 0;
  while (l < r) {
    const use: int[] = [];
    if (l % 2 === 1) {
      use.push(l);
      l++;
    }
    if (r % 2 === 1) {
      r--;
      use.push(r);
    }
    for (const v of use) {
      $(`区間を覆う点の列は ${node[v].join(", ")}。`, $see([v], false), { 個数: count });
      let lo = 0, hi = node[v].length;
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2);
        if (node[v][mid] <= ask[2]) lo = mid + 1;
        else hi = mid;
      }
      count += lo;
      $(`二分探索すると ${ask[2]} 以下は ${lo} 個。合計 ${count}。`, $see([v], true), { 個数: count });
    }
    l = Math.floor(l / 2);
    r = Math.floor(r / 2);
  }
  return count;
}

export const card: Card = {
  id: "merge-sort-tree",
  name: "マージソート木",
  category: "データ構造",
  sub: "区間・累積クエリ構造",
  cost: "O(log² n)",
  summary: "各点に区間の値を並べ替えて持ち、「区間の中で x 以下はいくつか」に答える。",
  about: [
    "区間の合計なら 1 つの数を持てばよいが、「x 以下の個数」は x が変わるたびに答えが変わる。並べ替えた列を持っておけば、二分探索で数えられる。木の作り方がマージソートの途中経過と同じになるのが名前の由来。",
  ],
  steps: [
    "セグメント木の各点に、区間の値を並べ替えた列を持つ",
    "質問の区間を、覆う点に分ける",
    "各点で x 以下の個数を二分探索し、足し合わせる",
  ],
  traits: [
    "計算量: 質問 O(log² n)、場所は O(n log n)",
    "速くする: 分散カスケーディングで O(log n)",
    "代わり: 質問を先に全部もらえるなら、フェニック木で済む",
  ],
  legend: { c: "使った点", d: "x 以下の値" },
  input: () => [[5, 1, 7, 3, 8, 2, 6, 4], [1, 7, 5]],
  main: countAtMost,
  check: (out: int, a: int[], ask: int[]) => out === a.slice(ask[0], ask[1]).filter((v) => v <= ask[2]).length,
};
