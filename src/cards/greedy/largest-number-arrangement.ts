import { $, Cells, perms, range, type Card, type int } from "../kit.ts";

function joined(a: int, b: int): int {
  let shift = 1;
  while (shift <= b) shift *= 10;
  return a * shift + b;
}
function largestNumber(a: int[]): int[] {
  const n = a.length;
  for (let i = 1; i < n; i++) {
    for (let j = i; j > 0; j--) {
      const front = joined(a[j - 1], a[j]), back = joined(a[j], a[j - 1]);
      $(`${front} と ${back} を比べる。${back > front ? "入れ替えた方が大きい" : "このままでよい"}。`, Cells("数の並び", a, { c: [j - 1, j] }));
      if (back <= front) break;
      [a[j - 1], a[j]] = [a[j], a[j - 1]];
      $(`${a[j - 1]} を ${a[j]} の前に出した。`, Cells("数の並び", a, { s: [j - 1, j] }));
    }
  }
  $(`つなげると ${a.join("")}。`, Cells("数の並び", a, { d: range(n) }));
  return a;
}

export const card: Card = {
  id: "largest-number-arrangement",
  name: "並べて最大の数を作る",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n log n)",
  summary: "いくつかの数を並べてつなげ、できる数をいちばん大きくする。",
  about: [
    "9 と 34 と 3 なら、大きい順の 34・9・3 ではなく 9・34・3 がよい。3 と 34 はどちらが先か。2 つだけを両方の順でつなげて比べれば、34|3 と 3|34 で決まる。この比べ方で並べ替えると、全体でも最大になる。",
  ],
  steps: [
    "2 つの数 a, b を、ab と ba の両方につなげて比べる",
    "大きくなる方の順番にする",
    "この決まりで並べ替えて、全部つなげる",
  ],
  traits: [
    "計算量: 並べ替えの O(n log n)",
    "正しい理由: この比べ方は「順番」として矛盾しない",
    "考え方: 全体の並びの問題を、2 つの比べ方に落とす",
  ],
  legend: { c: "比べた 2 つ", s: "入れ替えた", d: "できあがり" },
  input: () => [[3, 30, 34, 5, 9]],
  main: largestNumber,
  check: (out: int[], a: int[]) => Number(out.join("")) === Math.max(...perms(range(5)).map((p) => Number(p.map((i) => a[i]).join("")))),
};
