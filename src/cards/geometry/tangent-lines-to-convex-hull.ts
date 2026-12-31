import { $, Plane, f, type Card, type int, type float, type Pt } from "../kit.ts";

function tangents(hull: float[][], eye: float[]): int[] {
  const n = hull.length, see: int[] = [], out: int[] = [];
  const $e = (i: number) => [...hull[i], ...hull[(i + 1) % n]], $draw = (say: string, c: number) => $(say, Plane("多角形と、外の点", { box: [0, 0, 8, 7.4], poly: { i: [hull as Pt[]] }, seg: { p: see.flatMap((v, i) => (v && i !== c ? [$e(i)] : [])), s: see.flatMap((v, i) => (!v && i !== c ? [$e(i)] : [])), c: c >= 0 ? [$e(c)] : [], d: out.map((k) => [...eye, ...hull[k]]) }, pt: { c: [eye as Pt], d: out.map((k) => hull[k] as Pt) }, text: hull.map((p, i) => [p[0] + 0.12, p[1] + 0.12, `${i}`]) }));
  for (let i = 0; i < n; i++) {
    const a = hull[i], b = hull[(i + 1) % n];
    const cross = (b[0] - a[0]) * (eye[1] - a[1]) - (b[1] - a[1]) * (eye[0] - a[0]);
    see.push(cross < 0 ? 1 : 0);
    $draw(`辺 ${i}-${(i + 1) % n}。外積は ${f(cross)}。${cross < 0 ? "負なので、点から見える。" : "正なので、向こう側で見えない。"}`, i);
  }
  for (let i = 0; i < n; i++) {
    if (see[(i + n - 1) % n] !== see[i]) {
      out.push(i);
      $draw(`頂点 ${i} で、見える辺と見えない辺が入れ替わる。ここが接点。`, -1);
    }
  }
  return out;
}

export const card: Card = {
  id: "tangent-lines-to-convex-hull",
  name: "点から凸多角形への接線",
  category: "計算幾何",
  sub: "凸包・多角形",
  cost: "O(頂点の数)",
  summary: "外の点から見たとき、多角形の左の端と右の端に見える頂点を、辺が「こちらを向いているか」の変わり目で見つける。",
  about: [
    "見える範囲を調べたり、障害物をよける最短の道を引いたりするには、「端に見える角」が要る。角度を計算して比べると、三角関数も、1 周して戻る所の場合分けも必要になる。外積の符号だけで見れば、足し算と掛け算だけで正しく決まる。",
  ],
  steps: [
    "辺ごとに、点がその辺のどちら側にあるかを外積で見る",
    "「見える辺」と「見えない辺」の変わり目の頂点が接点",
    "変わり目は、ちょうど 2 か所",
  ],
  traits: [
    "速くする: 頂点が多いときは、二分探索で O(log n) にできる",
    "使い道: 凸包に点を 1 つ足す計算でも使う",
  ],
  legend: { c: "いま調べた辺", p: "見える辺", s: "見えない辺", d: "接線" },
  input: () => [[[3, 2], [5.4, 1.6], [7, 3], [7.2, 5], [5.6, 6.6], [3.4, 6], [2.2, 4]], [0.4, 0.6]],
  main: tangents,
  check: (out: int[], hull: float[][], eye: float[]) => out.length === 2 && out.every((k) => { const s = hull.map((v) => (hull[k][0] - eye[0]) * (v[1] - eye[1]) - (hull[k][1] - eye[1]) * (v[0] - eye[0])); return s.every((v) => v >= -1e-9) || s.every((v) => v <= 1e-9); }),
};
