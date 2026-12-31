import { $, Bars, Table, fill, grid, range, type Card, type int } from "../kit.ts";

function condorcet(votes: int[][], n: int): int {
  const wins = fill(n, 0), over = grid(n, n, 0);
  $("候補を 1 対 1 で比べていく。", Table("順位表(数字は候補の番号)", votes, undefined, votes.map((_, i) => `${i + 1}人目`), range(n).map((r) => `${r + 1}位`)));
  for (let a = 0; a < n; a++) {
    for (let b = a + 1; b < n; b++) {
      for (const v of votes) {
        if (v.indexOf(a) < v.indexOf(b)) over[a][b]++;
        else over[b][a]++;
      }
      if (over[a][b] > over[b][a]) wins[a]++;
      else wins[b]++;
      $(`${a} 番と ${b} 番: ${over[a][b]} 対 ${over[b][a]} で ${over[a][b] > over[b][a] ? a : b} 番の勝ち。`, Table("左の候補を上に置いた人数", over.map((r, i) => r.map((v, j) => (i === j ? null : v))), { c: [[a, b], [b, a]] }, range(n), range(n)), Bars("勝った数", wins, { d: over[a][b] > over[b][a] ? a : b }));
    }
  }
  for (let c = 0; c < n; c++) {
    if (wins[c] === n - 1) return c;
  }
  return -1;
}

export const card: Card = {
  id: "condorcet-ranking",
  name: "コンドルセの方法",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "O(人数 × 候補数²)",
  summary: "候補を 1 対 1 で比べ、すべての相手に勝つものを選ぶ。",
  about: [
    "1785 年にコンドルセが、「ほかのどの候補と比べても多数に選ばれるもの」こそ勝者だと論じた。ただし、A は B に、B は C に、C は A に勝つという、ぐるぐる回る場合があることも見つけた。順位をまとめる問題の出発点。",
  ],
  steps: [
    "候補の組ごとに、どちらを上に置いた人が多いか数える",
    "勝った数を並べる",
    "全部に勝つ候補がいれば、それが勝者",
  ],
  traits: [
    "計算量: 候補の組の数 × 人数",
    "回る場合: 勝ち数や、負けの小ささで決める方法を足す",
  ],
  legend: { c: "比べている組", d: "勝った側" },
  input: () => [[[0, 1, 2, 3], [1, 0, 2, 3], [1, 2, 0, 3], [2, 1, 3, 0], [3, 1, 0, 2]], 4],
  main: condorcet,
  check: (out: int) => out === 1,
};
