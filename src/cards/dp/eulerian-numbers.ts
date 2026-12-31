import { $, Table, eq, grid, perms, range, sum, type Card, type int } from "../kit.ts";

function eulerian(n: int): int[] {
  const a = grid(n, n, 0);
  a[0][0] = 1;
  for (let i = 1; i < n; i++) {
    for (let k = 0; k <= i; k++) {
      a[i][k] = (k + 1) * a[i - 1][k];
      if (k > 0) a[i][k] += (i + 1 - k) * a[i - 1][k - 1];
      $(`${i + 1} を差し込む。${k + 1} × ${a[i - 1][k]}${k > 0 ? ` + ${i + 1 - k} × ${a[i - 1][k - 1]}` : ""} = ${a[i][k]}。`, Table("並べ方の数(行 = 個数、列 = 上がる所の数)", a, { c: [[i, k]], p: [[i - 1, k], [i - 1, k - 1]].filter(([, x]) => x >= 0) }, range(n).map((v) => `${v + 1} 個`), range(n)));
    }
  }
  $(`${n} 個のとき。足すと ${sum(a[n - 1])} で、${n} 個の並べ方の全部になる。`, Table("並べ方の数(行 = 個数、列 = 上がる所の数)", a, { d: range(n).map((k) => [n - 1, k]) }, range(n).map((v) => `${v + 1} 個`), range(n)));
  return a[n - 1];
}

export const card: Card = {
  id: "eulerian-numbers",
  name: "オイラー数(上がる所の数え上げ)",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n²)",
  summary: "1〜n の並べ方のうち、「前より大きくなる所」がちょうど k か所ある物が何通りあるかを、三角形の表で求める。",
  about: [
    "1755 年、オイラーがべき乗の和を調べる中で見つけた数。1 つ大きい数を並びに差し込むとき、上がる所の真ん中か左端なら上がる所の数は変わらず、それ以外なら 1 つ増える。左右が対称の、きれいな三角形になり、カードを切ったときの「続きの本数」の調べにも出てくる。",
  ],
  steps: [
    "n を差し込んで上がる所が増えない場所は k + 1 か所",
    "増える場所は n − k か所",
    "A(n, k) = (k + 1) × A(n−1, k) + (n − k) × A(n−1, k−1)",
  ],
  traits: [
    "横の合計: n!",
    "形: 並べ方が増えると、つりがね形に近づく",
  ],
  legend: { c: "いま求めた所", p: "使った 2 か所", d: "いちばん下の行" },
  input: () => [5],
  main: eulerian,
  check: (out: int[]) => eq(out, range(5).map((k) => perms(range(5)).filter((p) => range(4).filter((i) => p[i + 1] > p[i]).length === k).length)),
};
