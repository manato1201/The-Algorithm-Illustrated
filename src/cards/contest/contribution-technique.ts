import { $, Cells, Table, pairs, range, sortAsc, sum, type Card, type int } from "../kit.ts";

function pairDifferences(a: int[]): int {
  const v = [...a], n = v.length;
  sortAsc(v);
  let out = 0;
  const $rows: (string | number)[][] = [];
  for (let i = 0; i < n; i++) {
    const times = i - (n - 1 - i);
    out += v[i] * times;
    const $a = $rows.push([v[i], i, n - 1 - i, v[i] * times]);
    $(`${v[i]} は、小さい ${i} 個との組で足され、大きい ${n - 1 - i} 個との組で引かれる。貢献は ${v[i]} × ${times} = ${v[i] * times}。`, Cells("小さい順", v, { c: i, p: range(i), s: range(n - 1 - i).map((k) => i + 1 + k) }), Table("数ごとの貢献", $rows, { c: [[i, 3]] }, undefined, ["数", "足す回数", "引く回数", "貢献"]), { 合計: out });
  }
  return out;
}

export const card: Card = {
  id: "contribution-technique",
  name: "主客転倒(1 つずつの貢献を足す)",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n log n)",
  summary: "「全部の組の差の合計」を、組ごとではなく、数 1 つが合計に何回足され、何回引かれるかで数える。",
  about: [
    "全部の組や区間を並べて足すと、数が多すぎて間に合わない。見る向きを変えて「この 1 つは、答えに何回出てくるか」を数えれば、1 つあたりの計算で済む。和の順番を入れ替えるだけの、とても広く使える考え方。",
  ],
  steps: [
    "小さい順に並べる",
    "i 番目の数は、自分より小さい i 個との組で足される",
    "自分より大きい n − 1 − i 個との組で引かれる",
    "数 × (i − (n − 1 − i)) を全部足す",
  ],
  traits: [
    "ほかの例: 部分配列の最小値の合計、木の全部の点の間の距離",
  ],
  legend: { c: "いまの数", p: "足される相手(小さい数)", s: "引かれる相手(大きい数)" },
  input: () => [[8, 3, 11, 5, 1, 7]],
  main: pairDifferences,
  check: (out: int, a: int[]) => out === sum(pairs(6).map(([i, j]) => Math.abs(a[i] - a[j]))),
};
