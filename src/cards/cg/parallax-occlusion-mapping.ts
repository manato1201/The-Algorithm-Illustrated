import { $, Plane, f, type Card, type int, type float } from "../kit.ts";

function parallax(height: int[], start: float, top: int, slope: float): float {
  let x = start, y = top + 0.0;
  const step = 0.45, $w = [[x, y]];
  const $see = (m: { [k: string]: number[][] }) => Plane("高さの絵の断面(線は視線)", { box: [0, -0.3, 13, 7], line: { i: [height.flatMap((h, k) => [[k, h], [k + 1, h]])], p: [$w.map((q) => [...q])] }, pt: m, seg: { i: [[0, top, 13, top]] } });
  $("視線が、面の高さから中へ入る。", $see({ c: [[x, y]] }), { 歩数: 0 });
  x += 2.0;
  y -= 0.6;
  $w.push([x, y]);
  while (y > 0) {
    const h = height[Math.floor(x)];
    if (h >= y) break;
    const $x = x, $y = y;
    x += step;
    y -= step / slope * 0.5;
    $w.push([x, y]);
    $(height[Math.floor(x)] >= y ? `高さ ${height[Math.floor(x)]} が、視線の高さ ${f(y)} を超えた。ここでぶつかる。` : `(${f($x, 1)}, ${f($y, 1)}) は、まだ空中。もう 1 歩進む。`, $see({ c: [[x, y]] }), { 歩数: $w.length - 1 });
  }
  $(`横へ ${f(x - start)} ずれた場所の色を使う。くぼみの底が、手前の壁に隠れて見える。`, $see({ d: [[x, y]] }), { 歩数: $w.length - 1 });
  return x;
}

export const card: Card = {
  id: "parallax-occlusion-mapping",
  name: "視差遮蔽マッピング",
  category: "CG・3Dレンダリング",
  sub: "ライティング・シェーディング",
  cost: "1 点が O(歩数)",
  summary: "視線を高さの絵の中で少しずつ進め、最初にぶつかる所の色を使って、平らな面に本物の奥行きを見せる。",
  about: [
    "法線マップは陰影だけなので、斜めから見ると、くぼみが平らだとばれてしまう。2001 年、金子たちは、見る向きに合わせて絵をずらす方法を示した。のちに、視線を細かく進めて最初に当たる所を探す形になり、石の壁やれんがの出っ張りが、手前の物を隠すように見えるようになった。",
  ],
  steps: [
    "視線が面に入る点から始める",
    "少しずつ奥へ進み、その場所の高さと比べる",
    "高さより下に入ったら、直前との間を混ぜて交点を決める",
  ],
  traits: [
    "計算量: 斜めほど歩数を増やす",
    "弱点: 面の輪郭は平らなまま",
  ],
  legend: { i: "高さの絵", c: "いまの視線の点", p: "進んだ点", d: "見つけた交点" },
  input: () => [[5, 5, 5, 1, 1, 1, 1, 4, 4, 4, 1, 1, 5, 5], 1.2, 5, 1.1],
  main: parallax,
  check: (out: float) => out > 6 && out < 8,
};
