import { $, Table, copy2, eq, fill, popcount, range, sorted, type Card, type int, type CellMarks } from "../kit.ts";

function sudoku(start: int[][]): int[][] {
  const a = copy2(start), row = fill(4, 0), col = fill(4, 0), box = fill(4, 0), path: int[][] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (a[r][c] === 0) continue;
      const bit = 1 << a[r][c];
      row[r] |= bit;
      col[c] |= bit;
      box[Math.floor(r / 2) * 2 + Math.floor(c / 2)] |= bit;
    }
  }
  const $see = (say: string, m: CellMarks) => $(say, Table("数独", a.map((r) => r.map((v) => (v ? v : ""))), m), Table("候補の数", a.map((r, y) => r.map((v, x) => (v ? "" : 4 - popcount((row[y] | col[x] | box[(y >> 1) * 2 + (x >> 1)]) & 30)))), {}));
  $see("空いたマスごとに、入れられる数字の個数を数える。", { p: a.flatMap((r, y) => r.flatMap((v, x) => (v ? [[y, x]] : []))) });
  let from2 = 1;
  while (true) {
    let br = -1, bc = -1, few = 9;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (a[r][c] !== 0) continue;
        const used = row[r] | col[c] | box[Math.floor(r / 2) * 2 + Math.floor(c / 2)], k = 4 - popcount(used & 30);
        if (k < few) {
          few = k;
          br = r;
          bc = c;
        }
      }
    }
    if (br < 0) break;
    let v = from2;
    const b = Math.floor(br / 2) * 2 + Math.floor(bc / 2);
    while (v <= 4 && (((row[br] | col[bc] | box[b]) >> v) & 1) === 1) v++;
    if (v <= 4) {
      a[br][bc] = v;
      row[br] |= 1 << v;
      col[bc] |= 1 << v;
      box[b] |= 1 << v;
      path.push([br, bc]);
      from2 = 1;
      $see(few === 1 ? `候補が 1 つだけのマスに ${v} を入れる。` : `いちばん少ないマスでも候補は ${few} つ。ためしに ${v} を入れる。`, { c: [[br, bc]], p: a.flatMap((r, y) => r.flatMap((q, x) => (q && !(y === br && x === bc) ? [[y, x]] : []))) });
      continue;
    }
    const last = path.pop()!;
    const r = last[0], c = last[1], w = a[r][c];
    a[r][c] = 0;
    row[r] ^= 1 << w;
    col[c] ^= 1 << w;
    box[Math.floor(r / 2) * 2 + Math.floor(c / 2)] ^= 1 << w;
    from2 = w + 1;
    $see(`行きづまった。前に入れた ${w} を取り消す。`, { s: [[r, c]] });
  }
  return a;
}

export const card: Card = {
  id: "sudoku-constraint-backtracking",
  name: "数独を解く(候補の少ないマスから)",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "最悪は指数、実際は速い",
  summary: "行・列・区画で使った数字をビットで持ち、候補がいちばん少ないマスから埋めて、行きづまったら戻る。",
  about: [
    "左上から順に試すと、行きづまるまでに長い道を進んでしまう。候補が 1 つしかないマスから埋めれば、迷わず決まるマスが増え、間違いにも早く気づく。1960 年代から「失敗しやすい所を先に」と呼ばれてきた考えで、予定の組み立てなどの、制約を満たす問題の全部に効く。",
  ],
  steps: [
    "行・列・区画ごとに、使った数字を覚える",
    "候補の数がいちばん少ない、空きマスを選ぶ",
    "候補を 1 つ入れて先へ進む",
    "候補が 0 のマスができたら、戻ってやり直す",
  ],
  traits: [
    "数の多さ: 9 × 9 でも、ふつうは数百回の試しで解ける",
  ],
  legend: { c: "いま埋めたマス", p: "埋まっているマス", s: "戻ったマス" },
  model: "4 × 4 の小さな数独で見せている。",
  input: () => [[[0, 2, 0, 0], [0, 0, 0, 1], [3, 0, 0, 0], [0, 0, 4, 0]]],
  main: sudoku,
  check: (out: int[][]) => range(4).every((r) => eq(sorted(out[r]), [1, 2, 3, 4]) && eq(sorted(out.map((q) => q[r])), [1, 2, 3, 4]) && eq(sorted([0, 1, 2, 3].map((k) => out[(r >> 1) * 2 + (k >> 1)][(r & 1) * 2 + (k & 1)])), [1, 2, 3, 4])),
};
