import { $, Cells, range, type Card, type int, type bool } from "../kit.ts";

function isCarmichael(n: int): bool {
  const primes: int[] = [];
  let rest = n;
  for (let d = 2; d * d <= rest; d++) {
    if (rest % d !== 0) continue;
    rest = Math.floor(rest / d);
    primes.push(d);
    $(`素因数 ${d} が見つかった。残りは ${rest}。`, Cells("素因数", primes, { c: primes.length - 1 }), { 残り: rest });
    if (rest % d === 0) return false;
  }
  if (primes.length === 0) return false;
  primes.push(rest);
  $(`残りの ${rest} も素数。同じ素因数は 2 つない。`, Cells("素因数", primes, { c: primes.length - 1 }), { 残り: 1 });
  for (let i = 0; i < primes.length; i++) {
    const ok = (n - 1) % (primes[i] - 1) === 0;
    $(`${n - 1} ÷ ${primes[i] - 1} は${ok ? `割り切れる(${(n - 1) / (primes[i] - 1)})` : "割り切れない"}。`, Cells("素因数", primes, ok ? { d: range(i + 1) } : { s: i }));
    if (!ok) return false;
  }
  return true;
}

export const card: Card = {
  id: "korselt-carmichael",
  name: "カーマイケル数の判定",
  category: "数論・暗号",
  sub: "素数判定・素因数分解",
  cost: "O(√n)",
  summary: "フェルマーの判定を必ずすり抜ける合成数を、コルセルトの条件で見つける。",
  about: [
    "561 は合成数なのに、互いに素などんな底でもフェルマーの判定に通ってしまう。1899 年にコルセルトが、そうなる条件を「同じ素因数が 2 つなく、どの素因数 p でも p−1 が n−1 を割り切る」と示した。",
  ],
  steps: [
    "n を素因数に分ける",
    "同じ素因数が 2 回出たら、違う",
    "どの素因数 p でも、n−1 が p−1 で割り切れるかを調べる",
  ],
  traits: [
    "小さい順: 561, 1105, 1729, 2465, …",
    "数: 無限にある(1994 年に証明された)",
    "教訓: フェルマーの判定だけでは、素数と言い切れない",
  ],
  legend: { c: "調べる素因数", d: "条件に合う", s: "条件に合わない" },
  input: () => [1729],
  main: isCarmichael,
  check: (out: bool) => out === true,
};
