import { $, Cells, range, type Card, type int } from "../kit.ts";

function powMod(a: int, e: int, p: int): int {
  let r = 1, b = a % p, k = e;
  while (k > 0) {
    if (k % 2 === 1) r = (r * b) % p;
    b = (b * b) % p;
    k = Math.floor(k / 2);
  }
  return r;
}
function primitiveRoot(p: int): int {
  const factors: int[] = [];
  let rest = p - 1;
  for (let d = 2; d * d <= rest; d++) {
    if (rest % d === 0) factors.push(d);
    while (rest % d === 0) rest = Math.floor(rest / d);
  }
  if (rest > 1) factors.push(rest);
  $(`${p - 1} の素因数は ${factors.join("・")}。`, Cells("素因数", factors));
  for (let g = 2; g < p; g++) {
    let ok = true;
    for (const q of factors) {
      if (powMod(g, Math.floor((p - 1) / q), p) === 1) ok = false;
    }
    const $all = [1];
    while (($all.at(-1)! * g) % p !== 1) $all.push(($all.at(-1)! * g) % p);
    $(`${g} のべき乗は ${$all.length} 個で 1 に戻る。${ok ? "全部の余りを回るので、原始根" : "途中で戻るので違う"}。`, Cells(`べき乗の余り`, $all, ok ? { d: range($all.length) } : { s: range($all.length) }), { 候補: g });
    if (ok) return g;
  }
  return 0;
}

export const card: Card = {
  id: "primitive-root",
  name: "原始根",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "O(素因数の数 × log p)",
  summary: "べき乗を続けると、0 以外の余りが全部出てくる数を見つける。",
  about: [
    "素数 p の世界には、1 乗、2 乗、…と続けるだけで 1 から p−1 までの全部を回る数が必ずある。それがあると、掛け算を指数の足し算に直せる。鍵交換や、整数だけで行う高速フーリエ変換(NTT)の土台になる。",
  ],
  steps: [
    "p−1 を素因数に分ける",
    "候補 g について、どの素因数 q でも g の (p−1)/q 乗が 1 にならないかを調べる",
    "全部通った最小の g が原始根",
  ],
  traits: [
    "なぜ素因数だけでよいか: 早く 1 に戻るなら、その周期は p−1 の約数になる",
    "原始根の数: φ(p−1) 個。小さい数の中にたいてい見つかる",
  ],
  legend: { c: "調べた候補", s: "1 に戻ってしまった", d: "原始根" },
  input: () => [41],
  main: primitiveRoot,
  check: (out: int, p: int) => new Set(range(p - 1).map((k) => { let r = 1; for (let i = 0; i < k; i++) r = (r * out) % p; return r; })).size === p - 1,
};
