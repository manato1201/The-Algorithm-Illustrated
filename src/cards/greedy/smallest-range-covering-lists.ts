import { $, Lanes, Table, eq, fill, range, type Card, type int } from "../kit.ts";

function smallestRange(rows: int[][]): int[] {
  const at = fill(rows.length, 0);
  let best = [-1000000, 1000000];
  while (true) {
    let lo = 0, hi = 0;
    for (let r = 1; r < rows.length; r++) {
      if (rows[r][at[r]] < rows[lo][at[lo]]) lo = r;
      if (rows[r][at[r]] > rows[hi][at[hi]]) hi = r;
    }
    const a = rows[lo][at[lo]], b = rows[hi][at[hi]], better = b - a < best[1] - best[0];
    if (better) best = [a, b];
    $(`${a}〜${b} で、幅は ${b - a}。${better ? "これまでで、いちばん狭い。" : ""}最小の ${a} の列を進める。`, Table("並んだ列", rows, { c: [[lo, at[lo]]], p: range(rows.length).filter((r) => r !== lo).map((r) => [r, at[r]]) }), Lanes("範囲", [["いま", [[a, b, "", "p"]]], ["最小", [[best[0], best[1], "", "d"]]], ["全体", [[0, 33, "", "i"]]]]), { いちばん狭い幅: best[1] - best[0] });
    at[lo]++;
    if (at[lo] === rows[lo].length) break;
  }
  return best;
}

export const card: Card = {
  id: "smallest-range-covering-lists",
  name: "全部の列から 1 つずつ入る最小の幅",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(合計 × 列の数)",
  summary: "並んだ列のそれぞれから 1 つずつ数を取り、その最小と最大の幅がいちばん狭くなる組を、最小の物だけを進めて見つける。",
  about: [
    "いくつかの店の値段表から、似た値段の品を 1 つずつ選びたい、というような問題。幅を狭くするには、最大を下げるか、最小を上げるしかない。列は小さい順なので、できるのは「最小の列を 1 つ進める」ことだけ。だから迷うところがない。",
  ],
  steps: [
    "それぞれの列の先頭を取る",
    "最小と最大の幅を測り、いちばん狭ければ覚える",
    "最小の列を 1 つ進める",
    "どれかの列が終わったら終わり",
  ],
  traits: [
    "速くする: 列が多いときは、最小を山で管理する",
  ],
  legend: { c: "最小の数", p: "取っている数", d: "いちばん狭い範囲" },
  input: () => [[[4, 10, 15, 24, 26], [0, 9, 12, 20, 25], [5, 18, 22, 30, 33]]],
  main: smallestRange,
  check: (out: int[], rows: int[][]) => eq(out, [22, 25]) && rows[0].every((a) => rows[1].every((b) => rows[2].every((c) => Math.max(a, b, c) - Math.min(a, b, c) >= 3))),
};
