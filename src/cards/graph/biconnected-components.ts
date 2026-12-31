import { $, Cells, Graph, eq, fill, lists, sortAsc, sortBy, type Card, type int } from "../kit.ts";

function visit(v: int, from: int, near: int[][], id: int[], low: int[], stack: int[], count: int[], out: int[][], edges: int[][]): void {
  id[v] = count[0];
  low[v] = count[0];
  count[0]++;
  const $see = (say: string, d: number[]) => $(say, Graph("網", near.length, edges, { c: v }, { p: stack.filter((e) => !d.includes(e)), d: d.length ? d : out.flat().filter((e) => !stack.includes(e)) }, { sub: id.map((q, i) => (q < 0 ? "" : `${q}/${low[i]}`)), xy: [[0.05, 0.2], [0.05, 0.8], [0.28, 0.5], [0.5, 0.5], [0.72, 0.5], [0.61, 0.95], [0.95, 0.5]] }), Cells("積んである辺", stack.map((e) => edges[e].join("-"))), Cells("取り出したまとまり", out.map((r) => r.map((e) => edges[e].join("-")).join(" "))));
  $see(`点 ${v} に着いた。番号は ${id[v]}(下の数は 番号/low)。`, []);
  for (const e of near[v]) {
    if (e === from) continue;
    const w = edges[e][0] === v ? edges[e][1] : edges[e][0];
    if (id[w] < 0) {
      stack.push(e);
      visit(w, e, near, id, low, stack, count, out, edges);
      low[v] = Math.min(low[v], low[w]);
      if (low[w] >= id[v]) {
        const part: int[] = [];
        while (true) {
          const x = stack.pop()!;
          part.push(x);
          if (x === e) break;
        }
        out.push(part);
        $see(`${w} の下からは ${v} より上へ戻れない。辺 ${part.map((q) => edges[q].join("-")).join("、")} が 1 つのまとまり。`, part);
      }
    } else if (id[w] < id[v]) {
      stack.push(e);
      low[v] = Math.min(low[v], id[w]);
      $see(`${w} はもう着いた点。さかのぼれる番号が ${low[v]} になる。`, []);
    }
  }
}
function biconnected(n: int, edges: int[][]): int[][] {
  const near = lists(n), id = fill(n, -1), low = fill(n, 0), count = [0];
  const stack: int[] = [], out: int[][] = [];
  for (let e = 0; e < edges.length; e++) {
    near[edges[e][0]].push(e);
    near[edges[e][1]].push(e);
  }
  visit(0, -1, near, id, low, stack, count, out, edges);
  return out;
}

export const card: Card = {
  id: "biconnected-components",
  name: "2 重連結成分",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O(点 + 辺)",
  summary: "どの 1 点が止まっても切れない、辺のまとまりに分ける。深さ優先探索で通った辺を積み、関節の所で取り出す。",
  about: [
    "通信の網で「1 台が止まってもつながっている」部分はどこか。1973 年、ホップクロフトとタージャンは、深さ優先探索を 1 回するだけで、関節の点と、その間のまとまりを全部取り出せることを示した。まとまりを点とみなすと、全体は木の形になる。",
  ],
  steps: [
    "深さ優先探索で、着いた順の番号を付ける",
    "通った辺を、順に積んでおく",
    "low = 下からさかのぼれる、いちばん若い番号",
    "子の low が自分の番号以上なら、そこまでの辺を 1 つのまとまりとして取り出す",
  ],
  traits: [
    "関節点: 2 つ以上のまとまりに入る点",
    "橋: 辺 1 本だけのまとまり",
  ],
  legend: { c: "いま見ている点", p: "積んである辺", d: "取り出したまとまり" },
  input: () => [7, [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 3], [4, 6]]],
  main: biconnected,
  check: (out: int[][]) => eq(sortBy(out.map((r) => sortAsc([...r])), (r) => r[0]), [[0, 1, 2], [3], [4, 5, 6], [7]]),
};
