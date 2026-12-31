import { $, Cells, Plane, eq, fill, range, sortAsc, type Card, type int, type float, type Pt } from "../kit.ts";

function gridSearch(p: float[][], g: int, who: int): int[] {
  const n = p.length, start = fill(g * g + 1, 0), cell: int[] = [], order = fill(n, 0), out: int[] = [], looked: int[] = [];
  for (const [x, y] of p) {
    const c = Math.floor(y) * g + Math.floor(x);
    cell.push(c);
    start[c + 1]++;
  }
  const $see = (say: string, cells: number[], m: object) => $(say, Plane("点とマス", { box: [0, 0, g, g], line: { i: range(g + 1).flatMap((k) => [[[k, 0], [k, g]], [[0, k], [g, k]]]) as Pt[][] }, poly: { p: cells.map((c) => { const x = c % g, y = Math.floor(c / g); return [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]] as Pt[]; }) }, pt: { i: p.filter((_, i) => i !== who && !out.includes(i)) as Pt[], d: out.map((i) => p[i]) as Pt[], c: [p[who]] as Pt[] }, circ: { c: [[p[who][0], p[who][1], 1]] }, text: p.map((q, i) => [q[0] + 0.1, q[1] + 0.1, `${i}`]) }), Cells("マスごとの始まり", start), Cells("マスの順に並べた番号", order, m), { 調べた点: looked.length });
  $see("点がどのマスに入るかを数える。", [], {});
  for (let c = 0; c < g * g; c++) start[c + 1] += start[c];
  const at = start.slice(0, g * g);
  for (let i = 0; i < n; i++) {
    order[at[cell[i]]] = i;
    at[cell[i]]++;
  }
  $see("累積和で始まりを決め、番号をマスの順に並べ直す。", [], { d: range(n) });
  const cx = cell[who] % g, cy = Math.floor(cell[who] / g);
  for (let y = Math.max(0, cy - 1); y <= Math.min(g - 1, cy + 1); y++) {
    for (let x = Math.max(0, cx - 1); x <= Math.min(g - 1, cx + 1); x++) {
      const c = y * g + x;
      for (let k = start[c]; k < start[c + 1]; k++) {
        const j = order[k];
        if (j === who) continue;
        looked.push(j);
        if (Math.hypot(p[j][0] - p[who][0], p[j][1] - p[who][1]) <= 1) out.push(j);
      }
      $see(`マス (${x}, ${y}) の点だけを調べる。半径 1 の中にいたのは、ここまでで ${out.length} 個。`, [c], { c: range(start[c + 1] - start[c]).map((k) => start[c] + k) });
    }
  }
  return out;
}

export const card: Card = {
  id: "uniform-grid-neighbor-search",
  name: "均一な格子で近くの点を探す",
  category: "データ構造",
  sub: "空間分割構造",
  cost: "1 点が ほぼ O(近くの点の数)",
  summary: "空間を同じ大きさのマスに切り、点をマスごとに並べ直しておくと、近くを調べるときに周りの 9 マスだけを見れば済む。",
  about: [
    "粒の動きや群れの計算では、毎回「近くの相手」を探す。全部の組を調べると、1 万個で 1 億回になる。探す半径と同じ大きさのマスに切れば、相手は必ず周りの 9 マスの中にいる。数えて並べ直す作り方は、同時に動く計算機でも速く、粒の流体の計算でよく使われる。",
  ],
  steps: [
    "点ごとに、どのマスに入るかを数える",
    "マスごとの始まりの位置を、累積和で出す",
    "点の番号を、マスの順に並べ直す",
    "探すときは、周りの 9 マスの範囲だけを見る",
  ],
  traits: [
    "マスの大きさ: 探す半径と同じにする",
    "弱点: 点がかたよると、混んだマスで遅くなる",
  ],
  legend: { c: "探す点", p: "調べた点", d: "見つかった点", i: "調べなかった点" },
  input: () => [[[0.5, 0.6], [1.4, 2.2], [2.2, 1.7], [2.8, 2.6], [3.6, 1.1], [0.8, 3.3], [2.4, 3.4], [1.9, 2.4], [3.4, 3.7], [1.2, 0.8]], 4, 7],
  main: gridSearch,
  check: (out: int[], p: float[][]) => eq(sortAsc(out), range(10).filter((i) => i !== 7 && Math.hypot(p[i][0] - p[7][0], p[i][1] - p[7][1]) <= 1)),
};
