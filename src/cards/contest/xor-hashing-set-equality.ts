import { $, Cells, Table, eq, fill, nextRand, range, sorted, type Card, type int } from "../kit.ts";

function sameSets(a: int[], b: int[], seed: int): int[] {
  const tag = fill(8, 0), out: int[] = [], seenA = fill(8, 0), seenB = fill(8, 0);
  let s = seed, ha = 0, hb = 0;
  for (let k = 0; k < 8; k++) {
    s = nextRand(nextRand(s));
    tag[k] = s % 4096;
  }
  const $h: (string | number)[][] = [range(a.length).map(() => ""), range(a.length).map(() => "")];
  for (let i = 0; i < a.length; i++) {
    if (seenA[a[i]] === 0) ha ^= tag[a[i]];
    if (seenB[b[i]] === 0) hb ^= tag[b[i]];
    seenA[a[i]] = 1;
    seenB[b[i]] = 1;
    if (ha === hb) out.push(i + 1);
    const $a = $h[0].splice(i, 1, ha), $b = $h[1].splice(i, 1, hb);
    $(ha === hb ? `先頭から ${i + 1} 個の印は、どちらも ${ha}。集合は同じ。` : `先頭から ${i + 1} 個の印は ${ha} と ${hb}。集合は違う。`, Table("2 つの列", [a, b], { c: [[0, i], [1, i]], p: range(i).flatMap((k) => [[0, k], [1, k]]) }, ["1 つ目", "2 つ目"]), Table("先頭からの印", $h, { d: out.flatMap((k) => [[0, k - 1], [1, k - 1]]) }, ["1 つ目", "2 つ目"]), Cells("種類 1〜4 の、でたらめな数", tag.slice(1, 5), {}));
  }
  return out;
}

export const card: Card = {
  id: "xor-hashing-set-equality",
  name: "集合を XOR の印で比べる",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n + 問いの数)",
  summary: "物ごとにでたらめな大きい数を割り当て、集合の印をその XOR にすると、2 つの区間が同じ集合かどうかを一瞬で比べられる。",
  about: [
    "集合をそのまま比べると、大きさだけ手間がかかる。XOR は順番に関係なく、同じ物を 2 回入れると消える。大きなでたらめの数を使えば、違う集合の印がたまたま同じになる見込みはとても小さい。チェスの局面を覚えるゾブリストハッシュと同じ考え。",
  ],
  steps: [
    "物の種類ごとに、でたらめな数を決める",
    "初めて出た物だけを XOR していき、先頭からの印を作る",
    "2 つの列の印を比べる",
    "同じなら、集合が同じとみなす",
  ],
  traits: [
    "注意: 間違える見込みは 0 ではない。64 ビットなら、まず起きない",
  ],
  legend: { c: "いま見た物", p: "もう出た物", d: "集合が同じになった所" },
  big: true,
  input: () => [[1, 2, 2, 3, 1, 4], [2, 1, 3, 3, 4, 2], 7],
  main: sameSets,
  check: (out: int[], a: int[], b: int[]) => eq(out, range(6).flatMap((i) => (eq(sorted([...new Set(a.slice(0, i + 1))]), sorted([...new Set(b.slice(0, i + 1))])) ? [i + 1] : []))),
};
