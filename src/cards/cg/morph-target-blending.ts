import { $, Bars, Plane, eq, f, type Card, type int, type float } from "../kit.ts";

function blendShape(face: float[][], steps: int): float[][] {
  // 差は [どの点, 横, 縦]
  const smile = [[6, -0.6, 1.0], [7, -0.2, 0.0], [9, 0.2, 0.0], [10, 0.6, 1.0]];
  const wow = [[1, 0.0, 0.9], [4, 0.0, 0.9], [7, 0.0, -0.9], [8, 0.0, -1.1], [9, 0.0, -0.9]];
  let now: float[][] = [];
  for (let t = 0; t <= steps; t++) {
    const a = Math.min(1.0, (2 * t) / steps), b = Math.max(0.0, (2 * t) / steps - 1);
    now = [];
    for (const p of face) now.push([...p]);
    for (const [i, x, y] of smile) {
      now[Math.floor(i)][0] += a * x;
      now[Math.floor(i)][1] += a * y;
    }
    for (const [i, x, y] of wow) {
      now[Math.floor(i)][0] += b * x;
      now[Math.floor(i)][1] += b * y;
    }
    const $e = [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 6]];
    $(`笑いを ${f(a * 100, 0)}%、驚きを ${f(b * 100, 0)}% 足す。`, Plane("顔", { box: [-1, -1, 10, 9], circ: { i: [[4.5, 4, 5]] }, seg: { i: $e.map(([p, q]) => [...face[p], ...face[q]]), d: $e.map(([p, q]) => [...now[p], ...now[q]]) } }), Bars("割合(笑い、驚き)(%)", [Math.round(a * 100), Math.round(b * 100)], { c: 0, p: 1 }));
  }
  return now;
}

export const card: Card = {
  id: "morph-target-blending",
  name: "ブレンドシェイプ",
  category: "CG・3Dレンダリング",
  sub: "アニメーション",
  cost: "O(頂点の数 × 形の数)",
  summary: "「ふつうの顔との差」を表情ごとに持ち、割合を掛けて足すだけで、笑いながら驚く顔も作れるようにする。",
  about: [
    "顔は骨で動かしにくい。1972 年ごろ、パークは、いくつかの表情の形を作っておき、頂点の場所を混ぜて顔を動かした。差だけを持って足す形にすると、口と目を別々に動かせる。1988 年の短編から映画に使われ、いまも表情の作り方の中心にある。",
  ],
  steps: [
    "ふつうの顔と、表情ごとの差を用意する",
    "差に割合を掛けて、全部を足す",
    "時間に合わせて割合を動かす",
  ],
  traits: [
    "計算量: 動く頂点だけを持てば、ぐっと軽くなる",
    "注意: 差を足しすぎると、形が崩れる組もある",
  ],
  legend: { i: "ふつうの顔", d: "混ぜた顔", c: "口の割合", p: "目の割合" },
  model: "顔を 12 個の点(両目と口)で表します。",
  input: () => [[[1, 6], [2, 6.4], [3, 6], [6, 6], [7, 6.4], [8, 6], [2.5, 2], [3.7, 1.6], [4.5, 1.5], [5.3, 1.6], [6.5, 2], [4.5, 2.2]], 16],
  main: blendShape,
  check: (out: float[][], face: float[][]) => out.length === 12 && !eq(out, face),
};
