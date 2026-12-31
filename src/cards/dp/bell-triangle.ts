import { $, Cells, Table, eq, grid, range, type Card, type int } from "../kit.ts";

function bell(n: int): int[] {
  const t = grid(n, n, 0), out = [1];
  t[0][0] = 1;
  const $d = (i: number) => range(i + 1).map((r) => [r, 0]);
  $("先頭の行に 1 を書く。", Table("ベルの三角形", t.map((r) => r.map((v) => v || "")), { c: [[0, 0]] }), Cells("ベル数", out, { d: 0 }));
  for (let i = 1; i < n; i++) {
    t[i][0] = t[i - 1][i - 1];
    out.push(t[i][0]);
    $(`前の行の右端 ${t[i][0]} を、次の行の先頭に写す。これが ${i} 人のときの数。`, Table("ベルの三角形", t.map((r) => r.map((v) => v || "")), { c: [[i, 0]], p: [[i - 1, i - 1]].filter(() => i > 1), d: $d(i - 1).filter(([a]) => !(i === 1 && a === 0) || true).slice(0, i > 1 ? i : 1) }), Cells("ベル数", out, { d: out.length - 1 }));
    for (let j = 1; j <= i; j++) {
      t[i][j] = t[i][j - 1] + t[i - 1][j - 1];
      $(`左の ${t[i][j - 1]} と、その上の ${t[i - 1][j - 1]} を足して ${t[i][j]}。`, Table("ベルの三角形", t.map((r) => r.map((v) => v || "")), { c: [[i, j]], p: [[i, j - 1], [i - 1, j - 1]], d: $d(i).filter(([a]) => !(j === 1 && (a === i || a === i - 1))) }), Cells("ベル数", out, { d: out.length - 1 }));
    }
  }
  return out;
}

export const card: Card = {
  id: "bell-triangle",
  name: "ベルの三角形(分け方の総数)",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n²)",
  summary: "n 人を好きな数の組に分ける方法の総数を、前の行の右端を次の行の先頭へ写し、足し算だけで作る。",
  about: [
    "組の数を決めずに分ける方法の総数は、1, 2, 5, 15, 52 と増える。日本では、室町時代から続く香道の「源氏香」で、5 つの香の同じ・違うの組が 52 通りになり、源氏物語の巻の名前を当てていた。1930 年代にベルがこの数をくわしく調べ、名前が付いた。三角形なら足し算だけで求まる。",
  ],
  steps: [
    "先頭の行に 1 を書く",
    "次の行の先頭に、前の行の右端を写す",
    "左の数と、その上の数を足して、右に書く",
    "行の先頭が、ベル数",
  ],
  traits: [
    "増え方: 10 人で 115975 通り、15 人で 13 億通りを超える",
    "関係: スターリング数の横の合計と同じ",
  ],
  legend: { c: "いま書いた所", p: "足した 2 つ", d: "ベル数" },
  input: () => [6],
  main: bell,
  check: (out: int[]) => eq(out, [1, 1, 2, 5, 15, 52]),
};
