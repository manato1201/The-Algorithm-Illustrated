import { $, Plane, eq, f, type Card, type int, type float } from "../kit.ts";

function gridRay(start: float[], dir: float[], walls: int[][], w: int, h: int): int[][] {
  let x = Math.floor(start[0]), y = Math.floor(start[1]);
  const dx = 1 / dir[0], dy = 1 / dir[1];
  let tx = (x + 1 - start[0]) * dx, ty = (y + 1 - start[1]) * dy;
  const out = [[x, y]], $q = (a: number, b: number) => [[a, b], [a + 1, b], [a + 1, b + 1], [a, b + 1]];
  let hit = false;
  while (x < w && y < h && !hit) {
    const $a = tx, $b = ty, $right = tx < ty;
    if (tx < ty) {
      x++;
      tx += dx;
    } else {
      y++;
      ty += dy;
    }
    if (x >= w || y >= h) break;
    out.push([x, y]);
    for (const c of walls) {
      if (c[0] === x && c[1] === y) hit = true;
    }
    $(`縦線まで ${f($a)}、横線まで ${f($b)}。近い${$right ? "縦線を越えて右" : "横線を越えて上"}のマスへ。${hit ? "壁に当たった。" : ""}`, Plane("格子と光線", { box: [0, 0, w, h], poly: { d: out.slice(0, -1).map(([a, b]) => $q(a, b)), c: [$q(x, y)], s: walls.filter((c) => !(c[0] === x && c[1] === y)).map(([a, b]) => $q(a, b)) }, seg: { i: [[...start, start[0] + dir[0] * 11, start[1] + dir[1] * 11]] } }), { 通ったマス: out.length });
  }
  return out;
}

export const card: Card = {
  id: "dda-grid-traversal",
  name: "格子をたどる光線(DDA)",
  category: "CG・3Dレンダリング",
  sub: "可視性・最適化",
  cost: "O(通るマスの数)",
  summary: "次の縦線と横線のどちらに早くぶつかるかだけを比べ、光線の通るマスを 1 つも飛ばさずにたどる。",
  about: [
    "少しずつ進んで調べると、マスの角をかすめる所を見落とす。1987 年、アマナティデスとウーは、足し算と大小の比較だけで、通るマスを順番通りに全部たどる短い方法を示した。四角い箱でできた世界を描くゲームや、光線の計算を速くする格子で、いまもそのまま使われている。",
  ],
  steps: [
    "次の縦線・横線までの光線の長さを求める",
    "短い方へ 1 マス進み、その分の長さを足す",
    "壁に着くか、外へ出るまでくり返す",
  ],
  traits: [
    "計算量: 1 マスに足し算と比較が 1 回ずつ",
    "長所: 角をかすめるマスも見落とさない",
  ],
  legend: { c: "いまのマス", d: "通ったマス", s: "壁", i: "光線" },
  input: () => [[1.3, 0.6], [0.8, 0.6], [[8, 6], [3, 4], [5, 1]], 10, 8],
  main: gridRay,
  check: (out: int[][]) => eq(out.at(-1), [8, 6]) || out.length > 8,
};
