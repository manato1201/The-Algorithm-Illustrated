import { $, Table, chars, range, type Card, type int } from "../kit.ts";

function grayCode(bits: int): int[] {
  const out = [0];
  for (let b = 0; b < bits; b++) {
    const n = out.length;
    for (let i = n - 1; i >= 0; i--) out.push(out[i] + (1 << b));
    $(`いまの ${n} 個を逆順に写し、${b + 1} 桁目に 1 を付ける。`, Table("並び(縦に 1 つずつ)", out.map((v) => chars(v.toString(2).padStart(bits, "0"))), { p: range(n, 2 * n).map((i) => [i, bits - 1 - b]), d: range(n).map((i) => [i, bits - 1]) }, range(out.length).map(String)));
  }
  for (let $i = 1; $i < out.length; $i += 3) $(`${$i - 1} 番目から ${$i} 番目へは、1 桁しか変わらない。`, Table("並び(縦に 1 つずつ)", out.map((v) => chars(v.toString(2).padStart(bits, "0"))), { c: [[$i, bits - 1 - Math.log2(out[$i] ^ out[$i - 1])]] }, range(out.length).map(String)));
  return out;
}

export const card: Card = {
  id: "gray-code",
  name: "グレイコード",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(2^n)",
  summary: "となりとの違いがいつも 1 桁だけになるように、2 進数を並べ替える。",
  about: [
    "歯車の角度を 2 進数の目印で読むとき、3(011)から 4(100)へ変わる瞬間に 3 桁が同時に変わり、読み間違いが起こる。1 桁ずつしか変わらない並びなら安全だ。1947 年、ベル研究所のグレイが特許を出した。全部の組み合わせを少しの変更で調べたいときにも使う。",
  ],
  steps: [
    "1 桁の並び 0, 1 から始める",
    "いまの並びを逆順にして写し、写した方の先頭に 1 を付ける",
    "桁の数だけくり返す",
  ],
  traits: [
    "式: i 番目は i xor (i ÷ 2)",
    "応用: 部分集合を 1 つずつ出し入れして調べる、ハノイの塔",
  ],
  legend: { c: "変わった桁", p: "逆順に写した分", d: "もとの並び" },
  input: () => [4],
  main: grayCode,
  check: (out: int[]) => out.every((v, i) => v === (i ^ (i >> 1))) && out.length === 16,
};
