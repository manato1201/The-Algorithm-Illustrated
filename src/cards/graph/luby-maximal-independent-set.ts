import { $, Graph, INF, fill, nextRand, range, type Card, type int } from "../kit.ts";

function luby(n: int, edges: int[][], seed: int): int[] {
  const state = fill(n, 0), out: int[] = [];
  let x = seed, rest = n;
  while (rest > 0) {
    const lot = fill(n, INF);
    for (let v = 0; v < n; v++) {
      if (state[v] === 0) {
        x = nextRand(x);
        lot[v] = x % 100;
      }
    }
    $("残っている点が、それぞれくじを引いた。", Graph("グラフ(下の数はくじ)", n, edges, { d: out, p: range(n).filter((v) => state[v] === 2), c: range(n).filter((v) => state[v] === 0) }, undefined, { sub: lot.map((q) => (q === INF ? "" : q)) }));
    const win: int[] = [];
    for (let v = 0; v < n; v++) {
      if (state[v] !== 0) continue;
      let small = true;
      for (const [a, b] of edges) {
        const other = a === v ? b : b === v ? a : -1;
        if (other >= 0 && (lot[other] < lot[v] || (lot[other] === lot[v] && other < v))) small = false;
      }
      if (small) win.push(v);
    }
    for (const v of win) {
      state[v] = 1;
      out.push(v);
      rest--;
    }
    for (const [a, b] of edges) {
      for (const [p, q] of [[a, b], [b, a]]) {
        if (state[p] === 1 && state[q] === 0) {
          state[q] = 2;
          rest--;
        }
      }
    }
    $(`隣より小さかった点 ${win.join("・")} が選ばれ、その隣は外れた。`, Graph("グラフ(下の数はくじ)", n, edges, { d: out.filter((v) => !win.includes(v)), s: win, p: range(n).filter((v) => state[v] === 2) }, undefined, { sub: lot.map((q) => (q === INF ? "" : q)) }), { 選ばれた数: out.length });
  }
  $("選ばれた点どうしは隣り合わず、これ以上 1 つも足せない。", Graph("グラフ(下の数はくじ)", n, edges, { d: out }));
  return out;
}

export const card: Card = {
  id: "luby-maximal-independent-set",
  name: "ルビーの独立集合",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O(log V) 回(並列)",
  summary: "でたらめな番号を引き、隣の誰よりも小さければ選ばれる並列の独立集合。",
  about: [
    "隣どうしが同時に働けない機械を、できるだけ多く選びたい。1 つずつ選ぶなら簡単だが、並列にすると隣どうしが同時に手を挙げてしまう。くじを引いて、周りでいちばん小さい人だけが選ばれるようにすれば、ぶつからない。",
  ],
  steps: [
    "残っている点が、それぞれくじを引く",
    "残っている隣の誰よりも小さければ、選ばれる",
    "選ばれた点と、その隣を取り除く",
    "点がなくなるまで繰り返す",
  ],
  traits: [
    "回数: 平均で O(log V) 回。1 回ごとに、辺が半分ほど減る",
    "意味: これ以上 1 つも足せない集まり(極大)。最大とは限らない",
    "応用: 並列の色分け、クラスタの代表選び",
  ],
  legend: { d: "選ばれた点", p: "選ばれた点の隣", c: "くじを引いた点" },
  big: true,
  input: () => [9, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [1, 5], [5, 6], [6, 7], [7, 8], [4, 8]], 7],
  main: luby,
  check: (out: int[], n: int, edges: int[][]) => edges.every(([a, b]) => !(out.includes(a) && out.includes(b))) && range(n).every((v) => out.includes(v) || edges.some((e) => e.includes(v) && out.some((q) => q !== v && e.includes(q)))),
};
