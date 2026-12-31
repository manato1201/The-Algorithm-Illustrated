import { $, Table, range, type Card, type int } from "../kit.ts";

function quadraticSieve(n: int, primes: int[]): int {
  const xs: int[] = [], ys: int[] = [], odd: int[] = [];
  const $rows: (string | number)[][] = [];
  let x = 1;
  while (x * x < n) x++;
  while (xs.length < primes.length + 2) {
    const y = x * x - n;
    let r = y, mask = 0;
    for (let k = 0; k < primes.length; k++) {
      while (r % primes[k] === 0) {
        r = Math.floor(r / primes[k]);
        mask ^= 1 << k;
      }
    }
    if (r === 1) {
      const $a = $rows.push([x, y, ...primes.map((_, k) => (mask >> k) & 1)]);
      xs.push(x);
      ys.push(y);
      odd.push(mask);
      $(`${x}² − n = ${y} は、${primes.join("・")} だけで割り切れる。残す。`, Table("割れた数と、指数が奇数の素数", $rows, { c: [[$rows.length - 1, 0], [$rows.length - 1, 1]] }, undefined, ["x", "x² − n", ...primes]), { n });
    }
    x++;
  }
  let out = 1;
  for (let s = 1; s < 1 << xs.length; s++) {
    let m = 0, a = 1, b2 = 1.0;
    for (let k = 0; k < xs.length; k++) {
      if (((s >> k) & 1) === 0) continue;
      m ^= odd[k];
      a = (a * xs[k]) % n;
      b2 *= ys[k];
    }
    if (m !== 0) continue;
    const b = Math.round(Math.sqrt(b2)) % n;
    let p = Math.abs(a - b), q = n;
    while (q > 0) {
      const t = p % q;
      p = q;
      q = t;
    }
    const $s = range(xs.length).filter((k) => (s >> k) & 1);
    $(`${$s.map((k) => xs[k]).join("・")} を選ぶと、指数が全部偶数になる。${a}² ≡ ${b}²。差との最大公約数は ${p}${p > 1 && p < n ? "で、約数が見つかった" : "。別の組を探す"}。`, Table("割れた数と、指数が奇数の素数", $rows, { [p > 1 && p < n ? "d" : "s"]: $s.flatMap((k) => range(primes.length + 2).map((c) => [k, c])) }, undefined, ["x", "x² − n", ...primes]), { n });
    if (p > 1 && p < n) {
      out = p;
      break;
    }
  }
  return out;
}

export const card: Card = {
  id: "quadratic-sieve",
  name: "二次ふるい法",
  category: "数論・暗号",
  sub: "素数判定・素因数分解",
  cost: "e^√(ln n ln ln n)",
  summary: "2 乗して n を引いた数が小さい素数だけに割れる物を集め、掛け合わせて両辺を平方数にし、最大公約数で約数を取り出す。",
  about: [
    "1981 年にポメランスが考え、1994 年には、10 年以上解かれなかった 129 桁の RSA の懸賞問題を、世界中の 1600 台ほどの計算機で解いた。「きれいに割れる数」を 1 つずつ試さず、ふるいで見つけるのが要点。100 桁くらいまでは、いまも最も速い方法の 1 つ。",
  ],
  steps: [
    "√n より少し大きい x について、x² − n を計算する",
    "小さい素数だけで割り切れる物を残す",
    "指数の偶数・奇数だけの表を作り、合わせると全部偶数になる組を探す",
    "x の積と、平方根の積の差と n の最大公約数を取る",
  ],
  traits: [
    "ふるい: 素数 p で割れる x は、p おきに並んでいる",
  ],
  legend: { c: "割れた数", d: "選んだ組", s: "割れなかった数" },
  input: () => [15347, [2, 17, 23, 29]],
  main: quadraticSieve,
  check: (out: int) => out > 1 && out < 15347 && 15347 % out === 0,
};
