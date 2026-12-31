import { $, Cells, Graph, fill, type Card, type int, type bool } from "../kit.ts";

function connect(v: int, edges: int[][], before: int[], seen: int[]): bool {
  for (const [a, b] of edges) {
    if (a !== v || seen[b] === 1) continue;
    seen[b] = 1;
    if (before[b] < 0 || connect(before[b], edges, before, seen)) {
      before[b] = v;
      return true;
    }
  }
  return false;
}
function minPathCover(n: int, edges: int[][]): int {
  const before = fill(n, -1);
  let paths = n;
  $(`はじめは、どの点も 1 点だけの道。全部で ${n} 本。`, Graph("続けて回れる組", n, edges, undefined, undefined, { dir: true }), { 道の本数: n });
  for (let v = 0; v < n; v++) {
    const seen = fill(n, 0);
    const linked = connect(v, edges, before, seen);
    if (linked) paths--;
    $(linked ? `点 ${v} から次へつなげた。道が 1 本減る。` : `点 ${v} からつなげる先はない。`, Graph("続けて回れる組", n, edges, { c: v }, { d: edges.map((e, i) => (before[e[1]] === e[0] ? i : -1)), s: edges.map((e, i) => (e[0] === v && before[e[1]] === v ? i : -1)) }, { dir: true }), Cells("自分の前の点", before.map((x) => (x < 0 ? null : x))), { 道の本数: paths });
  }
  return paths;
}

export const card: Card = {
  id: "minimum-path-cover",
  name: "DAG の最小パス被覆",
  category: "グラフ",
  sub: "最大流・マッチング",
  cost: "O(VE)",
  summary: "すべての点を通るのに必要な道の最小の本数を、二部マッチングで求める。",
  about: [
    "「この配送を全部こなすのに、車は何台要るか」。配送を点、続けて回れる組を辺とすれば、点を重ならない道で覆う問題になる。最初は点の数だけ道があり、「次へつなぐ」たびに 1 本減るので、つなぐ数を最大にすればよい。",
  ],
  steps: [
    "各点を「出る側」と「入る側」の 2 つに分ける",
    "辺 a → b を、出る側の a と入る側の b の間に張る",
    "二部マッチングを最大にする",
    "点の数 − 組の数が、道の最小の本数",
  ],
  traits: [
    "計算量: 二部マッチングと同じ",
    "関係: 先に推移的な辺を足しておくと、互いに比べられない点の最大の数と等しくなる(ディルワースの定理)",
    "条件: 輪のないグラフに限る",
  ],
  legend: { s: "つないだ辺", d: "つないである辺", c: "探している点" },
  input: () => [6, [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5]]],
  main: minPathCover,
  check: (out: int) => out === 2,
};
