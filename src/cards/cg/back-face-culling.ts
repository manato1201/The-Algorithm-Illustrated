import { $, Plane, f, range, sum, type Card, type int, type float } from "../kit.ts";

function cull(n: int, eye: float[]): int[] {
  const out: int[] = [], p: float[][] = [];
  for (let i = 0; i < n; i++) p.push([4 + 2.6 * Math.cos((2 * Math.PI * i) / n), 4 + 2.6 * Math.sin((2 * Math.PI * i) / n)]);
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n];
    // 反時計回りの辺の、外向きの向き
    const nx = b[1] - a[1], ny = a[0] - b[0];
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const dot = nx * (mx - eye[0]) + ny * (my - eye[1]);
    out.push(dot < 0 ? 1 : 0);
    const $s = (v: number) => range(i + 1).filter((k) => out[k] === v && k !== i).map((k) => [...p[k], ...p[(k + 1) % n]]);
    $(`面 ${i} の向きと、目からの向きの内積は ${f(dot)}。${dot < 0 ? "目の方を向いているので描く。" : "裏を向いているので捨てる。"}`, Plane("物を真上から見た図", { box: [0, 0, 9.5, 8], seg: { i: range(i + 1, n).map((k) => [...p[k], ...p[(k + 1) % n]]), d: $s(1), s: $s(0), c: [[...a, ...b], [mx, my, mx + nx * 0.6, my + ny * 0.6]], p: [[...eye, mx, my]] }, pt: { p: [eye] }, text: [[eye[0] + 0.2, eye[1] + 0.4, "目"]] }), { 描く面: sum(out) });
  }
  return out;
}

export const card: Card = {
  id: "back-face-culling",
  name: "背面カリング",
  category: "CG・3Dレンダリング",
  sub: "可視性・最適化",
  cost: "1 面が O(1)",
  summary: "面の向きと見る向きの内積で、裏を向いた面を見分けて捨て、描く三角形をおよそ半分にする。",
  about: [
    "箱を見るとき、6 面のうち見えるのは多くて 3 面だけ。閉じた形なら、裏を向いた面は必ず表の面に隠れている。頂点の並びが時計回りか反時計回りかを調べるだけで分かるので、描く前に半分ほど捨てられる。1960 年代の線画の時代から使われる、いちばん安い節約。",
  ],
  steps: [
    "面の頂点から、外向きの向き n を求める",
    "目から面への矢印 v との内積を計算する",
    "n・v が 0 以上なら裏向き。描かない",
  ],
  traits: [
    "効果: 閉じた形なら、描く面はおよそ半分",
    "注意: 葉や布のように、裏も見える物には使わない",
  ],
  legend: { c: "調べている面", d: "表(描く)", s: "裏(捨てる)", p: "目" },
  input: () => [10, [8.5, 6]],
  main: cull,
  check: (out: int[]) => sum(out) > 2 && sum(out) < 6,
};
