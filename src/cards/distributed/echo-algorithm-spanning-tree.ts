import { $, Cells, Graph, eq, fill, lists, range, type Card, type int } from "../kit.ts";

function echo(n: int, edges: int[][]): int[] {
  const near = lists(n), parent = fill(n, -1), got = fill(n, 0), size = fill(n, 1);
  for (const [a, b] of edges) {
    near[a].push(b);
    near[b].push(a);
  }
  const queue: int[][] = [];
  let sent = 0;
  const $back: number[] = [], $see = (say: string, v: number) => { const $t = edges.map(([a, b], i) => (parent[a] === b || parent[b] === a ? i : -1)).filter((i) => i >= 0); $(say, Graph("網の目", n, edges, { c: v, d: $back.filter((w) => w !== v), p: range(n).filter((w) => parent[w] >= 0 && w !== v && !$back.includes(w)) }, { p: $t.filter((i) => !$back.includes(edges[i][0]) && !$back.includes(edges[i][1])), d: $t.filter((i) => $back.includes(edges[i][0]) || $back.includes(edges[i][1])) }, { xy: [[0.05, 0.5], [0.3, 0.15], [0.3, 0.85], [0.6, 0.15], [0.6, 0.85], [0.95, 0.15], [0.95, 0.85]], sub: size.map((v) => `${v}`) }), Cells("届いた数 / となりの数", got.map((v, i) => `${v}/${near[i].length}`), { c: v })); };
  parent[0] = 0;
  for (const w of near[0]) {
    queue.push([0, w]);
    sent++;
  }
  $see("始める台が、となり全部へ波を流す。", 0);
  while (queue.length > 0) {
    const [a, b] = queue.shift()!;
    got[b]++;
    const first = parent[b] < 0;
    if (first) {
      parent[b] = a;
      for (const w of near[b]) {
        if (w === a) continue;
        queue.push([b, w]);
        sent++;
      }
    } else if (parent[a] === b) size[b] += size[a];
    if (got[b] === near[b].length && b !== 0) {
      queue.push([b, parent[b]]);
      sent++;
      const $q = $back.push(b);
    }
    $see(first ? `台 ${b} に、${a} から初めて届いた。親を ${a} とし、残りのとなりへ流す。` : parent[a] === b ? `${a} の反響が親の ${b} に届いた。合計は ${size[b]} 台。` : `台 ${b} に、${a} からも波が届いた。もう親がいるので、数えるだけ。`, b);
  }
  return [size[0], sent];
}

export const card: Card = {
  id: "echo-algorithm-spanning-tree",
  name: "エコーアルゴリズム(波と反響)",
  category: "分散システム",
  sub: "障害検出・選出",
  cost: "知らせは辺の数の 2 倍",
  summary: "知らせを波のように全員へ広げ、反響のように集めて戻し、同時に連絡用の木を作る。",
  about: [
    "だれがつながっているか分からない網の目で、全員に知らせて全員の答えを集めたい。1982 年、チャンが示した波の方法は、となりへ流し、全部のとなりから届いたら親へ返す、というだけで、行きと帰りの両方が済む。台数を数える、最大を求める、といった仕事に広く使える。",
  ],
  steps: [
    "初めて届いた相手を親とし、残りのとなりへ流す",
    "全部のとなりから届いたら、親へ反響を返す",
    "反響に、部分木の合計を乗せる",
    "始めた台に全部そろえば終わり",
  ],
  traits: [
    "知らせの数: どの辺も、ちょうど 2 回使う",
    "できる物: 全員をつなぐ木",
  ],
  legend: { c: "いま受け取った台", p: "波が届いた", d: "反響を返した" },
  input: () => [7, [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 6]]],
  main: echo,
  check: (out: int[]) => eq(out, [7, 16]),
};
