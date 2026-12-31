import { $, Plane, f, near, range, type Card, type int, type float } from "../kit.ts";

function homography(corner: int[][], n: int): float[][] {
  // 単位の正方形 (0,0)(1,0)(1,1)(0,1) を、4 すみへ移す式を求める
  const [x0, y0] = corner[0], [x1, y1] = corner[1], [x2, y2] = corner[2], [x3, y3] = corner[3];
  const ax = x1 - x2, ay = y1 - y2, bx = x3 - x2, by = y3 - y2, cx = x0 - x1 + x2 - x3, cy = y0 - y1 + y2 - y3;
  const det = ax * by - bx * ay;
  const g = (cx * by - bx * cy) / det, h = (ax * cy - cx * ay) / det;
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
  $(`4 すみから、変換の式の係数が決まった。割り算の部分は ${f(g, 3)} と ${f(h, 3)}。`, Plane("撮った画像", { box: [0, 0, 8, 8], poly: { p: [corner] } }), Plane("直した画像", { box: [-0.1, -0.1, 1.1, 1.1], poly: { i: [[[0, 0], [1, 0], [1, 1], [0, 1]]] } }));
  const out: float[][] = [];
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), v = j / (n - 1), w = g * u + h * v + 1;
      out.push([(a * u + b * v + x0) / w, (d * u + e * v + y0) / w]);
    }
    $(`直した画像の ${j + 1} 行目の点は、撮った画像ではここに当たる。`, Plane("撮った画像", { box: [0, 0, 8, 8], poly: { p: [corner] }, pt: { i: out.slice(0, -n), c: out.slice(-n) } }), Plane("直した画像", { box: [-0.1, -0.1, 1.1, 1.1], poly: { i: [[[0, 0], [1, 0], [1, 1], [0, 1]]] }, pt: { i: out.slice(0, -n).map((_, k) => [(k % n) / (n - 1), Math.floor(k / n) / (n - 1)]), d: range(n).map((i) => [i / (n - 1), j / (n - 1)]) } }));
  }
  return out;
}

export const card: Card = {
  id: "perspective-homography",
  name: "射影変換(台形補正)",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(出力の画素数)",
  summary: "斜めから撮った四角形の 4 すみだけから変換の式を求め、正面から見た形に直す。",
  about: [
    "斜めから撮った書類は台形にゆがむ。平行だった線がすぼまるので、回転や拡大だけでは直せない。遠くほど小さくなる割り算を含んだ式なら、4 すみの対応を決めるだけで、すべての点の行き先が 1 通りに定まる。書類を撮るアプリはこれを使う。",
  ],
  steps: [
    "4 すみの対応から、8 つの未知数の連立方程式を作る",
    "方程式を解いて、変換の式を求める",
    "直した画像の画素ごとに、もとの画像のどこを見るかを計算する",
  ],
  traits: [
    "自由度: 8。だから 4 点(1 点で 2 つの式)で決まる",
    "使いどころ: 書類の補正、床の広告、パノラマ写真",
  ],
  legend: { p: "斜めに撮った四角", c: "調べている点", d: "直した場所" },
  input: () => [[[1, 1], [7, 2], [6, 7], [2, 5]], 5],
  main: homography,
  check: (out: float[][]) => near(out[0][0], 1) && near(out[0][1], 1) && near(out[24][0], 6) && near(out[24][1], 7) && near(out[4][0], 7) && near(out[4][1], 2),
};
