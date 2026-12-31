import { $, Cells, eq, range, sortAsc, sorted, subsets, type Card, type int } from "../kit.ts";

function threeSum(data: int[]): int[][] {
  const a = [...data], n = a.length, out: int[][] = [];
  sortAsc(a);
  for (let i = 0; i + 2 < n; i++) {
    if (i > 0 && a[i] === a[i - 1]) continue;
    let l = i + 1, r = n - 1;
    while (l < r) {
      const s = a[i] + a[l] + a[r];
      if (s === 0) out.push([a[i], a[l], a[r]]);
      $(s === 0 ? `${a[i]} + ${a[l]} + ${a[r]} = 0。見つけた。` : `${a[i]} + ${a[l]} + ${a[r]} = ${s}。${s < 0 ? "小さいので左の指を右へ" : "大きいので右の指を左へ"}。`, Cells("並べた数", a, { c: i, [s === 0 ? "d" : "p"]: [l, r] }), Cells("見つけた組", out.map((t) => t.join(", ")), { d: s === 0 ? out.length - 1 : -1 }));
      if (s > 0) r--;
      else {
        l++;
        while (s === 0 && l < r && a[l] === a[l - 1]) l++;
      }
    }
  }
  return out;
}

export const card: Card = {
  id: "three-sum-two-pointers",
  name: "3 つの和",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n²)",
  summary: "並べてから 1 つを決め、残りを両端から寄せる 2 本の指で探して、足して 0 になる 3 つ組を全部見つける。",
  about: [
    "3 つ組を全部試すと n³ 回かかる。並べ替えておけば、和が小さすぎるときは左の指を、大きすぎるときは右の指を動かすだけでよい。長い間、これより本質的に速い方法はないと信じられ、ほかの問題の難しさを測る「ものさし」としても使われている。",
  ],
  steps: [
    "数を小さい順に並べる",
    "1 つ決め、残りの範囲の両端に指を置く",
    "和が小さければ左を、大きければ右を寄せる。同じ数は飛ばす",
  ],
  traits: [
    "計算量: 1 つ決めるごとに O(n) で、全体は O(n²)",
    "注意: 同じ組を 2 度数えないよう、同じ値を飛ばす",
  ],
  legend: { c: "決めた 1 つ", p: "2 本の指", d: "見つけた組" },
  input: () => [[-4, 1, -1, 2, 0, -1, 3]],
  main: threeSum,
  check: (out: int[][], data: int[]) => eq(out.map((t) => t.join()), (() => { const s = new Set<string>(); for (const c of subsets(range(data.length))) if (c.length === 3 && c.reduce((q, i) => q + data[i], 0) === 0) s.add(sorted(c.map((i) => data[i])).join()); return [...s].sort((x, y) => { const a = x.split(",").map(Number), b = y.split(",").map(Number); return a[0] - b[0] || a[1] - b[1]; }); })()),
};
