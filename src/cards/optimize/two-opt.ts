import { $, Plane, f, perms, range, sorted, sum, type Card, type int, type float } from "../kit.ts";

function dist(a: int[], b: int[]): float {
  return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
}
function twoOpt(p: int[][]): int[] {
  const n = p.length, tour = range(n);
  let again = true;
  const $len = () => sum(tour.map((v, i) => dist(p[v], p[tour[(i + 1) % n]]))), $see = (m: string, e: number[][]) => Plane("巡回路", { poly: { i: [tour.map((v) => p[v])] }, seg: { [m]: e.map(([a, b]) => [...p[a], ...p[b]] as [number, number, number, number]) }, pt: { i: p } });
  $("番号の順に回る。道がたくさん交差している。", $see("c", []), { 長さ: f($len(), 1) });
  while (again) {
    again = false;
    for (let i = 0; i < n - 1; i++) {
      for (let j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue;
        const a = tour[i], b = tour[i + 1], c = tour[j], d = tour[(j + 1) % n];
        const gain = dist(p[a], p[b]) + dist(p[c], p[d]) - dist(p[a], p[c]) - dist(p[b], p[d]);
        if (gain < 1e-9) continue;
        $(`${a}−${b} と ${c}−${d} を外すと、${f(gain, 1)} 短くできる。`, $see("c", [[a, b], [c, d]]), { 長さ: f($len(), 1) });
        let l = i + 1, r = j;
        while (l < r) {
          [tour[l], tour[r]] = [tour[r], tour[l]];
          l++;
          r--;
        }
        again = true;
        $(`間を逆順にして、${a}−${c} と ${b}−${d} をつないだ。`, $see("s", [[a, c], [b, d]]), { 長さ: f($len(), 1) });
      }
    }
  }
  $("どの 2 本を入れ替えても短くならない。", Plane("巡回路", { poly: { d: [tour.map((v) => p[v])] }, pt: { i: p } }), { 長さ: f($len(), 1) });
  return tour;
}

export const card: Card = {
  id: "two-opt",
  name: "2-opt 法",
  category: "最適化・確率的手法",
  sub: "局所探索",
  cost: "1 回が O(n²)",
  summary: "巡回路の 2 本の道をつなぎ替え、交差をほどきながら短くする。",
  about: [
    "すべての町を回る道で、道が交差していたら必ず損をしている。2 本の道を外して、間の順番を逆にしてつなぎ直すと、交差がほどけて短くなる。1958 年からある単純な改善だが、これだけで最適の数 % 以内になることが多い。",
  ],
  steps: [
    "2 本の道を選ぶ",
    "間を逆順にしてつなぐと短くなるか調べる",
    "短くなるなら入れ替える。改善できなくなるまで続ける",
  ],
  traits: [
    "計算量: 1 周で O(n²) 組を調べる",
    "行き止まり: 局所的によい解で止まる。3-opt や焼きなましと組み合わせる",
  ],
  legend: { c: "外す道", s: "つないだ道", d: "できあがり" },
  input: () => [[[1, 1], [8, 7], [2, 7], [9, 2], [5, 9], [5, 1], [1, 4], [9, 5]]],
  main: twoOpt,
  check: (out: int[], p: int[][]) => sorted(out).every((v, i) => v === i) && (() => { const len = (o: number[]) => sum(o.map((v, i) => Math.hypot(p[v][0] - p[o[(i + 1) % 8]][0], p[v][1] - p[o[(i + 1) % 8]][1]))); return len(out) <= Math.min(...perms([1, 2, 3, 4, 5, 6, 7]).map((q) => len([0, ...q]))) * 1.1; })(),
};
