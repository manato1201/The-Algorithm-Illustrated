import { $, Bars, Cells, f, fill, range, sortBy, type Card, type int } from "../kit.ts";

function graphSegment(a: int[], k: int): int[] {
  const n = a.length, root = range(n), size = fill(n, 1), inside = fill(n, 0);
  const edges = range(n - 1);
  sortBy(edges, (i) => Math.abs(a[i + 1] - a[i]));
  const $tone = () => { const names = [...new Set(range(n).map((i) => { let r = i; while (root[r] !== r) r = root[r]; return r; }))]; return range(n).map((i) => { let r = i; while (root[r] !== r) r = root[r]; return names.indexOf(r); }); };
  $("1 行の画素。右の方は、明暗の激しい模様になっている。", Bars("明るさ", a), Cells("領域の番号", $tone()));
  for (const e of edges) {
    let u = e, v = e + 1;
    while (root[u] !== u) u = root[u];
    while (root[v] !== v) v = root[v];
    const gap = Math.abs(a[e + 1] - a[e]);
    const room = Math.min(inside[u] + k / size[u], inside[v] + k / size[v]);
    const ok = gap <= room;
    if (ok) {
      root[v] = u;
      size[u] += size[v];
      inside[u] = Math.max(gap, Math.max(inside[u], inside[v]));
    }
    $(`${e} と ${e + 1} の違いは ${gap}。許せるのは ${f(room, 1)} まで。${ok ? "つなぐ。" : "つながない。"}`, Bars("明るさ", a, { [ok ? "c" : "s"]: [e, e + 1] }), Cells("領域の番号", $tone(), { [ok ? "c" : "s"]: [e, e + 1] }));
  }
  const out: int[] = [];
  for (let i = 0; i < n; i++) {
    let r = i;
    while (root[r] !== r) r = root[r];
    out.push(r);
  }
  return out;
}

export const card: Card = {
  id: "felzenszwalb-segmentation",
  name: "グラフに基づく領域分割",
  category: "コンピュータビジョン",
  sub: "セグメンテーション・追跡",
  cost: "O(n log n)",
  summary: "となりの画素との違いが小さい順につなぎ、領域の中のばらつきと比べて、つなぐかやめるかを決める。",
  about: [
    "1 つのしきい値で分けると、模様のある所は細かく割れ、なだらかな境目は見逃される。2004 年、フェルゼンスワルブとハッテンロッカーは「その領域の中の違い」を基準にし、模様の激しい所では寛大に、平らな所では厳しく判断するようにした。",
  ],
  steps: [
    "となりどうしの違いを枝の重みとし、小さい順に並べる",
    "両側の領域の「中でいちばん大きい違い + 余裕」と比べる",
    "どちらよりも小さければ、2 つをつなぐ",
  ],
  traits: [
    "計算量: 並べ替えと UnionFind で、ほぼ画素数に比例",
    "余裕の決め方: 小さい領域ほど大きくして、つながりやすくする",
  ],
  legend: { c: "いま見ている境目", s: "つながなかった境目", d: "同じ領域" },
  input: () => [[1, 2, 1, 2, 3, 8, 9, 8, 9, 5, 2, 8, 3, 7, 2], 6],
  main: graphSegment,
  check: (out: int[]) => new Set(out).size === 3,
};
