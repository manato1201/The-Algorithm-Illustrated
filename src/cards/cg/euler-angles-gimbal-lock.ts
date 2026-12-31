import { $, Bars, Plane, near, range, type Card, type float } from "../kit.ts";

function gimbal(mid: float[]): float[] {
  const out: float[] = [];
  for (const deg of mid) {
    const b = (deg * Math.PI) / 180;
    // 外の軸 = z、内の軸 = 真ん中の角だけ倒れた x
    const ax = Math.cos(b), az = -Math.sin(b);
    const free = Math.sqrt(1 - az * az);
    out.push(free);
    const $lock = free < 0.05;
    $(`真ん中の角は ${deg}°。${$lock ? "外と内の軸が重なった。どちらを回しても、同じ動きにしかならない。" : `2 つの軸のなす角は ${Math.round((Math.acos(Math.min(1, Math.abs(az))) * 180) / Math.PI)}°。`}`, Plane("回す軸(横から見た図)", { box: [-1.3, -1.3, 1.3, 1.3], circ: { i: [[0, 0, 1]] }, seg: { p: [[0, -1.2, 0, 1.2]], [$lock ? "s" : "c"]: [[-1.1 * ax, -1.1 * az, 1.1 * ax, 1.1 * az]] }, text: [[0.08, 1.12, "外の軸"], [1.0 * ax + 0.05, 1.0 * az - 0.16, "内の軸"]] }), Bars("残っている自由さ(%)", out.map((v) => Math.round(v * 100)), { d: range(out.length).filter((k) => out[k] >= 0.05), s: range(out.length).filter((k) => out[k] < 0.05) }));
  }
  return out;
}

export const card: Card = {
  id: "euler-angles-gimbal-lock",
  name: "オイラー角とジンバルロック",
  category: "CG・3Dレンダリング",
  sub: "アニメーション",
  cost: "O(1)",
  summary: "向きを 3 つの角度で表すと、真ん中の角が 90° のとき 2 つの軸が重なり、回せる向きが 1 つ減ってしまう。",
  about: [
    "18 世紀にオイラーは、どんな向きも 3 回の回転で表せることを示した。だが、輪を 3 つ重ねた姿勢の計器では、真ん中の輪が 90° 回ると、外と内の輪が重なってしまう。アポロ計画の宇宙船でも、この向きを避けて飛ぶ必要があった。いまは四元数を使って避けることが多い。",
  ],
  steps: [
    "3 つの角度の順に、x・y・z の軸で回す",
    "真ん中の角を増やしていく",
    "外の軸と内の軸の、なす角を測る",
    "90° で重なり、3 つ目の自由がなくなる",
  ],
  traits: [
    "避け方: 四元数で覚える、角度の順番を変える、真上を向かせない",
  ],
  legend: { c: "内側の軸", p: "外側の軸", s: "重なった", d: "自由さの度合い" },
  input: () => [[0, 20, 45, 70, 85, 90, 110]],
  main: gimbal,
  check: (out: float[]) => near(out[0], 1) && near(out[5], 0) && near(out[2], Math.SQRT1_2),
};
