import { $, Cells, Table, eq, range, str, type Card, type int } from "../kit.ts";

function follow(rows: str[], path: int[][], n: int, gap: int): int[][] {
  let trail: int[][] = [], out: int[][] = [];
  const $w = rows.flatMap((r, y) => [...r].map((c, x) => [y, x, c] as [number, number, string])).filter((q) => q[2] === "#").map(([y, x]) => [y, x]);
  for (const p of path) {
    const next = [p];
    for (const t of trail) {
      if (next.length <= n * gap) next.push(t);
    }
    trail = next;
    out = [];
    for (let k = 1; k <= n; k++) out.push(trail[Math.min(k * gap, trail.length - 1)]);
    $(`先頭が (${p.join(", ")}) へ。仲間は ${gap} 歩・${gap * 2} 歩・${gap * 3} 歩前の足あとに立つ。`, Table("上から見た図", rows.map((r, y) => [...r].map((c, x) => (c === "#" ? "" : y === p[0] && x === p[1] ? "先" : out.findIndex((q) => q[0] === y && q[1] === x) >= 0 ? out.findIndex((q) => q[0] === y && q[1] === x) + 1 : ""))), { s: $w, p: trail.filter((t) => !out.some((q) => eq(q, t)) && !eq(t, p)), d: out.filter((q) => !eq(q, p)), c: [p] }), Cells("足あとの列(新しい順)", trail.map((t) => t.join(",")), { c: 0, d: range(1, n + 1).map((k) => Math.min(k * gap, trail.length - 1)).filter((k) => k > 0) }));
  }
  return out;
}

export const card: Card = {
  id: "leader-following-breadcrumbs",
  name: "足あとをたどる追従",
  category: "キャラクターAI・空間AI",
  sub: "群衆・マルチエージェント",
  cost: "1 歩が O(人数)",
  summary: "先頭の人の通った場所を列に残し、後ろの人は「何歩か前の足あと」へ進んで、一列でついていく。",
  about: [
    "仲間が主人公へまっすぐ向かうと、角の壁に引っかかる。主人公が通れた所なら、仲間も必ず通れる。足あとを残して同じ道を歩かせれば、道を探す計算は 1 つもいらない。1980 年代の家庭用ロールプレイングゲームから、いまも使われる形。",
  ],
  steps: [
    "先頭が動くたびに、いた場所を列の先頭に入れる",
    "k 番目の仲間は、列の「k × 間隔」番目の場所に立つ",
    "古い足あとは捨てる",
  ],
  traits: [
    "計算量: 場所を引くだけなので、1 人あたり O(1)",
    "注意: 先頭が止まったら、列も止まる",
  ],
  legend: { c: "先頭", d: "ついてくる仲間", p: "足あと", s: "壁" },
  input: () => [["......", ".####.", ".#..#.", "......"], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 5], [2, 5], [3, 5], [3, 4], [3, 3], [3, 2]], 3, 2],
  main: follow,
  check: (out: int[][]) => eq(out, [[3, 4], [2, 5], [0, 5]]),
};
