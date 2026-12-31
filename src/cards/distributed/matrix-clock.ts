import { $, Cells, Table, eq, grid, range, type Card, type int } from "../kit.ts";

function matrixClock(n: int, events: int[][]): int[] {
  // [a, a] = 台 a で出来事、[a, b] = a から b への知らせ
  const m = grid(n * n, n, 0);
  const $h = ["A", "B", "C"], $see = (say: string, k: number, p: number[][], c: number[][]) => $(say, ...range(n).map((i) => Table(`台 ${$h[i]} の表(行 = だれの知識か)`, m.slice(i * n, i * n + n), i === k ? { p, c } : {}, $h, $h)), Cells("台 A から見て、全員が知っている数", range(n).map((j) => Math.min(...range(n).map((r) => m[r][j]))), { d: range(n).filter((j) => range(n).every((r) => m[r][j] > 0)) }));
  for (const [a, b] of events) {
    if (a === b) {
      m[a * n + a][a]++;
      $see(`台 ${$h[a]} で出来事が起きた。自分の行の、自分の列を 1 増やす。`, a, [], [[a, a]]);
      continue;
    }
    const $p: number[][] = [];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const v = Math.max(m[b * n + i][j], m[a * n + i][j]);
        if (v > m[b * n + i][j]) {
          m[b * n + i][j] = v;
          const $q = $p.push([i, j]);
        }
      }
    }
    // 自分の行には、送り主の知識も加わる
    for (let j = 0; j < n; j++) {
      if (m[a * n + a][j] > m[b * n + b][j]) {
        m[b * n + b][j] = m[a * n + a][j];
        const $q = $p.push([b, j]);
      }
    }
    $see(`台 ${$h[a]} から ${$h[b]} へ、表ごと送る。大きい方を採り、「${$h[a]} がどこまで知っているか」も分かる。`, b, $p, []);
  }
  const out: int[] = [];
  for (let j = 0; j < n; j++) {
    let low = m[0][j];
    for (let i = 1; i < n; i++) low = Math.min(low, m[i][j]);
    out.push(low);
  }
  return out;
}

export const card: Card = {
  id: "matrix-clock",
  name: "行列時計",
  category: "分散システム",
  sub: "データ分散・整合性",
  cost: "知らせ 1 つに O(台数²)",
  summary: "「相手が何を知っているか」まで表にして配り、全員が知った出来事を見分けて、古い記録を安心して捨てる。",
  about: [
    "ベクトル時計は「自分が何を知っているか」までしか分からない。記録を捨てるには、全員が受け取ったことを知る必要がある。1984 年ごろ、ウーとバーンスタインたちは、時計を行列に広げて「あの人は、ここまで知っている」を追いかけ、いらない記録を片付けられるようにした。",
  ],
  steps: [
    "i 番目の台は、台数 × 台数 の表を持つ",
    "自分の行は自分の知識、ほかの行は「相手の知識」の見積もり",
    "知らせを受けたら、表ごとに大きい方を採る",
    "列の最小値までの出来事は、全員が知っている",
  ],
  traits: [
    "長所: 全員に届いたことを、追加の知らせなしに確かめられる",
    "弱点: 表が大きく、台数が多いと重い",
  ],
  legend: { c: "自分で起こした出来事", p: "知らせで増えた所", d: "全員が知っている数" },
  input: () => [3, [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 0], [0, 1], [1, 0]]],
  main: matrixClock,
  check: (out: int[]) => eq(out, [1, 1, 1]),
};
