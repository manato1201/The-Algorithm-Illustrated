import { $, Cells, INF, Lanes, Table, fill, perms, type Card, type int } from "../kit.ts";

function johnson(job: int[][]): int {
  const n = job.length, order = fill(n, -1), used = fill(n, false);
  let head = 0, tail = n - 1;
  while (head <= tail) {
    let best = -1, low = INF;
    for (let i = 0; i < n; i++) {
      const m = Math.min(job[i][0], job[i][1]);
      if (!used[i] && m < low) {
        low = m;
        best = i;
      }
    }
    used[best] = true;
    const front = job[best][0] <= job[best][1];
    if (front) {
      order[head] = best;
      head++;
    } else {
      order[tail] = best;
      tail--;
    }
    $(`残りで最も短いのは、仕事 ${best} の${front ? " 1 台目" : " 2 台目"}(${low})。${front ? "前" : "後ろ"}に詰める。`, Table("仕事の時間", [job.map((j) => j[0]), job.map((j) => j[1])], { c: [[front ? 0 : 1, best]] }, ["1 台目", "2 台目"]), Cells("並べる順", order.map((v) => (v < 0 ? "" : v)), { p: front ? head - 1 : tail + 1 }));
  }
  let a = 0, b = 0;
  const $a: [number, number, string, "c"][] = [], $b: [number, number, string, "d"][] = [];
  for (const i of order) {
    $a.push([a, a + job[i][0], String(i), "c"]);
    a += job[i][0];
    b = Math.max(a, b) + job[i][1];
    $b.push([b - job[i][1], b, String(i), "d"]);
    $(`仕事 ${i} を流す。2 台目が終わるのは ${b}。`, Cells("並べる順", order, { p: order.indexOf(i) }), Lanes("機械の動き", [["1 台目", $a], ["2 台目", $b]], b));
  }
  return b;
}

export const card: Card = {
  id: "johnson-two-machine",
  name: "ジョンソンの規則",
  category: "スケジューリング",
  sub: "タスク・ジョブスケジューリング",
  cost: "O(n log n)",
  summary: "2 つの機械を順に通る仕事を、最も早く全部終わるように並べる、短くて正しい規則。",
  about: [
    "1954 年、ジョンソンは印刷と製本のような 2 段の仕事の並べ方を調べた。「1 台目が短い仕事は前へ、2 台目が短い仕事は後ろへ」という簡単な規則で、必ず最短になることを示した。スケジューリングの理論の出発点とされる。3 台になると、急に難しい問題になる。",
  ],
  steps: [
    "残った仕事の中で、いちばん短い時間を探す",
    "1 台目の時間なら前から、2 台目の時間なら後ろから詰める",
    "全部並べたら、その順に機械へ流す",
  ],
  traits: [
    "計算量: 並べ替えだけの O(n log n)",
    "意味: 1 台目を早く動かし、2 台目の空き時間を減らす",
  ],
  legend: { c: "1 台目", d: "2 台目", p: "いま並べた仕事" },
  input: () => [[[3, 6], [5, 2], [1, 2], [6, 6], [7, 5]]],
  main: johnson,
  check: (out: int, job: int[][]) => out === Math.min(...perms([0, 1, 2, 3, 4]).map((p) => { let a = 0, b = 0; for (const i of p) { a += job[i][0]; b = Math.max(a, b) + job[i][1]; } return b; })),
};
