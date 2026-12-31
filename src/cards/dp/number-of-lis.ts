import { $, Bars, Table, fill, maxOf, range, subsets, type Card, type int } from "../kit.ts";

function countLis(a: int[]): int {
  const n = a.length, len = fill(n, 1), ways = fill(n, 1);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (a[j] >= a[i]) continue;
      if (len[j] + 1 > len[i]) {
        len[i] = len[j] + 1;
        ways[i] = ways[j];
      } else if (len[j] + 1 === len[i]) ways[i] += ways[j];
    }
    $(`${a[i]} で終わる最長は ${len[i]}。その作り方は ${ways[i]} 通り。`, Bars("数列", a, { p: i, c: range(i).filter((j) => a[j] < a[i] && len[j] === len[i] - 1) }), Table("表", [len, ways], { p: [[0, i], [1, i]] }, ["長さ", "通り数"]));
  }
  const best = maxOf(len);
  let total = 0;
  for (let i = 0; i < n; i++) {
    if (len[i] === best) total += ways[i];
  }
  $(`最長は ${best}。その場所の通り数を足すと ${total}。`, Bars("数列", a, { d: range(n).filter((i) => len[i] === best) }), Table("表", [len, ways], { d: range(n).filter((i) => len[i] === best).map((i) => [1, i]) }, ["長さ", "通り数"]));
  return total;
}

export const card: Card = {
  id: "number-of-lis",
  name: "最長増加部分列の個数",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n²)",
  summary: "最も長い増加部分列が、何通りあるかを数える。",
  about: [
    "長さだけの表に「その長さになる通り数」の表を並べる。もっと長い列が見つかったら通り数を写し、同じ長さなら足す。「最適な値」と「その数」を同時に持つ、数え上げの基本の形。",
  ],
  steps: [
    "場所ごとに、長さ 1・1 通りから始める",
    "前の数につなぐと長くなるなら、長さと通り数を写す",
    "同じ長さになるなら、通り数を足す",
    "最長の場所の通り数を全部足す",
  ],
  traits: [
    "計算量: O(n²)。フェニック木を使えば O(n log n)",
    "同じ考え: 最短路の数え上げ、編集のしかたの数",
    "注意: 数の並びが同じでも、場所が違えば別に数える",
  ],
  legend: { c: "つなげる数", p: "いまの数", d: "最長の場所" },
  input: () => [[1, 3, 5, 4, 7, 6, 8]],
  main: countLis,
  check: (out: int, a: int[]) => out === (() => { const s = subsets(a).filter((q) => q.every((x, i) => i === 0 || q[i - 1] < x)), m = Math.max(...s.map((q) => q.length)); return s.filter((q) => q.length === m).length; })(),
};
