import { $, Cells, Table, fill, lists, range, sum, type Card, type int } from "../kit.ts";

function pnCounter(n: int, ops: int[][], sync: int[][]): int[] {
  // 行 = 持っている台、列 = 数えた台
  const p = lists(n), m = lists(n);
  for (let i = 0; i < n; i++) {
    p[i] = fill(n, 0);
    m[i] = fill(n, 0);
  }
  const $name = ["A", "B", "C"], $see = (say: string, k: number, how: string) => $(say, Table("足した数 P(行 = 持ち主)", p, { [how]: range(n).map((j) => [k, j]) }, $name, $name), Table("引いた数 N(行 = 持ち主)", m, { [how]: range(n).map((j) => [k, j]) }, $name, $name), Cells("それぞれの台の答え", p.map((r, i) => sum(r) - sum(m[i])), { [how]: k }));
  for (const [k, v] of ops) {
    if (v > 0) p[k][k] += v;
    else m[k][k] -= v;
    $see(`${$name[k]} が ${v > 0 ? `${v} 足した。P` : `${-v} 引いた。N`} の自分の列だけが増える。`, k, "c");
  }
  for (const [a, b] of sync) {
    for (let j = 0; j < n; j++) {
      p[b][j] = Math.max(p[b][j], p[a][j]);
      m[b][j] = Math.max(m[b][j], m[a][j]);
    }
    $see(`${$name[a]} の表が ${$name[b]} に届いた。列ごとに大きい方を採る。`, b, "d");
  }
  const out: int[] = [];
  for (let i = 0; i < n; i++) out.push(sum(p[i]) - sum(m[i]));
  return out;
}

export const card: Card = {
  id: "pn-counter-crdt",
  name: "PN カウンター(増減できる CRDT)",
  category: "分散システム",
  sub: "データ分散・整合性",
  cost: "合わせるのに O(台数)",
  summary: "「足した数」と「引いた数」を台ごとに別々に数え、大きい方を採って合わせると、増減しても必ず一致する。",
  about: [
    "「いいね」の数を何台ものサーバーで数え、あとで合わせたい。増えるだけなら台ごとの数の大きい方を採ればよいが、減ることもあると、小さい値が「古い」のか「減った」のか分からない。そこで、増えるだけの数え方を 2 組使い、差を答えにする。",
  ],
  steps: [
    "台ごとに、足した数 P と引いた数 N を持つ",
    "自分の列だけを増やす",
    "ほかの台から届いたら、列ごとに大きい方を採る",
    "答えは P の合計 − N の合計",
  ],
  traits: [
    "長所: 届く順番が違っても、同じ知らせが 2 度来ても、同じ答えになる",
    "注意: 0 より小さくならない保証はない",
  ],
  legend: { c: "いま変わった台", d: "合わせた台" },
  input: () => [3, [[0, 3], [1, 2], [0, -1], [2, 4], [1, -2], [2, -1]], [[0, 1], [2, 1], [1, 0], [0, 2], [1, 2]]],
  main: pnCounter,
  check: (out: int[]) => out.every((v) => v === 5),
};
