import { $, Cells, Tree, range, type Card, type int } from "../kit.ts";

function probe(cost: int[], limit: int, node: int, left: int, seen: int[]): int {
  if (node >= cost.length) {
    const leaf = node - cost.length;
    const $up: int[] = [];
    for (let $k = node; $k >= 1; $k = Math.floor($k / 2)) $up.push($k - 1);
    if (left !== 0) return -1;
    seen.push(leaf);
    $(`ずれ ${limit - left} 回の道で、葉 ${leaf}(値 ${cost[leaf]})に着いた。`, Tree("探索の木(左が経験則)", range(2 * cost.length - 1).map((i) => (i ? Math.floor((i + 1) / 2) - 1 : -1)), { d: seen.map((q) => q + cost.length - 1), c: $up }, { names: range(2 * cost.length - 1).map((i) => (i >= cost.length - 1 ? cost[i - cost.length + 1] : "")) }), { 許すずれ: limit });
    return cost[leaf] <= 1 ? leaf : -1;
  }
  const a = probe(cost, limit, 2 * node, left, seen);
  if (a >= 0 || left === 0) return a;
  return probe(cost, limit, 2 * node + 1, left - 1, seen);
}
function limitedDiscrepancy(cost: int[], most: int): int {
  const seen: int[] = [];
  for (let limit = 0; limit <= most; limit++) {
    const hit = probe(cost, limit, 1, limit, seen);
    if (hit >= 0) {
      $(`目標の値が見つかった。逆らったのは ${limit} 回だけ。`, Cells("葉の値", cost, { s: hit, d: seen.filter((q) => q !== hit) }));
      return hit;
    }
  }
  return -1;
}

export const card: Card = {
  id: "limited-discrepancy-search",
  name: "限定不一致探索",
  category: "探索",
  sub: "グラフ・経路探索",
  cost: "O(深さ^k)",
  summary: "経験則に逆らう回数を 0 回、1 回、2 回…と増やしながら木を探す。",
  about: [
    "「たぶんこちら」という経験則がよく当たるなら、間違いは数回しかない。ところが深さ優先探索は、最後の方の選択から変えていくので、最初の 1 回の間違いを直すまでに時間がかかる。逆らう回数の少ない道から試せば、早く良い答えに着く。",
  ],
  steps: [
    "経験則に従う枝を左、逆らう枝を右とする",
    "まず、逆らう回数 0 の道(ずっと左)を試す",
    "見つからなければ、逆らう回数を 1 回、2 回と増やす",
  ],
  traits: [
    "強い場面: 経験則がよく当たり、木が深いとき",
    "手間: 回数を増やすたびに、上の方の点をもう一度通る",
    "仲間: 反復深化は「深さ」を、これは「逆らう回数」を増やす",
  ],
  legend: { c: "いまの道", d: "調べた葉", s: "見つけた答え" },
  input: () => [[7, 9, 8, 4, 6, 5, 1, 3], 2],
  main: limitedDiscrepancy,
  check: (out: int) => out === 6,
};
