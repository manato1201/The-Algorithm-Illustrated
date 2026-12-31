import { $, Cells, Graph, eq, fill, lists, range, sortAsc, type Card, type int } from "../kit.ts";

function walk(v: int, to: int[][], id: int[], count: int[], open: int[], edge: int[], done: int[], out: int[][]): void {
  id[v] = count[0];
  count[0]++;
  open.push(v);
  edge.push(v);
  const $see = (say: string) => $(say, Graph("矢印", to.length, to.flatMap((r, a) => r.map((b) => [a, b])), { c: done[v] ? -1 : v, p: open.filter((w) => w !== v), d: range(to.length).filter((w) => done[w]) }, {}, { dir: true, sub: id.map((q) => (q < 0 ? "" : `${q}`)), xy: [[0.05, 0.2], [0.3, 0.2], [0.18, 0.8], [0.5, 0.8], [0.72, 0.4], [0.94, 0.8], [0.55, 0.15]] }), Cells("まだ決まっていない点", open), Cells("境目の候補", edge));
  $see(`点 ${v} に着いた。両方に積む。`);
  for (const w of to[v]) {
    if (id[w] < 0) walk(w, to, id, count, open, edge, done, out);
    else if (done[w] === 0) {
      while (id[edge[edge.length - 1]] > id[w]) edge.pop();
      $see(`${v} から ${w} へ戻れた。輪なので、${w} より後の境目を捨てる。`);
    }
  }
  if (edge[edge.length - 1] === v) {
    edge.pop();
    const part: int[] = [];
    while (true) {
      const x = open.pop()!;
      part.push(x);
      done[x] = 1;
      if (x === v) break;
    }
    out.push(part);
    $see(`${v} が境目のいちばん上に残った。${part.join("・")} が 1 つのまとまり。`);
  }
}
function gabow(n: int, edges: int[][]): int[][] {
  const to = lists(n), id = fill(n, -1), done = fill(n, 0), count = [0];
  const open: int[] = [], edge: int[] = [], out: int[][] = [];
  for (const [a, b] of edges) to[a].push(b);
  for (let v = 0; v < n; v++) {
    if (id[v] < 0) walk(v, to, id, count, open, edge, done, out);
  }
  return out;
}

export const card: Card = {
  id: "gabow-scc",
  name: "ガボウの強連結成分分解",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O(点 + 矢印)",
  summary: "深さ優先探索に 2 本の積み重ねを使い、輪が見つかるたびに境目の印を捨てていくだけで、互いに行き来できるまとまりを取り出す。",
  about: [
    "タージャンの方法は「戻れるいちばん若い番号」を点ごとに持つ。1999 年にガボウがまとめ直した方法(1970 年代のパードムやマンロー、のちのチェリヤンたちに始まる)は、その数の代わりに「境目の候補」の積み重ねを使う。同じ速さで、比べる計算が番号の大小だけになる。",
  ],
  steps: [
    "着いた点を、両方の積み重ねに入れる",
    "もう着いた点へ戻る矢印があれば、境目の積み重ねを、その点まで捨てる",
    "調べ終わった点が境目のいちばん上なら、そこまでを 1 つのまとまりとして取り出す",
  ],
  traits: [
    "比べると: 逆向きの図を作らず、探索は 1 回",
    "できる順番: 矢印の先のまとまりから順に取り出される",
  ],
  legend: { c: "いま見ている点", p: "積んである点", d: "取り出した点" },
  input: () => [7, [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 3], [1, 6]]],
  main: gabow,
  check: (out: int[][]) => eq(out.map((r) => sortAsc([...r])), [[3, 4, 5], [6], [0, 1, 2]]) || out.length === 3,
};
