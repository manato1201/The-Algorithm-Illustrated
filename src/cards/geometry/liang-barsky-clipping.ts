import { $, Lanes, Plane, f, near, type Card, type int, type float } from "../kit.ts";

function clip(s: int[], w: int[]): float[] {
  const dx = s[2] - s[0], dy = s[3] - s[1];
  let lo = 0.0, hi = 1.0;
  const p: int[] = [-dx, dx, -dy, dy], q: int[] = [s[0] - w[0], w[2] - s[0], s[1] - w[1], w[3] - s[1]];
  const $at = (t: number) => [s[0] + t * dx, s[1] + t * dy], $edge = [[w[0], w[1], w[0], w[3]], [w[2], w[1], w[2], w[3]], [w[0], w[1], w[2], w[1]], [w[0], w[3], w[2], w[3]]];
  $("線分の始まりを t = 0、終わりを t = 1 とする。", Plane("窓と線分", { box: [-3, -1, 13, 10], poly: { i: [[[w[0], w[1]], [w[2], w[1]], [w[2], w[3]], [w[0], w[3]]]] }, seg: { d: [s as [number, number, number, number]] } }), Lanes("残っている t の範囲(100 分の 1)", [["t", [[0, 100, "", "d"]]]]));
  for (let k = 0; k < 4; k++) {
    if (p[k] === 0 && q[k] < 0) return [];
    if (p[k] < 0) lo = Math.max(lo, q[k] / p[k]);
    if (p[k] > 0) hi = Math.min(hi, q[k] / p[k]);
    if (lo > hi) return [];
    $(`${["左", "右", "下", "上"][k]}の辺。${p[k] < 0 ? `ここから入るので t は ${f(q[k] / p[k], 2)} 以上` : `ここから出るので t は ${f(q[k] / p[k], 2)} 以下`}。`, Plane("窓と線分", { box: [-3, -1, 13, 10], poly: { i: [[[w[0], w[1]], [w[2], w[1]], [w[2], w[3]], [w[0], w[3]]]] }, seg: { i: [s as [number, number, number, number]], c: [$edge[k] as [number, number, number, number]], d: [[...$at(lo), ...$at(hi)] as [number, number, number, number]] } }), Lanes("残っている t の範囲(100 分の 1)", [["t", [[lo * 100, hi * 100, "", "d"]]]]));
  }
  return [s[0] + lo * dx, s[1] + lo * dy, s[0] + hi * dx, s[1] + hi * dy];
}

export const card: Card = {
  id: "liang-barsky-clipping",
  name: "リャン・バースキー法",
  category: "計算幾何",
  sub: "分割統治・走査",
  cost: "O(1)",
  summary: "線分を長方形の窓で切り取るとき、交点を計算する前に残る範囲を絞り込む。",
  about: [
    "線分を「始点から t の割合だけ進んだ点」と見れば、4 つの辺ごとに「t がいくつ以上・以下なら窓の中か」が決まる。その範囲を狭めていくだけなので、いらない交点を計算しない。1984 年に示され、コーエン・サザランド法より割り算が少ない。",
  ],
  steps: [
    "線分を t = 0〜1 で表す",
    "窓の 4 辺ごとに、入る t(下限)か出る t(上限)を求めて範囲を狭める",
    "下限が上限を超えたら、線分は窓の外",
  ],
  traits: [
    "計算量: 割り算は多くて 4 回",
    "考え方: 図形の問題を、1 つの数の範囲の問題に変える",
    "3 次元の箱: 光線と箱の当たり判定(スラブ法)も同じ",
  ],
  legend: { c: "いま比べている辺", d: "残った部分" },
  input: () => [[-2, 1, 12, 9], [0, 0, 10, 7]],
  main: clip,
  check: (out: float[]) => near(out[0], 0) && near(out[1], 1 + 2 * 8 / 14) && near(out[3], 7) && near(out[2], -2 + 14 * 6 / 8),
};
