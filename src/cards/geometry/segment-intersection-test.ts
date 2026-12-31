import { $, Plane, eq, type Card, type int, type bool } from "../kit.ts";

function cross(ax: int, ay: int, bx: int, by: int, cx: int, cy: int): int {
  const v = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  return v > 0 ? 1 : v < 0 ? -1 : 0;
}
function onSegment(ax: int, ay: int, bx: int, by: int, x: int, y: int): bool {
  return Math.min(ax, bx) <= x && x <= Math.max(ax, bx) && Math.min(ay, by) <= y && y <= Math.max(ay, by);
}
function segmentsCross(list: int[][]): bool[] {
  const out: bool[] = [];
  for (const q of list) {
    const c1 = cross(q[0], q[1], q[2], q[3], q[4], q[5]), c2 = cross(q[0], q[1], q[2], q[3], q[6], q[7]);
    const c3 = cross(q[4], q[5], q[6], q[7], q[0], q[1]), c4 = cross(q[4], q[5], q[6], q[7], q[2], q[3]);
    $(`AB から見た C と D の向きは ${c1} と ${c2}、CD から見た A と B の向きは ${c3} と ${c4}。`, Plane("2 本の線分", { box: [0, 0, 8, 7], seg: { p: [[q[0], q[1], q[2], q[3]]], c: [[q[4], q[5], q[6], q[7]]] }, text: [[q[0], q[1] + 0.3, "A"], [q[2], q[3] + 0.3, "B"], [q[4], q[5] + 0.3, "C"], [q[6], q[7] + 0.3, "D"]] }));
    let hit = c1 * c2 < 0 && c3 * c4 < 0;
    if (c1 === 0 && onSegment(q[0], q[1], q[2], q[3], q[4], q[5])) hit = true;
    if (c2 === 0 && onSegment(q[0], q[1], q[2], q[3], q[6], q[7])) hit = true;
    if (c3 === 0 && onSegment(q[4], q[5], q[6], q[7], q[0], q[1])) hit = true;
    if (c4 === 0 && onSegment(q[4], q[5], q[6], q[7], q[2], q[3])) hit = true;
    out.push(hit);
    $(hit ? "互いに相手をまたぐか、触れているので、交わる。" : "片方がまたいでいないので、交わらない。", Plane("2 本の線分", { box: [0, 0, 8, 7], seg: { [hit ? "d" : "s"]: [[q[0], q[1], q[2], q[3]], [q[4], q[5], q[6], q[7]]] } }));
  }
  return out;
}

export const card: Card = {
  id: "segment-intersection-test",
  name: "線分の交差判定",
  category: "計算幾何",
  sub: "凸包・多角形",
  cost: "O(1)",
  summary: "2 本の線分が交わるかを、向きの判定 4 回で決める。",
  about: [
    "直線の式を立てて交点を求めると、縦の線で割り算ができなくなる。「相手の線分の両端が、自分の線の反対側にある」ことを互いに確かめれば、割り算も場合分けもほとんどいらない。",
  ],
  steps: [
    "線分 AB から見た C と D の向きを調べる",
    "線分 CD から見た A と B の向きを調べる",
    "どちらも反対側なら交わる。0 があるときは、線分の上かどうかを確かめる",
  ],
  traits: [
    "計算量: 外積 4 回",
    "忘れやすい場合: 端が触れる、一直線に重なる",
  ],
  legend: { d: "交わる", s: "交わらない" },
  input: () => [[[0, 0, 6, 6, 1, 5, 6, 1], [0, 2, 4, 3, 5, 0, 7, 6], [1, 1, 5, 5, 3, 3, 7, 2], [0, 0, 3, 3, 4, 4, 7, 7], [0, 5, 6, 5, 2, 1, 4, 4]]],
  main: segmentsCross,
  check: (out: bool[]) => eq(out, [true, false, true, false, false]),
};
