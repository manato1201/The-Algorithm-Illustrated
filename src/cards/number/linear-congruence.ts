import { $, Cells, Table, eq, mod, range, type Card, type int } from "../kit.ts";

function linearCongruence(a: int, b: int, m: int): int[] {
  let r0 = a, r1 = m, x0 = 1, x1 = 0;
  const $t = [[a, 1], [m, 0]];
  $(`${a}x を ${m} で割った余りが ${b} になる x を探す。`, Table("互除法", $t, undefined, undefined, ["余り", "a の係数"]));
  while (r1 !== 0) {
    const q = Math.floor(r0 / r1);
    const r = r0 - q * r1, x = x0 - q * x1;
    r0 = r1;
    r1 = r;
    x0 = x1;
    x1 = x;
    $t.push([r1, x1]);
    $(`商 ${q} を掛けて引き、余り ${r1} の行を作った。`, Table("互除法", $t, { c: [[$t.length - 1, 0], [$t.length - 1, 1]] }, undefined, ["余り", "a の係数"]));
  }
  const out: int[] = [];
  if (b % r0 !== 0) return out;
  const step = Math.floor(m / r0), first = mod(x0 * Math.floor(b / r0), step);
  for (let i = 0; i < r0; i++) out.push(first + i * step);
  $(`最大公約数は ${r0}。${first} から ${step} おきに、${r0} 個の解がある。`, Cells("解", out, { d: range(out.length) }), { 最大公約数: r0 });
  return out;
}

export const card: Card = {
  id: "linear-congruence",
  name: "1 次合同式",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "O(log m)",
  summary: "ax を m で割った余りが b になる x を、拡張ユークリッドの互除法で求める。",
  about: [
    "「7 日ごとに回ってくる当番が、水曜に当たるのは何回目か」。割り算はできないが、a の逆数にあたる数があれば掛け算で解ける。a と m に共通の約数があるときは、先に割っておく。",
  ],
  steps: [
    "a と m の最大公約数 g を求める。b が g で割れなければ解はない",
    "全体を g で割る",
    "a の逆数を求めて b に掛ける",
    "m/g ずつずらした g 個が、すべての解",
  ],
  traits: [
    "解の数: g 個、または 0 個",
    "逆数: 拡張ユークリッドの互除法で O(log m)",
    "組み合わせ: 式が何本もあれば、中国剰余定理でまとめる",
  ],
  legend: { c: "互除法の行", d: "解" },
  input: () => [14, 30, 100],
  main: linearCongruence,
  check: (out: int[], a: int, b: int, m: int) => eq(out, range(m).filter((x) => (a * x) % m === b)),
};
