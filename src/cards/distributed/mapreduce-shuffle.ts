import { $, Table, lists, range, sortAsc, type Card, type int } from "../kit.ts";

function mapReduce(docs: int[][], machines: int): int[][] {
  const $w = ["", "うみ", "そら", "やま", "かわ", "もり"], box = lists(machines), $see = (say: string, m: object, d: object, o: (string | number)[][], c: object) => $(say, Table("かけら(1 行 = 1 台が読む)", docs.map((r) => r.map((v) => $w[v])), m), Table("集め直した先(列 = 届いた順)", box.map((r) => range(8).map((j) => (j < r.length ? $w[r[j]] : ""))), d, range(machines).map((i) => `まとめ役 ${i}`)), Table("答え", o.length ? o : [["", ""]], c, undefined, ["語", "数"]));
  for (let i = 0; i < docs.length; i++) {
    const $d: number[][] = [];
    for (const w of docs[i]) {
      const to = w % machines;
      box[to].push(w);
      const $q = $d.push([to, box[to].length - 1]);
    }
    $see(`${i + 1} 台目が読み、(語, 1) の組を作って、語ごとに決まった先へ送る。`, { c: docs[i].map((_, j) => [i, j]) }, { c: $d }, [], {});
  }
  const out: int[][] = [];
  for (let k = 0; k < machines; k++) {
    sortAsc(box[k]);
    $see(`まとめ役 ${k} が、届いた組を語の順に並べる。`, {}, { c: box[k].map((_, j) => [k, j]) }, out.map(([a, b]) => [$w[a], b]), {});
    let i = 0;
    while (i < box[k].length) {
      let j = i;
      while (j < box[k].length && box[k][j] === box[k][i]) j++;
      out.push([box[k][i], j - i]);
      $see(`「${$w[box[k][i]]}」が ${j - i} 個。1 を足し合わせる。`, {}, { c: range(j).filter((q) => q >= i).map((q) => [k, q]) }, out.map(([a, b]) => [$w[a], b]), { d: [[out.length - 1, 0], [out.length - 1, 1]] });
      i = j;
    }
  }
  return out;
}

export const card: Card = {
  id: "mapreduce-shuffle",
  name: "MapReduce(分けて数えてまとめる)",
  category: "分散システム",
  sub: "データ分散・整合性",
  cost: "O(語の数 log 語の数)",
  summary: "文章を分けて数え、同じ語を同じ台へ集め直し、まとめて足す。3 段に分けるだけで、何千台でも手分けできる。",
  about: [
    "2004 年、グーグルのディーンとゲマワットは、手分けの面倒(分け方・故障・集め直し)を仕組みの側に任せ、使う人は「1 件をどう見るか」と「同じ組をどうまとめるか」の 2 つだけを書けばよい形を発表した。大量のデータを扱う仕事のやり方が大きく変わった。",
  ],
  steps: [
    "マップ: 文章のかけらごとに、(語, 1) の組を作る",
    "シャッフル: 語のハッシュで行き先を決め、同じ語を同じ台に集める",
    "リデュース: 語ごとに足す",
  ],
  traits: [
    "長所: 1 台が止まっても、その分だけやり直せばよい",
    "弱点: 集め直しの通信が重い。先に手元で足すと減らせる",
  ],
  legend: { c: "いま扱っている組", d: "まとめ終わり" },
  input: () => [[[3, 1, 4], [1, 5, 1], [2, 4, 3], [1, 2, 3]], 3],
  main: mapReduce,
  check: (out: int[][]) => out.length === 5 && out.every(([w, c]) => c === [3, 1, 4, 1, 5, 1, 2, 4, 3, 1, 2, 3].filter((x) => x === w).length),
};
