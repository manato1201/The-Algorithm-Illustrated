import { $, Cells, eq, mod, range, type Card, type int } from "../kit.ts";

function ntt(a: int[], p: int, root: int): int[] {
  const n = a.length, x = [...a];
  for (let i = 1, j = 0; i < n; i++) {
    let bit = Math.floor(n / 2);
    while ((j & bit) !== 0) {
      j ^= bit;
      bit = Math.floor(bit / 2);
    }
    j ^= bit;
    if (i < j) [x[i], x[j]] = [x[j], x[i]];
  }
  $("番号のビットを逆さにした順に並べた。", Cells("もとの列", a), Cells("計算中の列", x));
  for (let len = 2; len <= n; len *= 2) {
    // 長さ len 用の根。len 乗すると 1 に戻る
    let w = root;
    for (let k = n; k > len; k = Math.floor(k / 2)) w = (w * w) % p;
    for (let s = 0; s < n; s += len) {
      let t = 1;
      const half = Math.floor(len / 2);
      for (let k = 0; k < half; k++) {
        const u = x[s + k], v = (x[s + k + half] * t) % p;
        x[s + k] = (u + v) % p;
        x[s + k + half] = mod(u - v, p);
        t = (t * w) % p;
      }
      $(`${s} 番から長さ ${len} の組を、根 ${w} を使って合わせた。`, Cells("計算中の列", x, { c: range(len).map((k) => s + k) }), { 長さ: len, 根: w });
    }
  }
  $("全部の組が 1 つになった。", Cells("計算中の列", x, { d: range(n) }));
  return x;
}

export const card: Card = {
  id: "number-theoretic-transform",
  name: "数論変換",
  category: "数論・暗号",
  sub: "高速演算",
  cost: "O(n log n)",
  summary: "高速フーリエ変換を、複素数の代わりに整数の余りだけで行う。",
  about: [
    "フーリエ変換を小数で計算すると、丸めの誤差が出る。「何回か掛けると 1 に戻る数」さえあればよいので、素数の世界の原始根で代用できる。誤差がまったく出ず、大きな整数や多項式の掛け算に使われる。",
  ],
  steps: [
    "長さ n の 1 の n 乗根 w を、原始根から作る",
    "番号のビットを逆さにした順に並べ替える",
    "長さ 2, 4, 8, … の組に分け、足し引きと w の掛け算で合わせる",
  ],
  traits: [
    "計算量: O(n log n)",
    "素数の条件: p − 1 が n で割り切れること(998244353 がよく使われる)",
    "もとに戻す: w の逆数で同じことをして、n で割る",
  ],
  legend: { c: "いま合わせた組", d: "できあがり" },
  input: () => [[3, 1, 4, 1, 5, 9, 2, 6], 17, 9],
  main: ntt,
  check: (out: int[], a: int[], p: int, root: int) => eq(out, range(8).map((k) => a.reduce((s, x, j) => { let w = 1; for (let i = 0; i < k * j; i++) w = (w * root) % p; return (s + x * w) % p; }, 0))),
};
