import { $, Cells, fill, type Card, type int } from "../kit.ts";

function doubleHashing(a: int[], size: int): int[] {
  const table = fill(size, -1);
  for (const v of a) {
    let i = v % size;
    const step = 1 + (v % (size - 2));
    const $path: number[] = [];
    while (table[i] >= 0) {
      $path.push(i);
      i = (i + step) % size;
    }
    table[i] = v;
    $(`${v} は ${v % size} 番から、${step} つずつ飛ぶ。${$path.length ? `${$path.join("・")} 番が使われていて、${i} 番に入れた。` : "すぐに空いていた。"}`, Cells("表", table.map((x) => (x < 0 ? "" : x)), { c: $path, s: i }), { 飛ぶ幅: step });
  }
  return table;
}

export const card: Card = {
  id: "double-hashing",
  name: "二重ハッシュ法",
  category: "データ構造",
  sub: "確率的・キャッシュ構造",
  cost: "平均 O(1)",
  summary: "ずらす幅も値ごとに変えて、かたまりができないようにするハッシュ表。",
  about: [
    "線形探査は、同じ場所に当たった値がみな同じ道をたどるので、かたまりが育つ。2 つ目のハッシュ関数で「何個ずつ飛ぶか」を決めれば、同じ場所に当たっても、次に見る場所はばらばらになる。",
  ],
  steps: [
    "1 つ目のハッシュ関数で、始まりの場所を決める",
    "2 つ目のハッシュ関数で、飛ぶ幅を決める(0 にはしない)",
    "空きに当たるまで、その幅で飛ぶ",
  ],
  traits: [
    "条件: 飛ぶ幅と表の大きさが互いに素(大きさを素数にする)",
    "長所: かなり詰めても遅くなりにくい",
    "短所: 飛び飛びに読むので、メモリの読み方では線形探査に負ける",
  ],
  legend: { c: "調べた場所", s: "入れた場所" },
  input: () => [[18, 41, 22, 44, 59, 32, 31, 57], 13],
  main: doubleHashing,
  check: (out: int[], a: int[], size: int) => out.filter((v) => v >= 0).length === 8 && a.every((v) => { let i = v % size, n = 0; while (out[i] !== v && n++ < 13) i = (i + 1 + (v % 11)) % size; return out[i] === v; }),
};
