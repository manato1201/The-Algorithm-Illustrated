import { $, Cells, INF, Lanes, Table, eq, fill, range, sortBy, sorted, sum, type Card, type int } from "../kit.ts";

function finish(job: int[][], order: int[]): int {
  const m = job[0].length, end = fill(m, 0);
  for (const i of order) {
    end[0] += job[i][0];
    for (let k = 1; k < m; k++) end[k] = Math.max(end[k], end[k - 1]) + job[i][k];
  }
  return end[m - 1];
}
function neh(job: int[][]): int[] {
  const n = job.length, rank = range(n);
  sortBy(rank, (i) => -sum(job[i]));
  let order: int[] = [];
  const $bar = (o: number[]) => { const e = job[0].map(() => 0), r = job[0].map(() => [] as [number, number, string, "c" | "d"][]); for (const i of o) job[i].forEach((t, k) => { const s = Math.max(e[k], k ? e[k - 1] : 0); e[k] = s + t; r[k].push([s, e[k], String(i), i === rank[order.length] ? "c" : "d"]); }); return r.map((b, k) => [`機械 ${k}`, b] as [string, typeof b]); };
  $(`合計の時間が長い順は ${rank.join("・")}。`, Table("仕事の時間", job.map((r) => [...r, sum(r)]), { p: range(n).map((i) => [i, 3]) }, range(n).map((i) => `仕事 ${i}`), ["機械 0", "機械 1", "機械 2", "合計"]));
  for (const i of rank) {
    let best: int[] = [], low = INF;
    const $v: number[] = [];
    for (let k = 0; k <= order.length; k++) {
      const a: int[] = [];
      for (let q = 0; q < k; q++) a.push(order[q]);
      a.push(i);
      for (let q = k; q < order.length; q++) a.push(order[q]);
      const v = finish(job, a);
      $v.push(v);
      if (v < low) {
        low = v;
        best = a;
      }
      $(`仕事 ${i} を ${k} 番目に入れると、終わりは ${v}。`, Lanes("機械の動き", $bar(a), v), Cells("場所ごとの終わりの時刻", $v, { p: k }));
    }
    order = best;
  }
  $(`並びは ${order.join("・")} に決まった。終わりは ${finish(job, order)}。`, Lanes("機械の動き", $bar(order).map(([s, b]) => [s, b.map(([x, y, t]) => [x, y, t, "d"])]), finish(job, order)));
  return order;
}

export const card: Card = {
  id: "neh-flow-shop",
  name: "NEH 法",
  category: "スケジューリング",
  sub: "タスク・ジョブスケジューリング",
  cost: "O(n³ × 機械の数)",
  summary: "時間のかかる仕事から順に、いちばんよい場所へ差しこんでいき、何段もの流れ作業の順番を決める。",
  about: [
    "機械が 2 台ならジョンソンの規則で最適が求まるが、3 台以上では急に難しくなる。1983 年、ナワズ・エンスコア・ハムは「合計の長い仕事ほど先に場所を決める」差しこみの方法を示した。40 年たった今も、短い計算でこれに勝つ簡単な方法はほとんどない。",
  ],
  steps: [
    "仕事を、全部の機械での合計が長い順に並べる",
    "いまの並びのすべてのすき間に、次の仕事を差しこんで試す",
    "終わりが最も早くなる場所に決め、次の仕事へ進む",
  ],
  traits: [
    "計算量: O(n³ × 機械の数)。計算を使い回すと O(n² × 機械の数)",
    "使いどころ: もっと時間をかける方法の、よい出発点",
  ],
  legend: { c: "差しこんだ仕事", d: "決まった並び", p: "試した場所の終わり" },
  input: () => [[[5, 9, 8], [9, 3, 10], [9, 4, 5], [4, 8, 8]]],
  main: neh,
  check: (out: int[]) => eq(sorted(out), [0, 1, 2, 3]),
};
