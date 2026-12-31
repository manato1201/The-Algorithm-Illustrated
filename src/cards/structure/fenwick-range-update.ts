import { $, Bars, Cells, fill, type Card, type int, type Marks } from "../kit.ts";

function rangeAddPoint(n: int, adds: int[][], at: int): int {
  const tree = fill(n + 1, 0);
  const $d = fill(n, 0), $see = (m: Marks) => Cells("フェニック木(1〜8 番)", tree.slice(1), m);
  $("初めは全部 0。", Bars("差の列", $d), $see({}));
  for (const [l, r, x] of adds) {
    const $hit: number[] = [];
    for (let i = l + 1; i <= n; i += i & -i) {
      tree[i] += x;
      $hit.push(i - 1);
    }
    $d[l] += x;
    $(`${l} 番から +${x} が始まる。`, Bars("差の列", $d, { s: l }), $see({ s: $hit }));
    const $end: number[] = [];
    for (let i = r + 1; i <= n; i += i & -i) {
      tree[i] -= x;
      $end.push(i - 1);
    }
    if (r < n) $d[r] -= x;
    $(r < n ? `${r} 番で終わるので −${x}。` : "列の終わりまでなので、終わりの印はいらない。", Bars("差の列", $d, { s: r < n ? r : -1 }), $see({ s: $end }));
  }
  let sum = 0;
  for (let i = at + 1; i > 0; i -= i & -i) {
    sum += tree[i];
    $(`${at} 番の値を読む。${i} 番の ${tree[i]} を足して ${sum}。`, $see({ c: i - 1 }), { 和: sum });
  }
  return sum;
}

export const card: Card = {
  id: "fenwick-range-update",
  name: "フェニック木の区間加算",
  category: "データ構造",
  sub: "区間・累積クエリ構造",
  cost: "O(log n)",
  summary: "差の列をフェニック木で持ち、区間に足す・1 点を読む、を速くする。",
  about: [
    "フェニック木は「1 点に足す・先頭からの和を読む」のが得意。区間に足したいときは、もとの列の代わりに「となりとの差」を入れておく。区間への足し算は両端 2 か所の変更になり、1 点の値は先頭からの和になる。役割が入れ替わるおもしろさがある。",
  ],
  steps: [
    "差の列をフェニック木で持つ",
    "[l, r) に x を足すには、l に +x、r に −x",
    "i 番の値は、差の先頭から i までの和",
  ],
  traits: [
    "計算量: どちらも O(log n)",
    "区間の和も読みたいとき: フェニック木を 2 本使う",
    "仲間: いもす法(更新が全部先に終わっている場合)",
  ],
  legend: { s: "変えた点", c: "足し合わせた点" },
  input: () => [8, [[1, 6, 5], [3, 8, 2]], 4],
  main: rangeAddPoint,
  check: (out: int, _n: int, adds: int[][], at: int) => out === adds.reduce((s, [l, r, x]) => s + (l <= at && at < r ? x : 0), 0),
};
