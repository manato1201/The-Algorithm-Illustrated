import { $, Cells, Table, eq, range, sum, type Card, type int } from "../kit.ts";

function csrMultiply(a: int[][], x: int[]): int[] {
  const value: int[] = [], col: int[] = [], start: int[] = [0], out: int[] = [];
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < a[i].length; j++) {
      if (a[i][j] === 0) continue;
      value.push(a[i][j]);
      col.push(j);
    }
    start.push(value.length);
    $(`${i} 行目の 0 でない値を詰めた。次の行は ${value.length} 番から。`, Table("もとの行列", a.map((r) => r.map((v) => (v ? v : null))), { c: range(a[0].length).map((j) => [a[i][j] ? i : -1, j]) }), Table("詰めた形", [value, col], undefined, ["値", "列"]), Cells("行の始まり", start, { c: i + 1 }));
  }
  for (let i = 0; i < a.length; i++) {
    let s = 0;
    for (let k = start[i]; k < start[i + 1]; k++) s += value[k] * x[col[k]];
    out.push(s);
    $(`${i} 行目は ${start[i]}〜${start[i + 1] - 1} 番だけを読む。答えは ${s}。`, Table("もとの行列", a.map((r) => r.map((v) => (v ? v : null))), { c: range(a[0].length).map((j) => [a[i][j] ? i : -1, j]) }), Table("詰めた形", [value, col], { c: range(start[i], start[i + 1]).flatMap((k) => [[0, k], [1, k]]) }, ["値", "列"]), Cells("行の始まり", start, { p: [i, i + 1] }), Cells("掛けるベクトル", x, { c: range(start[i], start[i + 1]).map((k) => col[k]) }), Cells("答え", out, { d: i }));
  }
  return out;
}

export const card: Card = {
  id: "sparse-matrix-csr",
  name: "疎行列の CSR 形式",
  category: "数値計算",
  sub: "線形代数計算",
  cost: "O(0 でない数)",
  summary: "0 でない値だけを詰めて覚え、行列とベクトルの掛け算を速くする。",
  about: [
    "街の道路網や部品のつながりを行列にすると、99.9% が 0 になる。0 も覚えて掛けるのは、場所も時間も無駄。0 でない値と列の番号を詰めて並べ、行ごとの始まりの場所だけを別に書けば、必要な分だけを読んで計算できる。",
  ],
  steps: [
    "0 でない値を、行の順に詰めて並べる",
    "それぞれの列の番号と、行の始まりの場所を書いておく",
    "掛け算は、行ごとに詰めた所だけを読む",
  ],
  traits: [
    "計算量: 0 でない数に比例",
    "弱点: 途中に値を足すのが苦手。作るときは別の形を使う",
  ],
  legend: { c: "いま読んだ値", p: "この行の範囲", d: "計算した値" },
  input: () => [[[5, 0, 0, 2, 0], [0, 0, 3, 0, 0], [0, 1, 0, 0, 4], [0, 0, 0, 6, 0]], [1, 2, 3, 4, 5]],
  main: csrMultiply,
  check: (out: int[], a: int[][], x: int[]) => eq(out, a.map((r) => sum(r.map((v, j) => v * x[j])))),
};
