import { $, Cells, Heat, range, type Card, type int } from "../kit.ts";

function fastCorners(img: int[][], gap: int): int[][] {
  const dy = [-3, -3, -2, -1, 0, 1, 2, 3, 3, 3, 2, 1, 0, -1, -2, -3];
  const dx = [0, 1, 2, 3, 3, 3, 2, 1, 0, -1, -2, -3, -3, -3, -2, -1];
  const h = img.length, w = img[0].length, out: int[][] = [];
  for (let y = 3; y < h - 3; y++) {
    for (let x = 3; x < w - 3; x++) {
      let run = 0, best = 0, last = 0;
      // 円を 2 周して、端をまたぐ並びも数える
      for (let k = 0; k < 32; k++) {
        const v = img[y + dy[k % 16]][x + dx[k % 16]] - img[y][x];
        const kind = v > gap ? 1 : v < -gap ? -1 : 0;
        run = kind !== 0 && kind === last ? run + 1 : kind !== 0 ? 1 : 0;
        last = kind;
        best = Math.max(best, run);
      }
      best = Math.min(best, 16);
      if (best >= 9) out.push([y, x]);
      const $k = (s: number) => range(16).filter((k) => (img[y + dy[k]][x + dx[k]] - img[y][x]) * s > gap).map((k) => [y + dy[k], x + dx[k]]);
      $(best >= 9 ? `(${y}, ${x}) は、暗い画素が ${best} 個も続く。角だ。` : `(${y}, ${x}) は、続くのが ${best} 個だけ。角ではない。`, Heat("画像と、調べる円", img, { c: best >= 9 ? [] : [[y, x]], d: best >= 9 ? [[y, x]] : [], p: $k(1), s: $k(-1) }, 0, 12), Cells("見つけた角", out.map((p) => `${p[0]},${p[1]}`)));
    }
  }
  return out;
}

export const card: Card = {
  id: "fast-corner-detection",
  name: "FAST コーナー検出",
  category: "コンピュータビジョン",
  sub: "エッジ・特徴検出",
  cost: "O(画素数)",
  summary: "まわりの円の上の 16 画素だけを調べ、角になっている点を素早く見つける。",
  about: [
    "動画の中で物を追いかけるには、目印になる角をすぐに見つけたい。ハリスの方法は正確だが、計算が重い。2006 年の FAST は、円の上で「明るい画素が 9 個以上続くか」だけを見る。角でない点は、数個見ただけで捨てられる。",
  ],
  steps: [
    "点のまわりに、半径 3 の円を考える(16 画素)",
    "中心よりはっきり明るい(暗い)画素が、続けて何個並ぶか数える",
    "9 個以上続けば角とみなす",
  ],
  traits: [
    "速さ: 名前のとおり、とても速い",
    "組み合わせ: ORB 特徴量の、最初の段に使われている",
  ],
  legend: { c: "調べている中心", p: "明るい画素", s: "暗い画素", d: "角" },
  input: () => [[[1, 1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 9, 9, 9, 9, 9, 9], [1, 1, 1, 9, 9, 9, 9, 9, 9], [1, 1, 1, 9, 9, 9, 9, 9, 9], [1, 1, 1, 9, 9, 9, 9, 9, 9], [1, 1, 1, 9, 9, 9, 9, 9, 9], [1, 1, 1, 9, 9, 9, 9, 9, 9]], 3],
  main: fastCorners,
  check: (out: int[][]) => out.some(([y, x]) => y === 3 && x === 3) && !out.some(([y, x]) => y === 5 && x === 5),
};
