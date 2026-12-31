import { $, Cells, Table, chars, fill, range, subsets, type Card, type int, type CellMarks } from "../kit.ts";

function maxXor(data: int[]): int {
  const base = fill(4, 0);
  const $b = (v: number) => chars(v.toString(2).padStart(4, "0")), $see = (v: number, m: CellMarks) => Table("部品(いちばん上の桁ごと)", [...base.map((_, i) => $b(base[3 - i])), $b(v)], m, ["8 の桁", "4 の桁", "2 の桁", "1 の桁", "いまの数"]);
  for (const x of data) {
    let v = x;
    for (let b = 3; b >= 0; b--) {
      if (((v >> b) & 1) === 0) continue;
      if (base[b] === 0) {
        base[b] = v;
        $(`${x} から残った ${v} は、${1 << b} の桁がまだ空いている。新しい部品にする。`, Cells("数", data, { c: data.indexOf(x) }), $see(v, { d: range(4).map((k) => [3 - b, k]) }));
        break;
      }
      $(`${v} の上の桁は、部品 ${base[b]} とぶつかる。xor して ${v ^ base[b]} にする。`, Cells("数", data, { c: data.indexOf(x) }), $see(v, { p: range(4).map((k) => [3 - b, k]), c: range(4).map((k) => [4, k]) }));
      v ^= base[b];
      if (v === 0) $(`${x} は 0 になった。いまの部品だけで作れる数だった。`, Cells("数", data, { s: data.indexOf(x) }), $see(v, { s: range(4).map((k) => [4, k]) }));
    }
  }
  let out = 0;
  for (let b = 3; b >= 0; b--) out = Math.max(out, out ^ base[b]);
  $(`上の部品から順に、大きくなるなら xor する。最大は ${out}。`, Cells("数", data), $see(out, { d: range(4).map((k) => [4, k]) }));
  return out;
}

export const card: Card = {
  id: "xor-linear-basis",
  name: "xor の線形基底",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n × 桁数)",
  summary: "たくさんの数を、xor で作れる数の種類を変えずに、桁の数以下の「部品」へまとめる。",
  about: [
    "いくつか選んで xor した最大の値はいくつか。選び方は 2ⁿ 通りもある。xor は「桁ごとに 2 で割った余りの足し算」なので、連立方程式の掃き出し法がそのまま使える。何万個の数も、桁の数だけの部品に縮められ、質問にすぐ答えられるようになる。",
  ],
  steps: [
    "数の、いちばん上の桁を見る",
    "その桁の部品があれば xor して消し、次の桁へ進む",
    "なければ、その数を新しい部品にする。0 になったら、もう作れる数",
  ],
  traits: [
    "作れる数の種類: 部品が k 個なら 2ᵏ 通り",
    "最大の値: 上の桁の部品から順に、大きくなるなら xor する",
  ],
  legend: { c: "いまの数", p: "ぶつかった部品", d: "新しい部品", s: "0 になった" },
  input: () => [[12, 10, 6, 7, 3, 9]],
  main: maxXor,
  check: (out: int, data: int[]) => out === Math.max(...subsets(range(6)).map((s) => s.reduce((q, i) => q ^ data[i], 0))),
};
