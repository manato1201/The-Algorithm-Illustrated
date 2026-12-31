import { $, Graph, eq, fill, lists, range, type Card, type int } from "../kit.ts";

function kShell(n: int, edges: int[][]): int[] {
  const next: int[][] = lists(n), deg = fill(n, 0), shell = fill(n, 0);
  for (const [u, v] of edges) {
    next[u].push(v);
    next[v].push(u);
    deg[u]++;
    deg[v]++;
  }
  let left = n, k = 1;
  const $xy: [number, number][] = [[0.1, 0.1], [0.05, 0.7], [0.4, 0.05], [0.4, 0.7], [0.62, 0.9], [0.7, 0.35], [0.88, 0.5], [1, 0.9]], $see = (s: number[]) => Graph("つながり", n, edges, { s, c: range(n).filter((v) => !shell[v]) }, undefined, { xy: $xy, sub: shell.map((v) => (v ? `層${v}` : "")) });
  $("外側から、つながりの少ない点をはがしていく。", $see([]), { k: k });
  while (left > 0) {
    const peel: int[] = [];
    for (let v = 0; v < n; v++) {
      if (shell[v] === 0 && deg[v] <= k) peel.push(v);
    }
    if (peel.length === 0) {
      k++;
      $(`${k - 1} 本以下の点はもうない。k を ${k} にする。`, $see([]), { k: k });
      continue;
    }
    for (const v of peel) shell[v] = k;
    left -= peel.length;
    for (const v of peel) {
      for (const u of next[v]) deg[u]--;
    }
    $(`残りのつながりが ${k} 本以下の ${peel.join("・")} をはがす。`, $see(peel), { k: k });
  }
  $("最後まで残った層が、いちばん中心。", Graph("つながり", n, edges, { d: range(n).filter((v) => shell[v] === k) }, undefined, { xy: $xy, sub: shell.map((v) => `層${v}`) }));
  return shell;
}

export const card: Card = {
  id: "k-shell-decomposition",
  name: "k シェル分解による順位",
  category: "情報検索・ランキング",
  sub: "グラフベースランキング",
  cost: "O(n + m)",
  summary: "つながりの少ない点から順にはがしていき、最後まで残った層ほど中心と考える。",
  about: [
    "知り合いが多くても、その相手がみな端の人なら、うわさは広がらない。外側から皮をむくようにはがすと、「互いによくつながった人たち」が最後に残る。2010 年の研究で、広がりの出発点を見つけるにはこちらがよいと示された。",
  ],
  steps: [
    "つながりが k 本以下の点をはがす",
    "はがしたことで k 本以下になった点も、続けてはがす",
    "なくなったら k を 1 増やす。はがれたときの k が層の番号",
  ],
  traits: [
    "計算量: O(n + m)",
    "使いどころ: 影響の大きい人探し、ネットワークの骨組み",
  ],
  legend: { s: "はがした点", c: "残っている点", d: "いちばん中の層" },
  input: () => [8, [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3], [3, 4], [4, 5], [2, 5], [5, 6], [6, 7]]],
  main: kShell,
  check: (out: int[]) => eq(out, [3, 3, 3, 3, 2, 2, 1, 1]),
};
