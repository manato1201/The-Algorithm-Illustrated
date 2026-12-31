import { $, Cells, INF, Table, eq, type Card, type int } from "../kit.ts";

function queueMin(a: int[], ops: int[]): int[] {
  const inn: int[][] = [], outs: int[][] = [], out: int[] = [];
  let k = 0;
  const $see = (m: number, s: number) => { const row = [...[...outs].reverse(), ...inn]; return Table("キュー(左が出口)", [row.map((x) => x[0]), row.map((x) => x[1]), row.map((_, i) => (i < outs.length ? "出口側" : "入口側"))], { c: m < 0 ? [] : [[0, m]], s: s ? row.map((_, i) => [2, i]) : [] }, ["値", "ここまでの最小", "どちら"]); };
  for (const op of ops) {
    if (op === 1) {
      const v = a[k];
      k++;
      inn.push([v, inn.length > 0 ? Math.min(v, inn[inn.length - 1][1]) : v]);
      $(`${v} を入口側に積む。`, $see(outs.length + inn.length - 1, 0));
    } else {
      if (outs.length === 0) {
        while (inn.length > 0) {
          const x = inn.pop()!;
          const v = x[0];
          outs.push([v, outs.length > 0 ? Math.min(v, outs[outs.length - 1][1]) : v]);
        }
        $("出口側が空なので、入口側を全部移した。", $see(-1, 1));
      }
      const gone = outs.pop()!;
      $(`出口側から ${gone[0]} を出す。`, $see(-1, 0));
    }
    let low = INF;
    if (inn.length > 0) low = Math.min(low, inn[inn.length - 1][1]);
    if (outs.length > 0) low = Math.min(low, outs[outs.length - 1][1]);
    out.push(low);
    $(`いまの最小は ${low}。`, Cells("最小の移り変わり", out, { d: out.length - 1 }), { 最小: low });
  }
  return out;
}

export const card: Card = {
  id: "two-stack-queue",
  name: "スタック 2 つのキュー",
  category: "データ構造",
  sub: "区間・累積クエリ構造",
  cost: "ならし O(1)",
  summary: "スタックを 2 本使って先入れ先出しを作り、いまの中身の最小値もすぐに答える。",
  about: [
    "スタックなら「ここまでの最小値」を一緒に積むだけで、最小がいつでも分かる。キューでは先頭が消えるのでうまくいかない。2 本のスタックに分け、出口側が空になったときだけ全部移せば、どちらの良さも手に入る。",
  ],
  steps: [
    "入れるときは、入口側のスタックに積む",
    "出すときは出口側から。空なら、入口側を全部移す",
    "最小値は、2 本の「ここまでの最小」の小さい方",
  ],
  traits: [
    "計算量: 1 つの値は多くて 2 回積まれるだけなので、ならして O(1)",
    "使いどころ: 逆の計算ができない値の、窓の集計(最小、最大公約数)",
  ],
  legend: { c: "動いた値", d: "いまの最小", s: "移した値" },
  input: () => [[4, 2, 7, 5, 3], [1, 1, 1, 0, 1, 0, 0, 1]],
  main: queueMin,
  check: (out: int[], a: int[], ops: int[]) => eq(out, (() => { const q: number[] = [], r: number[] = []; let k = 0; for (const o of ops) { if (o) q.push(a[k++]); else q.shift(); r.push(q.length ? Math.min(...q) : 0); } return r; })()),
};
