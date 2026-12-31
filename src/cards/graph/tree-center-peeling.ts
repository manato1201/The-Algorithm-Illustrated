import { $, Graph, dists, eq, fill, range, type Card, type int } from "../kit.ts";

function treeCenter(n: int, edges: int[][]): int[] {
  const deg = fill(n, 0), gone = fill(n, 0);
  for (const [a, b] of edges) {
    deg[a]++;
    deg[b]++;
  }
  let rest = n;
  while (rest > 2) {
    const leaves: int[] = [];
    for (let v = 0; v < n; v++) {
      if (gone[v] === 0 && deg[v] === 1) leaves.push(v);
    }
    $(`葉は ${leaves.join("・")}。`, Graph("木", n, edges, { c: leaves, d: range(n).filter((v) => gone[v] === 1) }, { d: edges.map((e, i) => (gone[e[0]] || gone[e[1]] ? i : -1)) }), { 残りの点: rest });
    for (const v of leaves) {
      gone[v] = 1;
      rest--;
      for (const [a, b] of edges) {
        if (a === v) deg[b]--;
        if (b === v) deg[a]--;
      }
    }
    $("まとめて取り除いた。", Graph("木", n, edges, { d: range(n).filter((v) => gone[v] === 1) }, { d: edges.map((e, i) => (gone[e[0]] || gone[e[1]] ? i : -1)) }), { 残りの点: rest });
  }
  const center: int[] = [];
  for (let v = 0; v < n; v++) {
    if (gone[v] === 0) center.push(v);
  }
  $(`残った点 ${center.join("・")} が中心。`, Graph("木", n, edges, { s: center }));
  return center;
}

export const card: Card = {
  id: "tree-center-peeling",
  name: "木の中心(葉むき)",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O(V)",
  summary: "葉を一斉に取り除くことを繰り返し、最後に残った 1 点か 2 点を中心とする。",
  about: [
    "ネットワークのどこに親機を置けば、最も遠い端末までが近くなるか。木の外側から 1 皮ずつむいていくと、どの端からも同じ速さで近づくので、最後に残った所が中心になる。",
  ],
  steps: [
    "つながりが 1 本だけの点(葉)を全部集める",
    "まとめて取り除き、隣のつながりの数を減らす",
    "残りが 2 点以下になるまで繰り返す",
  ],
  traits: [
    "中心の数: 必ず 1 つか 2 つ(隣どうし)",
    "計算量: どの点も 1 回取り除くだけ",
    "応用: 木の形を比べるとき、中心を根にすれば比べ方が決まる",
  ],
  legend: { c: "いま取る葉", d: "取り除いた点", s: "中心" },
  input: () => [9, [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [6, 7], [5, 8]]],
  main: treeCenter,
  check: (out: int[], n: int, edges: int[][]) => eq(out, range(n).filter((v) => { const e = dists(n, edges).map((r) => Math.max(...r)); return e[v] === Math.min(...e); })),
};
