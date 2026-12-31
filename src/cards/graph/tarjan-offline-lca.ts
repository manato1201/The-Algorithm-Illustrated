import { $, Table, Tree, eq, fill, range, type Card, type int } from "../kit.ts";

function root(up: int[], v: int): int {
  while (up[v] !== v) v = up[v];
  return v;
}
function explore(v: int, parent: int[], asks: int[][], up: int[], done: int[], out: int[]): void {
  $(`点 ${v} に入る。`, Tree("木", parent, { c: v, d: range(up.length).filter((i) => done[i] === 1) }));
  for (let c = 0; c < parent.length; c++) {
    if (parent[c] === v) {
      explore(c, parent, asks, up, done, out);
      up[c] = v;
    }
  }
  done[v] = 1;
  for (let q = 0; q < asks.length; q++) {
    const other = asks[q][0] === v ? asks[q][1] : asks[q][1] === v ? asks[q][0] : -1;
    if (other >= 0 && done[other] === 1 && out[q] < 0) {
      out[q] = root(up, other);
      $(`質問(${asks[q]}): ${other} は見終えていて、その組の代表は ${out[q]}。これが答え。`, Tree("木", parent, { c: v, p: other, s: out[q] }), Table("質問と答え", [asks.map((a) => a.join("と")), out.map((x) => (x < 0 ? null : x))], { s: [[1, q]] }, ["質問", "答え"]));
    }
  }
}
function offlineLca(n: int, parent: int[], asks: int[][]): int[] {
  const up = range(n), done = fill(n, 0), out = fill(asks.length, -1);
  explore(0, parent, asks, up, done, out);
  return out;
}

export const card: Card = {
  id: "tarjan-offline-lca",
  name: "タージャンのオフライン LCA",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "ほぼ O(V + Q)",
  summary: "1 回の深さ優先探索と素集合で、たくさんの「最も近い共通の祖先」をまとめて答える。",
  about: [
    "質問が先に全部分かっているなら、1 つずつ答える必要はない。深さ優先探索で戻るたびに子の組を親に合わせていくと、もう見終えた点の組の代表が、いま見ている点との共通の祖先になっている。",
  ],
  steps: [
    "点に入り、子を順に見終える",
    "子から戻るたびに、子の組を自分に合わせ、代表を自分にする",
    "自分が関わる質問で、相手が見終わっていれば、相手の組の代表が答え",
  ],
  traits: [
    "計算量: 素集合の手間だけなので、ほぼ直線",
    "条件: 質問が先にそろっていること(オフライン)",
    "その場で答えるなら: ダブリングや、区間の最小値を使う方法",
  ],
  legend: { c: "いまの点", d: "見終えた点", s: "答えの祖先" },
  input: () => [8, [-1, 0, 0, 1, 1, 2, 4, 4], [[3, 7], [6, 7], [5, 3], [4, 6]]],
  main: offlineLca,
  check: (out: int[]) => eq(out, [1, 4, 0, 4]),
};
