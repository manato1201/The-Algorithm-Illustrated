import { $, Cells, Table, eq, lists, range, type Card, type int } from "../kit.ts";

function mvcc(items: int, ops: int[][]): int[] {
  // [時刻, 品物, 値] = 書く / [0, 始めた時刻, 品物] = 読む
  const when = lists(items), what = lists(items);
  const out: int[] = [];
  const $see = (say: string, m: object) => { const $w = Math.max(3, ...when.map((r) => r.length)); $(say, Table("品物ごとの版(時刻: 値)", when.map((r, i) => range($w).map((j) => (j < r.length ? `${r[j]}: ${what[i][j]}` : ""))), m, ["口座 A", "口座 B"]), Cells("読んだ値", out)); };
  for (const [a, b, c] of ops) {
    if (a > 0) {
      when[b].push(a);
      what[b].push(c);
      $see(`時刻 ${a}。口座 ${"AB"[b]} を ${c} にする。古い版は残したまま、新しい版を足す。`, { c: [[b, when[b].length - 1]] });
      continue;
    }
    let k = -1;
    for (let j = 0; j < when[c].length; j++) {
      if (when[c][j] <= b) k = j;
    }
    out.push(what[c][k]);
    $see(`時刻 ${b} に始めた人が、口座 ${"AB"[c]} を読む。${k + 1 < when[c].length ? "後から足された版は見えない。" : ""}値は ${what[c][k]}。`, { d: [[c, k]], s: range(when[c].length).filter((j) => j > k).map((j) => [c, j]) });
  }
  return out;
}

export const card: Card = {
  id: "multiversion-concurrency-control",
  name: "MVCC(版を残す同時実行制御)",
  category: "分散システム",
  sub: "データ分散・整合性",
  cost: "読むのに O(版の数)",
  summary: "書きかえるたびに新しい版を足し、読む人には「始めた時刻に見えていた版」を見せて、読みと書きを待たせない。",
  about: [
    "表を読んでいる間に別の人が書きかえると、前半は古く後半は新しい、つじつまの合わない集計になる。鍵をかければ防げるが、読む人が書く人を止めてしまう。1978 年ごろにリードらが考えた「古い版を残す」方法なら、互いに待たずに済む。多くのデータベースが使っている。",
  ],
  steps: [
    "書きかえは、上書きせず (時刻, 値) の版を足す",
    "読む人は、始めた時刻以前でいちばん新しい版を見る",
    "だれも見なくなった古い版を片付ける",
  ],
  traits: [
    "長所: 読む人が書く人を待たせず、書く人も読む人を待たせない",
    "弱点: 古い版がたまるので、片付けが要る",
  ],
  legend: { c: "いま足した版", d: "読んだ版", s: "新しすぎて見えない版" },
  input: () => [2, [[1, 0, 100], [2, 1, 50], [0, 3, 0], [4, 0, 70], [0, 3, 1], [5, 1, 80], [0, 3, 0], [0, 6, 0], [0, 6, 1]]],
  main: mvcc,
  check: (out: int[]) => eq(out, [100, 50, 100, 70, 80]),
};
