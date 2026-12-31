import { $, Table, range, type Card, type int } from "../kit.ts";

function change(coins: int[], amount: int): int[] {
  const used: int[] = [];
  let rest = amount;
  for (const c of coins) {
    const k = Math.floor(rest / c);
    used.push(k);
    rest -= k * c;
    $(`${c} 円玉は ${k} 枚。残りは ${rest} 円。`, Table("使った枚数", [coins, coins.map((_, i) => used[i] ?? null)], { c: [[0, used.length - 1], [1, used.length - 1]], d: range(used.length - 1).map((i) => [1, i]) }, ["硬貨", "枚数"]), { 残り: rest });
  }
  return used;
}

export const card: Card = {
  id: "coin-change-greedy",
  name: "おつりの貪欲法",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(硬貨の種類)",
  summary: "大きい硬貨からできるだけ使い、おつりの枚数を少なくする。",
  about: [
    "レジの人が自然にやっている方法。日本円のように、小さい硬貨の倍数が続く並びなら必ず最少になる。しかし 1・3・4 円の国で 6 円を払うと、4+1+1 の 3 枚になり、3+3 の 2 枚に負ける。いつ欲張ってよいかを考える入り口になる。",
  ],
  steps: [
    "硬貨を大きい順に並べる",
    "いちばん大きい硬貨を、入るだけ使う",
    "残りについて、次に大きい硬貨で同じことをする",
  ],
  traits: [
    "計算量: 硬貨の種類だけ",
    "正しい条件: 日本円や米ドルの並びでは最少になる",
    "だめなとき: 動的計画法で全部の金額の最少を求める",
  ],
  legend: { c: "いま使う硬貨", d: "使った枚数" },
  input: () => [[500, 100, 50, 10, 5, 1], 768],
  main: change,
  check: (out: int[], coins: int[], amount: int) => out.reduce((s, c, i) => s + c * coins[i], 0) === amount && out.reduce((s, c) => s + c, 0) === 9,
};
