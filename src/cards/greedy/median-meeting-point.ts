import { $, Plane, Table, f, minOf, range, sortAsc, sum, type Card, type int, type Pt } from "../kit.ts";

function meetAtMedian(a: int[]): int {
  const v = [...a];
  sortAsc(v);
  const n = v.length, mid = v[Math.floor(n / 2)];
  let i = 0, j = n - 1, out = 0;
  const $avg = sum(a) / n, $rows: string[][] = [];
  while (i < j) {
    out += v[j] - v[i];
    const $r = $rows.push([`${v[i]} と ${v[j]}`, `${v[j] - v[i]}`]);
    $(`外側の 2 人 ${v[i]} と ${v[j]}。間のどこに集まっても、2 人で合わせて ${v[j] - v[i]} 歩く。`, Plane("人の場所", { box: [0, -2, 31, 2], line: { i: [[[0, 0], [31, 0]]], p: [[[v[i], 0], [v[j], 0]]] }, pt: { i: v.filter((_, k) => k !== i && k !== j).map((x) => [x, 0] as Pt), c: [[v[i], 0], [v[j], 0]] }, text: v.map((x) => [x, -0.9, `${x}`]) }), Table("組", $rows.map((r) => [...r]), { c: [[$rows.length - 1, 1]] }, undefined, ["組", "2 人の歩く量"]), { 合計: out });
    i++;
    j--;
  }
  const $sum = (x: number) => sum(v.map((q) => Math.abs(q - x)));
  $(`残った真ん中の ${mid} に集まれば、どの組の間にも入る。合計は ${out}。`, Plane("人の場所", { box: [0, -2, 31, 2], line: { i: [[[0, 0], [31, 0]]] }, pt: { i: v.filter((x) => x !== mid).map((x) => [x, 0] as Pt), d: [[mid, 0]] }, text: v.map((x) => [x, -0.9, `${x}`]) }), Table("組", $rows.map((r) => [...r]), {}, undefined, ["組", "2 人の歩く量"]), { 合計: out });
  $(`平均の ${f($avg)} に集まると、合計は ${f($sum($avg))} で、真ん中より多い。`, Plane("人の場所", { box: [0, -2, 31, 2], line: { i: [[[0, 0], [31, 0]]] }, pt: { i: v.filter((x) => x !== mid).map((x) => [x, 0] as Pt), d: [[mid, 0]], s: [[$avg, 0]] }, text: v.map((x) => [x, -0.9, `${x}`]) }), Table("組", $rows.map((r) => [...r]), {}, undefined, ["組", "2 人の歩く量"]), { 合計: out });
  return out;
}

export const card: Card = {
  id: "median-meeting-point",
  name: "集まる場所は真ん中の値",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n log n)",
  summary: "全部の数を同じにする(1 か所に集まる)ための、動く量の合計がいちばん小さい場所は、並べたときの真ん中の値になる。",
  about: [
    "平均に集まりたくなるが、平均は 1 人だけ遠い人に引っぱられる。場所を右へ 1 動かすと、左の人は全員 1 遠くなり、右の人は全員 1 近くなる。だから左右の人数が同じになる所、つまり真ん中の人の場所が最良だと分かる。",
  ],
  steps: [
    "小さい順に並べる",
    "いちばん外の 2 人を組にする。間のどこに集まっても、2 人の合計は同じ",
    "内側へ組を作っていく",
    "真ん中に残った場所が答え",
  ],
  traits: [
    "平均との違い: 平均は「2 乗の合計」をいちばん小さくする場所",
    "2 次元で縦横に動くなら: 縦と横で、別々に真ん中を取ればよい",
  ],
  legend: { c: "いまの組", p: "組の間", d: "集まる場所", s: "平均の場所" },
  input: () => [[14, 2, 30, 6, 9, 11, 4]],
  main: meetAtMedian,
  check: (out: int, a: int[]) => out === minOf(range(31).map((x) => sum(a.map((v) => Math.abs(v - x))))),
};
