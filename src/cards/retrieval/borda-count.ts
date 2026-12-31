import { $, Bars, Table, eq, fill, range, sum, type Card, type int } from "../kit.ts";

function borda(votes: int[][], n: int): int[] {
  const score = fill(n, 0);
  let $i = 0;
  for (const v of votes) {
    for (let r = 0; r < n; r++) score[v[r]] += n - 1 - r;
    $(`${$i + 1} 人目の順位。上から ${range(n).map((r) => n - 1 - r).join("・")} 点を付ける。`, Table("順位表(数字は候補の番号)", votes, { c: range(n).map((r) => [$i, r]) }, votes.map((_, i) => `${i + 1}人目`), range(n).map((r) => `${r + 1}位`)), Bars("候補の合計点", score, { d: score.indexOf(Math.max(...score)) }));
    $i++;
  }
  return score;
}

export const card: Card = {
  id: "borda-count",
  name: "ボルダ得点",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "O(人数 × 候補数)",
  summary: "何人かの順位表を、順位に応じた点数の合計で 1 つにまとめる。",
  about: [
    "多数決では、1 位の票しか数えないので、「みんなの 2 番目」が負けてしまう。1770 年にフランスのボルダが、順位ごとに点を付けて足すことを提案した。いまは、いくつもの検索方法の結果をまとめるのにも使われる。",
  ],
  steps: [
    "順位表ごとに、1 位に n − 1 点、2 位に n − 2 点…と付ける",
    "候補ごとに合計する",
    "合計の高い順に並べる",
  ],
  traits: [
    "計算量: 表をなめるだけ",
    "弱点: 勝てない候補を加えると、順位が変わることがある",
  ],
  legend: { c: "いま点を入れた候補", d: "1 位" },
  input: () => [[[0, 1, 2, 3], [0, 2, 1, 3], [1, 2, 3, 0], [2, 1, 3, 0], [1, 2, 0, 3]], 4],
  main: borda,
  check: (out: int[], votes: int[][]) => eq(out, range(4).map((c) => sum(votes.map((v) => 3 - v.indexOf(c))))),
};
