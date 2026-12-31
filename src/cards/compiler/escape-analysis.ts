import { $, Cells, Graph, eq, fill, range, type Card, type int } from "../kit.ts";

function escape2(n: int, flow: int[][]): int[] {
  // flow は [入れられる物, 入れ先]。0 番は外への出口
  const out = fill(n, 0), todo = [0];
  out[0] = 1;
  const $n = ["外", "a", "b", "c", "d", "e", "f"], $see = (say: string, c: number, end = false) => $(say, Graph("どこへ入れられるか", n, flow.map(([u, v]) => [u, v] as [number, number]), { c, p: c === 0 ? [] : 0, s: range(n).filter((v) => v > 0 && out[v] && v !== c), d: end ? range(n).filter((v) => !out[v]) : [] }, {}, { dir: true, names: $n, xy: [[0.92, 0.3], [0.65, 0.3], [0.38, 0.3], [0.3, 0.8], [0.6, 0.8], [0.1, 0.3], [0.88, 0.8]] }), Cells("置き場所", $n.map((_, v) => (v === 0 ? "" : out[v] ? "ごみ集め" : end ? "積み重ね" : "")), { s: range(n).filter((v) => v > 0 && out[v]), d: end ? range(n).filter((v) => !out[v]) : [] }));
  $see("a は関数の答えとして返される。外への出口から、逆向きにたどる。", 0);
  while (todo.length > 0) {
    const v = todo.shift()!;
    for (const [u, w] of flow) {
      if (w === v && out[u] === 0) {
        out[u] = 1;
        todo.push(u);
        $see(`${$n[u]} は ${$n[v]} に入れられる。${$n[v]} が外へ出るので、${$n[u]} も外へ出る。`, u);
      }
    }
  }
  $see("c と d はたがいに入れ合うだけ、f はどこにも入れられない。関数の終わりに、まとめて消せる。", -1, true);
  return out;
}

export const card: Card = {
  id: "escape-analysis",
  name: "エスケープ解析(外へ出る物を調べる)",
  category: "コンパイラ・構文解析",
  sub: "コード生成・最適化",
  cost: "O(代入の数)",
  summary: "関数の中で作った物が、関数の外へ持ち出されるかを調べ、出ない物は、片付けの要らない場所に置く。",
  about: [
    "自動のごみ集めがある言語では、作った物は全部、ごみ集めの対象の場所に置かれる。だが、関数の中だけで使い終わる物も多い。1990 年代に、チェらが Java で、持ち出されない物を見つけて積み重ねの場所に置く方法を実用にした。Go 言語では、変数ごとにこの調べの結果が決まる。",
  ],
  steps: [
    "「返す」「外の変数に入れる」を、外への出口とする",
    "出口に入れられた物に、「出る」の印を付ける",
    "印の付いた物へ代入された物にも、印を広げる",
    "印のない物は、関数が終わると同時に消える場所に置く",
  ],
  traits: [
    "得: ごみ集めの仕事が減り、作るのも速い",
    "迷ったら: 分からない物は「出る」とみなす。安全な側に倒す",
  ],
  legend: { s: "外へ出る物", d: "出ない物", c: "いま印が広がった物", p: "外への出口" },
  input: () => [7, [[1, 0], [2, 1], [3, 4], [4, 3], [5, 2]]],
  main: escape2,
  check: (out: int[]) => eq(out, [1, 1, 1, 0, 0, 1, 0]),
};
