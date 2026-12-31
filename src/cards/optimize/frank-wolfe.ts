import { $, Plane, f, type Card, type int, type float } from "../kit.ts";

function frankWolfe(corner: int[][], goal: int[], rounds: int): float[] {
  let x = corner[0][0] + 0.0, y = corner[0][1] + 0.0;
  const $path: number[][] = [[x, y]];
  for (let k = 0; k < rounds; k++) {
    const gx = 2 * (x - goal[0]), gy = 2 * (y - goal[1]);
    let at = 0;
    for (let i = 1; i < corner.length; i++) {
      if (gx * corner[i][0] + gy * corner[i][1] < gx * corner[at][0] + gy * corner[at][1]) at = i;
    }
    $(`勾配の向きにいちばん低い角は ${at} 番。${k === 0 ? "そこまで進む。" : `${f((200 / (k + 2)), 0)}% だけ近づく。`}`, Plane("範囲と道", { poly: { i: [corner] }, line: { p: [$path] }, seg: { s: [[x, y, corner[at][0], corner[at][1]]] }, pt: { c: [[x, y]], s: [corner[at]], d: [goal] }, text: [[goal[0] + 0.2, goal[1] + 0.2, "目標"]] }), { 目標までの距離: f(Math.hypot(x - goal[0], y - goal[1]), 2) });
    const t = 2 / (k + 2);
    x += t * (corner[at][0] - x);
    y += t * (corner[at][1] - y);
    $path.push([x, y]);
  }
  $("範囲の中で、目標にいちばん近い所の近くまで来た。", Plane("範囲と道", { poly: { i: [corner] }, line: { p: [$path] }, pt: { c: [[x, y]], d: [goal] } }), { 目標までの距離: f(Math.hypot(x - goal[0], y - goal[1]), 2) });
  return [x, y];
}

export const card: Card = {
  id: "frank-wolfe",
  name: "フランク・ウルフ法",
  category: "最適化・確率的手法",
  sub: "厳密最適化",
  cost: "O(1/ε)",
  summary: "範囲の外に出てから戻す代わりに、いつも範囲の角へ向かって少し進む。",
  about: [
    "決められた範囲の中で最小を探すとき、勾配で進むと外へはみ出し、戻す計算が難しいことがある。「いまの傾きで、いちばん低い角」を探してそちらへ少し進めば、はみ出すことがない。1956 年の方法で、大きな問題で見直されている。",
  ],
  steps: [
    "いまの場所の勾配を求める",
    "勾配の向きにいちばん低い、範囲の角を選ぶ",
    "その角へ向かって、2/(k + 2) の割合だけ進む",
  ],
  traits: [
    "長所: 戻す計算(射影)がいらない。答えが少しの角の混ぜ合わせになる",
    "弱点: 最後の詰めが遅い",
  ],
  legend: { c: "いまの場所", s: "向かう角", p: "通った道", d: "本当の最小" },
  input: () => [[[0, 0], [8, 0], [9, 5], [4, 8], [0, 6]], [7, 7], 12],
  main: frankWolfe,
  check: (out: float[]) => Math.hypot(out[0] - 6.4706, out[1] - 6.1176) < 0.8,
};
