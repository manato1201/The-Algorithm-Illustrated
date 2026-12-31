import { $, Plot, f, near, range, type Card, type int, type float } from "../kit.ts";

function steepest(a: int[][], b: int[], rounds: int): float[] {
  let x = -4.0, y = 2.2;
  const $path: [number, number][] = [[x, y]], $ring = (l: number) => range(49).map((k) => [2 + l * Math.cos((k * Math.PI) / 24), 1 + (l / Math.sqrt(6)) * Math.sin((k * Math.PI) / 24)] as [number, number]);
  $("だ円は、同じ高さの所を結んだ線。まん中が答え。", Plot("谷と、下った道", { line: { i: [1, 3, 5, 7].map($ring) }, pt: { c: [[x, y]], d: [[2, 1]] } }));
  for (let t = 0; t < rounds; t++) {
    const r = b[0] - a[0][0] * x - a[0][1] * y, s = b[1] - a[1][0] * x - a[1][1] * y;
    const step = (r * r + s * s) / (r * (a[0][0] * r + a[0][1] * s) + s * (a[1][0] * r + a[1][1] * s));
    x += step * r;
    y += step * s;
    $path.push([x, y]);
    $(`${t + 1} 回目。残差の向きへ ${f(step, 3)} 倍だけ進む。前の向きとは直角になる。`, Plot("谷と、下った道", { line: { i: [1, 3, 5, 7].map($ring), p: [$path] }, pt: { c: [[x, y]], d: [[2, 1]] } }), { 残差の大きさ: f(Math.hypot(b[0] - x * a[0][0], b[1] - y * a[1][1]), 4) });
  }
  return [x, y];
}

export const card: Card = {
  id: "steepest-descent-linear",
  name: "最急降下法(連立方程式)",
  category: "数値計算",
  sub: "線形代数計算",
  cost: "1 回が O(n²)",
  summary: "連立方程式を「谷底を探す問題」に変え、残りのずれの向きへちょうどよい距離だけ下る。",
  about: [
    "対称で正の行列なら、連立方程式の答えは、おわんの形をした関数の底と同じ場所になる。いまのずれ(残差)がそのまま下る向きになり、どこまで進むかも式で決まる。ただ細長い谷ではじぐざぐに進むので、共役勾配法が生まれた。",
  ],
  steps: [
    "残差 r = b − Ax を求める",
    "r の向きに、いちばん低くなる距離 (r·r) ÷ (r·Ar) だけ進む",
    "残差が小さくなるまでくり返す",
  ],
  traits: [
    "弱点: 谷が細長いと、直角に曲がりながら少しずつしか進まない",
    "改良: 前の向きと重ならないようにするのが共役勾配法",
  ],
  legend: { c: "いまの場所", p: "通った道", d: "答え" },
  input: () => [[[1, 0], [0, 6]], [2, 6], 18],
  main: steepest,
  check: (out: float[]) => near(out[0], 2, 0.05) && near(out[1], 1, 0.05),
};
