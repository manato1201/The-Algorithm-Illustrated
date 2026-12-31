import { $, Plane, f, near, type Card, type float } from "../kit.ts";

function leadShot(p: float[], v: float[], speed: float): float[] {
  const a = v[0] * v[0] + v[1] * v[1] - speed * speed;
  const b = 2 * (p[0] * v[0] + p[1] * v[1]);
  const c = p[0] * p[0] + p[1] * p[1];
  const d = b * b - 4 * a * c;
  if (d < 0) return [0.0, 0.0];
  const t = (-b - Math.sqrt(d)) / (2 * a);
  const hit = [p[0] + v[0] * t, p[1] + v[1] * t];
  $(`方程式を解くと、${f(t)} 秒後に当たる。`, Plane("撃つ人は (0, 0)", { box: [-0.5, -0.5, 12, 9], pt: { c: [p], d: [hit], i: [[0, 0]] }, seg: { c: [[...p, ...hit]], i: [[0, 0, ...p]] } }));
  for (let $k = 0; $k <= 5; $k++) { const $t = (t * $k) / 5, $q = [p[0] + v[0] * $t, p[1] + v[1] * $t], $r = [(hit[0] * $k) / 5, (hit[1] * $k) / 5]; $($k === 5 ? "同じ時刻に、同じ点に着いた。" : `${f($t, 1)} 秒後。相手と弾の距離は ${f(Math.hypot($q[0] - $r[0], $q[1] - $r[1]), 1)}。`, Plane("撃つ人は (0, 0)", { box: [-0.5, -0.5, 12, 9], pt: { c: [$q], p: [$r], d: [hit], i: [[0, 0]] }, seg: { c: [[...p, ...$q]], p: [[0, 0, ...$r]] } })); }
  return hit;
}

export const card: Card = {
  id: "aim-lead-prediction",
  name: "偏差撃ち(先を読む射撃)",
  category: "キャラクターAI・空間AI",
  sub: "ビヘイビア制御",
  cost: "O(1)",
  summary: "相手と弾が同じ時刻に着く点を 2 次方程式で求め、動く相手の少し先を撃つ。",
  about: [
    "動く相手のいまの場所を狙うと、弾が着くころには通り過ぎている。第 2 次大戦の高射砲では、この計算を歯車の機械が行っていた。相手の位置と速さ、弾の速さから「t 秒後の相手までの距離 = 弾の速さ × t」を解けば、当たる点が正確に決まる。",
  ],
  steps: [
    "相手の動きを p + v t とする",
    "|p + v t| = 弾の速さ × t を 2 乗して、t の 2 次方程式にする",
    "小さい方の正の t を使い、その時刻の相手の位置を狙う",
  ],
  traits: [
    "解がないとき: 相手が弾より速く逃げている",
    "手加減: わざと少しずらすと、避けられる敵になる",
  ],
  legend: { c: "相手", p: "弾", d: "当たる点" },
  input: () => [[2, 8], [1.5, -0.4], 2.5],
  main: leadShot,
  check: (out: float[]) => near(Math.hypot(...out), 2.5 * ((out[0] - 2) / 1.5), 1e-6),
};
