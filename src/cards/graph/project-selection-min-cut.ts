import { $, Graph, INF, fill, layerXY, range, subsets, type Card, type int } from "../kit.ts";

function selectProjects(n: int, edges: int[][]): int {
  const m = edges.length, left = fill(2 * m, 0), t = n - 1;
  let profit = 0;
  for (let i = 0; i < m; i++) {
    left[i] = edges[i][2];
    if (edges[i][0] === 0) profit += edges[i][2];
  }
  const $o = { dir: true, names: ["始", "仕事A", "仕事B", "道具X", "道具Y", "終"], xy: layerXY([[0], [1, 2], [3, 4], [5]], true) }, $lab = () => edges.map(([a, b, c], i) => [a, b, c === 99 ? (left[i + m] ? `${left[i + m]}/∞` : "∞") : `${left[i + m]}/${c}`]);
  $(`利益の合計は ${profit}。ここから、あきらめる利益と費用を引く。`, Graph("流した量 / 容量", n, $lab(), undefined, undefined, $o), { 利益の合計: profit });
  while (true) {
    const via = fill(n, -1), stack: int[] = [0], seen = fill(n, 0);
    seen[0] = 1;
    while (stack.length > 0) {
      const v = stack.pop()!;
      for (let i = 0; i < 2 * m; i++) {
        const a = i < m ? edges[i][0] : edges[i - m][1], b = i < m ? edges[i][1] : edges[i - m][0];
        if (a === v && seen[b] === 0 && left[i] > 0) {
          seen[b] = 1;
          via[b] = i;
          stack.push(b);
        }
      }
    }
    if (seen[t] === 0) {
      $(`もう流せない。始点から行ける所を選ぶ。利益は ${profit}。`, Graph("流した量 / 容量", n, $lab(), { d: range(n).filter((v) => seen[v] === 1) }, { s: edges.map((e, i) => (seen[e[0]] === 1 && seen[e[1]] === 0 ? i : -1)) }, $o), { 答え: profit });
      return profit;
    }
    let room = INF, at = t;
    const path: int[] = [];
    while (at !== 0) {
      const e = via[at];
      room = Math.min(room, left[e]);
      path.push(e);
      at = e < m ? edges[e][0] : edges[e - m][1];
    }
    for (const e of path) {
      left[e] -= room;
      left[e < m ? e + m : e - m] += room;
    }
    profit -= room;
    $(`${room} だけ流した。`, Graph("流した量 / 容量", n, $lab(), undefined, { c: path.map((e) => e % m) }, $o), { 利益の合計から引いた残り: profit });
  }
  return profit;
}

export const card: Card = {
  id: "project-selection-min-cut",
  name: "プロジェクト選択(最小カット)",
  category: "グラフ",
  sub: "最大流・マッチング",
  cost: "最大流と同じ",
  summary: "もうかる仕事と、そのために要る道具の費用。利益が最大になる選び方を最小カットで求める。",
  about: [
    "「この仕事をするなら、あの設備が必要」という条件つきの選択は、組み合わせが指数的に増える。もうかる仕事を始点側、費用を終点側につなぎ、必要の関係を切れない辺にすると、最小カットが「あきらめる利益 + 払う費用」の最小になる。",
  ],
  steps: [
    "始点 → 仕事(容量は利益)、道具 → 終点(容量は費用)",
    "仕事 → 必要な道具(容量は無限大)",
    "最大流を流す",
    "残りをたどって始点から行ける所を選ぶ。利益 = 利益の合計 − 最大流",
  ],
  traits: [
    "なぜ正しいか: 無限大の辺は切れないので、必要な道具を忘れることがない",
    "別名: 閉包問題、「燃やす埋める」",
    "応用: 露天掘りでどこまで掘るか、画像の前景と背景の分け方",
  ],
  legend: { c: "流した道", d: "選ぶもの", s: "切った辺" },
  input: () => [6, [[0, 1, 7], [0, 2, 5], [1, 3, 99], [1, 4, 99], [2, 4, 99], [3, 5, 4], [4, 5, 6]]],
  main: selectProjects,
  check: (out: int) => out === Math.max(...subsets([1, 2]).map((w) => { const t = new Set(w.flatMap((p) => (p === 1 ? [3, 4] : [4]))); return w.reduce((s, p) => s + (p === 1 ? 7 : 5), 0) - (t.has(3) ? 4 : 0) - (t.has(4) ? 6 : 0); })),
};
