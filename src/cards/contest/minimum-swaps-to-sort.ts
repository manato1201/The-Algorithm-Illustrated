import { $, Cells, Graph, circleXY, fill, range, sortBy, sorted, type Card, type int, type Marks } from "../kit.ts";

function minSwaps(data: int[]): int {
  const n = data.length, order = range(n), to = fill(n, 0), seen = fill(n, false);
  sortBy(order, (i) => data[i]);
  for (let i = 0; i < n; i++) to[order[i]] = i;
  let rings = 0;
  const $see = (m: Marks) => Graph("行き先への矢印", n, range(n).filter((i) => to[i] !== i).map((i) => [i, to[i]] as [number, number]), m, {}, { dir: true, names: data, xy: circleXY(n) });
  $("それぞれの数から、並べた後の場所へ矢印を引く。", $see({}), Cells("列", data));
  for (let i = 0; i < n; i++) {
    if (seen[i]) continue;
    const ring: int[] = [];
    let k = i;
    while (!seen[k]) {
      seen[k] = true;
      ring.push(k);
      k = to[k];
    }
    rings++;
    $(`${ring.map((q) => data[q]).join(" → ")} が 1 つの輪。${ring.length - 1} 回の入れ替えで直せる。`, $see({ c: ring, d: range(n).filter((q) => seen[q] && !ring.includes(q)) }), Cells("列", data, { c: ring }), { 輪の数: rings });
  }
  $(`${n} − ${rings} = ${n - rings} 回が、いちばん少ない。`, $see({ d: range(n) }), Cells("列", data, { d: range(n) }), { 輪の数: rings });
  return n - rings;
}

export const card: Card = {
  id: "minimum-swaps-to-sort",
  name: "並べ替えに必要な最小の入れ替え回数",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n log n)",
  summary: "「ここの物はどこへ行くべきか」の矢印がつくる輪の数から、最も少ない入れ替えの回数を求める。",
  about: [
    "どの 2 つでも入れ替えてよいとき、最小で何回で並ぶだろうか。行き先を矢印で結ぶと、いくつかの輪に分かれる。1 回の入れ替えで輪は多くても 1 つしか増えず、並び終わると全部が 1 人の輪になる。だから答えは「個数 − 輪の数」と決まる。",
  ],
  steps: [
    "それぞれの数の、並べた後の場所を求める",
    "場所から行き先への矢印をたどり、輪を数える",
    "個数から輪の数を引く",
  ],
  traits: [
    "計算量: 行き先を調べる並べ替えの O(n log n)",
    "となりどうしだけなら: 答えは逆順の組の数(転倒数)になる",
  ],
  legend: { c: "いまの輪", d: "数え終わった輪" },
  input: () => [[40, 10, 70, 30, 60, 50, 20, 90, 80]],
  main: minSwaps,
  check: (out: int, data: int[]) => out === (() => { let best = 0; const p = data.map((v) => sorted(data).indexOf(v)), s = new Set<number>(); for (let i = 0; i < 9; i++) if (!s.has(i)) { best++; let k = i; while (!s.has(k)) { s.add(k); k = p[k]; } } return 9 - best; })(),
};
