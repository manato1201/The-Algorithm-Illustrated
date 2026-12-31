import { $, Plane, f, range, sortBy, type Card, type int } from "../kit.ts";

function shelfPack(size: int[][], width: int): int[] {
  const order = range(size.length);
  sortBy(order, (i) => -size[i][1]);
  let x = 0, y = 0, high = 0, used = 0;
  const $box: number[][][] = [], $line: number[][] = [], $tx: [number, number, string][] = [];
  for (const i of order) {
    const [w, h] = size[i];
    const wrap = x + w > width;
    if (wrap) {
      x = 0;
      y += high;
      high = 0;
      $line.push([0, y, width, y]);
    }
    const $r = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    $tx.push([x + w / 2 - 0.15, y + h / 2 - 0.15, String(i)]);
    x += w;
    high = Math.max(high, h);
    used += w * h;
    $(`${w} × ${h} の絵 ${i} を${wrap ? "置くには幅が足りない。新しい棚を作る。" : "いまの棚に置く。"}`, Plane("1 枚の大きな絵", { box: [0, 0, 10, 10], poly: { d: [...$box], c: [$r] }, seg: { i: [...$line, [10, 0, 10, 10], [0, 0, 0, 10]] }, text: [...$tx] }), { 高さ: y + high, "使った割合": `${f((used * 100) / (width * (y + high)), 0)}%` });
    $box.push($r);
  }
  return [y + high, used];
}

export const card: Card = {
  id: "shelf-packing-texture-atlas",
  name: "棚詰めによるテクスチャアトラス",
  category: "CG・3Dレンダリング",
  sub: "可視性・最適化",
  cost: "O(n log n)",
  summary: "小さな絵を高い順に並べ、棚に左から並べていっぱいになったら次の棚を作り、1 枚の大きな絵にまとめる。",
  about: [
    "絵を切り替えるたびに、描画の回路は少し止まる。文字や小さな絵を 1 枚にまとめておけば、切り替えずに何百個も描ける。高い順に並べてから詰めると、棚の上のすき間が小さくなる。1980 年に、必要な高さが最適の 1.7 倍と少しに収まることが証明された。",
  ],
  steps: [
    "絵を、高い順に並べる",
    "いまの棚の右に入れば置く",
    "入らなければ、上に新しい棚を作る",
  ],
  traits: [
    "むだ: 棚の上にすき間が残る",
    "よりよく詰めるには: 空いた四角を覚える方法、輪郭を覚える方法",
  ],
  legend: { c: "いま置いた絵", d: "置いた絵", i: "棚の境" },
  input: () => [[[3, 2], [2, 4], [4, 3], [2, 2], [3, 4], [1, 3], [5, 2], [2, 1], [3, 3]], 10],
  main: shelfPack,
  check: (out: int[]) => out[0] === 9,
};
