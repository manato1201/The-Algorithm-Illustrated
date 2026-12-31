import { $, Plane, f, type Card, type int, type float } from "../kit.ts";

function billboard(at: int[][], steps: int): float[] {
  let worst: float[] = [];
  for (let t = 0; t <= steps; t++) {
    const a = (Math.PI * 2 * t) / steps;
    const ex = 5 + 4.6 * Math.cos(a), ey = 5 + 4.6 * Math.sin(a);
    worst = [];
    const $s: number[][] = [];
    for (const [x, y] of at) {
      const d = Math.hypot(ex - x, ey - y);
      const fx = (ex - x) / d, fy = (ey - y) / d;
      // 横の向きは、目への向きを 90 度回したもの
      const rx = -fy, ry = fx;
      worst.push(rx * fx + ry * fy);
      $s.push([x - rx * 0.8, y - ry * 0.8, x + rx * 0.8, y + ry * 0.8]);
    }
    $("目が動くたびに、4 枚の板がこちらへ正面を向ける。", Plane("真上から見た図", { box: [0, 0, 10, 10], seg: { c: $s, i: at.map((q) => [...q, ex, ey]) }, pt: { p: [[ex, ey]] } }), { 目の向き: `${f((a * 180) / Math.PI, 0)} 度` });
  }
  return worst;
}

export const card: Card = {
  id: "billboard-orientation",
  name: "ビルボード(いつもこちらを向く板)",
  category: "CG・3Dレンダリング",
  sub: "可視性・最適化",
  cost: "1 枚が O(1)",
  summary: "目の向きに合わせて板を回し、1 枚の絵だけで、遠くの木や煙を立体のように見せる。",
  about: [
    "木を 1 本、葉まで作ると何万枚もの面になる。遠くにあれば、絵を貼った板で十分だ。ただし、横から見ると薄い板だとばれるので、いつも正面を向かせる。1990 年代初めの射撃ゲームの敵は、すべてこの板だった。いまも、煙・火花・遠くの森で使われ続けている。",
  ],
  steps: [
    "板から目への向きを求める",
    "その向きに垂直な横の向きを作る",
    "中心 ± 横の向き × 幅の半分 を、板の両端にする",
  ],
  traits: [
    "木の場合: 縦の軸は立てたまま、横だけ回す",
    "弱点: 真上から見ると、薄さがばれる",
  ],
  legend: { c: "板", p: "目", i: "板から目への線" },
  input: () => [[[2, 6], [5, 7], [8, 6], [5, 4]], 14],
  main: billboard,
  check: (out: float[]) => out.every((v) => Math.abs(v) < 1e-9),
};
