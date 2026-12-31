import { $, Cells, Graph, eq, fill, range, type Card, type int, type Pt } from "../kit.ts";

function markSweep(refs: int[][], roots: int[]): int[] {
  const n = refs.length, mark = fill(n, 0), todo: int[] = [], out: int[] = [];
  const $e = refs.flatMap((r, u) => r.map((v) => [u, v] as [number, number])), $xy: Pt[] = [[0.08, 0.2], [0.35, 0.1], [0.35, 0.5], [0.65, 0.15], [0.65, 0.6], [0.92, 0.6], [0.1, 0.75], [0.92, 0.2]], $see = (say: string, c: number) => $(say, Graph("記憶の中の物と、指している先", n, $e, { c, d: range(n).filter((v) => mark[v] && v !== c), p: todo.filter((v) => v !== c && !mark[v]), s: out }, {}, { dir: true, xy: $xy }), Cells("調べる列", [...todo], { p: range(todo.length) }));
  for (const r of roots) todo.push(r);
  $see(`変数が直接指しているのは ${roots.join("・")} 番。調べる列に入れる。`, -1);
  while (todo.length > 0) {
    const u = todo.pop()!;
    if (mark[u] === 1) continue;
    mark[u] = 1;
    for (const v of refs[u]) {
      if (mark[v] === 0) todo.push(v);
    }
    $see(`${u} 番に印を付ける。${refs[u].length ? `指している ${refs[u].join("・")} 番のうち、まだの物を列に入れる。` : "指している先はない。"}`, u);
  }
  for (let u = 0; u < n; u++) {
    if (mark[u] === 0) {
      out.push(u);
      $see(`${u} 番には印がない。だれからもたどれないので片付ける。`, -1);
    }
  }
  return out;
}

export const card: Card = {
  id: "mark-and-sweep-gc",
  name: "マークアンドスイープ(ごみ集め)",
  category: "データ構造",
  sub: "木構造",
  cost: "印付け O(使用中の物)、片付け O(全部)",
  summary: "プログラムからたどれる物に印を付け、印のない物をまとめて片付ける。使い終わった記憶を、人が返さなくてよくなる。",
  about: [
    "1960 年、マッカーシーは、LISP を作るとき、使い終わった記憶をいちいち返す命令を書きたくなかった。そこで「もうたどれない物はごみだ」と考え、記憶が足りなくなったら自動で片付ける仕組みを入れた。いまの多くの言語のごみ集めの、いちばん初めの形。",
  ],
  steps: [
    "変数から直接指している物を、調べる列に入れる",
    "列から 1 つ出して印を付け、そこから指す物を列に入れる",
    "列が空になるまでくり返す",
    "全部の場所を見て、印のない物を片付ける",
  ],
  traits: [
    "強み: たがいに指し合う輪も片付けられる",
    "困り事: 片付けの間、プログラムが止まる",
  ],
  legend: { c: "いま調べる物", d: "使用中の印", s: "片付けたごみ", p: "調べる列にある物" },
  input: () => [[[1, 2], [3], [], [1], [5], [4], [2], []], [0]],
  main: markSweep,
  check: (out: int[]) => eq(out, [4, 5, 6, 7]),
};
