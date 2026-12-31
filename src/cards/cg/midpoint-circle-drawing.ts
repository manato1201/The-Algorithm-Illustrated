import { $, Table, range, type Card, type int } from "../kit.ts";

function circle(r: int): int[][] {
  const out: int[][] = [], $on = new Set<string>();
  let x = 0, y = r, d = 1 - r;
  while (x <= y) {
    out.push([x, y]);
    const $new = [[x, y], [y, x], [-x, y], [-y, x], [x, -y], [y, -x], [-x, -y], [-y, -x]].map(([a, b]) => [r - b, r + a]);
    $new.forEach((q) => $on.add(q.join(",")));
    $(`(${x}, ${y}) を打ち、8 方向へ写す。中点は円の${d < 0 ? "中なので、次は真横へ。" : "外なので、次は斜め下へ。"}`, Table("画素", range(2 * r + 1).map(() => range(2 * r + 1).map(() => "")), { c: [[r - y, r + x]], d: [...$on].map((q) => q.split(",").map(Number)).filter(([a, b]) => a !== r - y || b !== r + x) }), { "判定の値 d": d });
    if (d < 0) d += 2 * x + 3;
    else {
      d += 2 * (x - y) + 5;
      y--;
    }
    x++;
  }
  return out;
}

export const card: Card = {
  id: "midpoint-circle-drawing",
  name: "中点円描画法",
  category: "CG・3Dレンダリング",
  sub: "ジオメトリ処理",
  cost: "O(半径)",
  summary: "円の 8 分の 1 だけを足し算で描き、残りは鏡に映して、割り算も平方根も使わずに円を描く。",
  about: [
    "1960 年代の図形を描く機械では、掛け算も重かった。1977 年、ブレゼンハムは、線を描く方法を円に広げた。次の点が真横か斜め下かは、間の点が円の内か外かで決まり、その値は足し算だけで更新できる。円は 8 方向に同じ形なので、1 点の計算で 8 点が打てる。",
  ],
  steps: [
    "(0, r) から始める",
    "中点が円の外なら斜め下へ、中なら真横へ進む",
    "y が x より小さくなるまで続け、8 方向へ写す",
  ],
  traits: [
    "計算量: 進む回数は r の約 0.7 倍",
    "使うのは: 整数の足し算と比べることだけ",
  ],
  legend: { c: "いま計算した点", d: "写した点" },
  input: () => [8],
  main: circle,
  check: (out: int[][]) => out.every(([x, y]) => Math.abs(Math.hypot(x, y) - 8) < 0.8),
};
