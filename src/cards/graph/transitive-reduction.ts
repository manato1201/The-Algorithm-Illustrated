import { $, Graph, eq, fill, range, type Card, type int, type bool } from "../kit.ts";

function reachable(n: int, edges: int[][], skip: int, a: int, b: int): bool {
  const seen = fill(n, 0), stack: int[] = [a];
  while (stack.length > 0) {
    const v = stack.pop()!;
    if (v === b) return true;
    for (let i = 0; i < edges.length; i++) {
      if (i !== skip && edges[i][0] === v && seen[edges[i][1]] === 0) {
        seen[edges[i][1]] = 1;
        stack.push(edges[i][1]);
      }
    }
  }
  return false;
}
function reduce(n: int, edges: int[][]): int[][] {
  const out: int[][] = [];
  const $cut: int[] = [];
  for (let i = 0; i < edges.length; i++) {
    const extra = reachable(n, edges, i, edges[i][0], edges[i][1]);
    if (!extra) out.push(edges[i]);
    if (extra) $cut.push(i);
    $(`辺 ${edges[i][0]} → ${edges[i][1]} がなくても${extra ? "行けるので、余分" : "は行けないので、残す"}。`, Graph("グラフ", n, edges, { c: edges[i] }, { d: range(i).filter((k) => !$cut.includes(k)), s: $cut, c: extra ? -1 : i }, { dir: true }), { 残した辺: out.length });
  }
  $("余分な辺を取り除いた形。行ける所は変わっていない。", Graph("残った形", n, out, undefined, { d: range(out.length) }, { dir: true }));
  return out;
}

export const card: Card = {
  id: "transitive-reduction",
  name: "推移的簡約",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O(VE)",
  summary: "「行ける・行けない」を変えずに、なくてもよい辺をすべて取り除く。",
  about: [
    "依存の図は、放っておくと線だらけになる。A → B → C とつながっていれば、A → C の線はなくても順番は伝わる。輪のないグラフなら、余分な辺を取り除いた形は 1 通りに決まる(ハッセ図と同じ)。",
  ],
  steps: [
    "辺 a → b を 1 本選ぶ",
    "その辺を使わずに a から b へ行けるかを調べる",
    "行けるなら、その辺は余分なので取り除く",
  ],
  traits: [
    "計算量: 辺ごとに探索して O(E(V + E))",
    "1 通り: 輪のないグラフなら、どの順に調べても同じ結果",
    "応用: 依存の図の整理、git の履歴の表示",
  ],
  legend: { c: "調べている辺", s: "余分だった辺", d: "残す辺" },
  input: () => [6, [[0, 1], [0, 2], [1, 3], [0, 3], [2, 3], [3, 4], [1, 4], [3, 5], [4, 5]]],
  main: reduce,
  check: (out: int[][]) => eq(out, [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [4, 5]]),
};
