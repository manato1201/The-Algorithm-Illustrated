import { $, Plot, f, range, type Card, type int, type Pt } from "../kit.ts";

function beamform(from2: int, mics: int): int {
  let best = -90, high = -1.0;
  const $h: Pt[] = [];
  for (let deg = -90; deg <= 90; deg += 10) {
    let power = 0.0;
    const $w: Pt[][] = range(mics).map(() => []);
    for (let t = 0; t < 40; t++) {
      let s = 0.0;
      for (let m = 0; m < mics; m++) {
        // マイクの間は波の半分の長さ。1 波は 10 サンプル
        const late = 5 * m * Math.sin((from2 * Math.PI) / 180), fix = 5 * m * Math.sin((deg * Math.PI) / 180);
        const v = Math.sin((2 * Math.PI * (t - late + fix)) / 10);
        s += v;
        if (t <= 20) $w[m].push([t, m * 2 + v * 0.8]);
      }
      power += (s * s) / (40 * mics * mics);
    }
    if (power > high) {
      high = power;
      best = deg;
    }
    const $a = $h.push([deg, power * 2]);
    if (deg % 20 === 10 || deg % 20 === -10 || deg === 90) $(`${deg} 度に向けて時間をずらし、${mics} 本を足す。強さは ${f(power * 2)}。${power * 2 > 0.95 ? "全部の波がそろった。" : "波の山と谷が打ち消し合う。"}`, Plot("ずらした後の、マイクごとの波", { line: { p: $w }, box: [0, -1, 20, mics * 2 - 1] }), Plot("向き(度)ごとの強さ", { line: { i: $h.length > 1 ? [$h.slice()] : [] }, pt: { [deg === 90 ? "i" : "c"]: [[deg, power * 2]], d: deg > from2 ? [[best, high * 2]] : [] }, box: [-90, 0, 90, 1.1] }));
  }
  return best;
}

export const card: Card = {
  id: "delay-and-sum-beamforming",
  name: "遅延和ビームフォーミング(聞く向きを決める)",
  category: "音響・信号処理",
  sub: "音声合成・分析",
  cost: "O(マイク × サンプル)",
  summary: "並べたマイクの音を、少しずつ時間をずらして足す。ねらった向きの音だけが強め合い、ほかの向きは弱まる。",
  about: [
    "マイクを 1 本置くと、まわりの音が全部入る。レーダーやソナーでは、並べた受信機の時間差を使って向きを知る方法が、第二次大戦のころから使われてきた。同じ考えで、机の上のスピーカーや会議のマイクも、話している人の方向へ「耳」を向けている。動く部品は 1 つもない。",
  ],
  steps: [
    "向きごとに、マイクに音が届く時間の差を計算する",
    "その差の分だけ、それぞれの音をずらす",
    "全部足して、強さを測る",
    "いちばん強い向きが、音の来る方向",
  ],
  traits: [
    "マイクを増やすと: ねらう幅がせまくなる",
  ],
  legend: { c: "いま向けた方向", d: "いちばん強い方向", p: "マイクの音" },
  input: () => [30, 6],
  main: beamform,
  check: (out: int) => out === 30,
};
