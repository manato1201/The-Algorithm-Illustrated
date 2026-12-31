import { $, Bars, Cells, fill, range, subsets, type Card, type int } from "../kit.ts";

function longestBitonic(a: int[]): int {
  const n = a.length, up = fill(n, 1), down = fill(n, 1);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (a[j] < a[i]) up[i] = Math.max(up[i], up[j] + 1);
    }
  }
  $("左から「そこで終わる増加列」の長さを求めた。", Bars("数列", a), Cells("増加列の長さ", up, { d: range(n) }));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = i + 1; j < n; j++) {
      if (a[j] < a[i]) down[i] = Math.max(down[i], down[j] + 1);
    }
  }
  $("右から「そこから始まる減少列」の長さを求めた。", Cells("減少列の長さ", down, { d: range(n) }));
  let best = 0;
  for (let i = 0; i < n; i++) {
    const total = up[i] + down[i] - 1;
    best = Math.max(best, total);
    $(`${a[i]} を頂上にすると ${up[i]} + ${down[i]} − 1 = ${total}。`, Bars("数列", a, { c: i }), Cells("増加列の長さ", up, { c: i }), Cells("減少列の長さ", down, { c: i }), { 最長: best });
  }
  return best;
}

export const card: Card = {
  id: "longest-bitonic-subsequence",
  name: "最長の山形部分列",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n²)",
  summary: "増えてから減る(山の形の)最も長い部分列を求める。",
  about: [
    "「増え続ける」だけの問題を少し広げたもの。頂上をどこにするかを決めると、左側は「そこで終わる増加列」、右側は「そこから始まる減少列」に分かれる。左からと右からの表を 2 枚作って、頂上で合わせる。",
  ],
  steps: [
    "左から「そこで終わる最長の増加列」を求める",
    "右から「そこから始まる最長の減少列」を求める",
    "頂上ごとに 2 つを足して 1 を引き、最大を取る",
  ],
  traits: [
    "計算量: O(n²)。二分探索を使えば O(n log n)",
    "1 を引く理由: 頂上を 2 回数えているから",
    "応用: 並べ替えて山形の列にするとき、取り除く最少の人数",
  ],
  legend: { c: "いまの場所", s: "頂上", d: "答えの列" },
  input: () => [[2, 5, 3, 8, 9, 4, 6, 1]],
  main: longestBitonic,
  check: (out: int, a: int[]) => out === Math.max(...subsets(a).filter((s) => s.length && (() => { const p = s.indexOf(Math.max(...s)); return s.every((x, i) => i === 0 || (i <= p ? s[i - 1] < x : s[i - 1] > x)); })()).map((s) => s.length)),
};
