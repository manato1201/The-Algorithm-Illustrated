import { $, Cells, Table, mod, range, type Card, type int } from "../kit.ts";

function inverse(a: int, m: int): int {
  for (let x = 1; x < m; x++) {
    if ((a * x) % m === 1) return x;
  }
  return 0;
}
function garner(rem: int[], mods: int[]): int {
  const digit: int[] = [];
  let value = 0, product = 1;
  $("余りの組から、もとの数を求める。", Table("余り", [mods, rem], undefined, ["割る数", "余り"]));
  for (let i = 0; i < mods.length; i++) {
    const m = mods[i], lack = mod(rem[i] - value, m), d = (lack * inverse(product % m, m)) % m;
    $(`いまの値 ${value} を ${m} で割った余りは ${value % m}。${rem[i]} にするには ${product} を ${d} 個足せばよい。`, Table("余り", [mods, rem], { c: [[0, i], [1, i]] }, ["割る数", "余り"]), Cells("桁", digit));
    digit.push(d);
    value += d * product;
    product *= m;
    $(`桁は ${d}。値は ${value} になった。`, Cells("桁", digit, { c: i, d: range(i) }), { いまの値: value, 次の桁の重み: product });
  }
  return value;
}

export const card: Card = {
  id: "garner-algorithm",
  name: "ガーナーのアルゴリズム",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "O(k²)",
  summary: "いくつかの割り算の余りから、もとの数を「混合基数」の桁として順に戻す。",
  about: [
    "中国剰余定理をそのまま使うと、途中で全部の法の積という大きな数が出てくる。ガーナーの方法は、桁を 1 つずつ決めていくので、小さい数のまま計算できる。大きな整数の掛け算や、RSA の復号の高速化で使われる。",
  ],
  steps: [
    "最初の余りを、そのまま 1 桁目にする",
    "次の法で「いままでの桁が表す数」を計算し、足りない分を逆数で割って次の桁にする",
    "桁に法の積を掛けて足すと、もとの数になる",
  ],
  traits: [
    "計算量: 法が k 個なら O(k²)",
    "条件: 法どうしが互いに素",
    "使いどころ: NTT を 3 つの素数で行い、結果を合わせるとき",
  ],
  legend: { c: "決めた桁", d: "決まった桁" },
  input: () => [[2, 3, 2, 6], [3, 5, 7, 11]],
  main: garner,
  check: (out: int, rem: int[], mods: int[]) => rem.every((r, i) => out % mods[i] === r),
};
