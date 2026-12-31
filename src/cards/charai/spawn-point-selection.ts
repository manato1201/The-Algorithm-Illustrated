import { $, Cells, INF, Plane, fill, type Card, type int } from "../kit.ts";

function spawnPoint(spot: int[][], foe: int[][], pal: int[][], times: int): int[] {
  const used = fill(spot.length, 0), out: int[] = [];
  for (let t = 0; t < times; t++) {
    let best = 0;
    const score: int[] = [];
    for (let i = 0; i < spot.length; i++) {
      let nf = INF, np = INF;
      for (const [x, y] of foe) nf = Math.min(nf, Math.abs(spot[i][0] - x) + Math.abs(spot[i][1] - y));
      for (const [x, y] of pal) np = Math.min(np, Math.abs(spot[i][0] - x) + Math.abs(spot[i][1] - y));
      const v = nf * 3 - np - used[i] * 8;
      score.push(v);
      if (v > score[best]) best = i;
      if (t === 0) $(`${i} 番: 敵まで ${nf}、味方まで ${np}。点は ${v}。`, Plane("地図", { box: [0, 0, 10, 8], pt: { i: spot.filter((_, k) => k !== i), c: [spot[i]], s: foe, p: pal }, text: spot.map((q, k) => [q[0] + 0.4, q[1] + 0.4, String(k)]) }), Cells("点", score, { c: i }));
    }
    used[best] += 2;
    for (let i = 0; i < spot.length; i++) used[i] = Math.max(0, used[i] - 1);
    out.push(best);
    $(`${t + 1} 人目は ${best} 番に出す。使った場所は、次は点が下がる。`, Plane("地図", { box: [0, 0, 10, 8], pt: { i: spot.filter((_, k) => k !== best), d: [spot[best]], s: foe, p: pal }, text: spot.map((q, k) => [q[0] + 0.4, q[1] + 0.4, String(k)]) }), Cells("点", score, { d: best }));
  }
  return out;
}

export const card: Card = {
  id: "spawn-point-selection",
  name: "出現場所の選び方",
  category: "キャラクターAI・空間AI",
  sub: "メタAI・ペーシング制御",
  cost: "O(場所の数 × 人数)",
  summary: "敵からの遠さ・味方の近さ・最近使われたかを点にして足し、倒された人が安全に戻れる場所を選ぶ。",
  about: [
    "対戦ゲームで、戻った瞬間にまた倒されるほど腹の立つことはない。場所をくじで決めると、必ずそれが起こる。敵が近いほど大きく減点し、味方が近ければ少し加点し、直前に使われた場所も避ける。点の付け方が、そのまま対戦の遊びやすさになる。",
  ],
  steps: [
    "候補ごとに、いちばん近い敵までの距離を求める",
    "味方の近さを足し、最近使われた場所は減点する",
    "いちばん高い場所に出す",
  ],
  traits: [
    "計算量: 全部の組の距離を調べるだけ",
    "注意: 点が同じくらいならくじで選ぶと、待ちぶせを防げる",
  ],
  legend: { c: "調べている場所", s: "敵", p: "味方", d: "選んだ場所" },
  input: () => [[[1, 1], [9, 1], [1, 7], [9, 7], [5, 4]], [[8, 6], [6, 2]], [[2, 5], [3, 6]], 3],
  main: spawnPoint,
  check: (out: int[]) => out[0] === 2,
};
