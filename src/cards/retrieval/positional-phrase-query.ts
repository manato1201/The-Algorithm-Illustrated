import { $, Cells, Table, eq, range, type Card, type int } from "../kit.ts";

function phrase(docs: int[][], a: int, b: int): int[][] {
  const pa: int[][] = [], pb: int[][] = [], out: int[][] = [];
  for (let d = 0; d < docs.length; d++) {
    for (let i = 0; i < docs[d].length; i++) {
      if (docs[d][i] === a) pa.push([d, i]);
      if (docs[d][i] === b) pb.push([d, i]);
    }
  }
  const $w = ["", "東京", "大学", "の", "駅", "北"], $see = (say: string, i: number, j: number) => $(say, Table("文書", docs.map((r) => range(4).map((k) => (k < r.length ? $w[r[k]] : ""))), { c: [...(i < pa.length ? [pa[i]] : []), ...(j < pb.length ? [pb[j]] : [])], d: out.flatMap(([d, p]) => [[d, p], [d, p + 1]]).filter(([d, p]) => !(i < pa.length && pa[i][0] === d && pa[i][1] === p) && !(j < pb.length && pb[j][0] === d && pb[j][1] === p)) }, docs.map((_, d) => `文書 ${d}`)), Cells("「東京」の出た所", pa.map((p) => p.join(":")), { c: i < pa.length ? i : -1 }), Cells("「大学」の出た所", pb.map((p) => p.join(":")), { c: j < pb.length ? j : -1 }));
  let i = 0, j = 0;
  while (i < pa.length && j < pb.length) {
    const x = pa[i][0] * 1000 + pa[i][1] + 1, y = pb[j][0] * 1000 + pb[j][1];
    if (x === y) {
      out.push([pa[i][0], pa[i][1]]);
      $see(`文書 ${pa[i][0]} の ${pa[i][1]} 番と ${pb[j][1]} 番。となり合っているので見つかり。`, i, j);
      i++;
      j++;
    } else if (x < y) {
      $see(`「東京」の次は ${pa[i][0]}:${pa[i][1] + 1} のはずだが、「大学」はもっと後ろ。「東京」を進める。`, i, j);
      i++;
    } else {
      $see(`「大学」が「東京」より前にある。「大学」を進める。`, i, j);
      j++;
    }
  }
  $see(`${out.length} か所で「東京大学」が見つかった。`, pa.length, pb.length);
  return out;
}

export const card: Card = {
  id: "positional-phrase-query",
  name: "位置つき索引とフレーズ検索",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "O(語の出現の数)",
  summary: "語がどの文書の何番目に出たかまで記録し、「となり合って並んでいる」所だけを見つける。",
  about: [
    "「東京 大学」と「大学 東京」は、出てくる語が同じでも意味が違う。語と文書だけの索引では、並びが分からない。そこで、語ごとに出た位置まで残しておき、位置の差が 1 の組を探す。索引は 2〜4 倍に太るが、語順のある検索ができるようになる。",
  ],
  steps: [
    "語ごとに、(文書, 位置) の並びを作る",
    "2 つの語の並びを、両方の先頭から比べる",
    "同じ文書で、位置がちょうど 1 つ違えば見つかり",
  ],
  traits: [
    "応用: 差が k 以内なら「近くにある」検索になる",
    "弱点: 索引が大きくなる",
  ],
  legend: { c: "いま比べている所", d: "見つかった所" },
  input: () => [[[3, 1, 2, 5], [2, 1, 4], [1, 5, 1, 2], [4, 1, 3, 2], [1, 2, 1, 2]], 1, 2],
  main: phrase,
  check: (out: int[][]) => eq(out, [[0, 1], [2, 2], [4, 0], [4, 2]]),
};
