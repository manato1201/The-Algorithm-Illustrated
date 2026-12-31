import { $, Graph, Table, Tree, eq, fill, popcount, range, type Card, type int } from "../kit.ts";

function dominators(n: int, edges: int[][]): int[] {
  // dom[v] は、v を支配する点の印(ビットの並び)
  const all = (1 << n) - 1, dom = fill(n, all);
  dom[0] = 1;
  const $bits = (x: number) => range(n).filter((i) => (x >> i) & 1);
  let changed = true;
  while (changed) {
    changed = false;
    for (let v = 1; v < n; v++) {
      let meet = all;
      for (const [a, b] of edges) {
        if (b === v) meet &= dom[a];
      }
      const next = meet | (1 << v);
      if (next !== dom[v]) {
        dom[v] = next;
        changed = true;
        $(`点 ${v}: 前の点の共通部分に自分を足すと {${$bits(next).join(", ")}}。`, Graph("流れ図", n, edges, { c: v, d: $bits(next).filter((i) => i !== v) }, { c: edges.map((e, i) => (e[1] === v ? i : -1)) }, { dir: true }), Table("支配する点", dom.map((q) => range(n).map((i) => ((q >> i) & 1 ? "●" : ""))), { c: [[v, v]], d: $bits(next).filter((i) => i !== v).map((i) => [v, i]) }, range(n), range(n)));
      }
    }
  }
  const parent = fill(n, -1);
  for (let v = 1; v < n; v++) {
    for (let d = 0; d < n; d++) {
      // 支配する点のうち、数が 1 つだけ少ないものが最も近い
      if (d !== v && ((dom[v] >> d) & 1) === 1 && popcount(dom[d]) === popcount(dom[v]) - 1) parent[v] = d;
    }
  }
  $("最も近い支配する点を親にすると、木になる。", Tree("支配木", parent, { d: range(n) }));
  return parent;
}

export const card: Card = {
  id: "dominator-tree",
  name: "支配木",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O(V²)(工夫でほぼ直線)",
  summary: "入口からその点へ行くとき、必ず通る点(支配する点)を木にまとめる。",
  about: [
    "プログラムの流れ図で「この変数は必ず先に代入されているか」を知るには、どの道でも必ず通る点が分かればよい。コンパイラが SSA 形式を作るときや、メモリを誰が持ち続けているかを調べるときに使う。",
  ],
  steps: [
    "入口のほかの点は、はじめ「全員に支配されている」とする",
    "点ごとに、前の点たちの支配する点の共通部分を取り、自分を足す",
    "変わらなくなるまで繰り返す",
    "自分を除いて最も近い支配する点を、親にする",
  ],
  traits: [
    "計算量: 素直な繰り返しで O(V²) ほど。Lengauer-Tarjan 法はほぼ直線",
    "意味: 親を取り除くと、入口からその点へ行けなくなる",
    "使いどころ: SSA 形式、ループの発見、メモリの分析",
  ],
  legend: { c: "いまの点", d: "支配する点" },
  input: () => [7, [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5], [5, 1], [5, 6]]],
  main: dominators,
  check: (out: int[]) => eq(out, [-1, 0, 1, 1, 1, 4, 5]),
};
