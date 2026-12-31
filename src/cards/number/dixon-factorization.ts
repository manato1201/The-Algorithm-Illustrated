import { $, Table, type Card, type int } from "../kit.ts";

function gcd(a: int, b: int): int {
  return b === 0 ? a : gcd(b, a % b);
}
function dixon(n: int, base: int[]): int {
  const xs: int[] = [], rest: int[] = [], odd: int[] = [];
  let x = Math.floor(Math.sqrt(n));
  while (true) {
    x++;
    const r = (x * x) % n;
    let left = r, bits = 0;
    for (let i = 0; i < base.length; i++) {
      while (left > 0 && left % base[i] === 0) {
        left = Math.floor(left / base[i]);
        bits ^= 1 << i;
      }
    }
    $(`${x}² の余りは ${r}。${left === 1 ? `${base.join("と")} だけに分けられる` : "ほかの素数が残る"}。`, Table("集めた数", [xs, rest, odd.map((b) => base.filter((_, i) => (b >> i) & 1).join("・") || "なし")], undefined, ["x", "x² の余り", "指数が奇数"]), { x: x });
    if (left !== 1) continue;
    for (let i = 0; i < xs.length; i++) {
      // 指数の偶奇が同じ 2 つを掛けると、全部偶数になる
      if (odd[i] === bits) {
        const y = Math.round(Math.sqrt(r * rest[i])), a = x * xs[i], g = gcd(Math.abs(a - y), n);
        $(`${xs[i]} と ${x} の余りを掛けると ${r * rest[i]} = ${y}²。最大公約数から ${g} が出た。`, Table("集めた数", [[...xs, x], [...rest, r], [...odd, bits].map((b) => base.filter((_, k) => (b >> k) & 1).join("・") || "なし")], { s: [[1, i], [1, xs.length]] }, ["x", "x² の余り", "指数が奇数"]), { 因数: g });
        if (g > 1 && g < n) return g;
      }
    }
    xs.push(x);
    rest.push(r);
    odd.push(bits);
    $("分けられたので、指数の偶奇といっしょに集めておく。", Table("集めた数", [xs, rest, odd.map((b) => base.filter((_, i) => (b >> i) & 1).join("・") || "なし")], { c: [[1, xs.length - 1]] }, ["x", "x² の余り", "指数が奇数"]));
  }
  return 1;
}

export const card: Card = {
  id: "dixon-factorization",
  name: "ディクソン法",
  category: "数論・暗号",
  sub: "素数判定・素因数分解",
  cost: "準指数時間",
  summary: "2 乗の余りが小さい素数だけに分かれる数を集め、掛け合わせて平方数の組を作る。",
  about: [
    "x² と y² の余りが等しいのに x と y が違えば、x − y と n の最大公約数が因数になる。そんな組をねらって探すのは難しいが、小さい素数だけに分かれる余りを集めれば、指数の偶奇をそろえるだけで平方数を作れる。2 次ふるい法や数体ふるい法のもとになった考え。",
  ],
  steps: [
    "x² を n で割った余りを、小さい素数だけに分ける",
    "分けられたものを集め、指数の偶奇を書く",
    "掛けると指数が全部偶数になる組を探す",
    "x の積と平方根の差から、最大公約数で因数を取り出す",
  ],
  traits: [
    "なぜ集めるか: 素数の種類より多く集めれば、必ず偶数になる組がある",
    "発展: 余りの小さい数をふるいで一気に探すのが 2 次ふるい法",
  ],
  legend: { c: "分けられた余り", s: "選んだ組", d: "因数" },
  input: () => [1649, [2, 5]],
  main: dixon,
  check: (out: int, n: int) => out > 1 && out < n && n % out === 0,
};
