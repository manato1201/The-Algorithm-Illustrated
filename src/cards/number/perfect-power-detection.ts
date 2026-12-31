import { $, Table, range, type Card, type int } from "../kit.ts";

function perfectPower(n: int): int[] {
  const $rows: (string | number)[][] = [];
  for (let b = 2; 1 << b <= n; b++) {
    let lo = 2, hi = 1;
    while (Math.pow(1.0 * hi, b) <= n) hi *= 2;
    let a = -1, tries = 0;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      let v = 1;
      for (let k = 0; k < b; k++) {
        v *= mid;
        if (v > n) break;
      }
      tries++;
      if (v === n) {
        a = mid;
        break;
      }
      if (v < n) lo = mid + 1;
      else hi = mid - 1;
    }
    const $a = $rows.push([b, a > 0 ? a : `${hi} と ${lo} の間`, tries]);
    $(a > 0 ? `指数 ${b}。${a} の ${b} 乗がちょうど ${n}。` : `指数 ${b}。${n} の ${b} 乗根は ${hi} と ${lo} の間で、整数にならない。`, Table("試した指数", $rows, { [a > 0 ? "d" : "c"]: [[$rows.length - 1, 1]], s: range($rows.length - 1).map((r) => [r, 1]) }, undefined, ["指数", "根", "二分探索の回数"]));
    if (a > 0) return [a, b];
  }
  return [n, 1];
}

export const card: Card = {
  id: "perfect-power-detection",
  name: "きれいな累乗かどうかを調べる",
  category: "数論・暗号",
  sub: "素数判定・素因数分解",
  cost: "O(log² n) 回の掛け算",
  summary: "n が a の b 乗の形かどうかを、b を 2 から順に試し、それぞれの a を二分探索で求めて確かめる。",
  about: [
    "素因数分解の速い方法の多くは、n が 1 つの素数の累乗だと、うまく動かない。だから先に「きれいな累乗か」を調べて除いておく。指数 b は n の 2 進数の桁数より大きくならないので、試す数はわずか。2002 年に見つかった、素数を確実に見分ける AKS 法でも、最初の 1 歩になっている。",
  ],
  steps: [
    "指数 b を 2 から、2^b ≤ n の間だけ試す",
    "a を二分探索で決める: a^b が n より小さければ上げる",
    "ちょうど n になれば見つかり",
    "どの b でもだめなら、累乗ではない",
  ],
  traits: [
    "割り切り: b は素数だけ試せば十分",
  ],
  legend: { c: "いま試す数", p: "探す範囲", d: "見つかった形", s: "合わない指数" },
  input: () => [823543],
  main: perfectPower,
  check: (out: int[]) => out[0] ** out[1] === 823543,
};
