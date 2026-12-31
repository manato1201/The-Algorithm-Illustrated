import { $, Plane, range, type Card, type int, type float } from "../kit.ts";

function walker(steps: int, speed: float, reach: float): int {
  const foot = [-0.6, 0.6], from = [0.0, 0.0], to = [0.0, 0.0], up = [0.0, 0.0];
  let x = 0.0, count = 0;
  for (let t = 0; t < steps; t++) {
    x += speed;
    for (let k = 0; k < 2; k++) {
      if (up[k] > 0) {
        up[k] += 0.25;
        const u = Math.min(1.0, up[k]);
        foot[k] = from[k] + (to[k] - from[k]) * u;
        if (up[k] >= 1) up[k] = 0;
      } else if (x - foot[k] > reach && up[1 - k] === 0) {
        up[k] = 0.01;
        from[k] = foot[k];
        to[k] = x + reach * 0.8;
        count++;
      }
    }
    if (t % 3 === 0) { const $f = range(2).map((k) => [foot[k], up[k] > 0 ? 0.6 * Math.sin(Math.min(1, up[k]) * Math.PI) : 0]); $(up[0] + up[1] > 0 ? "遠くなった足を持ち上げ、体の少し前へ運ぶ。" : "両足とも地面に着いている。体だけが進む。", Plane("横から見た図", { box: [-1, -0.4, 10, 3.2], seg: { i: [[-1, 0, 10, 0]], p: $f.map((q) => [x, 2.2, ...q]) }, circ: { p: [[x, 2.5, 0.35]] }, pt: { c: $f.filter((_, k) => up[k] > 0), d: $f.filter((_, k) => up[k] === 0) } }), { 歩数: count }); }
  }
  return count;
}

export const card: Card = {
  id: "procedural-foot-placement",
  name: "足の置き直し(自動の歩行)",
  category: "CG・3Dレンダリング",
  sub: "アニメーション",
  cost: "1 コマが O(足の数)",
  summary: "体が進んで足が離れすぎたら、行き先の少し前へ弧を描いて置き直し、動きを作らずに歩かせる。",
  about: [
    "足の多い生き物の歩きを、手で作るのは大変で、地面の形にも合わせられない。「足は地面に止まっている。遠くなったら動かす」という決まりだけで、どんな速さでも、どんな地面でも歩き出す。向かい合う足が同時に浮かないようにすると、本物のように見える。",
  ],
  steps: [
    "足は、地面の同じ場所に止めておく",
    "体から決まった距離より離れたら、前の方へ置き直す",
    "置き直す間は、弧を描いて持ち上げる",
  ],
  traits: [
    "決まり: となりの足が浮いている間は動かさない",
    "仕上げ: 足先の場所から、2 本の骨の計算で関節を決める",
  ],
  legend: { c: "浮いている足", d: "地面の足", p: "体" },
  input: () => [48, 0.18, 1.3],
  main: walker,
  check: (out: int) => out > 4,
};
