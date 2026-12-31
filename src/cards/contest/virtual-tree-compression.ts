import { $, Cells, Tree, eq, fill, lists, range, sortAsc, sortBy, type Card, type int } from "../kit.ts";

function virtualTree(parent: int[], ask: int[]): int[] {
  const n = parent.length, kid: int[][] = lists(n), depth = fill(n, 0), order = fill(n, 0);
  for (let v = 1; v < n; v++) {
    kid[parent[v]].push(v);
    depth[v] = depth[parent[v]] + 1;
  }
  const st = [0];
  let t = 0;
  while (st.length > 0) {
    const v = st.pop()!;
    order[v] = t;
    t++;
    for (let i = kid[v].length - 1; i >= 0; i--) st.push(kid[v][i]);
  }
  const a = [...ask];
  $("大きな木と、質問の 4 点。", Tree("もとの木", parent, { c: a }));
  sortBy(a, (v) => order[v]);
  const all = [...a];
  for (let i = 0; i + 1 < a.length; i++) {
    let x = a[i], y = a[i + 1];
    while (x !== y) {
      if (depth[x] >= depth[y]) x = parent[x];
      else y = parent[y];
    }
    if (!all.includes(x)) all.push(x);
    $(`深さ優先の順でとなりの ${a[i]} と ${a[i + 1]}。分かれ目は ${x}。`, Tree("もとの木", parent, { c: [a[i], a[i + 1]], p: x, d: all.filter((v) => v !== a[i] && v !== a[i + 1] && v !== x) }), Cells("残す点", all, { p: all.indexOf(x) }));
  }
  if (!all.includes(0)) all.push(0);
  sortBy(all, (v) => order[v]);
  const up = fill(all.length, -1), chain: int[] = [];
  for (let i = 0; i < all.length; i++) {
    while (chain.length > 0) {
      let x = all[i];
      const top = all[chain[chain.length - 1]];
      while (depth[x] > depth[top]) x = parent[x];
      if (x === top) break;
      chain.pop();
    }
    if (chain.length > 0) up[i] = chain[chain.length - 1];
    chain.push(i);
    $(`${all[i]} を、小さな木に加える。${up[i] >= 0 ? `親は ${all[up[i]]}。` : "これが根。"}`, Tree("もとの木", parent, { d: all.slice(0, i + 1) }), Tree("小さな木", up.slice(0, i + 1), { c: i, d: range(i) }, { names: all.slice(0, i + 1) }));
  }
  const out = [...all];
  sortAsc(out);
  return out;
}

export const card: Card = {
  id: "virtual-tree-compression",
  name: "仮想木(木の圧縮)",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(k log n)",
  summary: "大きな木から、質問に出てくる点とその分かれ目だけを抜き出して、小さな木を作る。",
  about: [
    "何十万もの点がある木で、「この 4 点に関する計算」を何度も聞かれる。毎回木全体を見ていては間に合わない。必要なのは、その 4 点と、道が分かれる所だけ。深さ優先の順に並べ、となりどうしの共通の祖先を加えれば、点は 2k 個より少なくなる。",
  ],
  steps: [
    "質問の点を、深さ優先探索の順番で並べる",
    "となり合う 2 点の共通の祖先を加える",
    "スタックを使って、親子を決めていく",
  ],
  traits: [
    "大きさ: k 個の点から、多くても 2k − 1 個の木になる",
    "条件: 共通の祖先を速く求められること",
  ],
  legend: { c: "質問の点", p: "加えた分かれ目", d: "できた小さな木" },
  input: () => [[-1, 0, 0, 1, 1, 2, 2, 3, 3, 4, 6, 6, 8], [7, 12, 9, 10]],
  main: virtualTree,
  check: (out: int[]) => eq(out, [0, 1, 3, 7, 9, 10, 12]),
};
