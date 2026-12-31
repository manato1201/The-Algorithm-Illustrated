import { $, Graph, fill, pairs, popcount, range, subsets, type Card, type int } from "../kit.ts";

function grow(near: int[], pick: int, rest: int, best: int): int {
  if (popcount(pick) > popcount(best)) best = pick;
  if (popcount(pick) + popcount(rest) <= popcount(best)) return best;
  for (let v = 0; v < near.length; v++) {
    if (((rest >> v) & 1) === 0) continue;
    const next = pick | (1 << v), left = rest & near[v];
    $(`${v} を組に入れ、全員と知り合いの候補を ${popcount(left)} 人に絞った。`, Graph("知り合い", near.length, pairs(near.length).filter(([a, b]) => (near[a] >> b) & 1), { c: range(near.length).filter((i) => (next >> i) & 1), p: range(near.length).filter((i) => (left >> i) & 1) }), { いままでの最大: popcount(best) });
    best = grow(near, next, left, best);
    rest &= ~(1 << v);
  }
  return best;
}
function maxClique(n: int, edges: int[][]): int {
  const near = fill(n, 0);
  for (const [a, b] of edges) {
    near[a] |= 1 << b;
    near[b] |= 1 << a;
  }
  const best = grow(near, 0, (1 << n) - 1, 0);
  $(`最大の組は ${popcount(best)} 人。`, Graph("知り合い", n, edges, { d: range(n).filter((i) => (best >> i) & 1) }), { いままでの最大: popcount(best) });
  return best;
}

export const card: Card = {
  id: "maximum-clique-bitset",
  name: "最大クリーク(ビット集合)",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "指数時間(小さいグラフ向き)",
  summary: "全員が互いに知り合いの最大の組を、候補をビットで絞りながら探す。",
  about: [
    "友だちの友だちではなく「全員が全員と友だち」の組。最大のものを速く見つける方法は知られていないが、候補を 1 つの整数のビットで持てば、「いまの全員と知り合い」が AND 1 回で求まり、小さいグラフなら十分に速い。",
  ],
  steps: [
    "候補から 1 人選んで組に入れる",
    "候補を「その人の知り合い」との AND で絞る",
    "残り全員を入れても最大に届かなければ、そこで打ち切る",
  ],
  traits: [
    "計算量: 最悪は指数。打ち切りでかなり減る",
    "関係: つながりを逆にしたグラフの、最大独立集合と同じ",
    "応用: たんぱく質の形の比べ、グループの発見",
  ],
  legend: { c: "いまの組", p: "候補", d: "最大の組" },
  input: () => [7, [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [3, 4], [2, 4], [1, 4], [4, 5], [5, 6]]],
  main: maxClique,
  check: (out: int, n: int, edges: int[][]) => popcount(out) === Math.max(...subsets(range(n)).filter((s) => s.every((a) => s.every((b) => a === b || edges.some((e) => e.includes(a) && e.includes(b))))).map((s) => s.length)) && out === 30,
};
