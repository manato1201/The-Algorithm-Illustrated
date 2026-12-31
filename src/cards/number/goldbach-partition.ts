import { $, Cells, fill, range, type Card, type int } from "../kit.ts";

function goldbach(n: int): int[][] {
  const prime = fill(n + 1, true);
  prime[0] = false;
  prime[1] = false;
  for (let d = 2; d * d <= n; d++) {
    for (let k = d * d; k <= n; k += d) prime[k] = false;
  }
  const $p = range(n + 1).filter((v) => prime[v]), out: int[][] = [];
  $(`${n} までの素数を並べた。`, Cells("素数", $p));
  for (let p = 2; 2 * p <= n; p++) {
    if (!prime[p]) continue;
    const ok = prime[n - p];
    if (ok) out.push([p, n - p]);
    $(`${n} − ${p} = ${n - p} は${ok ? "素数" : "素数ではない"}。`, Cells("素数", $p, ok ? { s: [$p.indexOf(p), $p.indexOf(n - p)] } : { c: $p.indexOf(p) }), Cells("分け方", out.map((q) => `${q[0]}+${q[1]}`), { s: ok ? out.length - 1 : -1 }));
  }
  return out;
}

export const card: Card = {
  id: "goldbach-partition",
  name: "ゴールドバッハの分割",
  category: "数論・暗号",
  sub: "素数判定・素因数分解",
  cost: "O(n log log n)",
  summary: "4 以上の偶数を、2 つの素数の和に分ける。",
  about: [
    "「4 以上の偶数は、2 つの素数の和で書ける」。1742 年の手紙に書かれた予想で、4 × 10¹⁸ まで確かめられているのに、証明はまだない。素数の表があれば、両側から寄せて全部の分け方を数えられる。",
  ],
  steps: [
    "篩で n までの素数の表を作る",
    "小さい素数 p から順に、n − p も素数かを調べる",
    "p が n の半分を超えたら終わり",
  ],
  traits: [
    "傾向: n が大きいほど、分け方の数は増えていく",
    "関係: 奇数を 3 つの素数に分ける「弱い」予想は、2013 年に証明された",
  ],
  legend: { c: "調べた組", s: "両方とも素数" },
  input: () => [50],
  main: goldbach,
  check: (out: int[][], n: int) => out.every(([a, b]) => a + b === n) && out.length === 4,
};
