import { $, Cells, range, type Card, type int } from "../kit.ts";

function powMod(a: int, e: int, p: int): int {
  let r = 1;
  for (let i = 0; i < e; i++) r = (r * a) % p;
  return r;
}
function pohligHellman(p: int, g: int, h: int): int {
  // p - 1 = 30 = 2 × 3 × 5 のように、違う素数の積の場合
  let rest = p - 1, x = 0, step = 1;
  for (let q = 2; q <= rest; q++) {
    if (rest % q !== 0) continue;
    rest = Math.floor(rest / q);
    const e = Math.floor((p - 1) / q), gq = powMod(g, e, p), hq = powMod(h, e, p);
    let r = 0;
    while (powMod(gq, r, p) !== hq) r++;
    $(`両辺を ${e} 乗すると、位数 ${q} の小さい問題になる。${gq} を ${r} 乗すると ${hq}。`, Cells(`${gq} のべき乗`, range(q).map((k) => powMod(gq, k, p)), { c: range(r), s: r }), { [`${q} で割った余り`]: r });
    while (x % q !== r) x += step;
    step *= q;
    $(`ここまでの余りに合う最小の指数は ${x}。`, Cells("いままでの条件", [`${x} (mod ${step})`], { d: 0 }), { 指数: x });
  }
  return x;
}

export const card: Card = {
  id: "pohlig-hellman",
  name: "ポーリヒ・ヘルマン法",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "O(Σ √q)",
  summary: "位数が小さい素数の積なら、離散対数を小さい問題に分けて解く。",
  about: [
    "「g を何乗すると h になるか」は難しい問題で、鍵交換の安全さの根拠になっている。ところが位数が小さい素数の積だと、素数ごとの余りを別々に求めて合わせられる。だから鍵交換では、大きな素因数を持つ素数を選ばなければならない。",
  ],
  steps: [
    "位数 p−1 を素因数 q に分ける",
    "両辺を (p−1)/q 乗し、位数 q の小さい世界で答えの余りを求める",
    "余りを中国剰余定理で合わせる",
  ],
  traits: [
    "計算量: 最も大きい素因数の平方根ほど",
    "守り方: p−1 が 2 × 大きな素数になる「安全素数」を使う",
  ],
  legend: { c: "試した指数", s: "見つかった余り", d: "合わせた答え" },
  input: () => [31, 3, 17],
  main: pohligHellman,
  check: (out: int, p: int, g: int, h: int) => (() => { let r = 1; for (let i = 0; i < out; i++) r = (r * g) % p; return r === h; })(),
};
