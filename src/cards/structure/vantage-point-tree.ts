import { $, Plane, f, fill, range, sortBy, type Card, type int, type float, type Pt } from "../kit.ts";

function build(ids: int[], p: float[][], cut: float[], near: int[], far: int[]): int {
  if (ids.length === 0) return -1;
  const v = ids[0];
  const rest: int[] = [], a: int[] = [], b: int[] = [];
  for (const i of ids) {
    if (i !== v) rest.push(i);
  }
  sortBy(rest, (i) => Math.hypot(p[i][0] - p[v][0], p[i][1] - p[v][1]));
  const half = Math.floor(rest.length / 2);
  for (let k = 0; k < rest.length; k++) {
    if (k < half) a.push(rest[k]);
    else b.push(rest[k]);
  }
  if (rest.length > 0) cut[v] = Math.hypot(p[rest[half]][0] - p[v][0], p[rest[half]][1] - p[v][1]);
  $(rest.length ? `${v} 番を見晴らし点にする。距離 ${f(cut[v])} より内側に ${a.length} 個、外側に ${b.length} 個。` : `${v} 番だけが残った。葉になる。`, Plane("点", { box: [0, 0, 10, 10], circ: { p: rest.length ? [[p[v][0], p[v][1], cut[v]]] : [] }, pt: { i: p.filter((_, i) => !ids.includes(i)) as Pt[], c: [p[v]] as Pt[], d: a.map((i) => p[i]) as Pt[], s: b.map((i) => p[i]) as Pt[] }, text: p.map((q, i) => [q[0] + 0.2, q[1] + 0.2, `${i}`]) }));
  near[v] = build(a, p, cut, near, far);
  far[v] = build(b, p, cut, near, far);
  return v;
}
function vpSearch(p: float[][], ask: float[]): int {
  const n = p.length, cut = fill(n, 0.0), near = fill(n, -1), far = fill(n, -1);
  const root = build(range(n), p, cut, near, far);
  let best = -1, gap = 1.0e9;
  const stack: int[] = [root], limit: float[] = [0.0], $seen: number[] = [];
  while (stack.length > 0) {
    const v = stack.pop()!, need = limit.pop()!;
    if (v < 0 || need > gap) continue;
    const d = Math.hypot(p[v][0] - ask[0], p[v][1] - ask[1]);
    if (d < gap) {
      gap = d;
      best = v;
    }
    const $q = $seen.push(v);
    // 後で見る側を先に積む。境目までの差が、いまの最良より大きければ捨てられる
    if (d < cut[v]) {
      stack.push(far[v]);
      limit.push(cut[v] - d);
      stack.push(near[v]);
      limit.push(0.0);
    } else {
      stack.push(near[v]);
      limit.push(d - cut[v]);
      stack.push(far[v]);
      limit.push(0.0);
    }
    $(`${v} 番までの距離は ${f(d)}。いまの最良は ${best} 番の ${f(gap)}。`, Plane("点", { box: [0, 0, 10, 10], circ: { p: [[ask[0], ask[1], gap]] }, pt: { i: p.filter((_, i) => i !== v && i !== best) as Pt[], c: v === best ? [] : [p[v]] as Pt[], d: [p[best]] as Pt[], p: [ask] as Pt[] }, text: p.map((q, i) => [q[0] + 0.2, q[1] + 0.2, `${i}`]) }), { 距離を測った数: $seen.length });
  }
  $(`いちばん近いのは ${best} 番。${n} 点のうち ${$seen.length} 点だけ測った。`, Plane("点", { box: [0, 0, 10, 10], circ: { p: [[ask[0], ask[1], gap]] }, pt: { i: p.filter((_, i) => i !== best && $seen.includes(i)) as Pt[], s: p.filter((_, i) => !$seen.includes(i)) as Pt[], d: [p[best]] as Pt[], p: [ask] as Pt[] }, text: p.map((q, i) => [q[0] + 0.2, q[1] + 0.2, `${i}`]) }), { 距離を測った数: $seen.length });
  return best;
}

export const card: Card = {
  id: "vantage-point-tree",
  name: "見晴らし点の木(VP 木)",
  category: "データ構造",
  sub: "空間分割構造",
  cost: "平均 O(log n)",
  summary: "座標がなくても「2 つの間の距離」さえ測れれば作れる木。1 つの点からの距離で、近い組と遠い組に分けていく。",
  about: [
    "単語どうしの違いや、音の似方のように、縦や横のない物の「近い物探し」では、座標で切る木が使えない。1991〜93 年ごろ、ウルマンやイアニロスは、ある点からの距離だけで内側と外側に分ければよいと考えた。使うのは「遠回りは近道より長い」という性質だけ。",
  ],
  steps: [
    "点を 1 つ選び、見晴らし点とする",
    "ほかの点を、そこからの距離の真ん中で内側・外側に分ける",
    "探すときは、近そうな側から先に見る",
    "いまの最良の円が境目にかからなければ、もう片方を見ない",
  ],
  traits: [
    "条件: 距離が三角不等式を満たすこと",
    "仲間: 整数の距離なら BK 木",
  ],
  legend: { c: "いま調べた点", d: "いちばん近い点", p: "探す場所", s: "見ずに済んだ点" },
  input: () => [[[5, 5], [2, 7], [8, 2], [1, 1], [7, 8], [3, 4], [9, 6], [4, 9], [6, 3]], [6.6, 3.8]],
  main: vpSearch,
  check: (out: int) => out === 8,
};
