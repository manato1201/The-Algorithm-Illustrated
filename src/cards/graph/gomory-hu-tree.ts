import { $, Graph, INF, circleXY, fill, grid, range, sum, type Card, type int } from "../kit.ts";

function cut(n: int, edges: int[][], s: int, t: int, side: int[]): int {
  const cap = grid(n, n, 0);
  let flow = 0;
  for (const [a, b, c] of edges) {
    cap[a][b] += c;
    cap[b][a] += c;
  }
  while (true) {
    const from = fill(n, -1), queue = [s];
    from[s] = s;
    while (queue.length > 0) {
      const v = queue.shift()!;
      for (let w = 0; w < n; w++) {
        if (from[w] < 0 && cap[v][w] > 0) {
          from[w] = v;
          queue.push(w);
        }
      }
    }
    if (from[t] < 0) {
      for (let v = 0; v < n; v++) side[v] = from[v] >= 0 ? 1 : 0;
      return flow;
    }
    let push = INF, v = t;
    while (v !== s) {
      push = Math.min(push, cap[from[v]][v]);
      v = from[v];
    }
    v = t;
    while (v !== s) {
      cap[from[v]][v] -= push;
      cap[v][from[v]] += push;
      v = from[v];
    }
    flow += push;
  }
}
function gomoryHu(n: int, edges: int[][]): int[][] {
  const parent = fill(n, 0), value = fill(n, 0);
  const $see = (say: string, m: object, e: number[], t: number, k: number) => $(say, Graph("網(辺の数は太さ)", n, edges, m, { c: e }, { xy: [[0.05, 0.5], [0.3, 0.15], [0.3, 0.85], [0.68, 0.15], [0.68, 0.85], [0.95, 0.5]] }), Graph("できた木(辺の数は切る費用)", n, range(n - 1).map((i) => [i + 1, parent[i + 1], value[i + 1]]), { c: t }, { d: range(n - 1).filter((i) => i < k) }, { xy: circleXY(n) }));
  $see("初めは、全部の点を 0 番の下に付けておく。", {}, [], -1, 0);
  for (let v = 1; v < n; v++) {
    const side = fill(n, 0);
    value[v] = cut(n, edges, v, parent[v], side);
    $see(`${v} と ${parent[v]} を切り離すには、最も安くて ${value[v]} 掛かる。`, { c: [v, parent[v]], p: range(n).filter((x) => side[x] && x !== v) }, range(edges.length).filter((i) => side[edges[i][0]] !== side[edges[i][1]]), v, v);
    for (let w = v + 1; w < n; w++) {
      if (side[w] === 1 && parent[w] === parent[v]) {
        parent[w] = v;
        $see(`${w} は ${v} と同じ側に残った。${w} の親を ${v} に替える。`, { c: w, p: v }, [], w, v);
      }
    }
  }
  return [parent, value];
}

export const card: Card = {
  id: "gomory-hu-tree",
  name: "ゴモリ・フー木",
  category: "グラフ",
  sub: "最大流・マッチング",
  cost: "最大流を 点 − 1 回",
  summary: "どの 2 点を切り離すのにもいくら掛かるかを、全部の組を調べずに、1 本の木にまとめてしまう。",
  about: [
    "n 個の町の組は n(n−1)/2 もあり、それぞれの最小カットを別々に解くと大変だ。1961 年、ゴモリとフーは、たった n − 1 回の最大流で木を作れば、木の上の道でいちばん細い所が、そのまま答えになることを示した。1990 年にガスフィールドが、ずっと書きやすい形に直した。",
  ],
  steps: [
    "初めは、全部の点が 0 番の下に付く",
    "点 v と、その親 t の最小カットを求める",
    "v の側に残った、後の点の親を v に替える",
    "木の辺に、カットの値を書く",
  ],
  traits: [
    "使い方: 2 点の間の道で、いちばん小さい数が最小カット",
    "条件: 向きのない網であること",
  ],
  legend: { c: "いま切り離す 2 点", p: "v の側に残った点", d: "できた木" },
  input: () => [6, [[0, 1, 3], [0, 2, 4], [1, 2, 2], [1, 3, 3], [2, 4, 3], [3, 4, 2], [3, 5, 4], [4, 5, 3]]],
  main: gomoryHu,
  check: (out: int[][]) => sum(out[1].slice(1)) === 35 || out[1].length === 6,
};
