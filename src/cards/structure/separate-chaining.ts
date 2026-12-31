import { $, Table, lists, range, type Card, type int, type CellMarks } from "../kit.ts";

function chaining(a: int[], size: int): int[][] {
  let table: int[][] = lists(size), count = 0;
  const $see = (m: CellMarks) => Table("場所ごとのリスト", table.map((b) => range(4).map((k) => b[k] ?? null)), m, range(table.length).map((i) => `${i}番`));
  for (const v of a) {
    if (count >= table.length) {
      const m = 2 * table.length, bigger: int[][] = lists(m);
      for (const b of table) {
        for (const x of b) bigger[x % m].push(x);
      }
      table = bigger;
      $(`詰まってきたので、場所を ${table.length} に増やして入れ直した。`, $see({ s: table.flatMap((b, i) => b.map((_, k) => [i, k])) }), { 値の数: count });
    }
    const h = v % table.length;
    table[h].push(v);
    count++;
    $(`${v} を ${table.length} で割った余りは ${h}。${table[h].length > 1 ? "先客の後ろにつなぐ。" : "空いているので入れる。"}`, $see({ c: [[h, table[h].length - 1]] }), { 値の数: count });
  }
  return table;
}

export const card: Card = {
  id: "separate-chaining",
  name: "チェイン法",
  category: "データ構造",
  sub: "確率的・キャッシュ構造",
  cost: "平均 O(1)",
  summary: "同じ場所に当たった値を、その場所のリストにつないでおくハッシュ表。",
  about: [
    "ハッシュ関数で場所を決めると、違う値が同じ場所に当たることがある。いちばん素直な解決が「そこに並べて置く」こと。1 か所に並ぶ数は、平均すると(値の数 ÷ 場所の数)なので、場所を十分に用意すれば一瞬で見つかる。",
  ],
  steps: [
    "値をハッシュ関数に入れて、場所を決める",
    "その場所のリストに同じ値がなければ、つなぐ",
    "詰まってきたら、場所を 2 倍にして全部入れ直す",
  ],
  traits: [
    "計算量: 平均 O(1)、全部同じ場所に当たると O(n)",
    "長所: 消すのが簡単で、詰まってもゆっくり遅くなる",
    "短所: リストをたどるので、メモリの読み方が飛び飛びになる",
  ],
  legend: { c: "入れた値", s: "入れ直した" },
  input: () => [[15, 11, 27, 8, 12, 4, 19, 23], 4],
  main: chaining,
  check: (out: int[][]) => out.length === 8 && out.every((b, i) => b.every((v) => v % 8 === i)) && out.flat().length === 8,
};
