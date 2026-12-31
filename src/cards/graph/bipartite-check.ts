import { $, Graph, fill, range, type Card, type int } from "../kit.ts";

function twoColor(n: int, edges: int[][]): int[] {
  const color = fill(n, -1);
  for (let s = 0; s < n; s++) {
    if (color[s] >= 0) continue;
    color[s] = 0;
    const queue: int[] = [s];
    while (queue.length > 0) {
      const v = queue.shift()!;
      const $new: int[] = [];
      for (const [a, b] of edges) {
        if (a !== v && b !== v) continue;
        const to = a === v ? b : a;
        if (color[to] === color[v]) return [];
        if (color[to] < 0) {
          color[to] = 1 - color[v];
          queue.push(to);
          $new.push(to);
        }
      }
      $(`点 ${v} は色 ${color[v]}。つながる点は色 ${1 - color[v]}${$new.length ? ` にする(${$new.join("・")})` : " で合っている"}。`, Graph("グラフ", n, edges, { d: range(n).filter((i) => color[i] === 0), p: range(n).filter((i) => color[i] === 1), s: $new, c: v }, { c: edges.map((e, i) => (e.includes(v) ? i : -1)) }, { sub: color.map((c) => (c < 0 ? "" : `色${c}`)) }));
    }
  }
  $("どの辺も、両端の色が違う。二部グラフだった。", Graph("グラフ", n, edges, { d: range(n).filter((i) => color[i] === 0), p: range(n).filter((i) => color[i] === 1) }, undefined, { sub: color.map((c) => `色${c}`) }));
  return color;
}

export const card: Card = {
  id: "bipartite-check",
  name: "二部グラフの判定",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O(V + E)",
  summary: "隣どうしが必ず違う色になるように、2 色で塗れるかを調べる。",
  about: [
    "けんかする相手どうしを 2 つの部屋に分けられるか。1 人の部屋を決めれば、つながる人の部屋は全部決まってしまうので、順に塗っていくだけでよい。塗れないときは、必ず奇数の長さの輪がある。",
  ],
  steps: [
    "まだ塗っていない点を選び、0 の色で塗る",
    "つながる点を、反対の色で塗る",
    "もう塗ってある点が同じ色なら、塗り分けられない",
  ],
  traits: [
    "計算量: O(V + E)",
    "塗れない証拠: 奇数の長さの輪を見せればよい",
    "使いどころ: 二部マッチングの前の確認、対立の分け方",
  ],
  legend: { c: "いまの点", d: "色 0", p: "色 1", s: "新しく塗った点" },
  input: () => [7, [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [2, 6]]],
  main: twoColor,
  check: (out: int[], n: int, edges: int[][]) => edges.every(([a, b]) => out[a] !== out[b]) && out.length === n,
};
