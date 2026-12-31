import { $, Plane, eq, f, range, sum, type Card, type int, type float } from "../kit.ts";

function visionCone(who: float[][], far: float, limit: float): int[] {
  // 敵は (4, 4) にいて、右上 (0.8, 0.6) を向いている
  const out: int[] = [], ex = 4.0, ey = 4.0, fx = 0.8, fy = 0.6;
  const $a = Math.atan2(fy, fx), $arc = [[ex, ey], ...range(13).map((i) => [ex + far * Math.cos($a - Math.PI / 4 + (i * Math.PI) / 24), ey + far * Math.sin($a - Math.PI / 4 + (i * Math.PI) / 24)])];
  $("敵の前に、90 度の扇形の視野がある。", Plane("視野", { box: [0, 0, 10.5, 10.5], poly: { p: [$arc] }, pt: { i: who }, seg: { c: [[ex, ey, ex + 1.6 * fx, ey + 1.6 * fy]] } }));
  for (const [x, y] of who) {
    const dx = x - ex, dy = y - ey;
    const d = Math.hypot(dx, dy);
    const c = (dx * fx + dy * fy) / d;
    out.push(d <= far && c >= limit ? 1 : 0);
    $(`(${x}, ${y}) まで ${f(d, 1)}。内積から求めた値は ${f(c)}。${d > far ? "遠すぎて見えない。" : c >= limit ? `${f(limit)} 以上なので見える。` : `${f(limit)} より小さく、視野の外。`}`, Plane("視野", { box: [0, 0, 10.5, 10.5], poly: { p: [$arc] }, pt: { i: who.slice(out.length), d: who.filter((_, i) => out[i] === 1), s: who.filter((_, i) => out[i] === 0), c: [[ex, ey]] }, seg: { c: [[ex, ey, x, y]] } }), { 見えた数: sum(out) });
  }
  return out;
}

export const card: Card = {
  id: "vision-cone-detection",
  name: "視野の扇形の判定",
  category: "キャラクターAI・空間AI",
  sub: "空間認識・知覚",
  cost: "1 体が O(1)",
  summary: "内積だけで「前を向いた扇形の中にいるか」を調べ、角度を求める関数を使わずに見えたかを決める。",
  about: [
    "敵が真後ろの相手に気づくのは不自然だ。角度を求めて比べればよいが、逆三角関数は重く、角度の折り返しの扱いも間違えやすい。向きと相手への矢印の内積は、角度が小さいほど大きくなる。それを「視野の半分の cos」と比べるだけで、同じ判定ができる。",
  ],
  steps: [
    "敵から相手への矢印を求める。遠すぎれば見えない",
    "敵の向きとの内積を、長さで割る",
    "視野の半分の cos より大きければ、扇形の中",
  ],
  traits: [
    "計算量: 掛け算が数回だけ",
    "仕上げ: この後で、壁にさえぎられていないかを調べる",
  ],
  legend: { c: "調べている相手", d: "見えた", s: "見えない", p: "視野" },
  input: () => [[[7, 5], [8, 2], [3, 7], [6, 8], [1, 3], [10, 6.4]], 6, 0.7071],
  main: visionCone,
  check: (out: int[]) => eq(out, [1, 0, 0, 1, 0, 0]),
};
