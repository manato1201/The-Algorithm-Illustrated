import { $, Plane, Table, eq, f, range, type Card, type int, type float, type Pt } from "../kit.ts";

function place(items: float[][]): int[] {
  // [中心 x, 中心 y, 半径]。全体は 8 × 8
  const out: int[] = [], $r: (string | number)[][] = [];
  for (const [x, y, r] of items) {
    let deep = 0, side = 8.0;
    while (side / 2 >= r * 2 && deep < 4) {
      side /= 2;
      deep++;
    }
    out.push(deep);
    const cx = Math.floor(x / side), cy = Math.floor(y / side);
    const $k = out.length - 1, $sq = (a: number, b: number, w: number) => [[a, b], [a + w, b], [a + w, b + w], [a, b + w]] as Pt[], $q = $r.push([$k, r * 2, side, deep, `(${cx}, ${cy})`]);
    $(`${$k} 番の直径は ${f(r * 2)}。1 辺 ${side} のマスなら、2 倍に広げた範囲に必ず収まる。深さ ${deep} に置く。`, Plane("8 × 8 の場所", { box: [-1, -1, 9, 9], poly: { i: [$sq(0, 0, 8), $sq(cx * side, cy * side, side)], p: [$sq((cx - 0.5) * side, (cy - 0.5) * side, side * 2)] }, circ: { c: [[x, y, r]], d: items.slice(0, $k).map((v) => [v[0], v[1], v[2]]) } }), Table("置き場所", $r, { c: range(5).map((i) => [$k, i]) }, undefined, ["番号", "直径", "1 辺", "深さ", "マス"]));
  }
  return out;
}

export const card: Card = {
  id: "loose-quadtree",
  name: "ゆるい四分木",
  category: "データ構造",
  sub: "空間分割構造",
  cost: "O(深さ)",
  summary: "マスを 2 倍に広げて重なりを許し、大きさのある物を「大きさだけで決まる深さ」に置けるようにした四分木。",
  about: [
    "ふつうの四分木では、小さな物でもマスの境目にかかると、いちばん上の大きなマスに置かれてしまい、いつも調べる物が増える。2000 年、ウルリッチは、マスの見張る範囲を 2 倍に広げれば、大きさと中心だけで置き場所が決まり、動く物の置き直しもすぐできることを示した。",
  ],
  steps: [
    "物の大きさから、深さを決める",
    "中心のある、その深さのマスに置く",
    "マスの見張る範囲は、元の 2 倍",
    "探すときは、広げた範囲が重なるマスをたどる",
  ],
  traits: [
    "長所: 置き直しが、木をたどらず計算だけで済む",
    "弱点: 調べるマスが少し増える",
  ],
  legend: { c: "いま置く物", p: "広げた範囲", d: "置いてある物", i: "元のマス" },
  input: () => [[[2.1, 6.2, 0.4], [4.0, 4.1, 0.3], [6.3, 2.0, 1.4], [5.1, 6.9, 0.8], [1.2, 1.4, 0.9], [3.9, 7.4, 0.2]]],
  main: place,
  check: (out: int[]) => eq(out, [3, 3, 1, 2, 2, 4]),
};
