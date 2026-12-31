import { $, Cells, Table, eq, fill, range, type Card, type int } from "../kit.ts";

function knapsackCipher(easy: int[], m: int, w: int, bits: int[]): int[] {
  const open: int[] = [];
  for (const x of easy) open.push((x * w) % m);
  $(`秘密の列に ${w} を掛け、${m} で割った余りを公開する。`, Table("鍵", [easy, open], undefined, ["秘密の列", "公開の列"]), Cells("送るビット", bits));
  let sent = 0;
  for (let i = 0; i < bits.length; i++) {
    if (bits[i] === 1) sent += open[i];
  }
  $(`ビットが 1 の場所を足すと ${sent}。これを送る。`, Table("鍵", [easy, open], { c: bits.map((b, i) => (b ? [1, i] : [-1, -1])) }, ["秘密の列", "公開の列"]), { 暗号文: sent });
  let inv = 1;
  while ((inv * w) % m !== 1) inv++;
  let rest = (sent * inv) % m;
  $(`${w} の逆数 ${inv} を掛けると、解きやすい和 ${rest} に戻る。`, Table("鍵", [easy, open], undefined, ["秘密の列", "公開の列"]), { 残り: rest });
  const out = fill(easy.length, 0);
  for (let i = easy.length - 1; i >= 0; i--) {
    const fits = easy[i] <= rest;
    if (fits) {
      out[i] = 1;
      rest -= easy[i];
    }
    $(`${easy[i]} は残りから${fits ? "引けるので、ビットは 1" : "引けないので、ビットは 0"}。`, Table("鍵", [easy, open], { c: [[0, i]], d: range(easy.length).filter((k) => k > i && out[k]).map((k) => [0, k]) }, ["秘密の列", "公開の列"]), Cells("戻したビット", out, { d: range(out.length).filter((k) => out[k]) }), { 残り: rest });
  }
  return out;
}

export const card: Card = {
  id: "merkle-hellman-knapsack",
  name: "ナップサック暗号",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(n)",
  summary: "解きやすいナップサック問題を、掛け算で難しく見せかけた公開鍵暗号。",
  about: [
    "1978 年、RSA と同じころに作られた公開鍵暗号。前の数の合計より大きい数が並ぶ列なら、部分和は大きい順に引くだけで解ける。それを掛け算と余りで隠した。しかし 1984 年に隠し方が見破られ、「難しい問題を使えば安全」とは限らない教訓になった。",
  ],
  steps: [
    "超増加列(それまでの合計より大きい数の列)を秘密にする",
    "w を掛けて m で割った余りの列を公開する",
    "送る人は、ビットが 1 の場所の数を足す",
    "受け取る人は w の逆数を掛け、大きい順に引いて解く",
  ],
  traits: [
    "解読: 格子の短いベクトルを探す方法で、1984 年に破られた",
    "教訓: 一般には難しい問題でも、作り方の跡が弱点になる",
  ],
  legend: { c: "足した数", d: "1 と分かったビット" },
  input: () => [[2, 7, 11, 21, 42], 97, 31, [1, 0, 1, 1, 0]],
  main: knapsackCipher,
  check: (out: int[], _easy: int[], _m: int, _w: int, bits: int[]) => eq(out, bits),
};
