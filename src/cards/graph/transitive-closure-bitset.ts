import { $, Graph, Table, eq, fill, range, type Card, type int } from "../kit.ts";

function closure(n: int, edges: int[][]): int[] {
  const row = fill(n, 0);
  for (const [a, b] of edges) row[a] |= 1 << b;
  const $see = (say: string, k: number, p: number[], nw: number[][]) => $(say, Graph("矢印", n, edges, { c: k, p }, {}, { dir: true, xy: [[0.1, 0.2], [0.1, 0.8], [0.4, 0.5], [0.7, 0.5], [0.6, 0.1], [0.95, 0.5]] }), Table("行けるか(行 = 出発)", row.map((r) => range(n).map((j) => (r >> j) & 1)), { d: nw, c: k < 0 ? [] : range(n).map((j) => [k, j]).filter(([a, b]) => !nw.some(([x, y]) => x === a && y === b)), p: p.filter((i) => i !== k).flatMap((i) => range(n).map((j) => [i, j])).filter(([a, b]) => !nw.some(([x, y]) => x === a && y === b)) }, range(n), range(n)));
  $see("となりへ行ける所だけを 1 にする。", -1, [], []);
  for (let k = 0; k < n; k++) {
    const $p: number[] = [], $n: number[][] = [];
    for (let i = 0; i < n; i++) {
      if (((row[i] >> k) & 1) === 0) continue;
      const $o = row[i];
      row[i] |= row[k];
      $p.push(i);
      const $q = $n.push(...range(n).filter((j) => ((row[i] ^ $o) >> j) & 1).map((j) => [i, j]));
    }
    $see(`点 ${k} を途中に使ってよい。${$p.length ? `${k} へ行ける ${$p.join("・")} の行に、${k} の行を重ねる。${$n.length} か所増えた。` : `${k} へ行ける点はない。`}`, k, $p, $n);
  }
  return row;
}

export const card: Card = {
  id: "transitive-closure-bitset",
  name: "推移閉包(行けるかどうかの表)",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O(点³ ÷ 64)",
  summary: "「どこからどこへ行けるか」を、行ごとのビットの列の OR だけで、全部の組について求める。",
  about: [
    "「この部品を変えると、どこに影響するか」を何度も聞かれるなら、行ける先の表を作っておくと速い。1960 年ごろ、ロイとウォーシャルが、途中に使ってよい点を 1 つずつ増やす方法を示した。ビットの列をまとめて OR すれば、いまの計算機では 64 倍の速さになる。",
  ],
  steps: [
    "となりへ行けるなら 1 の表を作る",
    "点 k を途中に使ってよいことにする",
    "k へ行ける行に、k の行を OR で重ねる",
    "全部の k で行う",
  ],
  traits: [
    "長所: 1 度作れば、どの組もすぐ答えられる",
    "順番の注意: いちばん外のくり返しは、途中の点 k でなければならない",
  ],
  legend: { c: "重ねる行 k", p: "k へ行ける行", d: "新しく行けるようになった所" },
  input: () => [6, [[0, 1], [1, 2], [2, 0], [2, 3], [4, 3], [3, 5]]],
  main: closure,
  check: (out: int[]) => eq(out, [47, 47, 47, 32, 40, 0]),
};
