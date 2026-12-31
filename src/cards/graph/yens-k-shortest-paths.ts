import { $, Cells, Graph, INF, eq, fill, type Card, type int, type bool } from "../kit.ts";

function shortest(n: int, edges: int[][], start: int, bannedNode: int[], bannedNext: int[]): int[] {
  const dist = fill(n, INF), from = fill(n, -1);
  dist[start] = 0;
  for (let round = 0; round < n; round++) {
    for (const [a, b, w] of edges) {
      if (bannedNode.includes(b) || (a === start && bannedNext.includes(b))) continue;
      if (dist[a] < INF && dist[a] + w < dist[b]) {
        dist[b] = dist[a] + w;
        from[b] = a;
      }
    }
  }
  const path: int[] = [];
  if (dist[n - 1] === INF) return path;
  let v = n - 1;
  while (v >= 0) {
    path.push(v);
    v = from[v];
  }
  path.reverse();
  return path;
}
function length(edges: int[][], path: int[]): int {
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    for (const [a, b, w] of edges) {
      if (a === path[i] && b === path[i + 1]) total += w;
    }
  }
  return total;
}
function sameHead(p: int[], q: int[], count: int): bool {
  for (let i = 0; i < count; i++) {
    if (p[i] !== q[i]) return false;
  }
  return true;
}
function kShortest(n: int, edges: int[][], k: int): int[][] {
  const found: int[][] = [], waiting: int[][] = [];
  const none: int[] = [];
  const $on = (p: number[]) => edges.map((e, i) => (p.some((v, q) => v === e[0] && p[q + 1] === e[1]) ? i : -1));
  found.push(shortest(n, edges, 0, none, none));
  $(`最短路は ${found[0].join("→")}(長さ ${length(edges, found[0])})。`, Graph("グラフ", n, edges, { s: found[0] }, { s: $on(found[0]) }, { dir: true }));
  while (found.length < k) {
    const last = found[found.length - 1];
    for (let i = 0; i < last.length - 1; i++) {
      const head = last.slice(0, i + 1), ban: int[] = [];
      for (const p of found) {
        if (p.length > i + 1 && sameHead(p, last, i + 1)) ban.push(p[i + 1]);
      }
      const rest = shortest(n, edges, last[i], head, ban);
      const $new = rest.length ? [...head, ...rest.slice(1)] : [];
      $(`点 ${last[i]} で別れる。${rest.length ? `${$new.join("→")}(長さ ${length(edges, $new)})が見つかった` : "ほかの道はない"}。`, Graph("グラフ", n, edges, { d: head, c: last[i] }, { d: $on(head), c: $on($new).map((e) => ($on(head).includes(e) ? -1 : e)) }, { dir: true }), Cells("候補の長さ", waiting.map((p) => length(edges, p))), { 探している順位: found.length + 1 });
      if (rest.length === 0) continue;
      for (let q = 1; q < rest.length; q++) head.push(rest[q]);
      let known = false;
      for (const p of waiting) {
        if (p.length === head.length && sameHead(p, head, p.length)) known = true;
      }
      if (!known) waiting.push(head);
      $(`候補は ${waiting.length} 本。`, Cells("候補の長さ", waiting.map((p) => length(edges, p)), { c: known ? -1 : waiting.length - 1 }));
    }
    let best = 0;
    for (let i = 1; i < waiting.length; i++) {
      if (length(edges, waiting[i]) < length(edges, waiting[best])) best = i;
    }
    const pick = [...waiting[best]];
    waiting[best] = [...waiting[waiting.length - 1]];
    waiting.pop();
    found.push(pick);
    $(`候補の中の最短 ${pick.join("→")}(長さ ${length(edges, pick)})が ${found.length} 番目。`, Graph("グラフ", n, edges, { s: pick }, { s: $on(pick) }, { dir: true }));
  }
  return found;
}

export const card: Card = {
  id: "yens-k-shortest-paths",
  name: "イェンの k 最短路",
  category: "グラフ",
  sub: "最短路",
  cost: "O(kV(E + V log V))",
  summary: "最短路を 1 本見つけたら、途中で別れる道を順に試して、2 番目・3 番目の道を求める。",
  about: [
    "カーナビの「ほかの道」。2 番目に短い道は、最短路のどこかの点で別れるはず。別れる点ごとに「すでに出した道と同じ先へは行けない」ようにして最短路を求め、候補の中の最短を選ぶ。1971 年に Jin Y. Yen が発表した。",
  ],
  steps: [
    "ふつうに最短路を 1 本求める",
    "その道の各点を「別れる点」とし、そこまでの道を固定する",
    "固定した部分の点と、すでに使った次の辺を禁止して、残りの最短路を求める",
    "候補の中で最も短いものを、次の道にする",
  ],
  traits: [
    "計算量: 1 本ごとに、最短路を最大 V 回求める",
    "輪: 同じ点を 2 回通らない道だけを出す",
    "実際: 似た道ばかり並ぶので、重なりを減らす工夫と組み合わせる",
  ],
  legend: { c: "別れる点", d: "固定した道", s: "見つけた道" },
  input: () => [6, [[0, 1, 3], [0, 2, 2], [1, 3, 4], [2, 1, 1], [2, 3, 2], [2, 4, 3], [3, 4, 2], [3, 5, 1], [4, 5, 2]], 3],
  main: kShortest,
  check: (out: int[][], _n: int, edges: int[][]) => eq(out.map((p) => p.slice(1).reduce((s, v, i) => s + edges.find((e) => e[0] === p[i] && e[1] === v)![2], 0)), [5, 7, 8]),
};
