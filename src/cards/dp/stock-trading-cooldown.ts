import { $, Bars, INF, Table, range, type Card, type int } from "../kit.ts";

function cooldown(price: int[]): int {
  let hold = -price[0], sold = -INF, rest = 0;
  const $t: (number | null)[][] = [[hold], [null], [0]];
  for (let i = 1; i < price.length; i++) {
    const h = Math.max(hold, rest - price[i]), s = hold + price[i], r = Math.max(rest, sold);
    hold = h;
    sold = s;
    rest = r;
    $t[0].push(h); $t[1].push(s); $t[2].push(r);
    $(`${i} 日目(値段 ${price[i]})。持っている ${h}、売ったばかり ${s}、何もしていない ${r}。`, Bars("値段", price, { c: i }), Table("状態ごとの利益の最大", $t.map((v) => range(price.length).map((k) => v[k] ?? null)), { c: [[0, i], [1, i], [2, i]] }, ["持つ", "売った", "休み"]));
  }
  $(`答えは ${Math.max(sold, rest)}。`, { 答え: Math.max(sold, rest) });
  return Math.max(sold, rest);
}

export const card: Card = {
  id: "stock-trading-cooldown",
  name: "休みつきの株取引",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n)",
  summary: "売った次の日は買えない、という決まりで、何度売買してもよいときの利益の最大。",
  about: [
    "「持っている」「売ったばかり」「何もしていない」の 3 つの状態を行き来すると見ると、決まりがどれだけ増えても同じ書き方で解ける。状態機械としての動的計画法のよい例。",
  ],
  steps: [
    "日ごとに 3 つの状態の利益の最大を持つ",
    "持っている = 昨日から持っている、または何もしていない状態から買う",
    "売ったばかり = 昨日持っていて今日売る",
    "何もしていない = 昨日も何もしていない、または昨日売った",
  ],
  traits: [
    "計算量: 日数 × 状態の数",
    "広げ方: 手数料、売買の回数の上限も、状態や式を足すだけ",
    "コツ: 状態と矢印の図を先に描くと、式がそのまま出てくる",
  ],
  legend: { c: "今日", s: "最大の利益" },
  model: "値段が全部分かっているときの理論上の最大で、将来の売買の役には立たない",
  input: () => [[1, 4, 5, 0, 3, 6, 2]],
  main: cooldown,
  check: (out: int, price: int[]) => out === (() => { const g = (i: number, h: number | null): number => (i >= price.length ? 0 : Math.max(g(i + 1, h), h === null ? g(i + 1, price[i]) : price[i] - h + g(i + 2, null))); return g(0, null); })(),
};
