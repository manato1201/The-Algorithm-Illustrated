import { $, Cells, Table, grid, range, sortAsc, type Card, type int } from "../kit.ts";

function slot(v: int, row: int): int {
  return (v * (2 * row + 3) + row) % 5;
}
function sign(v: int, row: int): int {
  return Math.floor((v * (row + 5) + 2 * row) / 3) % 2 === 0 ? 1 : -1;
}
function countSketch(a: int[], ask: int, rows: int): int {
  const t = grid(rows, 5, 0);
  let $i = 0;
  for (const v of a) {
    const $hit: int[][] = [];
    for (let r = 0; r < rows; r++) {
      t[r][slot(v, r)] += sign(v, r);
      $hit.push([r, slot(v, r)]);
    }
    $(`${v} が来た。段ごとの符号は ${range(rows).map((r) => (sign(v, r) > 0 ? "+1" : "−1")).join("、")}。`, Cells("流れてくる値", a, { c: $i }), Table("数の表", t, { s: $hit }, range(rows).map((r) => `段${r}`)));
    $i++;
  }
  const guess: int[] = [];
  for (let r = 0; r < rows; r++) guess.push(t[r][slot(ask, r)] * sign(ask, r));
  $(`${ask} の場所の値に符号を掛けると ${guess.join("、")}。`, Table("数の表", t, { c: range(rows).map((r) => [r, slot(ask, r)]) }, range(rows).map((r) => `段${r}`)), Cells("段ごとの見積もり", guess));
  sortAsc(guess);
  const out = guess[Math.floor(rows / 2)];
  $(`並べ替えた真ん中の ${out} が答え。本当は ${a.filter((v) => v === ask).length} 回。`, Cells("段ごとの見積もり", guess, { d: Math.floor(rows / 2) }));
  return out;
}

export const card: Card = {
  id: "count-sketch",
  name: "Count Sketch",
  category: "データ構造",
  sub: "確率的・キャッシュ構造",
  cost: "O(段数)",
  summary: "符号付きの足し算で、ぶつかった分を打ち消し合わせて回数を見積もる。",
  about: [
    "Count-Min Sketch は、ほかの値とぶつかった分だけ必ず多めに出る。値ごとに +1 か −1 の符号を決めて足せば、ぶつかった分はプラスとマイナスで打ち消し合い、平均が 0 になる。段ごとの答えの真ん中を取れば、外れた値にも強い。2002 年の方法。",
  ],
  steps: [
    "段ごとに、場所を決めるハッシュ関数と、符号を決めるハッシュ関数を持つ",
    "値が来たら、その場所に符号を足す",
    "見積もりは「場所の値 × 符号」。段ごとの真ん中の値を取る",
  ],
  traits: [
    "Count-Min との違い: 多めに偏らず、上下にばらつく",
    "使いどころ: よく出る値の発見、機械学習の特徴量の圧縮",
  ],
  legend: { s: "足した場所", c: "見積もりに使った場所", d: "真ん中の値" },
  input: () => [[3, 7, 3, 1, 3, 7, 9, 3, 5, 3], 3, 3],
  main: countSketch,
  check: (out: int) => Math.abs(out - 5) <= 1,
};
