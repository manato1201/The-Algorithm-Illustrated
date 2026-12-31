import { $, Plane, eq, type Card, type int, type float, type Pt } from "../kit.ts";

function decompose(p: float[][], tri: int[][]): int[][] {
  const part: int[][] = [];
  for (const t of tri) part.push([t[0], t[1], t[2]]);

  const $see = (say: string, e: number[], kind: "c" | "s" | "d") => $(say, Plane("形と部品", { box: [-0.3, -0.3, 6.7, 6.3], poly: { [kind === "d" ? "d" : "i"]: part.map((r) => r.map((v) => p[v] as Pt)) }, seg: { [kind === "d" ? "c" : kind]: e.length ? [[...p[e[0]], ...p[e[1]]]] : [] }, text: p.map((q, i) => [q[0] + 0.1, q[1] + 0.12, `${i}`]) }), { 部品の数: part.length });
  $see("三角形に分けた形。", [], "d");
  let a = 0;
  while (a < part.length) {
    let joined = false;
    for (let b = a + 1; b < part.length; b++) {
      const u = part[a], w = part[b], n = u.length, m = w.length;
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < m; j++) {
          // u の i → i+1 が、w の j+1 → j と同じ線か
          if (joined || u[i] !== w[(j + 1) % m] || u[(i + 1) % n] !== w[j]) continue;
          const next: int[] = [];
          for (let k = 1; k <= n; k++) next.push(u[(i + k) % n]);
          for (let k = 2; k < m; k++) next.push(w[(j + k) % m]);
          let good = true;
          for (let k = 0; k < next.length; k++) {
            const x = p[next[k]], y = p[next[(k + 1) % next.length]], z = p[next[(k + 2) % next.length]];
            if ((y[0] - x[0]) * (z[1] - y[1]) - (y[1] - x[1]) * (z[0] - y[0]) < -1e-9) good = false;
          }
          const $e = [u[i], u[(i + 1) % n]];
          if (good) {
            $see(`線 ${$e.join("-")} を消しても、どの角もへこまない。`, $e, "c");
            part[a] = next;
            part.splice(b, 1);
            joined = true;
            $see(`2 つの部品を 1 つにまとめた。`, [], "d");
          } else $see(`線 ${$e.join("-")} を消すと、へこんだ角ができる。残す。`, $e, "s");
        }
      }
      if (joined) break;
    }
    if (!joined) a++;
  }
  return part;
}

export const card: Card = {
  id: "convex-decomposition-hertel-mehlhorn",
  name: "凸な部品への分割",
  category: "計算幾何",
  sub: "三角形分割・分割図",
  cost: "O(頂点の数)",
  summary: "三角形に分けた形から、消しても角がへこまない線だけを消していき、少ない凸の部品にまとめる。",
  about: [
    "物理の計算や道探しは、へこみのない形だと、とても簡単になる。最も少ない部品に分けるのは手間がかかるが、1983 年、ヘルテルとメールホルンは、三角形に分けてから余分な線を消すだけで、最も少ない数の 4 倍以内に必ず収まることを示した。実際には、ほぼ最良になることが多い。",
  ],
  steps: [
    "形を三角形に分ける",
    "内側の線を 1 本選ぶ",
    "線の両端で、合わせた角が 180° 以下なら消す",
    "そうでなければ残す",
  ],
  traits: [
    "保証: 部品の数は、最も少ない場合の 4 倍以下",
    "使い道: ナビメッシュ、当たり判定",
  ],
  legend: { c: "いま調べる線", s: "残す線", d: "まとめた部品" },
  input: () => [[[0, 0], [4, 0], [4, 2.4], [6.4, 2.4], [6.4, 6], [3, 6], [3, 4], [0, 4]], [[0, 1, 2], [0, 2, 6], [0, 6, 7], [2, 3, 4], [2, 4, 6], [4, 5, 6]]],
  main: decompose,
  check: (out: int[][]) => eq(out, [[0, 1, 2, 6, 7], [6, 2, 3, 4, 5]]),
};
