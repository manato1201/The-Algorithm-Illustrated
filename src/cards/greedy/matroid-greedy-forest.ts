import { $, Bars, Graph, range, sortBy, sum, type Card, type int } from "../kit.ts";

function matroid(n: int, edges: int[][]): int[] {
  const order = range(edges.length), group = range(n), out: int[] = [];
  sortBy(order, (e) => -edges[e][2]);
  let all = 0;
  const $bad: number[] = [];
  for (const e of order) {
    const [u, v, w] = edges[e];
    const a = group[u], b = group[v], ok = a !== b;
    if (ok) {
      out.push(e);
      all += w;
      for (let i = 0; i < n; i++) {
        if (group[i] === a) group[i] = b;
      }
    } else {
      const $q = $bad.push(e);
    }
    $(ok ? `重さ ${w} の辺 ${u}-${v}。入れても輪はできない。入れる。` : `重さ ${w} の辺 ${u}-${v} を入れると、輪ができる。捨てる。`, Graph("辺の集まり", n, edges.map(([x, y, z]) => [x, y, z] as [number, number, number]), { c: [u, v] }, { c: e, d: out.filter((x) => x !== e), s: $bad.filter((x) => x !== e) }, { xy: [[0.1, 0.3], [0.3, 0.05], [0.3, 0.75], [0.65, 0.1], [0.65, 0.8], [0.92, 0.45]] }), Bars("辺の重さ(重い順)", order.map((x) => edges[x][2]), { c: order.indexOf(e), d: order.flatMap((x, k) => (out.includes(x) && x !== e ? [k] : [])), s: order.flatMap((x, k) => ($bad.includes(x) && x !== e ? [k] : [])) }), { 重さの合計: all });
  }
  return out;
}

export const card: Card = {
  id: "matroid-greedy-forest",
  name: "マトロイドの貪欲法",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n log n + 確かめの手間)",
  summary: "「取り替えの決まり」を満たす集まりなら、重い順に入るだけ入れる単純な方法が、必ず最良になる。",
  about: [
    "貪欲法がうまくいく問題と、いかない問題がある。その境目を見きわめるのが、1935 年にホイットニーが作ったマトロイドという考え。1971 年にエドモンズは、この決まりを満たすことと、どんな重みでも貪欲法が最良になることが、ちょうど同じだと示した。ここでは「輪を作らない辺の集まり」で確かめる。",
  ],
  steps: [
    "重い順に並べる",
    "加えても決まりを破らないなら、入れる(ここでは、輪ができないこと)",
    "破るなら、捨てる",
    "残った集まりが、最も重い",
  ],
  traits: [
    "決まり: 小さい集まりには、大きい集まりの中の何かを必ず加えられる",
    "ほかの例: 締め切りつきの仕事、一次独立な列の選び方",
  ],
  legend: { c: "いま調べる辺", d: "入れた辺", s: "輪ができるので捨てた辺" },
  input: () => [6, [[0, 1, 7], [0, 2, 9], [1, 2, 8], [1, 3, 5], [2, 4, 4], [3, 4, 6], [3, 5, 3], [4, 5, 2]]],
  main: matroid,
  check: (out: int[], _n: int, edges: int[][]) => sum(out.map((e) => edges[e][2])) === 31,
};
