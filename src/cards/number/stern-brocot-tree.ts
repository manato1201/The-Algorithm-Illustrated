import { $, Plot, Table, eq, f, series, type Card, type int, type float } from "../kit.ts";

function sternBrocot(goal: float, tol: float): int[] {
  let a = 0, b = 1, c = 1, d = 0;
  const $h: number[] = [];
  while (true) {
    const p = a + c, q = b + d, v = p / q;
    const $q = $h.push(v);
    $(`左 ${a}/${b} と右 ${c}/${d} の間は ${p}/${q} = ${f(v, 4)}。${Math.abs(v - goal) < tol ? "十分に近い。" : goal < v ? "目標はもっと小さい。右の端を替える。" : "目標はもっと大きい。左の端を替える。"}`, Table("端と真ん中", [["左", `${a}/${b}`], ["真ん中", `${p}/${q}`], ["右", `${c}/${d}`]], { c: [[1, 1]], p: [[0, 1], [2, 1]] }), Plot("真ん中の値(横は回数)", { box: [1, 0, 12, 5], line: { d: [[[1, goal], [12, goal]]], c: [series($h, 1)] } }), { 差: f(Math.abs(v - goal), 5) });
    if (Math.abs(v - goal) < tol) return [p, q];
    if (goal < v) {
      c = p;
      d = q;
    } else {
      a = p;
      b = q;
    }
  }
}

export const card: Card = {
  id: "stern-brocot-tree",
  name: "シュテルン・ブロコット木",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "O(深さ)",
  summary: "2 つの分数の「上どうし・下どうしを足した分数」をたどって、どんな分数にも 1 本道でたどり着き、近い簡単な分数も見つける。",
  about: [
    "1861 年、時計職人のブロコットは、望む歯車の比に近い、歯の数の少ない組を探すために分数の表を作った。同じころ数学者のシュテルンも、同じ木を見つけていた。全部の正の分数が、約分された形で 1 回ずつ現れるので、二分探索で必ず見つかる。",
  ],
  steps: [
    "左の端を 0/1、右の端を 1/0(無限大)とする",
    "真ん中 = (左の上 + 右の上) / (左の下 + 右の下)",
    "目標が小さければ右端を、大きければ左端を真ん中に替える",
    "途中に出てくる分数が、だんだん近い近似になる",
  ],
  traits: [
    "長所: 分母が小さいわりに近い分数が見つかる",
    "仲間: 連分数の計算を 1 歩ずつ行うのと同じ",
  ],
  legend: { c: "真ん中の分数", p: "左と右の端", d: "目標" },
  input: () => [3.14159265, 0.0015],
  main: sternBrocot,
  check: (out: int[]) => eq(out, [22, 7]),
};
