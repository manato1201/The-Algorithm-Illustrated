import { $, Plane, fill, range, sortBy, type Card, type int, type float, type Pt } from "../kit.ts";

function concave(p: float[][], k: int): int[] {
  const n = p.length, used = fill(n, 0);
  let first = 0;
  for (let i = 1; i < n; i++) {
    if (p[i][1] < p[first][1]) first = i;
  }
  const out = [first];
  used[first] = 1;
  let at = first, dx = 1.0, dy = 0.0;
  for (let step = 0; step < n; step++) {
    if (step === 3) used[first] = 0;
    const near = range(n);
    sortBy(near, (i) => Math.hypot(p[i][0] - p[at][0], p[i][1] - p[at][1]));
    const pick: int[] = [], turn: float[] = [];
    for (const i of near) {
      if (used[i] === 1 || i === at || pick.length === k) continue;
      pick.push(i);
      // 進む向きから見た角度(右いっぱい = 小さい)
      const vx = p[i][0] - p[at][0], vy = p[i][1] - p[at][1];
      turn.push(Math.atan2(dx * vy - dy * vx, dx * vx + dy * vy));
    }
    const order = range(pick.length);
    sortBy(order, (i) => turn[i]);
    let next = -1;
    for (const o of order) {
      const q = pick[o];
      let hit = false;
      for (let e = 0; e + 2 < out.length; e++) {
        const a = p[out[e]], b = p[out[e + 1]], c = p[at], d = p[q];
        if (out[e] === q) continue;
        const s1 = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), s2 = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
        const s3 = (d[0] - c[0]) * (a[1] - c[1]) - (d[1] - c[1]) * (a[0] - c[0]), s4 = (d[0] - c[0]) * (b[1] - c[1]) - (d[1] - c[1]) * (b[0] - c[0]);
        if (s1 * s2 < 0 && s3 * s4 < 0) hit = true;
      }
      if (!hit) {
        next = q;
        break;
      }
    }
    if (next < 0) break;
    $(`点 ${at} の近くの ${pick.length} 個から、いちばん右に曲がれる ${next} を選ぶ。${next === first ? "始めの点に戻った。" : ""}`, Plane("点と囲み", { box: [0, 0, 7.6, 7.4], line: { d: [out.map((i) => p[i] as Pt)] }, seg: { c: [[...p[at], ...p[next]]] }, pt: { i: p.filter((_, i) => i !== at && !pick.includes(i)) as Pt[], p: pick.map((i) => p[i] as Pt), c: [p[at] as Pt] }, text: p.map((q, i) => [q[0] + 0.1, q[1] + 0.1, `${i}`]) }), { 囲みの点: out.length });
    dx = p[next][0] - p[at][0];
    dy = p[next][1] - p[at][1];
    if (next === first) break;
    out.push(next);
    used[next] = 1;
    at = next;
  }
  return out;
}

export const card: Card = {
  id: "concave-hull-k-nearest",
  name: "へこみのある囲み(k 近傍法)",
  category: "計算幾何",
  sub: "凸包・多角形",
  cost: "O(点² )",
  summary: "近くの k 個の中から、いちばん右に曲がれる点を選んで進み、点の集まりをへこみに沿って囲む。",
  about: [
    "輪ゴムをかけたような凸包では、L 字に散らばった点の、何もない所まで囲んでしまう。2007 年、モレイラとサントスは、プレゼントを包むように囲む方法で、相手を近くの k 個だけに限れば、へこみに沿って囲めることを示した。地図の上で、鳥の群れや町の広がりを表すときに使われる。",
  ],
  steps: [
    "いちばん下の点から始める",
    "いまの点の近くの k 個を集める",
    "前の向きから見て、いちばん右に曲がる点を選ぶ",
    "囲みが自分と交わらない物だけを使う",
    "始めの点に戻ったら終わり",
  ],
  traits: [
    "k が小さい: 細かくへこむ。小さすぎると途中で失敗する",
    "k が大きい: 凸包に近づく",
  ],
  legend: { c: "いまの点", p: "近くの k 個", d: "できた囲み", i: "ほかの点" },
  input: () => [[[1, 1], [2.2, 0.8], [3.6, 1.1], [5, 0.7], [6.4, 1], [6.8, 2.2], [5.6, 2.4], [4.2, 2.6], [2.9, 2.8], [2.7, 4], [2.8, 5.4], [2.4, 6.6], [1.2, 6.8], [0.8, 5.4], [0.9, 4], [0.7, 2.5], [1.8, 2], [1.8, 4.6], [3.4, 1.9], [5.2, 1.6]], 4],
  main: concave,
  check: (out: int[]) => out.length > 12 && !out.includes(17) && !out.includes(19),
};
