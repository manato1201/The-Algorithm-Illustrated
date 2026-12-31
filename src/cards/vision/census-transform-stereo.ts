import { $, Cells, INF, eq, fill, popcount, range, type Card, type int } from "../kit.ts";

function code(a: int[], i: int): int {
  let c = 0;
  for (let k = -2; k <= 2; k++) {
    if (k !== 0) c = c * 2 + (a[i + k] < a[i] ? 1 : 0);
  }
  return c;
}
function census(left: int[], right: int[], most: int): int[] {
  const n = left.length, out = fill(n, -1);
  for (let i = 2; i < n - 2; i++) {
    let best = 0, low = INF;
    const c = code(left, i);
    const $try: int[] = [];
    for (let d = 0; d <= most && i - d >= 2; d++) {
      const gap = popcount(c ^ code(right, i - d));
      $try.push(gap);
      if (gap < low) {
        low = gap;
        best = d;
      }
    }
    out[i] = best;
    $(`左の ${i} 番の並びは ${c.toString(2).padStart(4, "0")}。ずれ ${best} のとき、違いが ${low} 桁で最も少ない。`, Cells("左の写真の 1 行", left, { c: i }), Cells("右の写真の 1 行(少し明るい)", right, { d: i - best, p: range($try.length).map((d) => i - d).filter((x) => x !== i - best) }), Cells("ずれごとの違う桁数", $try, { d: best }), Cells("求めたずれ", out.map((v) => (v < 0 ? "" : v)), { c: i }));
  }
  return out;
}

export const card: Card = {
  id: "census-transform-stereo",
  name: "センサス変換",
  category: "コンピュータビジョン",
  sub: "エッジ・特徴検出",
  cost: "O(画素数 × 窓の大きさ)",
  summary: "まわりとの明暗の並びを 0 と 1 で表し、2 枚の写真で同じ場所を探す。",
  about: [
    "左右のカメラでは、同じ物でも明るさが少し違って写る。値をそのまま比べると間違えるので、「まわりより暗いか」の並びに変えてから比べる。1994 年に提案され、車の前方カメラなど、明るさが変わる場所で今も使われている。",
  ],
  steps: [
    "各画素のまわりを、自分より暗ければ 1、そうでなければ 0 と並べる",
    "2 枚の並びの、違う桁の数(ハミング距離)を数える",
    "いちばん違いの少ないずれを、その場所のずれとする",
  ],
  traits: [
    "長所: 明るさや濃淡の差に強い",
    "計算: 0 と 1 の比較なので、回路でもとても速い",
  ],
  legend: { c: "左の画素", p: "右で調べた画素", d: "合った場所" },
  input: () => [[3, 7, 2, 9, 5, 1, 8, 4, 6, 2], [9, 13, 6, 5, 11, 7, 3, 12, 9, 10], 4],
  main: census,
  check: (out: int[], left: int[]) => eq(out.slice(0, 2), [-1, -1]) && out.length === left.length,
};
