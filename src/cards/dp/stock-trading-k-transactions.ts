import { $, Bars, INF, Table, fill, range, type Card, type int } from "../kit.ts";

function trade(price: int[], k: int): int {
  const have = fill(k + 1, -INF), free = fill(k + 1, 0);
  for (let d = 0; d < price.length; d++) {
    const $old = [...have, ...free];
    for (let j = 1; j <= k; j++) {
      have[j] = Math.max(have[j], free[j - 1] - price[d]);
      free[j] = Math.max(free[j], have[j] + price[d]);
    }
    const $up = [...have, ...free].map((v, i) => (v !== $old[i] ? i : -1)).filter((i) => i >= 0);
    $(`${d + 1} 日目、値段は ${price[d]}。${$up.length ? "良くなった所を書きかえる。" : "どれも良くならない。"}`, Bars("値段", price, { c: d }), Table("いちばん良い額(列 = 買った回数)", [have.slice(1), free.slice(1)], { p: $up.filter((i) => i <= k && i > 0).map((i) => [0, i - 1]), d: $up.filter((i) => i > k + 1).map((i) => [1, i - k - 2]) }, ["持っている", "持っていない"], range(k).map((j) => `${j + 1} 回`)));
  }
  return free[k];
}

export const card: Card = {
  id: "stock-trading-k-transactions",
  name: "株の売買を k 回まで",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(日数 × k)",
  summary: "買って売るのを最大 k 回までにして、いちばんもうかる額を、「持っている・いない」の 2 つの状態だけで求める。",
  about: [
    "1 回だけなら、いちばん安い日と、その後の高い日を探せばよい。回数に限りがあると、小さなもうけを 2 つ取るか、大きな 1 つにまとめるかを選ばなければならない。回数ごとに「持っている」「持っていない」の最もよい額を覚えると、日ごとに 1 回見るだけで済む。",
  ],
  steps: [
    "回数 j ごとに、持っている額と、持っていない額を覚える",
    "買う: 1 回少ない「持っていない」から、値段を引く",
    "売る: 同じ回数の「持っている」に、値段を足す",
    "毎日、良い方を残す",
  ],
  traits: [
    "回数に限りがないとき: 上がった日の差を全部足すだけ",
    "広げると: 手数料や休みの日も、状態を足せば扱える",
  ],
  legend: { c: "きょうの値段", p: "持っている", d: "持っていない" },
  input: () => [[3, 2, 6, 5, 0, 3, 8, 4, 9], 2],
  main: trade,
  check: (out: int) => out === 13,
};
