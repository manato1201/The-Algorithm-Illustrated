import { $, Table, fill, range, type Card, type int } from "../kit.ts";

function binomialTable(n: int, p: int, k: int): int {
  const fact = fill(n + 1, 1), inv = fill(n + 1, 1);
  for (let i = 1; i <= n; i++) {
    fact[i] = (fact[i - 1] * i) % p;
    $(`${i}! の余りは ${fact[i]}。`, Table(`${p} で割った余り`, [fact.map((v, j) => (j <= i ? v : null)), fact.map(() => null)], { c: [[0, i]] }, ["階乗", "逆数"], range(n + 1)));
  }
  let r = 1, b = fact[n], e = p - 2;
  while (e > 0) {
    if (e % 2 === 1) r = (r * b) % p;
    b = (b * b) % p;
    e = Math.floor(e / 2);
  }
  inv[n] = r;
  for (let i = n; i > 0; i--) {
    inv[i - 1] = (inv[i] * i) % p;
    $(i === n ? `${n}! の逆数はべき乗で求めて ${inv[n]}。${i} を掛けると、1 つ前の逆数になる。` : `${i} を掛けて、${i - 1}! の逆数を作った。`, Table(`${p} で割った余り`, [fact, inv.map((v, j) => (j >= i - 1 ? v : null))], { c: [[1, i - 1]], d: range(n + 1).filter((j) => j >= i).map((j) => [1, j]) }, ["階乗", "逆数"], range(n + 1)));
  }
  const out = (((fact[n] * inv[k]) % p) * inv[n - k]) % p;
  $(`C(${n}, ${k}) は、3 つの値を掛けるだけで ${out}。`, Table(`${p} で割った余り`, [fact, inv], { p: [[0, n], [1, k], [1, n - k]] }, ["階乗", "逆数"], range(n + 1)));
  return out;
}

export const card: Card = {
  id: "pascal-modular-binomials",
  name: "階乗と逆元の表",
  category: "数論・暗号",
  sub: "高速演算",
  cost: "前計算 O(n)、1 回 O(1)",
  summary: "階乗とその逆数の表を作っておき、組み合わせの数を掛け算 2 回で答える。",
  about: [
    "組み合わせの数を何万回も聞かれるとき、毎回階乗を計算していては遅い。余りの世界では割り算を逆数の掛け算に直せるので、階乗の逆数も表にしておく。逆数は、最後の 1 つだけ求めれば、あとは後ろから掛けて作れる。",
  ],
  steps: [
    "0! から n! までの余りを順に掛けて作る",
    "n! の逆数を、べき乗で 1 回だけ求める",
    "後ろから i を掛けて、(i−1)! の逆数を作る",
    "C(n, k) = n! × (k! の逆数) × ((n−k)! の逆数)",
  ],
  traits: [
    "計算量: 準備が O(n)、答えるのは O(1)",
    "条件: 割る数が素数で、n より大きいこと",
    "コツ: 逆数を n 回求めない",
  ],
  legend: { c: "いま作った値", p: "答えに使った値", d: "できた値" },
  input: () => [8, 101, 3],
  main: binomialTable,
  check: (out: int) => out === 56,
};
