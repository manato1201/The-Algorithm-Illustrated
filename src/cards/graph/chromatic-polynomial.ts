import { $, Cells, Graph, circleXY, range, type Card, type int } from "../kit.ts";

function colorings(n: int, edges: int[][], k: int, log: int[]): int {
  if (edges.length === 0) {
    let all = 1;
    for (let i = 0; i < n; i++) all *= k;
    log.push(all);
    $(`辺のない ${n} 点の図。${k} 色なら ${k}^${n} = ${all} 通り。`, Graph("いまの図", n, [], { d: range(n) }, {}, { xy: circleXY(Math.max(3, n)).slice(0, n) }), Cells("数え終わった図の塗り方", log, { d: log.length - 1 }));
    return all;
  }
  const a = edges[0][0], b = edges[0][1];
  $(`辺 ${a}-${b} を選ぶ。まず消した図、次に縮めた図の塗り方を数える。`, Graph("いまの図", n, edges, { p: [a, b] }, { c: 0 }, { xy: circleXY(Math.max(3, n)).slice(0, n) }), Cells("数え終わった図の塗り方", log));
  const cut: int[][] = [], join: int[][] = [], seen: int[] = [];
  const lo = Math.min(a, b), hi = Math.max(a, b);
  for (let i = 1; i < edges.length; i++) {
    cut.push([edges[i][0], edges[i][1]]);
    // hi を lo に重ね、後ろの番号を 1 つ詰める
    let x = edges[i][0] === hi ? lo : edges[i][0], y = edges[i][1] === hi ? lo : edges[i][1];
    if (x > hi) x--;
    if (y > hi) y--;
    const key = Math.min(x, y) * 10 + Math.max(x, y);
    if (x === y || seen.includes(key)) continue;
    seen.push(key);
    join.push([x, y]);
  }
  const free = colorings(n, cut, k, log);
  const same = colorings(n - 1, join, k, log);
  $(`辺 ${a}-${b} のある図は ${free} − ${same} = ${free - same} 通り。`, Graph("いまの図", n, edges, { d: range(n) }, { d: 0 }, { xy: circleXY(Math.max(3, n)).slice(0, n) }), Cells("数え終わった図の塗り方", log));
  return free - same;
}
function chromatic(n: int, edges: int[][], k: int): int {
  const log: int[] = [];
  return colorings(n, edges, k, log);
}

export const card: Card = {
  id: "chromatic-polynomial",
  name: "彩色多項式(削除と縮約)",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O(2^辺)",
  summary: "となりを違う色にする塗り方が、k 色で何通りあるかを、「辺を消した図」と「2 点を 1 つに縮めた図」の差で求める。",
  about: [
    "1912 年、バーコフは、4 色あればどんな地図も塗り分けられるかという難問に挑むため、塗り方の数を k の式で表すことを考えた。難問は解けなかったが、この式と「消す・縮める」の考え方は残り、いまは結び目の理論や、物理の相転移の研究にもつながっている。",
  ],
  steps: [
    "辺を 1 本選ぶ",
    "消した図の塗り方から、その 2 点が同じ色になる塗り方(縮めた図)を引く",
    "辺がなくなったら、k の点の数乗",
  ],
  traits: [
    "計算量: 辺が増えるたびに 2 倍。大きな図には向かない",
    "読み取れること: 値が 0 でない最小の k が、必要な色の数",
  ],
  legend: { c: "いま選んだ辺", p: "この辺の両端", d: "式が決まった図" },
  input: () => [4, [[0, 1], [1, 2], [2, 0], [2, 3]], 3],
  main: chromatic,
  check: (out: int) => out === 12,
};
