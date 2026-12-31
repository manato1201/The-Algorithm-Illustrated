import { $, Plane, f, near, type Card, type int, type float } from "../kit.ts";

function triangulate(cam: int[], angle: int[][]): float[] {
  const all: float[][] = [];
  for (const g of angle) {
    // 向きを単位ベクトルにして、2 本の線の交点を求める
    const a = (g[0] * Math.PI) / 180, b = (g[1] * Math.PI) / 180;
    const ux = Math.cos(a), uy = Math.sin(a), vx = Math.cos(b), vy = Math.sin(b);
    const t = ((cam[1] - cam[0]) * vy) / (ux * vy - uy * vx);
    all.push([cam[0] + t * ux, t * uy]);
    $(`左は ${g[0]} 度、右は ${g[1]} 度の向きに見えた。線の交わる所は (${f(cam[0] + t * ux)}, ${f(t * uy)})。`, Plane("上から見た図", { box: [-1, -0.5, 7, 6], seg: { p: [[cam[0], 0, cam[0] + 6.5 * ux, 6.5 * uy], [cam[1], 0, cam[1] + 6.5 * vx, 6.5 * vy]] }, pt: { p: cam.map((x) => [x, 0]), i: all.slice(0, -1), c: [all.at(-1)!] }, text: [[cam[0], 0, "左のカメラ"], [cam[1], 0, "右のカメラ"]] }));
  }
  let x = 0.0, y = 0.0;
  for (const p of all) {
    x += p[0] / all.length;
    y += p[1] / all.length;
  }
  $(`何度か測って平均すると、(${f(x)}, ${f(y)})。奥行きの方が、ばらつきが大きい。`, Plane("上から見た図", { box: [-1, -0.5, 7, 6], pt: { p: cam.map((u) => [u, 0]), i: all, d: [[x, y]] }, text: [[cam[0], 0, "左のカメラ"], [cam[1], 0, "右のカメラ"]] }), { 横: f(x), 奥行き: f(y) });
  return [x, y];
}

export const card: Card = {
  id: "triangulation-two-view",
  name: "2 台のカメラからの三角測量",
  category: "コンピュータビジョン",
  sub: "ロバスト推定",
  cost: "O(1)",
  summary: "2 台のカメラから見えた向きの線を引き、いちばん近づく所を物の位置とする。",
  about: [
    "地図作りでは、2 か所から山の向きを測って位置を求めてきた。カメラでも同じだが、測った向きにはわずかな誤差があり、2 本の線はぴったりとは交わらない。そこで、線どうしが最も近づく点の真ん中を、位置の見積もりとする。",
  ],
  steps: [
    "それぞれのカメラから、見えた向きへ線を引く",
    "2 本の線が最も近づく場所を、連立方程式で求める",
    "その真ん中を、物の位置とする",
  ],
  traits: [
    "誤差: カメラが近すぎると、奥行きの誤差が大きくなる",
    "使いどころ: 写真からの立体復元、距離を測るカメラ",
  ],
  legend: { p: "カメラから見えた向き", c: "求めた位置", d: "平均の位置" },
  input: () => [[0, 6], [[53, 124], [54, 126], [52, 125], [53, 126], [54, 124]]],
  main: triangulate,
  check: (out: float[]) => near(out[0], 3, 0.25) && near(out[1], 4.05, 0.25),
};
