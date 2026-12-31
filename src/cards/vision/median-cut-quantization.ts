import { $, INF, Plane, maxOf, minOf, near, range, sortBy, sum, type Card, type int, type float } from "../kit.ts";

function medianCut(color: int[][], want: int): float[][] {
  const boxes: int[][][] = [color];
  const $box = (b: number[][]) => { const x = b.map((p) => p[0]), y = b.map((p) => p[1]); return [[minOf(x) - 0.3, minOf(y) - 0.3], [maxOf(x) + 0.3, minOf(y) - 0.3], [maxOf(x) + 0.3, maxOf(y) + 0.3], [minOf(x) - 0.3, maxOf(y) + 0.3]]; };
  $("色を点で表す(横: 赤、縦: 緑)。全部を 1 つの箱に入れた。", Plane("色の集まり", { box: [0, 0, 10, 10], pt: { i: color }, poly: { c: [$box(color)] } }));
  while (boxes.length < want) {
    let pick = 0, axis = 0, wide = -1;
    for (let k = 0; k < boxes.length; k++) {
      for (let d = 0; d < 2; d++) {
        let lo = INF, hi = -INF;
        for (const p of boxes[k]) {
          lo = Math.min(lo, p[d]);
          hi = Math.max(hi, p[d]);
        }
        if (hi - lo > wide) {
          wide = hi - lo;
          pick = k;
          axis = d;
        }
      }
    }
    const b = [...boxes[pick]];
    sortBy(b, (p) => p[axis]);
    const half = Math.floor(b.length / 2);
    $(`いちばん広いのは${axis ? "縦" : "横"}に ${wide} の箱。ここを切る。`, Plane("色の集まり", { box: [0, 0, 10, 10], pt: { i: color }, poly: { p: boxes.filter((_, k) => k !== pick).map($box), c: [$box(b)] } }), { 箱の数: boxes.length });
    boxes[pick] = b.slice(0, half);
    boxes.push(b.slice(half, b.length));
    $(`画素が ${half} 個と ${b.length - half} 個になるように分けた。`, Plane("色の集まり", { box: [0, 0, 10, 10], pt: { i: color }, poly: { p: boxes.filter((_, k) => k !== pick && k !== boxes.length - 1).map($box), c: [$box(boxes[pick]), $box(boxes.at(-1)!)] } }), { 箱の数: boxes.length });
  }
  const out: float[][] = [];
  for (const b of boxes) {
    let x = 0, y = 0;
    for (const p of b) {
      x += p[0];
      y += p[1];
    }
    out.push([x / b.length, y / b.length]);
  }
  $(`それぞれの箱の平均が、代表の ${want} 色になる。`, Plane("色の集まり", { box: [0, 0, 10, 10], pt: { i: color, d: out }, poly: { p: boxes.map($box) } }));
  return out;
}

export const card: Card = {
  id: "median-cut-quantization",
  name: "メディアンカット法",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(n log n)",
  summary: "使われている色の集まりを、いちばん広がった向きで半分ずつに分け、少ない色で画像を表す。",
  about: [
    "昔の画面は、同時に 256 色しか出せなかった。よく使う色を細かく、使わない色を粗く選びたい。1980 年にヘクバートは、色を点と見て箱に入れ、画素の数が半分になるように切っていく方法を考えた。GIF 画像の色選びに長く使われた。",
  ],
  steps: [
    "すべての色を 1 つの箱に入れる",
    "いちばん広がっている向きに並べ、真ん中で箱を 2 つに切る",
    "箱が必要な数になったら、それぞれの平均を代表の色にする",
  ],
  traits: [
    "計算量: 並べ替えが中心",
    "長所: どの代表の色も、同じくらいの数の画素を受け持つ",
  ],
  legend: { c: "切った箱", p: "ほかの箱", d: "代表の色" },
  input: () => [[[1, 1], [2, 2], [1, 3], [2, 1], [8, 2], [9, 3], [8, 8], [9, 9], [7, 9], [8, 7], [2, 8], [3, 9]], 4],
  main: medianCut,
  check: (out: float[][]) => out.length === 4 && near(sum(out.map((p) => p[0])), sum(range(4).map((k) => out[k][0]))),
};
