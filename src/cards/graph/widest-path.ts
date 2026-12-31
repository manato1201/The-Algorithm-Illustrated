import { $, Graph, INF, dists, f, fill, range, type Card, type int } from "../kit.ts";

function widestPath(n: int, edges: int[][]): int[] {
  const width = fill(n, 0), done = fill(n, 0);
  width[0] = INF;
  for (let step = 0; step < n; step++) {
    let v = -1;
    for (let i = 0; i < n; i++) {
      if (done[i] === 0 && (v < 0 || width[i] > width[v])) v = i;
    }
    done[v] = 1;
    const $hit: int[] = [];
    for (const [a, b, w] of edges) {
      if (a !== v && b !== v) continue;
      const to = a === v ? b : a, wide = Math.min(width[v], w);
      if (wide > width[to]) {
        width[to] = wide;
        $hit.push(to);
      }
    }
    $(`最も太い点 ${v}(太さ ${f(width[v])})を確定した。`, Graph("グラフ(数字は太さ)", n, edges, { d: range(n).filter((i) => done[i] === 1), s: $hit, c: v }, { c: edges.map((e, i) => (e[0] === v || e[1] === v ? i : -1)) }, { sub: width.map((x) => f(x)) }));
  }
  return width;
}

export const card: Card = {
  id: "widest-path",
  name: "最大ボトルネック経路",
  category: "グラフ",
  sub: "最短路",
  cost: "O(E log V)",
  summary: "道の中でいちばん細い所が、最も太くなる道を求める。",
  about: [
    "最短路は重みの合計を小さくするが、「橋の重さ制限」「回線の速さ」では、道の中の最も弱い所が全体を決める。ダイクストラ法の「足し算」を「小さい方を取る」に、「最小」を「最大」に変えるだけで解ける。",
  ],
  steps: [
    "始点の太さを無限大、ほかを 0 にする",
    "まだ確定していない中で、最も太い点を選んで確定する",
    "つながる先を「自分の太さと辺の太さの小さい方」で更新する",
  ],
  traits: [
    "なぜ正しいか: 道を延ばしても、太くなることはない",
    "別の解き方: 最大全域木の上の道が、そのまま答えになる",
    "使いどころ: 回線の割り当て、最大流の増やし方(最も太い道を選ぶ)",
  ],
  legend: { c: "確定した点", s: "太さが増えた", d: "確定ずみ" },
  input: () => [6, [[0, 1, 5], [0, 2, 3], [1, 2, 4], [1, 3, 2], [2, 4, 6], [3, 4, 7], [3, 5, 4], [4, 5, 3]]],
  main: widestPath,
  check: (out: int[], n: int, edges: int[][]) => out.every((w, t) => t === 0 || [...Array(8).keys()].reverse().find((x) => dists(n, edges.filter((e) => e[2] >= x))[0][t] < INF) === w),
};
