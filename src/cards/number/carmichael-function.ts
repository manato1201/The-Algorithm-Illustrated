import { $, Cells, Table, range, type Card, type int } from "../kit.ts";

function gcd(a: int, b: int): int {
  return b === 0 ? a : gcd(b, a % b);
}
function carmichael(n: int): int {
  let rest = n, out = 1;
  const $q: string[] = [], $l: number[] = [];
  $(`${n} を素数のべきに分け、それぞれの周期を求める。`, Cells("数", [n]), { 残り: n });
  for (let p = 2; p <= rest; p++) {
    if (rest % p !== 0) continue;
    let e = 0, period = p - 1;
    while (rest % p === 0) {
      rest = Math.floor(rest / p);
      if (e > 0) period *= p;
      e++;
    }
    if (p === 2 && e >= 3) period = Math.floor(period / 2);
    out = Math.floor(out / gcd(out, period)) * period;
    $q.push(e > 1 ? `${p}^${e}` : String(p));
    $l.push(period);
    $(`${$q.at(-1)} の周期は ${period}。ここまでの最小公倍数は ${out}。`, Table("素数のべきごとの周期", [$q, $l], { c: [[0, $l.length - 1], [1, $l.length - 1]], d: range($l.length - 1).map((i) => [1, i]) }, ["べき", "周期"]), { 残り: rest, 最小公倍数: out });
  }
  return out;
}

export const card: Card = {
  id: "carmichael-function",
  name: "カーマイケル関数",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "O(√n)",
  summary: "互いに素などんな数でも 1 に戻る、最小の指数を求める。",
  about: [
    "オイラーの定理は「φ(n) 乗すると 1 に戻る」と言うが、もっと小さい指数で足りることが多い。素因数のべきごとの周期を求め、最小公倍数を取れば、必要な最小の指数になる。RSA の秘密鍵は、いまはこちらで計算するのが標準。",
  ],
  steps: [
    "n を素数のべきに分ける",
    "奇素数の pᵉ は (p−1)pᵉ⁻¹、2 のべきは 8 以上なら φ の半分",
    "全部の最小公倍数を取る",
  ],
  traits: [
    "オイラー関数との関係: λ(n) は φ(n) の約数",
    "2 のべきだけ違う理由: 8 以上では、原始根がないから",
    "応用: 循環小数の長さ、周期の見積もり",
  ],
  legend: { c: "いまの素数のべき", d: "合わせた周期" },
  input: () => [5040],
  main: carmichael,
  check: (out: int) => out === 12,
};
