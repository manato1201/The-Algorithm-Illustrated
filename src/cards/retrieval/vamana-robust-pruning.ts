import { $, Plane, range, sortBy, type Card, type int, type float } from "../kit.ts";

function robustPrune(pts: float[][], alpha: float, limit: int): int[] {
  let left: int[] = [];
  for (let i = 1; i < pts.length; i++) left.push(i);
  sortBy(left, (i) => Math.hypot(pts[i][0], pts[i][1]));
  const out: int[] = [], $gone: number[] = [];
  const $see = (say: string, a: number) => $(say, Plane("点と枝", { box: [-3.6, -3, 3.9, 2.8], pt: { i: left.filter((i) => i !== a).map((i) => pts[i]), s: $gone.map((i) => pts[i]), d: out.filter((i) => i !== a).map((i) => pts[i]), p: a < 0 ? [] : [pts[a]], c: [pts[0]] }, seg: { d: out.map((i) => [...pts[0], ...pts[i]]) }, text: pts.map((p, i) => [p[0] + 0.12, p[1] + 0.12, `${i}`]) }), { 枝の数: out.length, 残りの候補: left.length });
  $see("自分(0 番)のまわりの候補を、近い順に見る。", -1);
  while (left.length > 0 && out.length < limit) {
    const a = left[0], keep: int[] = [];
    out.push(a);
    for (const i of left) {
      if (i === a) continue;
      const via = Math.hypot(pts[a][0] - pts[i][0], pts[a][1] - pts[i][1]), own = Math.hypot(pts[i][0], pts[i][1]);
      if (alpha * via > own) keep.push(i);
      else { const $q = $gone.push(i); }
    }
    const $n = left.length - 1 - keep.length;
    left = keep;
    $see(`いちばん近い ${a} 番へつなぐ。${a} を通れば十分近づける ${$n} 個は消す。`, a);
  }
  return out;
}

export const card: Card = {
  id: "vamana-robust-pruning",
  name: "ヴァマナの枝刈り(遠い道も残す)",
  category: "情報検索・ランキング",
  sub: "近似検索",
  cost: "1 点が O(候補の数²)",
  summary: "近い点へつないだら、「その点を通れば十分近づける」相手を消し、近い道と遠い道の両方を少ない本数で残す。",
  about: [
    "何十億もの点の近くを探すとき、網をメモリーに置ききれず、ディスクを読む回数を減らしたい。2019 年、スブラマニヤたちの DiskANN は、枝を α 倍だけ甘く残す枝刈りで、一気に近づける長い枝を混ぜた網を作り、少ない読みで正確に探せるようにした。",
  ],
  steps: [
    "候補を近い順に並べる",
    "いちばん近い点 a へつなぐ",
    "α × (a からの距離) が、自分からの距離以下になる候補を消す",
    "つなぐ数が上限になるまでくり返す",
  ],
  traits: [
    "α = 1: 近い枝ばかりが残る",
    "α = 1.2〜1.4: 長い枝が残り、少ない歩数で届く",
  ],
  legend: { c: "自分", d: "つないだ点", p: "いま選んだ点", s: "消した候補", i: "まだの候補" },
  input: () => [[[0, 0], [1, 0.4], [1.6, 0.8], [2.6, 1.0], [-0.6, 1.2], [-1.2, 2.2], [0.4, -1.4], [0.8, -2.6], [-1.8, -0.6], [-3, -1.2], [3.4, -1.6]], 1.3, 6],
  main: robustPrune,
  check: (out: int[], pts: float[][], alpha: float) => out[0] === 1 && range(10).every((i) => out.includes(i + 1) || out.some((a) => alpha * Math.hypot(pts[a][0] - pts[i + 1][0], pts[a][1] - pts[i + 1][1]) <= Math.hypot(pts[i + 1][0], pts[i + 1][1]))),
};
