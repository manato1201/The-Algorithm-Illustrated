import { $, Cells, Table, Tree, eq, range, sorted, type Card, type int } from "../kit.ts";

function mergeAll(rows: int[][]): int[] {
  const heap: int[][] = [], out: int[] = [];
  const $see = (say: string, c: number[][]) => $(say, Table("並んだ列", rows, { p: heap.map((h) => [h[1], h[2]]), c }), Tree("山(上が最小)", heap.length ? heap.map((_, i) => (i ? (i - 1) >> 1 : -1)) : [-1], heap.length ? { p: range(heap.length) } : {}, { names: heap.length ? heap.map((h) => String(h[0])) : [""] }), Cells("まとめた列", range(rows.flat().length).map((i) => out[i] ?? ""), { d: range(out.length) }));
  for (let r = 0; r < rows.length; r++) {
    heap.push([rows[r][0], r, 0]);
    let i = heap.length - 1;
    while (i > 0 && heap[Math.floor((i - 1) / 2)][0] > heap[i][0]) {
      const q = Math.floor((i - 1) / 2), t = heap[i];
      heap[i] = heap[q];
      heap[q] = t;
      i = q;
    }
  }
  $see("4 本の列の先頭を、山に入れた。", []);
  while (heap.length > 0) {
    const v = heap[0][0], r = heap[0][1], k = heap[0][2] + 1;
    out.push(v);
    if (k < rows[r].length) heap[0] = [rows[r][k], r, k];
    else {
      const last = heap.pop()!;
      if (heap.length > 0) heap[0] = last;
    }
    let i = 0;
    while (true) {
      let s = i;
      for (let c = 2 * i + 1; c <= 2 * i + 2; c++) {
        if (c < heap.length && heap[c][0] < heap[s][0]) s = c;
      }
      if (s === i) break;
      const t = heap[i];
      heap[i] = heap[s];
      heap[s] = t;
      i = s;
    }
    $see(`いちばん小さい ${v} を取り出す。${k < rows[r].length ? `同じ列の次の ${rows[r][k]} を入れる。` : "この列は終わり。"}`, [[r, k - 1]]);
  }
  return out;
}

export const card: Card = {
  id: "k-way-merge-heap",
  name: "k 本の列を山でまとめる",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(合計 × log k)",
  summary: "並んだ k 本の列の先頭だけを山に入れ、いちばん小さい物を取り出しては、同じ列の次を入れる。",
  about: [
    "メモリに入りきらない量を並べるとき、小さく分けて並べた物を、最後にまとめて 1 本にする。磁気テープの時代からの大切な仕事で、いまもデータベースや検索の土台で動いている。k 本の先頭を毎回全部見比べると k 倍の手間がかかるが、山を使えば log k で済む。",
  ],
  steps: [
    "k 本の列の先頭を、山に入れる",
    "いちばん小さい物を取り出して、答えに書く",
    "同じ列の次の物を、山に入れる",
    "山が空になるまでくり返す",
  ],
  traits: [
    "使い道: 外部ソート、ログの突き合わせ、LSM 木の整理",
  ],
  legend: { c: "取り出した数", p: "山に入っている数", d: "書き出した数" },
  input: () => [[[2, 7, 16], [5, 10, 20], [3, 6, 21], [4, 8, 9]]],
  main: mergeAll,
  check: (out: int[], rows: int[][]) => eq(out, sorted(rows.flat())),
};
