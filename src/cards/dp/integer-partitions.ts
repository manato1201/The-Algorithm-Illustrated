import { $, Cells, fill, type Card, type int } from "../kit.ts";

function partitions(n: int): int {
  const ways = fill(n + 1, 0);
  ways[0] = 1;
  for (let k = 1; k <= n; k++) {
    for (let m = k; m <= n; m++) {
      ways[m] += ways[m - k];
      if (k > 1 && m >= n - 2 || k === 1 && m === n) $(k === 1 ? "1 だけを使うなら、どの数も 1 通り。" : `${k} を使ってよい。${m} の作り方に、${m - k} の作り方 ${ways[m - k]} 通りを足して ${ways[m]}。`, Cells("作り方の数(場所 = 作る数)", ways, { c: m, p: m - k }), { 使ってよい数: `1〜${k}` });
    }
  }
  $(`${n} の分け方は ${ways[n]} 通り。`, Cells("作り方の数(場所 = 作る数)", ways, { d: n }), { 使ってよい数: `1〜${n}` });
  return ways[n];
}

export const card: Card = {
  id: "integer-partitions",
  name: "分割数(和に分ける数え方)",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n²)",
  summary: "5 = 4+1 = 3+2 = … のように、順番を気にせず、正の数の和に分ける方法が何通りあるかを数える。",
  about: [
    "1748 年、オイラーが母関数という道具でこの数を調べた。1918 年にはハーディとラマヌジャンが、大きな n でもほぼ正確に当たる式を見つけて世界を驚かせた。計算そのものは、使ってよい数を 1、2、3 と増やしていくだけで、足し算だけで進む。",
  ],
  steps: [
    "使ってよい数が何もないときは、0 だけが 1 通り",
    "数 k を使ってよいことにする",
    "作る数 m の小さい方から、m − k の通り数を足す",
    "k = n まで行う",
  ],
  traits: [
    "順番を区別するなら: 2 の (n − 1) 乗通り",
    "同じ数を 1 回だけにするなら: m を大きい方から足す",
  ],
  legend: { c: "いま足した所", p: "足した元", d: "答え" },
  input: () => [7],
  main: partitions,
  check: (out: int) => out === 15,
};
