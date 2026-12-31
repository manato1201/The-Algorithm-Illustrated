import { $, Table, fill, range, type Card, type int } from "../kit.ts";

function reverse8(x: int): int {
  const mask = [85, 51, 15];
  let v = x;
  const $b = (n: number) => range(8).map((k) => (n >> (7 - k)) & 1), $row = [$b(x), ...range(3).map(() => fill(8, "") as (string | number)[])];
  const $see = (say: string, r: number, c: number[], p: number[], d = false) => $(say, Table("ビットの並び", $row, d ? { d: range(8).map((k) => [3, k]) } : { c: c.map((k) => [r, k]), p: p.map((k) => [r, k]) }, ["初め", "1 つずつ", "2 つずつ", "4 つずつ"], range(8).map((k) => 7 - k)));
  $see(`${x} の 8 桁を逆さにする。`, 0, range(8), []);
  for (let i = 0; i < 3; i++) {
    const w = 1 << i, m = mask[i];
    const $lo = range(8).filter((k) => (m >> (7 - k)) & 1), $hi = range(8).filter((k) => !((m >> (7 - k)) & 1));
    $see(`${w} つずつの、右側のかたまり(水色)と左側のかたまり(黄色)に分ける。`, i, $hi, $lo);
    v = ((v >> w) & m) | ((v & m) << w);
    $row[i + 1] = $b(v);
    $see(`かたまりを入れ替えた。`, i + 1, $lo, $hi);
  }
  $see(`3 回の入れ替えで、逆さになった。答えは ${v}。`, 3, [], [], true);
  return v;
}

export const card: Card = {
  id: "bit-reversal-swar",
  name: "ビットの逆順を並べ替えで作る",
  category: "数論・暗号",
  sub: "高速演算",
  cost: "O(log 桁数)",
  summary: "となり、2 つずつ、4 つずつと、かたまりを入れ替えるだけで、32 桁でも 5 回でビットの並びを逆さにする。",
  about: [
    "高速フーリエ変換では、番号のビットを逆さにした場所へ移す計算が何度も出てくる。1 桁ずつ動かすと 32 回かかるが、「全部の組を同時に入れ替える」と考えれば、入れ替える幅を倍にしながら log 回で終わる。決まった形の数で切り抜く、ビット計算の名人芸の代表。",
  ],
  steps: [
    "となりどうしの 1 ビットを入れ替える",
    "2 ビットずつのかたまりを入れ替える",
    "4 ビットずつを入れ替える",
    "切り抜く形は 01010101、00110011、00001111",
  ],
  traits: [
    "命令がある機械も: 1 つの命令で済む計算機もある",
    "同じ考え: 1 の数を数える計算も、log 回でできる",
  ],
  legend: { c: "右へ動くビット", p: "左へ動くビット", d: "でき上がり" },
  input: () => [180],
  main: reverse8,
  check: (out: int, x: int) => out === parseInt([...x.toString(2).padStart(8, "0")].reverse().join(""), 2),
};
