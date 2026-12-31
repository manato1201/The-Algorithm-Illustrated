import { $, Plane, lists, range, type Card, type int, type Pt } from "../kit.ts";

function hanoi(n: int): int {
  const rod = lists(3), jobs = [[n, 0, 2, 1]];
  for (let d = n; d >= 1; d--) rod[0].push(d);
  let moves = 0;
  const $see = (say: string, now: number) => $(say, Plane("3 本の棒", { box: [0, -0.3, 12, 5], line: { i: [[[0, 0], [12, 0]], ...range(3).map((k) => [[2 + 4 * k, 0], [2 + 4 * k, 4.4]] as Pt[])] }, poly: { p: rod.flatMap((q, k) => q.flatMap((d, h) => (d === now ? [] : [[[2 + 4 * k - 0.4 * d, h * 0.9], [2 + 4 * k + 0.4 * d, h * 0.9], [2 + 4 * k + 0.4 * d, h * 0.9 + 0.8], [2 + 4 * k - 0.4 * d, h * 0.9 + 0.8]] as Pt[]]))), c: rod.flatMap((q, k) => q.flatMap((d, h) => (d !== now ? [] : [[[2 + 4 * k - 0.4 * d, h * 0.9], [2 + 4 * k + 0.4 * d, h * 0.9], [2 + 4 * k + 0.4 * d, h * 0.9 + 0.8], [2 + 4 * k - 0.4 * d, h * 0.9 + 0.8]] as Pt[]]))) } }), { 手数: moves });
  $see("4 枚を、左から右へ移したい。小さい円盤の上に、大きい円盤は置けない。", 0);
  while (jobs.length > 0) {
    const job = jobs.pop()!;
    const k = job[0], a = job[1], b = job[2], c = job[3];
    if (k < 0) {
      // 円盤 −k を a から b へ 1 枚だけ動かす
      const disk = rod[a].pop()!;
      rod[b].push(disk);
      moves++;
      $see(`円盤 ${disk} を、${"左中右"[a]}から${"左中右"[b]}へ動かす。${disk === n ? "いちばん大きい 1 枚が、行き先に着いた。" : ""}`, disk);
      continue;
    }
    if (k === 0) continue;
    jobs.push([k - 1, c, b, a]);
    jobs.push([-k, a, b, c]);
    jobs.push([k - 1, a, c, b]);
  }
  return moves;
}

export const card: Card = {
  id: "tower-of-hanoi",
  name: "ハノイの塔",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(2^n) 手",
  summary: "いちばん下の円盤を動かすために、上の n − 1 枚を別の棒へどける。同じ問題の小さい形をくり返す、再帰の代表。",
  about: [
    "1883 年、数学者のリュカが、寺の僧が 64 枚の円盤を移し終えると世界が終わる、というお話をつけて売り出したパズル。必要な手数は 2 の n 乗 − 1 で、64 枚なら 1 秒に 1 手でも 5800 億年かかる。「小さい問題が解けたことにする」という再帰の考えを学ぶのに、いまも使われる。",
  ],
  steps: [
    "上の n − 1 枚を、余っている棒へ移す",
    "いちばん大きい 1 枚を、行き先の棒へ動かす",
    "n − 1 枚を、その上へ移す",
  ],
  traits: [
    "手数: T(n) = 2T(n − 1) + 1 なので 2^n − 1",
    "再帰なしで: いちばん小さい円盤と、それ以外を代わる代わる動かす",
  ],
  legend: { c: "いま動かした円盤", p: "ほかの円盤" },
  input: () => [4],
  main: hanoi,
  check: (out: int) => out === 15,
};
