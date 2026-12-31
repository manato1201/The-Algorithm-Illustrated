import { $, Tree, eq, type Card, type int, type bool, type Marks } from "../kit.ts";

function isMinLevel(i: int): bool {
  let v = i + 1, level = 0;
  while (v > 1) {
    v = Math.floor(v / 2);
    level++;
  }
  return level % 2 === 0;
}
function minMaxHeap(a: int[]): int[] {
  const h: int[] = [];
  const $see = (m: Marks) => Tree("ヒープ(上から 小・大・小・大 の段)", h.map((_, i) => (i ? Math.floor((i - 1) / 2) : -1)), m, { names: h });
  for (const v of a) {
    h.push(v);
    let i = h.length - 1;
    $(`${v} を最後の場所に置く。${isMinLevel(i) ? "小さい方" : "大きい方"}の段。`, $see({ c: i }));
    let low = isMinLevel(i);
    if (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (low ? h[i] > h[p] : h[i] < h[p]) {
        [h[i], h[p]] = [h[p], h[i]];
        $(`親の ${h[i]} と、段の決まりに合うように入れ替えた。`, $see({ s: [i, p] }));
        i = p;
        low = !low;
      }
    }
    while (i > 2) {
      const g = Math.floor((Math.floor((i - 1) / 2) - 1) / 2);
      const up = low ? h[i] < h[g] : h[i] > h[g];
      if (!up) break;
      [h[i], h[g]] = [h[g], h[i]];
      $(`2 段上の ${h[i]} と入れ替えた。`, $see({ s: [i, g] }));
      i = g;
    }
  }
  const top = h[2] > h[1] ? 2 : 1;
  $(`最小は根の ${h[0]}、最大はその子の大きい方の ${h[top]}。`, $see({ d: [0, top] }));
  return [h[0], h[top]];
}

export const card: Card = {
  id: "min-max-heap",
  name: "両端ヒープ",
  category: "データ構造",
  sub: "木構造",
  cost: "最小も最大も O(1)",
  summary: "段ごとに「小さい方の段」「大きい方の段」を交互にして、最小と最大の両方をすぐ取れるヒープ。",
  about: [
    "ふつうのヒープは、最小か最大の片方しかすぐに分からない。偶数の段は子孫のどれよりも小さく、奇数の段はどれよりも大きい、と決めておけば、根が最小、その子の大きい方が最大になる。1986 年に考えられた。",
  ],
  steps: [
    "最後の場所に値を置く",
    "親と比べ、段の決まりに反していれば入れ替える",
    "そのあとは、2 段上の「祖父」とだけ比べて上がる",
  ],
  traits: [
    "計算量: 追加・取り出しが O(log n)、最小と最大を見るのは O(1)",
    "使いどころ: 上限つきの優先度付きキュー(いっぱいなら最大を捨てる)",
  ],
  legend: { c: "追加した値", s: "入れ替えた", d: "最小と最大" },
  input: () => [[8, 71, 41, 31, 10, 11, 16, 46, 5]],
  main: minMaxHeap,
  check: (out: int[], a: int[]) => eq(out, [Math.min(...a), Math.max(...a)]),
};
