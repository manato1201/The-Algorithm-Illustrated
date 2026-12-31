import { $, Table, eq, fill, range, type Card, type int } from "../kit.ts";

function atkin(n: int): int[] {
  const mark = fill(n + 1, false);
  const $see = (hit: number[]) => Table("候補", range(6).map((r) => range(10).map((c) => r * 10 + c + 1)), { d: range(n + 1).filter((v) => mark[v] && !hit.includes(v)).map((v) => [Math.floor((v - 1) / 10), (v - 1) % 10]), s: hit.map((v) => [Math.floor((v - 1) / 10), (v - 1) % 10]) });
  for (let x = 1; x * x <= n; x++) {
    const $hit: int[] = [];
    for (let y = 1; y * y <= n; y++) {
      const a = 4 * x * x + y * y, b = 3 * x * x + y * y, c = 3 * x * x - y * y;
      if (a <= n && (a % 12 === 1 || a % 12 === 5)) mark[a] = !mark[a];
      if (b <= n && b % 12 === 7) mark[b] = !mark[b];
      if (x > y && c <= n && c % 12 === 11) mark[c] = !mark[c];
      if (a <= n && (a % 12 === 1 || a % 12 === 5)) $hit.push(a);
      if (b <= n && b % 12 === 7) $hit.push(b);
      if (x > y && c <= n && c % 12 === 11) $hit.push(c);
    }
    $(`x = ${x} のとき、${$hit.length} か所の印を反転した。`, $see($hit));
  }
  for (let r = 5; r * r <= n; r++) {
    if (!mark[r]) continue;
    for (let k = r * r; k <= n; k += r * r) mark[k] = false;
  }
  mark[2] = true;
  mark[3] = true;
  $("25・49 など平方数の倍数を消し、2 と 3 を加えた。", $see([]));
  const out: int[] = [];
  for (let v = 2; v <= n; v++) {
    if (mark[v]) out.push(v);
  }
  return out;
}

export const card: Card = {
  id: "sieve-of-atkin",
  name: "アトキンの篩",
  category: "数論・暗号",
  sub: "素数判定・素因数分解",
  cost: "O(n / log log n)",
  summary: "2 次式の解の個数が奇数かどうかで印を付け、素数を探す篩。",
  about: [
    "エラトステネスの篩は倍数を消していく。2003 年のこの方法は逆で、「4x²+y²=n の解の数が奇数なら素数の候補」という性質を使って印を反転させる。最後に、平方数の倍数だけを消す。",
  ],
  steps: [
    "x と y を動かし、3 つの 2 次式の値を計算する",
    "余りの条件(12 で割って 1・5、7、11)に合えば、その数の印を反転する",
    "残った素数について、2 乗の倍数を消す",
  ],
  traits: [
    "反転する理由: 解の個数の偶奇だけが必要だから",
    "実際の速さ: よく作り込まれたエラトステネスの篩にかなわないことも多い",
    "消すもの: 平方因子を持つ数だけなので、消す回数が少ない",
  ],
  legend: { s: "印が反転した", d: "いまの候補", c: "素数と決まった" },
  input: () => [60],
  main: atkin,
  check: (out: int[], n: int) => eq(out, range(n + 1).filter((x) => x > 1 && range(x).slice(2).every((d) => x % d !== 0))),
};
