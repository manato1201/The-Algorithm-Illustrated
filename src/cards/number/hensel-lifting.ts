import { $, Cells, mod, range, type Card, type int } from "../kit.ts";

function henselSqrt(a: int, p: int, steps: int): int[] {
  let x = 1;
  while ((x * x - a) % p !== 0) x++;
  // 2x の逆数(p で割った余りの世界)
  let inv = 1;
  while ((2 * x * inv) % p !== 1) inv++;
  const digit: int[] = [x];
  let m = p;
  $(`${x}² は ${a} と、${p} で割った余りが同じ。1 桁目は ${x}。`, Cells(`${p} 進数の桁(下から)`, digit, { c: 0 }), { x: x, 法: p });
  for (let k = 1; k < steps; k++) {
    const err = Math.floor((x * x - a) / m), d = mod(-err * inv, p);
    x += d * m;
    m *= p;
    digit.push(d);
    $(`ずれを打ち消す桁は ${d}。${x}² − ${a} は ${m} で割り切れる。`, Cells(`${p} 進数の桁(下から)`, digit, { c: k, d: range(k) }), { x: x, 法: m });
  }
  return digit;
}

export const card: Card = {
  id: "hensel-lifting",
  name: "ヘンゼルの補題",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "O(桁数)",
  summary: "余りの世界の解を、p、p²、p³…と桁を増やしながら正確にしていく。",
  about: [
    "方程式の解をまず p で割った余りの中で見つけ、そこから 1 桁ずつ精度を上げる。やっていることはニュートン法と同じで、「小数の桁」の代わりに「p 進数の桁」が増えていく。多項式の因数分解でも使われる。",
  ],
  steps: [
    "f(x) が p で割り切れる x を見つける",
    "f(x) の余りを f'(x) の逆数で割り、x を直す",
    "法を p 倍にして繰り返す",
  ],
  traits: [
    "条件: f'(x) が p で割り切れないこと",
    "速さ: 1 回で桁を倍にする形もある",
    "例: x² = 2 の解を 7 進数で求めると、√2 の 7 進展開になる",
  ],
  legend: { c: "直した桁", d: "決まった桁" },
  big: true,
  input: () => [2, 7, 6],
  main: henselSqrt,
  check: (out: int[], a: int, p: int, steps: int) => out.length === steps + 0 && (() => { let x = 0, w = 1; for (const d of out) { x += d * w; w *= p; } return (x * x - a) % w === 0; })(),
};
