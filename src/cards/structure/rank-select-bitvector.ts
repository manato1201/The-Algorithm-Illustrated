import { $, Cells, eq, range, sum, type Card, type int } from "../kit.ts";

function rankSelect(bits: int[], block: int, asks: int[], k: int): int[] {
  const table: int[] = [], out: int[] = [];
  let ones = 0;
  for (let i = 0; i < bits.length; i++) {
    if (i % block === 0) table.push(ones);
    ones += bits[i];
  }
  $(`${block} 個ずつに区切り、始まりまでの 1 の数を書いた。`, Cells("ビット", bits), Cells("区切りの表", table));
  for (const i of asks) {
    const q = Math.floor(i / block);
    let r = table[q];
    $(`rank(${i}): ${q} 番の区切りまでに ${r} 個。`, Cells("ビット", bits, { p: range(q * block) }), Cells("区切りの表", table, { p: q }), { 個数: r });
    for (let j = q * block; j < i; j++) r += bits[j];
    out.push(r);
    $(`区切りの中を足して ${r} 個。`, Cells("ビット", bits, { p: range(q * block), c: range(i).filter((j) => j >= q * block) }), { 個数: r });
  }
  let b = table.length - 1;
  while (table[b] >= k) b--;
  let at = b * block, seen = table[b];
  $(`select(${k}): ${k} 個目の 1 は、${b} 番の区切りの中にある。`, Cells("ビット", bits, { c: range(block).map((j) => b * block + j) }), Cells("区切りの表", table, { p: b }), { 個数: seen });
  while (true) {
    seen += bits[at];
    if (seen === k) break;
    at++;
  }
  out.push(at);
  $(`区切りの中を数えて、${at} 番で ${k} 個目になった。`, Cells("ビット", bits, { d: at }), { 個数: seen });
  return out;
}

export const card: Card = {
  id: "rank-select-bitvector",
  name: "簡潔ビットベクトル",
  category: "データ構造",
  sub: "確率的・キャッシュ構造",
  cost: "O(1)",
  summary: "ビットの列に少しだけ表を足して、「ここまでに 1 はいくつ」をすぐに答える。",
  about: [
    "何十億もの木や文字列を、できるだけ小さく持ちたい。印のビットだけを並べ、区切りごとの合計を小さな表に書いておけば、途中までの 1 の数がすぐ分かる。これだけで木の親や子までたどれる、簡潔データ構造の土台。",
  ],
  steps: [
    "ビットの列を、同じ長さの区切りに分ける",
    "区切りの始まりまでの 1 の数を表に書く",
    "rank(i) = 区切りの表 + 区切りの中で i より前の 1 の数",
    "select(k) は、表を二分探索してから区切りの中を探す",
  ],
  traits: [
    "場所: もとのビット数 + 数 %",
    "区切りの中: CPU の「1 を数える命令」で一瞬",
  ],
  legend: { p: "区切りの表", c: "区切りの中で数えた 1", d: "答えの場所" },
  input: () => [[1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0], 4, [6, 13], 8],
  main: rankSelect,
  check: (out: int[], bits: int[]) => eq(out, [sum(bits.slice(0, 6)), sum(bits.slice(0, 13)), bits.map((b, i) => [b, i]).filter((x) => x[0])[7][1]]),
};
