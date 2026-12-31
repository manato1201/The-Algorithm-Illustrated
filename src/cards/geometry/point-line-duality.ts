import { $, Plane, eq, f, type Card, type int, type float, type Pt } from "../kit.ts";

function duality(p: float[][]): int[] {
  const n = p.length;
  const $a = (q: number[]): Pt[] => [[-2, -2 * q[0] - q[1]], [2, 2 * q[0] - q[1]]], $see = (say: string, k: number, d: number[], x: Pt[]) => $(say, Plane("元の点", { box: [-2, -2.4, 2, 2.4], line: { d: d.length ? [[[-2, 0], [2, 2]]] : [] }, pt: { i: p.filter((_, i) => i !== k && !d.includes(i)) as Pt[], c: k >= 0 ? [p[k] as Pt] : [], d: d.map((i) => p[i] as Pt) } }), Plane("替えた後の直線", { box: [-2, -3.6, 2, 3.6], line: { i: p.filter((_, i) => (k < 0 || i < k) && !d.includes(i)).map($a), c: k >= 0 ? [$a(p[k])] : [], d: d.map((i) => $a(p[i])) }, pt: { d: x } }));
  for (let $k = 0; $k < n; $k++) $see(`点 (${p[$k][0]}, ${p[$k][1]}) は、直線 y = ${p[$k][0]}x − (${p[$k][1]}) になる。`, $k, [], []);
  let best: int[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      // 2 本の直線の交点を通る直線を集める
      const x = (p[i][1] - p[j][1]) / (p[i][0] - p[j][0]), y = p[i][0] * x - p[i][1];
      const on: int[] = [];
      for (let k = 0; k < n; k++) {
        if (Math.abs(p[k][0] * x - p[k][1] - y) < 1e-9) on.push(k);
      }
      if (on.length > best.length) best = on;
      if (i === 0 && j === 1) $see(`直線 ${on.join("・")} が 1 点 (${f(x)}, ${f(y)}) で交わる。だから元の 3 点は、直線 y = ${f(x)}x − (${f(y)}) の上に並んでいる。`, -1, on, [[x, y]]);
    }
  }
  return best;
}

export const card: Card = {
  id: "point-line-duality",
  name: "点と直線の入れ替え(双対)",
  category: "計算幾何",
  sub: "分割統治・走査",
  cost: "O(点の数)",
  summary: "点 (a, b) を直線 y = ax − b に、直線を点に置きかえる。上下の関係はそのまま残り、難しい問題がやさしい形に変わる。",
  about: [
    "「3 点が 1 直線に並ぶか」は、入れ替えると「3 本の直線が 1 点で交わるか」になる。昔から射影幾何で知られた考えを、1980 年代に計算幾何の人たちが道具として使い始めた。点の集まりの問題を、直線を並べた地図の問題に変えて解く、たくさんの方法の土台になっている。",
  ],
  steps: [
    "点 (a, b) を、直線 y = ax − b に替える",
    "直線 y = mx − c を、点 (m, c) に替える",
    "点が直線の上にあれば、替えた後も「点が直線の上」",
    "上下の関係が、逆さにならずに入れ替わる",
  ],
  traits: [
    "使い道: 凸包は、直線の集まりのいちばん外側の線になる",
    "注意: 縦の直線だけは、この式では表せない",
  ],
  legend: { c: "いま替えた物", d: "1 直線の 3 点と、1 点で交わる 3 本", i: "ほかの点と直線" },
  input: () => [[[-1, 0.5], [0.5, 1.25], [1.5, 1.75], [1, -0.6], [-0.6, -1]]],
  main: duality,
  check: (out: int[]) => eq(out, [0, 1, 2]),
};
