import { $, Plane, f, near, type Card, type int, type float } from "../kit.ts";

function region(x: float, y: float, w: int[]): int {
  let c = 0;
  if (x < w[0]) c += 1;
  if (x > w[2]) c += 2;
  if (y < w[1]) c += 4;
  if (y > w[3]) c += 8;
  return c;
}
function cohenSutherland(s: int[], w: int[]): float[] {
  let x0 = s[0] + 0.0, y0 = s[1] + 0.0, x1 = s[2] + 0.0, y1 = s[3] + 0.0;
  const $see = (m: string, e: number[][]) => Plane("窓と線分", { box: [-4, -2, 13, 12], poly: { i: [[[w[0], w[1]], [w[2], w[1]], [w[2], w[3]], [w[0], w[3]]]] }, seg: { i: [[0, -2, 0, 12], [10, -2, 10, 12], [-4, 0, 13, 0], [-4, 7, 13, 7]], [m]: [[x0, y0, x1, y1]] }, pt: { s: e } }), $b = (c: number) => c.toString(2).padStart(4, "0");
  while (true) {
    const a = region(x0, y0, w), b = region(x1, y1, w);
    $(`端の番号は ${$b(a)} と ${$b(b)}。${a === 0 && b === 0 ? "どちらも 0 なので、全部見える。" : a & b ? "同じビットがあるので、全部見えない。" : "まだ決まらない。"}`, $see(a === 0 && b === 0 ? "d" : "c", []), { "番号(上下右左)": `${$b(a)} / ${$b(b)}` });
    if (a === 0 && b === 0) return [x0, y0, x1, y1];
    if ((a & b) !== 0) return [];
    const c = a !== 0 ? a : b;
    let x = 0.0, y = 0.0;
    if (c >= 8) {
      x = x0 + ((x1 - x0) * (w[3] - y0)) / (y1 - y0);
      y = w[3] + 0.0;
    } else if (c >= 4) {
      x = x0 + ((x1 - x0) * (w[1] - y0)) / (y1 - y0);
      y = w[1] + 0.0;
    } else if (c >= 2) {
      x = w[2] + 0.0;
      y = y0 + ((y1 - y0) * (w[2] - x0)) / (x1 - x0);
    } else {
      x = w[0] + 0.0;
      y = y0 + ((y1 - y0) * (w[0] - x0)) / (x1 - x0);
    }
    if (a !== 0) {
      x0 = x;
      y0 = y;
    } else {
      x1 = x;
      y1 = y;
    }
    $(`${c >= 8 ? "上" : c >= 4 ? "下" : c >= 2 ? "右" : "左"}にはみ出した端を、窓の辺の (${f(x, 1)}, ${f(y, 1)}) まで縮めた。`, $see("c", [[x, y]]));
  }
  return [];
}

export const card: Card = {
  id: "cohen-sutherland-clipping",
  name: "コーエン・サザランド法",
  category: "計算幾何",
  sub: "分割統治・走査",
  cost: "O(1)",
  summary: "平面を 9 つの区画に分け、4 ビットの番号だけで、線分が窓の外かを素早く見分ける。",
  about: [
    "画面に絵を描くとき、ほとんどの線は「全部見える」か「全部見えない」。端の点がどの区画にあるかを 4 ビットで表すと、両方 0 なら全部見え、両方に同じビットがあれば全部見えない。計算が重い交点は、残りの場合だけで済む。1967 年の方法。",
  ],
  steps: [
    "端の点に、左・右・下・上のどこにはみ出しているかの番号を付ける",
    "両方 0 なら全部見える。共通のビットがあれば全部見えない",
    "どちらでもなければ、はみ出した端を窓の辺まで縮めて、くり返す",
  ],
  traits: [
    "長所: ほとんどの線を、計算なしで決められる",
    "短所: 何度も縮める場合がある",
  ],
  legend: { c: "いまの線分", s: "縮めた端", d: "見える部分" },
  input: () => [[-3, 2, 9, 11], [0, 0, 10, 7]],
  main: cohenSutherland,
  check: (out: float[]) => near(out[0], 0) && near(out[1], 4.25) && near(out[3], 7) && near(out[2], -3 + 12 * 5 / 9),
};
