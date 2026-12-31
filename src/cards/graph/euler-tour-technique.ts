import { $, Cells, Tree, fill, range, type Card, type int } from "../kit.ts";

function walk(v: int, parent: int[], order: int[], first: int[], last: int[]): void {
  first[v] = order.length;
  order.push(v);
  $(`点 ${v} に入った。番号は ${first[v]}。`, Tree("木", parent, { c: v, d: order }, { sub: first.map((x) => (x < 0 ? "" : x)) }), Cells("入った順", order, { c: order.length - 1 }));
  for (let c = 0; c < parent.length; c++) {
    if (parent[c] === v) walk(c, parent, order, first, last);
  }
  last[v] = order.length;
}
function subtreeSum(n: int, parent: int[], value: int[], q: int): int {
  const order: int[] = [], first = fill(n, -1), last = fill(n, -1), prefix: int[] = [0];
  walk(0, parent, order, first, last);
  for (const v of order) prefix.push(prefix[prefix.length - 1] + value[v]);
  const out = prefix[last[q]] - prefix[first[q]];
  $(`点 ${q} の部分木は、番号 ${first[q]}〜${last[q] - 1} の続いた区間。合計は ${prefix[last[q]]} − ${prefix[first[q]]} = ${out}。`, Tree("木", parent, { s: range(n).filter((v) => first[v] >= first[q] && first[v] < last[q]) }, { sub: first }), Cells("入った順", order, { s: range(n).filter((i) => i >= first[q] && i < last[q]) }), Cells("その順の累積和", prefix, { p: [first[q], last[q]] }));
  return out;
}

export const card: Card = {
  id: "euler-tour-technique",
  name: "オイラーツアー",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "前処理 O(V)、部分木の問い O(1)",
  summary: "木を 1 筆でなぞった順に番号を振り、部分木を「続いた区間」に変える。",
  about: [
    "木の問題は、配列の問題に直せると一気に楽になる。深さ優先探索で入った時刻と出た時刻を記録すると、ある点の下の部分木は、入った時刻の続いた区間になる。区間の和なら、累積和やセグメント木が使える。",
  ],
  steps: [
    "根から深さ優先でたどり、入った順に番号を振る",
    "部分木を見終えたときの番号も覚える",
    "部分木の合計は、その区間の合計になる",
  ],
  traits: [
    "祖先の判定: 入った時刻と出た時刻の区間が含まれるかで、O(1) で分かる",
    "更新: 値を変えるなら、フェニック木と組み合わせる",
    "仲間: 辺を通るたびに書く形にすると、共通の祖先が区間の最小になる",
  ],
  legend: { c: "いまの点", d: "番号を振った点", s: "部分木の区間" },
  input: () => [8, [-1, 0, 0, 1, 1, 2, 5, 5], [3, 1, 4, 1, 5, 9, 2, 6], 2],
  main: subtreeSum,
  check: (out: int, _n: int, _parent: int[], value: int[]) => out === value[2] + value[5] + value[6] + value[7],
};
