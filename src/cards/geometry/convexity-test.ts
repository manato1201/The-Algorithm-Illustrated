import { $, Plane, eq, type Card, type int } from "../kit.ts";

function dents(p: int[][]): int[] {
  const n = p.length, out: int[] = [];
  const $ok: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n];
    const v = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (v < 0) out.push(i);
    if (v >= 0) $ok.push(i);
    $(`${i} 番の角の外積は ${v}。${v < 0 ? "右に曲がるので、へこんでいる。" : "左に曲がる。"}`, Plane("多角形", { poly: { i: [p] }, line: { c: [[a, b, c]] }, pt: { d: $ok.map((k) => p[k]), s: out.map((k) => p[k]), i: p.filter((_, k) => k > i) } }), { へこみの数: out.length });
  }
  return out;
}

export const card: Card = {
  id: "convexity-test",
  name: "凸多角形の判定",
  category: "計算幾何",
  sub: "凸包・多角形",
  cost: "O(n)",
  summary: "多角形にへこみがあるかを、角を順に曲がりながら調べる。",
  about: [
    "凸な多角形なら、辺に沿って歩くとき、いつも同じ向きに曲がる。1 か所でも逆に曲がれば、そこがへこんでいる。当たり判定などの速い方法は凸な形だけに使えるので、先に確かめておく。",
  ],
  steps: [
    "続いた 3 つの頂点の外積を順に計算する",
    "符号が全部同じなら凸",
    "違う符号が出たら、その頂点でへこんでいる",
  ],
  traits: [
    "計算量: 頂点の数だけ",
    "注意: 星形のように自分と交わる形は、別に確かめる",
  ],
  legend: { c: "調べている角", d: "左に曲がる", s: "へこんでいる" },
  input: () => [[[1, 1], [7, 0], [10, 4], [6, 5], [8, 9], [2, 8]]],
  main: dents,
  check: (out: int[]) => eq(out, [3]),
};
