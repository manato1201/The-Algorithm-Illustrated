import { $, Cells, Table, fill, popcount, range, type Card, type int } from "../kit.ts";

function countBits(x: int): int {
  const mask = [85, 51, 15];
  let v = x;
  const $b = (n: number) => range(8).map((k) => (n >> (7 - k)) & 1), $row: (string | number)[][] = [$b(x), ...range(3).map(() => fill(8, "") as (string | number)[])];
  const $see = (say: string, r: number, c: number[], d = false) => $(say, Table("ビットの並び", $row, d ? { d: range(8).map((k) => [3, k]) } : { c: c.map((k) => [r, k]), p: r > 0 ? c.map((k) => [r - 1, k]) : [] }, ["初め", "2 桁の箱", "4 桁の箱", "8 桁の箱"]), Cells("箱ごとの数", range(8 >> r).map((i) => (v >> ((8 >> r) - 1 - i) * (1 << r)) & ((1 << (1 << r)) - 1)), { [d ? "d" : "c"]: range(8 >> r) }));
  $see(`${x} の中の 1 を数える。初めは、1 桁ずつの箱が 8 つ。`, 0, range(8));
  for (let i = 0; i < 3; i++) {
    const w = 1 << i, m = mask[i];
    v = (v & m) + ((v >> w) & m);
    $row[i + 1] = $b(v);
    for (let $k = 0; $k < 8 / (w * 2); $k += i === 0 ? 2 : 1) $see(`${w} 桁の箱を、となりどうし足して ${w * 2} 桁の箱にする。`, i + 1, range(w * 2 * (i === 0 ? 2 : 1)).map((q) => $k * w * 2 + q));
  }
  $see(`箱が 1 つになった。1 の数は ${v}。`, 3, [], true);
  return v;
}

export const card: Card = {
  id: "popcount-swar",
  name: "1 のビットを並べて数える",
  category: "数論・暗号",
  sub: "高速演算",
  cost: "O(log 桁数)",
  summary: "2 桁ずつ、4 桁ずつ、8 桁ずつと、小さな足し算を 1 つの数の中で同時に行い、1 の数を数える。",
  about: [
    "1 の数は、集合の大きさや、2 つの指紋の違いを測るのに使われ、暗号の仕事にも欠かせなかった。1 桁ずつ見ると桁の数だけかかる。1 つの数を小さな箱に区切り、となりの箱どうしを一度に足していけば、32 桁でも 5 回で済む。",
  ],
  steps: [
    "1 桁ずつの箱を、となりどうし足す(2 桁の箱になる)",
    "2 桁の箱を、となりどうし足す",
    "4 桁の箱を足せば、8 桁の答え",
    "あふれないように、足す前に切り抜く",
  ],
  traits: [
    "別の方法: x & (x − 1) で、いちばん下の 1 を消しながら数える",
    "いまの計算機: 数える命令を持つ物も多い",
  ],
  legend: { c: "足した箱", p: "足す前の箱", d: "答え" },
  input: () => [219],
  main: countBits,
  check: (out: int, x: int) => out === popcount(x),
};
