import { $, Table, chars, range, type Card, type int } from "../kit.ts";

function singleNumber(data: int[]): int {
  let out = 0;
  const $cnt = ["", "", "", ""], $bits = () => data.map((v) => chars(v.toString(2).padStart(4, "0")));
  for (let b = 0; b < 4; b++) {
    let ones = 0;
    for (const v of data) ones += (v >> b) & 1;
    const r = ones % 3;
    $cnt[3 - b] = `${ones}→${r}`;
    out += r << b;
    $(`下から ${b + 1} 桁目に 1 は ${ones} 個。3 で割った余りは ${r}。`, Table("2 進数で書いた数", [...$bits(), $cnt], { c: range(data.length).map((i) => [i, 3 - b]), d: [[data.length, 3 - b]] }, [...data.map(String), "1 の数"]), { 組み立てた数: out });
  }
  $(`余りを並べると ${out}。これが 1 個だけの数。`, Table("2 進数で書いた数", [...$bits(), $cnt], { d: range(data.length).filter((i) => data[i] === out).flatMap((i) => range(4).map((k) => [i, k])) }, [...data.map(String), "1 の数"]), { 組み立てた数: out });
  return out;
}

export const card: Card = {
  id: "single-number-bit-count",
  name: "1 つだけ違う数(桁ごとの数え上げ)",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n × 桁数)",
  summary: "3 個ずつある中で 1 個だけの数を、2 進数の桁ごとに 1 を数え、3 で割った余りから組み立てる。",
  about: [
    "2 個ずつなら、全部の xor を取ると組が消えて 1 個だけが残る。3 個ずつではこの手が使えない。しかし桁ごとに 1 の数を数えると、3 個組の分は必ず 3 の倍数になる。余りだけを集めれば、1 個だけの数がそのまま現れる。",
  ],
  steps: [
    "2 進数の桁ごとに、1 の数を数える",
    "3 で割った余りを取る",
    "余りを桁に並べると、1 個だけの数になる",
  ],
  traits: [
    "計算量: O(n × 桁数)。場所はほとんど使わない",
    "一般に: k 個ずつなら、k で割った余りを使う",
  ],
  legend: { c: "数えている桁", d: "残った桁" },
  input: () => [[5, 9, 5, 12, 9, 9, 5]],
  main: singleNumber,
  check: (out: int) => out === 12,
};
