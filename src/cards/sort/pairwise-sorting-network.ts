import { $, Bars, eq, range, sorted, type Card, type int } from "../kit.ts";

function pairwiseSort(v: int[]): int[] {
  const n = v.length;
  let a = Math.floor(n / 2);
  // 組の大小をそろえる段
  let gap = 1;
  while (gap < n) {
    const $s: int[] = [], $c: int[] = [];
    for (let i = 0; i + gap < n; i++) {
      if (Math.floor(i / gap) % 2 === 0) {
        $c.push(i, i + gap);
        if (v[i] > v[i + gap]) $s.push(i, i + gap);
        if (v[i] > v[i + gap]) [v[i], v[i + gap]] = [v[i + gap], v[i]];
      }
    }
    $(`距離 ${gap} の組の大小をそろえた。`, Bars("配列", v, { c: $c, s: $s }));
    gap *= 2;
  }
  // 混ぜる段
  a = Math.floor(n / 4);
  let e = 1;
  while (a > 0) {
    let d = e;
    while (d > 0) {
      const $s: int[] = [], $c: int[] = [];
      for (let i = 0; i + (d + 1) * a - a < n; i++) {
        const j = i + d * a;
        if (Math.floor(i / a) % 2 === 1 && j < n) {
          $c.push(i, j);
          if (v[i] > v[j]) $s.push(i, j);
          if (v[i] > v[j]) [v[i], v[j]] = [v[j], v[i]];
        }
      }
      $(`距離 ${d * a} の組を比べて混ぜた。`, Bars("配列", v, { c: $c, s: $s }));
      d = Math.floor(d / 2);
    }
    a = Math.floor(a / 2);
    e = 2 * e + 1;
  }
  $("すべての段が済んだ。", Bars("配列", v, { d: range(n) }));
  return v;
}

export const card: Card = {
  id: "pairwise-sorting-network",
  name: "ペアワイズ整列ネットワーク",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(log² n) 段(並列)",
  summary: "まず隣どうしの組を作って大小をそろえ、組を整列してから組の中を混ぜる整列ネットワーク。",
  about: [
    "1992 年に Ian Parberry が発表した整列ネットワーク。比較の数と段の数はバッチャーの奇偶マージと同じだが、比べる順番が違う。最初の段で必ず隣どうしの大小が決まるので、ハードウェアの割り当てを変えやすい。",
  ],
  steps: [
    "隣どうし、2 つおき、4 つおき…と、離れた組の大小をそろえていく",
    "組の小さい方の列と大きい方の列が、それぞれ整列する",
    "小さい方と大きい方を、離れた距離を縮めながら比べて混ぜる",
  ],
  traits: [
    "比較の数: n=8 で 19 回。奇偶マージと同じ",
    "段の数: n=8 で 6 段",
    "制限: 長さは 2 のべき乗",
  ],
  input: () => [[6, 1, 8, 3, 7, 2, 5, 4]],
  main: pairwiseSort,
  check: (out: int[], v: int[]) => eq(out, sorted(v)),
};
