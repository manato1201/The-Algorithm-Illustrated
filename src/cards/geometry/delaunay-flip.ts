import { $, Plane, type Card, type int, type bool } from "../kit.ts";

function inCircle(a: int[], b: int[], c: int[], q: int[]): bool {
  const ax = a[0] - q[0], ay = a[1] - q[1], bx = b[0] - q[0], by = b[1] - q[1], cx = c[0] - q[0], cy = c[1] - q[1];
  const aw = ax * ax + ay * ay, bw = bx * bx + by * by, cw = cx * cx + cy * cy;
  return ax * (by * cw - bw * cy) - ay * (bx * cw - bw * cx) + aw * (bx * cy - by * cx) > 0;
}
function flipAll(p: int[][], tri: int[][]): int[][] {
  let again = true;
  const $see = (e: number[], m: string) => Plane("三角形分割", { poly: { [m === "d" ? "d" : "i"]: tri.map((t) => t.map((v) => p[v])) }, seg: e.length && m !== "d" ? { [m]: [[p[e[0]][0], p[e[0]][1], p[e[1]][0], p[e[1]][1]]] } : {}, pt: { i: p } });
  $("適当に分けた三角形。細長いものがまざっている。", $see([], "i"));
  while (again) {
    again = false;
    for (let i = 0; i < tri.length && !again; i++) {
      for (let j = 0; j < tri.length && !again; j++) {
        if (i === j) continue;
        for (let k = 0; k < 3; k++) {
          const a = tri[i][k], b = tri[i][(k + 1) % 3], c = tri[i][(k + 2) % 3];
          let d = -1;
          for (let q = 0; q < 3; q++) {
            if (tri[j][q] === b && tri[j][(q + 1) % 3] === a) d = tri[j][(q + 2) % 3];
          }
          if (d < 0 || !inCircle(p[a], p[b], p[c], p[d])) continue;
          $(`対角線 ${a}−${b}: 三角形の外接円の中に、点 ${d} が入っている。`, $see([a, b], "c"));
          tri[i] = [a, d, c];
          tri[j] = [d, b, c];
          again = true;
          $(`対角線を ${c}−${d} に入れ替えた。`, $see([c, d], "s"));
          break;
        }
      }
    }
  }
  $("どの外接円の中にも、ほかの点がない。ドロネー三角形分割になった。", $see([], "d"));
  return tri;
}

export const card: Card = {
  id: "delaunay-flip",
  name: "辺の交換によるドロネー化",
  category: "計算幾何",
  sub: "三角形分割・分割図",
  cost: "O(n²)",
  summary: "となり合う三角形の対角線を入れ替えながら、細長い三角形をなくしていく。",
  about: [
    "どんな三角形分割から始めても、「外接円の中に、向かいの点が入っていたら対角線を入れ替える」をくり返すと、必ずドロネー三角形分割にたどり着く。入れ替えるたびに最小の角が大きくなるので、いつか終わる。ローソンが 1977 年に示した。",
  ],
  steps: [
    "となり合う 2 つの三角形が作る四角形を見る",
    "一方の外接円の中に、もう一方の頂点が入っていれば、対角線を入れ替える",
    "入れ替える所がなくなるまで続ける",
  ],
  traits: [
    "計算量: 最悪 O(n²)、ふつうはずっと少ない",
    "長所: 点を足した後の直しにも使える",
    "3 次元: 同じ方法では止まってしまうことがある",
  ],
  legend: { c: "調べている対角線", s: "入れ替えた対角線", d: "できあがり" },
  input: () => [[[0, 4], [3, 1], [8, 0], [10, 5], [5, 5], [6, 9], [2, 8]], [[0, 1, 6], [1, 4, 6], [1, 2, 4], [2, 3, 5], [2, 5, 4], [4, 5, 6]]],
  main: flipAll,
  check: (out: int[][], p: int[][]) => out.length === 6 && out.every(([a, b, c]) => p.every((q, i) => { if (i === a || i === b || i === c) return true; const m = [a, b, c].map((v) => [p[v][0] - q[0], p[v][1] - q[1]]), w = m.map(([x, y]) => x * x + y * y); return m[0][0] * (m[1][1] * w[2] - w[1] * m[2][1]) - m[0][1] * (m[1][0] * w[2] - w[1] * m[2][0]) + w[0] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]) <= 0; })),
};
