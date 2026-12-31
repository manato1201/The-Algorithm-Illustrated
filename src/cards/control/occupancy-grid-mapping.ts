import { $, Heat, f, grid, range, type Card, type int } from "../kit.ts";

function occupancy(world: int[][], at: int[], rays: int): int[][] {
  const h = world.length, w = world[0].length, score = grid(h, w, 0);
  for (let k = 0; k < rays; k++) {
    const a = (k * 2 * Math.PI) / rays;
    let y = at[0], x = at[1], step = 0.0;
    const $ray: number[][] = [];
    while (world[y][x] === 0) {
      step += 0.25;
      const ny = Math.round(at[0] + Math.sin(a) * step), nx = Math.round(at[1] + Math.cos(a) * step);
      if (ny !== y || nx !== x) {
        score[y][x]--;
        $ray.push([y, x]);
        y = ny;
        x = nx;
      }
    }
    score[y][x] += 3;
    $(`${f((a * 180) / Math.PI, 0)} 度の向きへ光を出す。${$ray.length} マス先で当たった。`, Heat("点数(高いほど壁らしい)", score, { c: $ray, s: [[y, x]] }, -8, 8), { 光の本数: k + 1 });
  }
  $("何本も出すと、壁と空きがはっきりする。", Heat("点数(高いほど壁らしい)", score, { s: range(h * w).filter((i) => score[Math.floor(i / w)][i % w] > 0).map((i) => [Math.floor(i / w), i % w]), d: range(h * w).filter((i) => score[Math.floor(i / w)][i % w] < 0).map((i) => [Math.floor(i / w), i % w]) }, -8, 8), { 光の本数: rays });
  return score;
}

export const card: Card = {
  id: "occupancy-grid-mapping",
  name: "占有格子地図",
  category: "制御・ロボティクス",
  sub: "状態推定",
  cost: "1 本の光が O(通るマス)",
  summary: "光の届いた道は「空き」、止まった所は「壁」として点数を足し、少しずつ確かな地図を作る。",
  about: [
    "1985 年、モラベックとエルフェスは、間違いの多い音の測距計から地図を作るため、マスごとに「物がある確からしさ」を持たせた。1 回の間違いでは変わらず、何度も同じ結果が出れば確かになる。点数を足すだけで済む形にしたので計算も速い。掃除ロボットの地図も同じ考え。",
  ],
  steps: [
    "光を出して、当たった所までの距離を測る",
    "通ったマスの点数を下げ、当たったマスの点数を上げる",
    "点数が高いマスを壁、低いマスを空きとみなす",
  ],
  traits: [
    "足し算でよい理由: 確率の比の対数で数えるため",
    "条件: 自分の居場所が分かっていること",
  ],
  legend: { c: "光が通った", s: "当たった", d: "空きと分かった" },
  input: () => [[[1, 1, 1, 1, 1, 1, 1], [1, 0, 0, 0, 0, 0, 1], [1, 0, 0, 0, 1, 0, 1], [1, 0, 0, 0, 0, 0, 1], [1, 1, 1, 1, 1, 1, 1]], [2, 2], 16],
  main: occupancy,
  check: (out: int[][]) => out[2][4] > 0 && out[2][3] < 0,
};
