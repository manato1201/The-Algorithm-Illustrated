import { $, Cells, mod, range, type Card, type int, type bool } from "../kit.ts";

function kronecker(a: int, n: int): int {
  let x = mod(a, n), m = n, sign = 1;
  while (x !== 0) {
    while (x % 2 === 0) {
      x = Math.floor(x / 2);
      if (m % 8 === 3 || m % 8 === 5) sign = -sign;
    }
    [x, m] = [m, x];
    if (x % 4 === 3 && m % 4 === 3) sign = -sign;
    x %= m;
  }
  return m === 1 ? sign : 0;
}
function lucasTest(n: int): bool {
  let d = 5;
  while (kronecker(d, n) !== -1) d = d > 0 ? -(d + 2) : -d + 2;
  const q = Math.floor((1 - d) / 4), bits: int[] = [];
  let k = n + 1;
  while (k > 0) {
    bits.push(k % 2);
    k = Math.floor(k / 2);
  }
  bits.reverse();
  $(`D = ${d} が見つかった。${n + 1} を 2 進数で上から読む。`, Cells(`${n + 1} の 2 進数`, bits), { D: d, Q: q });
  let u = 1, v = 1, qk = mod(q, n), at = 1;
  const half = Math.floor((n + 1) / 2);
  for (let i = 1; i < bits.length; i++) {
    u = (u * v) % n;
    v = mod(v * v - 2 * qk, n);
    qk = (qk * qk) % n;
    at *= 2;
    if (bits[i] === 1) {
      const nu = mod((u + v) * half, n), nv = mod((d * u + v) * half, n);
      u = nu;
      v = nv;
      qk = mod(qk * q, n);
      at++;
    }
    $(`番号を ${bits[i] ? "倍にして 1 足し" : "倍にし"}て ${at} 番目。`, Cells(`${n + 1} の 2 進数`, bits, { c: i, d: range(i) }), { 番号: at, U: u, V: v });
  }
  return u === 0;
}

export const card: Card = {
  id: "lucas-probable-prime",
  name: "リュカ擬素数判定",
  category: "数論・暗号",
  sub: "素数判定・素因数分解",
  cost: "O(log n)",
  summary: "リュカ数列を n で割った余りで計算し、決まった番目が 0 になるかで素数らしさを調べる。",
  about: [
    "フェルマー系の判定とは違う種類の数列を使うので、間違える数が重ならない。底 2 のミラー・ラビン法と組み合わせた BPSW 判定では、間違えた例が 1 つも見つかっておらず、多くの数学ソフトの標準になっている。",
  ],
  steps: [
    "ヤコビ記号が −1 になる D を 5, −7, 9, … の順に探す",
    "P = 1、Q = (1 − D) / 4 として数列 U, V を決める",
    "番号を倍にする式で、U の n+1 番目を計算する",
    "0 なら素数らしい、違えば合成数",
  ],
  traits: [
    "番号を倍にする式: U₂ₖ = UₖVₖ、V₂ₖ = Vₖ² − 2Qᵏ",
    "フィボナッチとの関係: P = 1、Q = −1 のときの U がフィボナッチ数",
  ],
  legend: { c: "いまの桁", d: "済んだ桁" },
  input: () => [43],
  main: lucasTest,
  check: (out: bool) => out === true,
};
