import { $, Bars, Cells, fill, range, sum, type Card, type int } from "../kit.ts";

function countSeq(len: int, m: int, w: int): int {
  let ways = fill(m, 1);
  $(`長さ 1。どの数で終わる列も 1 通り。`, Bars("その数で終わる列の数(前)", ways, { p: range(m) }), Cells("累積和", fill(m + 1, "")), Bars("その数で終わる列の数(いま)", fill(m, 0)));
  for (let t = 1; t < len; t++) {
    const pre = fill(m + 1, 0), now = fill(m, 0);
    for (let i = 0; i < m; i++) pre[i + 1] = pre[i] + ways[i];
    for (let i = 0; i < m; i++) {
      const lo = Math.max(0, i - w), hi = Math.min(m, i + w + 1);
      now[i] = pre[hi] - pre[lo];
      if (i % 3 === 1) $(`長さ ${t + 1} で ${i} に終わる列。${lo} から ${hi - 1} の合計は ${pre[hi]} − ${pre[lo]} = ${now[i]}。`, Bars("その数で終わる列の数(前)", ways, { p: range(hi - lo).map((k) => lo + k) }), Cells("累積和", pre, { c: [lo, hi] }), Bars("その数で終わる列の数(いま)", now, { c: i }));
    }
    ways = now;
  }
  $(`長さ ${len} の列は、全部で ${sum(ways)} 通り。`, Bars("その数で終わる列の数(前)", fill(m, 0)), Cells("累積和", fill(m + 1, "")), Bars("その数で終わる列の数(いま)", ways, { d: range(m) }));
  return sum(ways);
}

export const card: Card = {
  id: "prefix-sum-dp-bounded-sequence",
  name: "累積和で速くする DP",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n × m)",
  summary: "となりの差が決まった幅に収まる数の列が何通りあるかを、足す範囲の合計を累積和で一度に出して数える。",
  about: [
    "「前の数から ±2 以内」の数の列を数えるとき、1 か所ごとに 5 つの数を足せばよい。幅が大きくなると、足す回数がふくれ上がる。先に左から足しておけば、どんな幅でも引き算 1 回で済む。動的計画法を速くする、いちばん基本の工夫。",
  ],
  steps: [
    "前の行の累積和を作る",
    "範囲の右端までの和から、左端の手前までの和を引く",
    "それが、いまの所の通り数",
    "長さの分だけくり返す",
  ],
  traits: [
    "手間の違い: 幅 w のとき、w 回の足し算が 1 回の引き算になる",
    "仲間: 和ではなく最大なら、単調な列を使う",
  ],
  legend: { c: "いま求めた所", p: "足す範囲", d: "答え" },
  input: () => [5, 8, 2],
  main: countSeq,
  check: (out: int) => out === range(8 ** 5).filter((v) => { const d = range(5).map((i) => Math.floor(v / 8 ** i) % 8); return range(4).every((i) => Math.abs(d[i] - d[i + 1]) <= 2); }).length,
};
