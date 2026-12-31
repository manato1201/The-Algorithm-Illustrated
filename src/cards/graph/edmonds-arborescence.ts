import { $, Graph, INF, copy2, dists, fill, range, subsets, type Card, type int } from "../kit.ts";

function minArborescence(n: int, edges: int[][], root: int): int {
  let list: int[][] = copy2(edges), total = 0, count = n, r = root;
  while (true) {
    const cheap = fill(count, INF), from = fill(count, -1);
    for (const [a, b, w] of list) {
      if (b !== r && a !== b && w < cheap[b]) {
        cheap[b] = w;
        from[b] = a;
      }
    }
    for (let v = 0; v < count; v++) {
      if (v !== r) total += cheap[v];
    }
    $("根のほかの点ごとに、入ってくる最も軽い辺を選んだ。", Graph("いまのグラフ", count, list, { d: r }, { c: list.map(([a, b, w], i) => (from[b] === a && cheap[b] === w ? i : -1)) }, { dir: true }), { ここまでの重み: total });
    // さかのぼって、自分に戻る点を探す
    const id = fill(count, -1), seen = fill(count, -1);
    let next = 0;
    for (let v = 0; v < count; v++) {
      let u = v;
      while (u !== r && seen[u] !== v && id[u] < 0) {
        seen[u] = v;
        u = from[u];
      }
      if (u !== r && id[u] < 0) {
        let x = from[u];
        while (x !== u) {
          id[x] = next;
          x = from[x];
        }
        id[u] = next;
        next++;
      }
    }
    if (next === 0) {
      $("輪がないので、これで完成。", Graph("いまのグラフ", count, list, { d: range(count) }, { d: list.map(([a, b, w], i) => (from[b] === a && cheap[b] === w ? i : -1)) }, { dir: true }));
      return total;
    }
    $("輪ができた。1 つの点に縮める。", Graph("いまのグラフ", count, list, { d: r, s: range(count).filter((v) => id[v] >= 0) }, { s: list.map(([a, b, w], i) => (from[b] === a && cheap[b] === w && id[a] >= 0 && id[a] === id[b] ? i : -1)) }, { dir: true }));
    for (let v = 0; v < count; v++) {
      if (id[v] < 0) {
        id[v] = next;
        next++;
      }
    }
    const small: int[][] = [];
    for (const [a, b, w] of list) {
      if (id[a] !== id[b]) small.push([id[a], id[b], b === r ? w : w - cheap[b]]);
    }
    list = small;
    count = next;
    r = id[r];
    $("縮めたグラフ。入る辺の重みは、やめられる辺の分だけ引いてある。", Graph("いまのグラフ", count, list, { d: r, s: 0 }, undefined, { dir: true }));
  }
  return total;
}

export const card: Card = {
  id: "edmonds-arborescence",
  name: "最小有向木(エドモンズ法)",
  category: "グラフ",
  sub: "最小全域木",
  cost: "O(VE)",
  summary: "根からすべての点へ行ける、最も軽い有向の木を求める。",
  about: [
    "辺に向きがあると、クラスカル法やプリム法は正しく動かない。各点に入る最も軽い辺を選び、輪ができたら 1 点に縮めて考え直す。朱永津と劉振宏(1965 年)、エドモンズ(1967 年)が別々に見つけた。",
  ],
  steps: [
    "根のほかの各点で、入ってくる最も軽い辺を選ぶ",
    "輪がなければ、それが答え",
    "輪があれば 1 点に縮める。輪へ入る辺の重みは、輪の中で取りやめる辺の分を引く",
    "縮めたグラフで同じことを繰り返す",
  ],
  traits: [
    "計算量: 縮めるのは多くても V 回、1 回に O(E)",
    "引く理由: 輪へ外から入るなら、その点へ入る輪の中の辺を 1 本やめられる",
    "応用: 係り受け解析(文の中の語のつながり)で、最も良い木を選ぶ",
  ],
  legend: { c: "選んだ辺", s: "輪", d: "根" },
  input: () => [5, [[0, 1, 9], [1, 2, 2], [2, 3, 1], [3, 1, 3], [0, 3, 7], [2, 4, 4], [3, 4, 5]], 0],
  main: minArborescence,
  check: (out: int, n: int, edges: int[][]) => out === Math.min(...subsets(range(edges.length)).filter((s) => s.length === n - 1 && [1, 2, 3, 4].every((v) => s.filter((i) => edges[i][1] === v).length === 1) && dists(n, s.map((i) => edges[i]), true)[0].every((d) => d < INF)).map((s) => s.reduce((t, i) => t + edges[i][2], 0))),
};
