import { $, Bars, Table, maxOf, perms, range, sortBy, type Card, type int } from "../kit.ts";

function maxCapital(k: int, first: int, jobs: int[][]): int {
  const order = range(jobs.length), pool: int[] = [];
  sortBy(order, (i) => jobs[i][0]);
  let w = first, at = 0;
  const $done: number[] = [], $see = (say: string, c: number) => $(say, Table("仕事(要る元手の順)", order.map((i) => [jobs[i][0], jobs[i][1]]), { p: order.flatMap((i, r) => (pool.includes(i) && i !== c ? [[r, 0], [r, 1]] : [])), c: c >= 0 ? [[order.indexOf(c), 0], [order.indexOf(c), 1]] : [], d: order.flatMap((i, r) => ($done.includes(i) && i !== c ? [[r, 0], [r, 1]] : [])) }, undefined, ["要る元手", "もうけ"]), Bars("元手", [w], { d: 0 }), { こなした数: $done.length });
  for (let t = 0; t < k; t++) {
    while (at < order.length && jobs[order[at]][0] <= w) {
      pool.push(order[at]);
      at++;
    }
    $see(`元手は ${w}。始められる仕事は ${pool.length} つ。`, -1);
    if (pool.length === 0) break;
    let top = 0;
    for (let q = 1; q < pool.length; q++) {
      if (jobs[pool[q]][1] > jobs[pool[top]][1]) top = q;
    }
    const j = pool[top];
    pool.splice(top, 1);
    w += jobs[j][1];
    const $a = $done.push(j);
    $see(`もうけが最も大きい ${jobs[j][1]} の仕事をこなす。元手は ${w} になる。`, j);
  }
  return w;
}

export const card: Card = {
  id: "capital-and-projects",
  name: "元手を増やしながら仕事を選ぶ",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n log n)",
  summary: "いまの元手で始められる仕事を山に入れ、もうけのいちばん大きい物から k 個こなして、元手をできるだけ増やす。",
  about: [
    "仕事を始めるには元手が要り、終えるともうけが元手に加わる。手の届く仕事の中で、もうけが最も大きい物を選べば、次に手の届く仕事が必ずいちばん多くなる。だから先のことを考えなくても最良になる。2 つの山を使い分ける、応用の広い形。",
  ],
  steps: [
    "必要な元手の小さい順に並べる",
    "いまの元手で始められる物を、もうけの山に移す",
    "山のいちばん大きい物をこなし、元手に足す",
    "k 回くり返す",
  ],
  traits: [
    "条件: 始めるときの元手は、減らずに戻ってくる",
  ],
  legend: { c: "いま選んだ仕事", p: "始められる仕事", d: "終えた仕事" },
  input: () => [3, 1, [[0, 1], [1, 2], [2, 5], [3, 4], [6, 9], [8, 12], [4, 3]]],
  main: maxCapital,
  check: (out: int, k: int, first: int, jobs: int[][]) => out === maxOf(perms(range(7)).map((p) => { let w = first; for (let k = 0; k < 3; k++) { if (jobs[p[k]][0] > w) return 0; w += jobs[p[k]][1]; } return w; })),
};
