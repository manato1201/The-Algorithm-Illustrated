import { $, Plane, eq, type Card, type int } from "../kit.ts";

function orientation(a: int[], b: int[], pts: int[][]): int[] {
  const out: int[] = [];
  const $m: string[] = [];
  for (const c of pts) {
    const v = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    out.push(v > 0 ? 1 : v < 0 ? -1 : 0);
    $m.push(v > 0 ? "d" : v < 0 ? "s" : "c");
    $(`外積は ${v}。${v > 0 ? "正なので左回り" : v < 0 ? "負なので右回り" : "0 なので一直線"}。`, Plane("点と三角形", { box: [0, 0, 12, 10], seg: { p: [[a[0], a[1], b[0], b[1]]], i: [[b[0], b[1], c[0], c[1]]] }, pt: { p: [a, b], i: pts.slice($m.length), d: pts.filter((_, i) => $m[i] === "d"), s: pts.filter((_, i) => $m[i] === "s"), c: pts.filter((_, i) => $m[i] === "c") }, text: [[a[0] - 0.7, a[1] - 0.2, "a"], [b[0] + 0.3, b[1] - 0.8, "b"]] }), { 外積: v });
  }
  return out;
}

export const card: Card = {
  id: "orientation-test",
  name: "向きの判定",
  category: "計算幾何",
  sub: "凸包・多角形",
  cost: "O(1)",
  summary: "3 つの点が左回りか、右回りか、一直線かを、外積の符号だけで見分ける。",
  about: [
    "計算幾何のほとんどの方法は、この小さな判定の積み重ねでできている。角度を求めると割り算や三角関数の誤差が入るが、外積なら掛け算と引き算だけで、整数なら誤差もない。",
  ],
  steps: [
    "2 つの辺のベクトル b − a と c − a を作る",
    "外積 (bx−ax)(cy−ay) − (by−ay)(cx−ax) を計算する",
    "正なら左回り、負なら右回り、0 なら一直線",
  ],
  traits: [
    "値の意味: 3 点の三角形の面積の 2 倍(符号つき)",
    "使いどころ: 凸包、線分の交差、点の内外",
    "注意: 小数では、0 に近いときの扱いを決めておく",
  ],
  legend: { p: "点 a と b", d: "左回り", s: "右回り", c: "一直線" },
  input: () => [[1, 1], [6, 4], [[2, 6], [7, 1], [11, 7], [4, 0], [8, 9]]],
  main: orientation,
  check: (out: int[], a: int[], b: int[], pts: int[][]) => eq(out, pts.map((c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])))),
};
