import { $, Cells, INF, Table, fill, maxOf, range, sorted, type Card, type int } from "../kit.ts";

function maximumGap(a: int[]): int {
  const n = a.length;
  let lo = a[0], hi = a[0];
  for (const x of a) {
    lo = Math.min(lo, x);
    hi = Math.max(hi, x);
  }
  const wide = Math.max(1, Math.floor((hi - lo + n - 2) / (n - 1))), m = Math.floor((hi - lo) / wide) + 1;
  const small = fill(m, INF), large = fill(m, -1);
  const $see = (say: string, i: number, b: number, d: number[][] = []) => $(say, Cells("数", a, { c: i }), Table("入れ物ごとの最小と最大", [small.map((v) => (v >= INF ? "" : v)), large.map((v) => (v < 0 ? "" : v))], { p: b >= 0 ? [[0, b], [1, b]] : [], d }, ["最小", "最大"], range(m).map((k) => `${lo + k * wide}〜`)));
  for (let i = 0; i < n; i++) {
    const b = Math.floor((a[i] - lo) / wide);
    small[b] = Math.min(small[b], a[i]);
    large[b] = Math.max(large[b], a[i]);
    $see(`${a[i]} を、${b} 番の入れ物に入れる。最小と最大だけを直す。`, i, b);
  }
  let best = 0, last = lo;
  let $d: number[][] = [], $b = 0;
  for (let b = 0; b < m; b++) {
    if (large[b] < 0) continue;
    if (small[b] - last > best) {
      best = small[b] - last;
      $d = [[1, $b], [0, b]];
    }
    last = large[b];
    $b = b;
  }
  $see(`入れ物の境目だけを見比べる。最大のすき間は ${best}。`, -1, -1, $d);
  return best;
}

export const card: Card = {
  id: "maximum-gap-buckets",
  name: "並べずに最大のすき間を測る",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n)",
  summary: "小さい順に並べたときの、となりどうしの最大の差を、並べ替えずに、入れ物ごとの最小と最大だけで求める。",
  about: [
    "並べ替えれば簡単だが、n log n の手間がかかる。n 個の数の全体の幅を n − 1 で割った長さより、最大のすき間は必ず大きいか等しい。だからその幅の入れ物に分ければ、同じ入れ物の中の差は答えになりえず、入れ物の境目だけを見ればよい。はとの巣の考えの、きれいな使い方。",
  ],
  steps: [
    "幅 = (最大 − 最小) ÷ (n − 1) の入れ物を並べる",
    "入れ物ごとに、最小と最大だけを覚える",
    "左から見て、前の入れ物の最大と、次の最小の差を比べる",
    "その最大が答え",
  ],
  traits: [
    "空の入れ物: とばして、次の空でない入れ物と比べる",
  ],
  legend: { c: "いま入れた数", p: "入れ物の最小と最大", d: "最大のすき間" },
  input: () => [[13, 2, 41, 25, 9, 30, 5, 44, 22]],
  main: maximumGap,
  check: (out: int) => out === (() => { const s = sorted([13, 2, 41, 25, 9, 30, 5, 44, 22]); return maxOf(s.slice(1).map((v, i) => v - s[i])); })(),
};
