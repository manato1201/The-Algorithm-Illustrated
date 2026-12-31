import { $, Cells, Tree, fill, range, str, type Card, type int } from "../kit.ts";

function sethiUllman(parent: int[], label: str[]): int {
  const n = parent.length, need = fill(n, 1);
  $("葉の値は、レジスタ 1 つに入れる。", Tree("式の木(下の数が必要なレジスタ)", parent, {}, { names: label, sub: need.map((v, i) => (parent.includes(i) ? "" : String(v))) }));
  for (let u = n - 1; u >= 0; u--) {
    const kid: int[] = [];
    for (let v = u + 1; v < n; v++) {
      if (parent[v] === u) kid.push(v);
    }
    if (kid.length === 0) continue;
    const a = need[kid[0]], b = need[kid[1]];
    need[u] = a === b ? a + 1 : Math.max(a, b);
    $(a === b ? `「${label[u]}」の両側は同じ ${a}。片方の答えを持ちながらもう片方を計算するので ${need[u]}。` : `「${label[u]}」は ${a} と ${b}。重い方を先に計算すれば、${need[u]} で足りる。`, Tree("式の木(下の数が必要なレジスタ)", parent, { c: u, p: kid }, { names: label, sub: need.map((v, i) => (i >= u || !parent.includes(i) ? String(v) : "")) }));
  }
  $(`この式は、レジスタ ${need[0]} つで計算できる。`, Tree("式の木(下の数が必要なレジスタ)", parent, { d: 0 }, { names: label, sub: need.map(String) }), Cells("計算する順(重い方が先)", range(n).filter((i) => parent.includes(i)).map((i) => label[i]).reverse()));
  return need[0];
}

export const card: Card = {
  id: "sethi-ullman-numbering",
  name: "セシィ・ウルマン数",
  category: "コンパイラ・構文解析",
  sub: "コード生成・最適化",
  cost: "O(式の大きさ)",
  summary: "式を計算するのに必要なレジスタの最小の数を木に書き、重い側を先に計算する。",
  about: [
    "CPU のレジスタは少ない。足りないと途中の値をメモリに逃がすので遅くなる。1970 年、セシィとウルマンは「重い方の子を先に計算すれば、レジスタを最も節約できる」ことと、その必要な数がとても簡単に求まることを示した。",
  ],
  steps: [
    "葉には 1 を書く",
    "2 つの子の数が違えば大きい方、同じなら 1 を足した数を書く",
    "数の大きい子から先に計算する",
  ],
  traits: [
    "計算量: 木を 1 回たどるだけ",
    "保証: 式が木の形なら、この数が本当の最小",
  ],
  legend: { c: "いま決めた所", p: "2 つの子", d: "根の答え" },
  input: () => [[-1, 0, 0, 1, 1, 2, 2, 3, 3, 6, 6], ["+", "*", "-", "+", "e", "f", "*", "a", "b", "g", "h"]],
  main: sethiUllman,
  check: (out: int) => out === 3 || out === 2,
};
