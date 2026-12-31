import { $, Cells, Graph, eq, fill, range, type Card, type int } from "../kit.ts";

function visit(v: int, edges: int[][], state: int[], path: int[]): int[] {
  state[v] = 1;
  path.push(v);
  $(`点 ${v} を探索中にする。`, Graph("グラフ", state.length, edges, { c: path, d: range(state.length).filter((i) => state[i] === 2) }, undefined, { dir: true }), Cells("いまの道", path));
  for (const [a, b] of edges) {
    if (a !== v) continue;
    if (state[b] === 1) {
      const loop = path.slice(path.indexOf(b));
      $(`点 ${b} は探索中。輪が見つかった。`, Graph("グラフ", state.length, edges, { s: loop, d: range(state.length).filter((i) => state[i] === 2) }, { s: edges.map((e, i) => (loop.includes(e[0]) && loop.includes(e[1]) ? i : -1)) }, { dir: true }));
      return loop;
    }
    if (state[b] === 0) {
      const hit = visit(b, edges, state, path);
      if (hit.length > 0) return hit;
    }
  }
  state[v] = 2;
  path.pop();
  $(`点 ${v} の先はすべて見た。済みにして戻る。`, Graph("グラフ", state.length, edges, { c: path, d: range(state.length).filter((i) => state[i] === 2) }, undefined, { dir: true }), Cells("いまの道", path));
  return [];
}
function findCycle(n: int, edges: int[][]): int[] {
  const state = fill(n, 0);
  for (let v = 0; v < n; v++) {
    if (state[v] !== 0) continue;
    const path: int[] = [];
    const hit = visit(v, edges, state, path);
    if (hit.length > 0) return hit;
  }
  return [];
}

export const card: Card = {
  id: "directed-cycle-detection",
  name: "有向グラフの閉路検出(3 色)",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O(V + E)",
  summary: "点を「未訪問・探索中・済み」の 3 色に塗り、探索中の点に戻ったら輪とみなす。",
  about: [
    "「A の前に B、B の前に C、C の前に A」という依頼は終わらない。ビルドの依存や表計算の循環参照を見つける基本の方法。訪問したかどうかの 2 色では、別の道から合流しただけの場合と区別できないので、「いま通っている道の上」という 3 色目が要る。",
  ],
  steps: [
    "点を探索中にして、出ていく辺をたどる",
    "行き先が探索中なら、輪が見つかった",
    "行き先をすべて見終えたら、済みにする",
  ],
  traits: [
    "計算量: O(V + E)",
    "無向グラフとの差: 無向では、来た辺を除いて訪問ずみに当たれば輪",
    "輪の中身: 探索中の点の列を、行き先からたどればよい",
  ],
  legend: { c: "探索中(いまの道)", d: "済み", s: "見つけた輪" },
  input: () => [7, [[0, 1], [1, 2], [0, 3], [3, 2], [3, 4], [4, 5], [5, 3], [5, 6]]],
  main: findCycle,
  check: (out: int[]) => eq(out, [3, 4, 5]),
};
