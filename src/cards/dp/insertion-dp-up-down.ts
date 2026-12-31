import { $, Cells, Table, grid, perms, range, sum, type Card, type int } from "../kit.ts";

function countPerms(up: int[]): int {
  const n = up.length + 1, all = grid(n, n, 0);
  all[0][0] = 1;
  const $sh = up.map((u) => (u ? "上がる" : "下がる"));
  $("数が 1 つなら、順位は 1 番目だけ。", Cells("指示", $sh), Table("通り数(行 = 並べた数、列 = 最後の数の順位)", all, { c: [[0, 0]] }, range(n).map((i) => `${i + 1} 個`), range(n).map((i) => i + 1)));
  for (let i = 1; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let from = 0, to = j;
      if (up[i - 1] === 0) {
        from = j;
        to = i;
      }
      for (let k = from; k < to; k++) all[i][j] += all[i - 1][k];
      if (i < 3 || j === 1 || j === i) $(`${i + 1} 個目は「${$sh[i - 1]}」。${j + 1} 番目に入るのは、前の順位が ${up[i - 1] ? `${j} 番目以下` : `${j + 1} 番目以上`}のとき。合わせて ${all[i][j]} 通り。`, Cells("指示", $sh, { c: i - 1 }), Table("通り数(行 = 並べた数、列 = 最後の数の順位)", all, { c: [[i, j]], p: range(to - from).map((k) => [i - 1, from + k]) }, range(n).map((q) => `${q + 1} 個`), range(n).map((q) => q + 1)));
    }
  }
  $(`全部で ${sum(all[n - 1])} 通り。`, Cells("指示", $sh), Table("通り数(行 = 並べた数、列 = 最後の数の順位)", all, { d: range(n).map((j) => [n - 1, j]) }, range(n).map((q) => `${q + 1} 個`), range(n).map((q) => q + 1)));
  return sum(all[n - 1]);
}

export const card: Card = {
  id: "insertion-dp-up-down",
  name: "挿入 DP(大小の並びに合う順列)",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n²)",
  summary: "「上がる・下がる」の指示に合う 1〜n の並べ方が何通りあるかを、最後の数が「いま何番目に大きいか」だけを覚えて数える。",
  about: [
    "順列を数えるとき、使った数を全部覚えると 2 の n 乗になる。だが、大小だけが問題なら、本当の値はいらない。「これまで並べた中で、下から何番目か」だけ覚え、新しい数を入れるたびに番号をずらすと考えればよい。1881 年にアンドレが調べたジグザグの順列の数も、この考えで求まる。",
  ],
  steps: [
    "表[j] = 最後の数が、並べた中で下から j 番目である通り数",
    "「上がる」なら、前の順位が新しい順位より下のものを全部足す",
    "「下がる」なら、前の順位が新しい順位以上のものを全部足す",
    "足し算をためておけば、1 か所が 1 回で済む",
  ],
  traits: [
    "入れ直しの考え: 新しい数を j 番目に入れると、それ以上の数が 1 つずつ上がる",
  ],
  legend: { c: "いま求めた所", p: "足した所", d: "合計" },
  input: () => [[1, 0, 1, 1, 0]],
  main: countPerms,
  check: (out: int, up: int[]) => out === perms(range(6)).filter((p) => up.every((u, i) => (p[i + 1] > p[i] ? 1 : 0) === u)).length,
};
