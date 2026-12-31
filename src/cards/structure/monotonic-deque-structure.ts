import { $, Bars, Cells, eq, range, type Card, type int } from "../kit.ts";

function windowMax(a: int[], w: int): int[] {
  let line: int[] = [];
  const out: int[] = [];
  for (let i = 0; i < a.length; i++) {
    const $drop = line.filter((j) => a[j] <= a[i]).map((j) => a[j]);
    while (line.length > 0 && a[line[line.length - 1]] <= a[i]) line.pop();
    line.push(i);
    if (line[0] <= i - w) line = line.slice(1);
    if (i >= w - 1) out.push(a[line[0]]);
    $(`${a[i]} を入れる。${$drop.length ? `小さい ${$drop.join("・")} は、もう最大になれないので捨てた。` : "後ろに並べる。"}`, Bars("数の列", a, { c: i, p: line.filter((j) => j !== i) }), Cells("列に残っている値", line.map((j) => a[j]), { d: 0 }), Cells("窓の最大", out));
  }
  return out;
}

export const card: Card = {
  id: "monotonic-deque-structure",
  name: "単調両端キュー",
  category: "データ構造",
  sub: "区間・累積クエリ構造",
  cost: "ならし O(1)",
  summary: "もう答えになれない値を捨てながら、窓の中の最大をいつも先頭に保つ。",
  about: [
    "後から来た値の方が大きければ、前の小さい値は「先に出ていく上に小さい」ので、二度と最大になれない。それを捨て続けると、列はいつも大きい順に並び、先頭が最大になる。捨てても困らないものを捨てる、という考えの手本。",
  ],
  steps: [
    "新しい値より小さいものを、後ろから捨てる",
    "新しい値を後ろに入れる",
    "窓から外れた先頭を捨てる。先頭が最大",
  ],
  traits: [
    "計算量: どの値も 1 回入って 1 回出るだけ",
    "持つもの: 値ではなく番号。窓から外れたかどうかが分かる",
    "使いどころ: 窓の最大、動的計画法の高速化",
  ],
  legend: { c: "新しい値", p: "列に残っている値", d: "窓の最大" },
  input: () => [[4, 2, 12, 3, 8, 6, 5, 9], 3],
  main: windowMax,
  check: (out: int[], a: int[], w: int) => eq(out, range(6).map((i) => Math.max(...a.slice(i, i + w)))),
};
