import { $, Plane, f, perms, range, sorted, sum, type Card, type int, type float } from "../kit.ts";

function dist(a: int[], b: int[]): float {
  return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
}
function orOpt(p: int[][]): int[] {
  const n = p.length;
  let tour = range(n), again = true;
  const $len = () => sum(tour.map((v, i) => dist(p[v], p[tour[(i + 1) % n]]))), $see = (v: number, e: number[][]) => Plane("巡回路", { poly: { i: [tour.map((q) => p[q])] }, seg: { c: e.map(([a, b]) => [...p[a], ...p[b]] as [number, number, number, number]) }, pt: { i: p, s: v < 0 ? [] : [p[v]] } });
  $("番号の順に回る道から始める。", $see(-1, []), { 長さ: f($len(), 1) });
  while (again) {
    again = false;
    for (let i = 0; i < n && !again; i++) {
      const a = tour[(i + n - 1) % n], v = tour[i], b = tour[(i + 1) % n];
      const less = dist(p[a], p[v]) + dist(p[v], p[b]) - dist(p[a], p[b]);
      for (let j = 0; j < n && !again; j++) {
        const c = tour[j], d = tour[(j + 1) % n];
        if (c === v || d === v) continue;
        const more = dist(p[c], p[v]) + dist(p[v], p[d]) - dist(p[c], p[d]);
        if (less - more < 1e-9) continue;
        $(`町 ${v} を抜くと ${f(less, 1)} 減り、${c}−${d} の間に入れると ${f(more, 1)} 増える。得なので移す。`, $see(v, [[c, d]]), { 長さ: f($len(), 1) });
        const next: int[] = [];
        for (const q of tour) {
          if (q !== v) next.push(q);
          if (q === c) next.push(v);
        }
        tour = next;
        again = true;
        $(`町 ${v} を移した。`, $see(v, [[c, v], [v, d]]), { 長さ: f($len(), 1) });
      }
    }
  }
  $("どの町を移しても、もう短くならない。", Plane("巡回路", { poly: { d: [tour.map((v) => p[v])] }, pt: { i: p } }), { 長さ: f($len(), 1) });
  return tour;
}

export const card: Card = {
  id: "or-opt",
  name: "Or-opt 法",
  category: "最適化・確率的手法",
  sub: "局所探索",
  cost: "1 回が O(n²)",
  summary: "巡回路から町を 1〜3 個まとめて抜き、もっと合う場所へ差し込む。",
  about: [
    "2-opt は道の向きを逆にするので、向きに意味のある問題では使いにくい。町の短い並びを抜いて別の場所に入れるだけなら向きは変わらず、調べる組み合わせも少ない。1976 年にオアが示し、配送の計画でよく使われる。",
  ],
  steps: [
    "続いた町を 1 つ抜いたときに減る長さを求める",
    "ほかの道の間に差し込んだときに増える長さと比べる",
    "得なら移す。改善できなくなるまで続ける",
  ],
  traits: [
    "長所: 向きを変えない。計算が軽い",
    "組み合わせ: 2-opt と交互に使うと、よりよくなる",
  ],
  legend: { s: "移す町", c: "差し込む道", d: "できあがり" },
  input: () => [[[1, 1], [5, 1], [9, 6], [9, 2], [5, 6], [8, 9], [2, 9], [6, 9], [1, 5]]],
  main: orOpt,
  check: (out: int[], p: int[][]) => sorted(out).every((v, i) => v === i) && (() => { const len = (o: number[]) => sum(o.map((v, i) => Math.hypot(p[v][0] - p[o[(i + 1) % 9]][0], p[v][1] - p[o[(i + 1) % 9]][1]))); return len(out) < len(range(9)) && len(out) <= Math.min(...perms([1, 2, 3, 4, 5, 6, 7, 8]).map((q) => len([0, ...q]))) * 1.15; })(),
};
