import { $, Bars, Cells, Table, eq, range, sortBy, sum, type Card, type int } from "../kit.ts";

function graphical(all: int[][]): int[] {
  const out: int[] = [];
  for (const deg of all) {
    const d: int[] = [];
    for (const v of deg) d.push(v);
    sortBy(d, (v) => -v);
    let ok = sum(d) % 2 === 0;
    for (let k = 1; k <= d.length; k++) {
      if (!ok) break;
      let need = 0, room = k * (k - 1);
      for (let i = 0; i < d.length; i++) {
        if (i < k) need += d[i];
        else room += Math.min(d[i], k);
      }
      if (need > room) ok = false;
      $(`上から ${k} 人に必要な手は ${need} 本。使えるのは ${k * (k - 1)} + ${room - k * (k - 1)} = ${room} 本。${need > room ? "足りない。あり得ない。" : "足りる。"}`, Bars("友だちの数(大きい順)", d, { c: range(k), p: range(d.length).filter((i) => i >= k) }), Table("判定", [["必要な手", need], ["使える手", room]], { [need > room ? "s" : "d"]: [[1, 1]] }), Cells("これまでの答え", out.map((v) => (v ? "ある" : "ない"))));
    }
    out.push(ok ? 1 : 0);
  }
  return out;
}

export const card: Card = {
  id: "erdos-gallai-theorem",
  name: "エルデシュ・ガライの判定",
  category: "グラフ",
  sub: "連結性・順序",
  cost: "O(点 log 点)",
  summary: "「それぞれの人の友だちの数」の表だけを見て、そんなつながり方が本当にあり得るかを、不等式で判定する。",
  about: [
    "5 人の友だちの数が 4, 4, 4, 1, 1 だと言われたら、本当にあり得るだろうか。1960 年、エルデシュとガライは、大きい順に k 人を見て「その k 人どうしで使える分と、残りの人が出せる分」で足りるかを調べれば、必ず正しく分かることを証明した。実際に図を作らずに済む。",
  ],
  steps: [
    "合計が奇数なら、あり得ない",
    "大きい順に並べる",
    "上から k 人の合計 ≤ k(k − 1) + 残りの人ごとの min(数, k) の合計 を、全部の k で調べる",
  ],
  traits: [
    "意味: 左は必要な手の数、右は用意できる手の数",
    "図も作りたいとき: ハベル・ハキミの方法を使う",
  ],
  legend: { c: "上から k 人", p: "残りの人", s: "足りない", d: "足りている" },
  input: () => [[[3, 3, 2, 2, 2], [4, 4, 4, 1, 1], [5, 5, 4, 3, 2, 2, 1]]],
  main: graphical,
  check: (out: int[]) => eq(out, [1, 0, 1]),
};
