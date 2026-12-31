import { $, Table, f, range, type Card, type int } from "../kit.ts";

function rasterize(t: int[][], h: int, w: int): int {
  let count = 0;
  const $on: number[][] = [];
  const area = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]);
  const x1 = Math.min(t[0][0], Math.min(t[1][0], t[2][0])), x2 = Math.max(t[0][0], Math.max(t[1][0], t[2][0]));
  const y1 = Math.min(t[0][1], Math.min(t[1][1], t[2][1])), y2 = Math.max(t[0][1], Math.max(t[1][1], t[2][1]));
  for (let y = y1; y < y2; y++) {
    const $new: number[][] = [];
    let $w: number[] = [];
    for (let x = x1; x < x2; x++) {
      const px = x + 0.5, py = y + 0.5;
      let inside = true;
      const $e: number[] = [];
      for (let k = 0; k < 3; k++) {
        const a = t[k], b = t[(k + 1) % 3];
        const e = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
        $e.push(e);
        if (e < 0) inside = false;
      }
      if (inside) {
        count++;
        $new.push([y, x]);
        $w = $e.map((v) => v / area);
      }
    }
    $($new.length ? `${y} 行目。3 つの辺の内側にある ${$new.length} 画素を塗る。右端の画素の割合は ${$w.map((v) => f(v)).join("、")}。` : `${y} 行目。内側の画素はない。`, Table("画素", range(h).map(() => range(w).map(() => "")), { c: $new, d: [...$on], p: range(x1, x2).filter((x) => !$new.some((q) => q[1] === x)).map((x) => [y, x]) }), { 塗った画素: count });
    $on.push(...$new);
  }
  return count;
}

export const card: Card = {
  id: "edge-function-rasterization",
  name: "エッジ関数による三角形の塗り",
  category: "CG・3Dレンダリング",
  sub: "ジオメトリ処理",
  cost: "O(囲む箱の画素数)",
  summary: "画素が 3 つの辺の「同じ側」にあるかを外積の符号で調べ、三角形の内側だけを塗る。画像処理の回路の中身。",
  about: [
    "1988 年、パイネダは、三角形の中かどうかを「3 本の辺それぞれのどちら側か」で決める方法を示した。1 画素ずつ独立に判定できるので、何百もの画素を同時に計算する機械にぴったり合う。同じ値を面積で割ると、色を混ぜる割合まで一緒に求まる。いまの GPU は、どれもこの形で動いている。",
  ],
  steps: [
    "三角形を囲む箱を求める",
    "箱の中の画素の中心で、3 つの外積を計算する",
    "全部が 0 以上なら塗る。値 ÷ 面積が、3 頂点の割合になる",
  ],
  traits: [
    "計算量: 1 画素が掛け算 6 回(足し算だけにもできる)",
    "長所: 画素ごとに独立なので、並列にしやすい",
  ],
  legend: { c: "いまの行で塗った", d: "塗った所", p: "囲む箱" },
  input: () => [[[1, 1], [11, 3], [4, 9]], 10, 13],
  main: rasterize,
  check: (out: int) => Math.abs(out - (10 * 8 - 2 * 3) / 2) <= 2,
};
