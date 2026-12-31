import { $, Plane, f, near, range, type Card, type float } from "../kit.ts";

function mercator(lat: float[]): float[] {
  const out: float[] = [];
  for (const a of lat) {
    const r = (a * Math.PI) / 180;
    out.push(Math.log(Math.tan(Math.PI / 4 + r / 2)));
    const $k = out.length - 1, $big = 1 / Math.cos(r);
    $(`緯度 ${a}° は、縦の ${f(out[$k])} に写る。ここでは横に ${f($big)} 倍に伸びるので、縦も同じだけ伸ばす。`, Plane("地球(横から見た、緯度の線)", { box: [-1.1, -1.1, 1.1, 1.1], circ: { i: [[0, 0, 1]] }, seg: { i: lat.slice(0, $k).map((v) => { const c = Math.cos((v * Math.PI) / 180), s = Math.sin((v * Math.PI) / 180); return [-c, s, c, s]; }), c: [[-Math.cos(r), Math.sin(r), Math.cos(r), Math.sin(r)]] } }), Plane("メルカトル図法の地図(北半分)", { box: [-1.6, -0.2, 1.6, 2.3], seg: { i: [...out.slice(0, $k).map((v) => [-1.57, v, 1.57, v]), ...range(7).map((i) => [-1.57 + i * 0.523, 0, -1.57 + i * 0.523, 2.2])], c: [[-1.57, out[$k], 1.57, out[$k]]] }, circ: { p: out.map((v, i) => [-1.3 + i * 0.52, v, 0.07 / Math.cos((lat[i] * Math.PI) / 180)]) } }), { 広さの倍率: f($big * $big) });
  }
  return out;
}

export const card: Card = {
  id: "mercator-projection",
  name: "メルカトル図法",
  category: "計算幾何",
  sub: "凸包・多角形",
  cost: "O(1)",
  summary: "丸い地球を、角度が正しいまま平らな地図に写す。同じ方位へ進み続ける道が、まっすぐな線になる。",
  about: [
    "1569 年、メルカトルは、船が羅針盤の向きを一定に保って進む道が直線になる地図を作った。緯度が高くなるほど横に引き伸ばされるので、縦も同じだけ伸ばせば角度が保たれる。式が分かったのは 30 年後で、いまのウェブの地図も、この図法で世界を四角いタイルに分けている。",
  ],
  steps: [
    "経度は、そのまま横の位置にする",
    "緯度 φ は、log(tan(45° + φ ÷ 2)) を縦の位置にする",
    "緯度が高いほど、1 / cos φ 倍に大きく見える",
  ],
  traits: [
    "正しい物: 角度と、小さな形",
    "正しくない物: 広さ。グリーンランドがアフリカほどに見える",
  ],
  legend: { c: "いま写した線", p: "同じ大きさの円", i: "ほかの線" },
  input: () => [[0, 15, 30, 45, 60, 75]],
  main: mercator,
  check: (out: float[]) => near(out[3], Math.log(1 + Math.SQRT2)) && out.every((v, i) => near(Math.atan(Math.sinh(v)) * 180 / Math.PI, i * 15)),
};
