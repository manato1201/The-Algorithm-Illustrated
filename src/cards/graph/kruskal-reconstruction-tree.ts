import { $, Graph, Tree, fill, range, sortBy, type Card, type int } from "../kit.ts";

function find(up: int[], v: int): int {
  let r = v;
  while (up[r] >= 0) r = up[r];
  return r;
}
function bottleneck(n: int, edges: int[][], a: int, b: int): int {
  const order = range(edges.length);
  sortBy(order, (i) => edges[i][2]);
  const up = fill(n, -1), weight = fill(n, 0);
  const $names = range(n).map((i) => `点${i}`);
  $("もとの点を葉として並べておく。", Graph("グラフ", n, edges), Tree("再構築木", up, { d: range(n) }, { names: $names }));
  for (const i of order) {
    const x = find(up, edges[i][0]), y = find(up, edges[i][1]);
    if (x === y) {
      $(`重み ${edges[i][2]} の辺は、同じ組の中なので使わない。`, Graph("グラフ", n, edges, undefined, { p: i }));
      continue;
    }
    const top = up.length;
    up.push(-1);
    weight.push(edges[i][2]);
    up[x] = top;
    up[y] = top;
    $names.push(String(edges[i][2]));
    $(`重み ${edges[i][2]} の辺で 2 つの組を合わせ、親になる点を作った。`, Graph("グラフ", n, edges, undefined, { s: i }), Tree("再構築木", up, { d: range(n), c: [x, y], s: top }, { names: $names }));
  }
  // 共通の祖先は、a の祖先の中で b の祖先でもある最初の点
  const line: int[] = [];
  let v = b;
  while (v >= 0) {
    line.push(v);
    v = up[v];
  }
  v = a;
  while (!line.includes(v)) v = up[v];
  $(`点 ${a} と点 ${b} の共通の祖先は ${weight[v]}。これより軽い辺だけでは行けない。`, Tree("再構築木", up, { d: [a, b], s: v }, { names: $names }));
  return weight[v];
}

export const card: Card = {
  id: "kruskal-reconstruction-tree",
  name: "クラスカル再構築木",
  category: "グラフ",
  sub: "最小全域木",
  cost: "O(E log E)",
  summary: "クラスカル法の「合わせる」操作を木として残し、2 点の間の最大の辺をすぐに答える。",
  about: [
    "「重さ w 以下の道だけで、a から b へ行けるか」を何度も聞かれるとき。クラスカル法は軽い辺から順に合わせるので、2 点が初めて同じ組になった辺が、その間の「避けられない最大の重み」になる。合わせるたびに新しい点を作れば、答えは共通の祖先に書いてある。",
  ],
  steps: [
    "辺を軽い順に見る",
    "別の組をつなぐ辺なら、新しい点を作り、両方の組の根を子にする",
    "新しい点に、辺の重みを書いておく",
    "2 点の共通の祖先の値が、間の最大の重みの最小値",
  ],
  traits: [
    "木の形: 葉がもとの点、内側の点が合わせた辺。上へ行くほど重い",
    "応用: 「重さ w 以下で行ける点の数」は、祖先の下の葉の数になる",
    "別名: 最小全域木のデンドログラム(単連結法の木)と同じ形",
  ],
  legend: { s: "新しく作った点", c: "合わせた 2 つの組", d: "もとの点" },
  input: () => [5, [[0, 1, 2], [2, 3, 3], [1, 2, 5], [3, 4, 4], [0, 4, 7]], 0, 3],
  main: bottleneck,
  check: (out: int) => out === 5,
};
