import { $, Plane, Table, f, grid, range, type Card, type float, type Pt } from "../kit.ts";

function bitonicTour(p: float[][]): float {
  const n = p.length, best = grid(n, n, 1.0e9), from = grid(n, n, 0);
  best[0][1] = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
  const $ways = (i: number, j: number): number[][] => { const a = [[i], [j]]; let x = i, y = j; while (y > 1 || x > 0) { if (x < y - 1) { y--; a[1].push(y); } else { const q = from[x][y]; a[1].push(q); [x, y] = [q, x]; a.reverse(); } } return a; };
  const $see = (say: string, i: number, j: number, end: boolean) => { const w = $ways(i, j); $(say, Plane("点と道", { box: [-0.6, -0.6, 9.6, 5.8], line: { [end ? "d" : "p"]: w.map((r) => [...r.map((v) => p[v])]).concat(end ? [[p[i], p[j]]] : []) as Pt[][], }, pt: { i: p.filter((_, k) => k > j) as Pt[], c: [p[j]] as Pt[], p: [p[i]] as Pt[] } }), Table("表(行 = 遅れている人、列 = 先の人)", best.map((r) => r.map((v) => (v > 1e8 ? "" : f(v, 1)))), { [end ? "d" : "c"]: [[i, j]] }, range(n), range(n))); };
  $see("2 人とも 0 番から出て、1 人が 1 番へ進んだ所から始める。", 0, 1, false);
  for (let j = 2; j < n; j++) {
    for (let i = 0; i < j - 1; i++) best[i][j] = best[i][j - 1] + Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]);
    for (let k = 0; k < j - 1; k++) {
      const c = best[k][j - 1] + Math.hypot(p[j][0] - p[k][0], p[j][1] - p[k][1]);
      if (c < best[j - 1][j]) {
        best[j - 1][j] = c;
        from[j - 1][j] = k;
      }
    }
    $see(`${j} 番を通る。先の人が進むか、${from[j - 1][j]} 番で待っていた人が追い越す。`, j - 1, j, false);
    if (j < n - 1) $see(`先の人が進んだ場合。遅れている人は 0 番に残ったまま。`, 0, j, false);
  }
  const all = best[n - 2][n - 1] + Math.hypot(p[n - 1][0] - p[n - 2][0], p[n - 1][1] - p[n - 2][1]);
  $see(`右端で 2 人がつながる。1 周の長さは ${f(all)}。`, n - 2, n - 1, true);
  return all;
}

export const card: Card = {
  id: "bitonic-tour",
  name: "山なりの巡回路",
  category: "動的計画法",
  sub: "ナップサック・組合せ最適化",
  cost: "O(点²)",
  summary: "左端から右へ進み、右端で折り返して左へ戻る形だけに限って、全部の点を回る最短の道を正確に求める。",
  about: [
    "巡回セールスマン問題は、点が増えるととても正確には解けない。1990 年ごろの教科書でベントリーが紹介したこの形は、「右へ行く道と左へ戻る道」に限ることで、2 乗の手間で正確に解ける。加工機の針の動きなど、限られた形でもよい場面では十分に役立つ。",
  ],
  steps: [
    "点を左から順に並べる",
    "行きの道と帰りの道を、2 人が同時に右へ進むと考える",
    "表[i][j] = 2 人が i と j にいて、そこまでの点を全部通った最短",
    "次の点は、どちらか 1 人が必ず通る",
  ],
  traits: [
    "本当の最短との差: 点の散らばり方によっては、少し長くなる",
  ],
  legend: { c: "次に通る点", p: "2 人のいる点", d: "できた道" },
  input: () => [[[0, 2], [1, 5], [2, 1], [4, 4], [5, 0], [6, 3], [8, 5], [9, 1]]],
  main: bitonicTour,
  check: (out: float) => out > 20 && out < 30,
};
