import { $, Graph, Table, fill, perms, range, type Card, type int } from "../kit.ts";

function countOrders(n: int, rules: int[][]): int {
  const need = fill(n, 0), ways = fill(1 << n, 0);
  for (const [a, b] of rules) need[b] |= 1 << a;
  ways[0] = 1;
  const $n = (s: number) => range(n).filter((v) => (s >> v) & 1);
  let $list: [string, number][] = [["なし", 1]];
  for (let s = 0; s < 1 << n; s++) {
    if (ways[s] === 0) continue;
    const $can: number[] = [];
    for (let v = 0; v < n; v++) {
      if (((s >> v) & 1) === 1) continue;
      if ((need[v] & s) !== need[v]) continue;
      ways[s | (1 << v)] += ways[s];
      const $q = $can.push(v);
    }
    $list = range(1 << n).filter((q) => ways[q] > 0).map((q) => [$n(q).join("") || "なし", ways[q]] as [string, number]);
    const $k = range(1 << n).filter((q) => ways[q] > 0).indexOf(s);
    $(`${$n(s).join("・") || "何も"} ${s ? "が済んだ" : "済んでいない"}状態(${ways[s]} 通り)。${$can.length ? `次にできるのは ${$can.join("・")}。` : "全部終わり。"}`, Graph("前後の約束", n, rules, { d: $n(s), p: $can }, {}, { dir: true, xy: [[0.1, 0.2], [0.1, 0.8], [0.5, 0.3], [0.5, 0.9], [0.9, 0.3]] }), Table("済んだ組ごとの通り数", $list, { c: [[$k, 0], [$k, 1]] }, undefined, ["済んだ仕事", "通り"]));
  }
  return ways[(1 << n) - 1];
}

export const card: Card = {
  id: "count-linear-extensions",
  name: "順番の付け方の数(トポロジカル順の個数)",
  category: "動的計画法",
  sub: "ナップサック・組合せ最適化",
  cost: "O(2^n × n)",
  summary: "「A は B より前」という約束を全部守る並べ方が何通りあるかを、済んだ仕事の組ごとに数える。",
  about: [
    "約束を守る並べ方を 1 つ見つけるのは簡単だが、何通りあるかを数えるのはとても難しいことが、1991 年にブライトウェルとウィンクラーによって証明された。それでも、仕事が 20 個くらいまでなら、「何が済んだか」だけを覚えれば、順番の違いをまとめて数えられる。",
  ],
  steps: [
    "何も済んでいない状態を 1 通りとする",
    "済んだ組 S に、次の仕事 v を足せるか調べる",
    "v の前にやる仕事が全部 S に入っていれば、S ∪ {v} に通り数を足す",
    "全部済んだ組の数が答え",
  ],
  traits: [
    "n! との差: 順番を忘れるので、2 の n 乗で済む",
    "応用: 部分的な順位から、本当の順位を見積もる",
  ],
  legend: { c: "いまの組", p: "次に足せる仕事", d: "済んだ仕事" },
  input: () => [5, [[0, 2], [1, 2], [1, 3], [2, 4]]],
  main: countOrders,
  check: (out: int, _n: int, rules: int[][]) => out === perms(range(5)).filter((p) => rules.every(([a, b]) => p.indexOf(a) < p.indexOf(b))).length,
};
