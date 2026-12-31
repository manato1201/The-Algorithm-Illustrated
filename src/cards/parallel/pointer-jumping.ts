import { $, Bars, Graph, eq, fill, range, type Card, type int, type Marks } from "../kit.ts";

function pointerJump(next: int[]): int[] {
  const n = next.length;
  let to = [...next];
  let dist = fill(n, 0);
  let $end = 0;
  const $order: number[] = [];
  for (let i = 0; i < n; i++) {
    dist[i] = to[i] === i ? 0 : 1;
    if (to[i] === i) $end = i;
  }
  for (let $c = 0, $v = range(n).find((v) => !next.some((x, i) => x === v && i !== v))!; $c < n; $c++) { $order.push($v); $v = next[$v]; }
  const $see = (m: Marks) => Graph("次への矢印(下は、いままでに分かった距離)", n, range(n).filter((i) => to[i] !== i).map((i) => [i, to[i]] as [number, number]), m, {}, { dir: true, sub: dist, xy: range(n).map((v) => [$order.indexOf(v) / (n - 1), 0.5 + Math.sin($order.indexOf(v) * 1.6) * 0.45]) });
  $("初めは、すぐ次の人への矢印だけがある。", $see({ p: $end }));
  let more = true, step = 0;
  while (more) {
    more = false;
    step++;
    const t = [...to], d = [...dist];
    for (let i = 0; i < n; i++) {
      d[i] = dist[i] + dist[to[i]];
      t[i] = to[to[i]];
      if (t[i] !== to[i]) more = true;
    }
    const $ch = range(n).filter((i) => t[i] !== to[i]);
    to = t;
    dist = d;
    if (more) $(`${step} 段目: 全員が同時に「次の次」へつなぎ替える。`, $see({ c: $ch.filter((i) => to[i] !== $end), d: range(n).filter((i) => to[i] === $end && i !== $end), p: $end }));
  }
  $(`${step - 1} 段で、全員が端までの距離を知った。`, $see({ d: range(n) }), Bars("端までの距離", dist, { d: range(n) }));
  return dist;
}

export const card: Card = {
  id: "pointer-jumping",
  name: "ポインタジャンピング",
  category: "並行処理・並列アルゴリズム",
  sub: "並列計算パターン",
  cost: "O(log n) 段",
  summary: "全員が同時に「次の次」へ矢印をつなぎ替え、長い列の端までの距離を log n 段で求める。",
  about: [
    "つながった列の端までの距離は、1 つずつたどれば n 回かかる。ところが全員が同時に「次の人の次」を自分の次にすると、矢印の長さが毎回 2 倍になる。1979 年にワイリーが示したこの方法は、並列計算でいちばん基本の道具になっている。",
  ],
  steps: [
    "全員が、次の人の距離を自分の距離に足す",
    "同時に、次の人を「次の人の次」に変える",
    "全員の矢印が端に届くまでくり返す",
  ],
  traits: [
    "段の数: log₂ n。仕事の合計は n log n",
    "応用: 木の根を探す、連結成分、式の計算",
  ],
  legend: { c: "矢印が変わった", d: "端に届いた", p: "端" },
  input: () => [[3, 0, 6, 4, 7, 2, 1, 7]],
  main: pointerJump,
  check: (out: int[], next: int[]) => eq(out, next.map((_, i) => { let c = 0, v = i; while (next[v] !== v) { v = next[v]; c++; } return c; })),
};
