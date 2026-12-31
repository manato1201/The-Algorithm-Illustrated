import { $, Cells, Plane, fill, nextRand, type Card, type int, type float } from "../kit.ts";

function miniBatch(n: int, k: int, rounds: int, batch: int, seed: int): float {
  const pts: float[][] = [], home = [[1.5, 1.5], [5.0, 2.0], [3.0, 5.0]];
  let s = seed;
  for (let i = 0; i < n; i++) {
    s = nextRand(s);
    const x = home[i % 3][0] + (s / 2147483647) * 2 - 1;
    s = nextRand(s);
    pts.push([x, home[i % 3][1] + (s / 2147483647) * 2 - 1]);
  }
  const c = [[2.5, 2.6], [3.4, 2.4], [3.2, 3.4]], count = fill(k, 0);
  for (let t = 1; t <= rounds; t++) {
    const pick: int[] = [], $s: number[][] = [], $o = c.map((q) => [...q]);
    for (let b = 0; b < batch; b++) {
      s = nextRand(s);
      pick.push(Math.floor(s / 64) % n);
    }
    for (const i of pick) {
      let j = 0;
      for (let q = 1; q < k; q++) {
        if (Math.hypot(pts[i][0] - c[q][0], pts[i][1] - c[q][1]) < Math.hypot(pts[i][0] - c[j][0], pts[i][1] - c[j][1])) j = q;
      }
      count[j]++;
      const $z = $s.push([...pts[i], ...$o[j]]);
      for (let d = 0; d < 2; d++) c[j][d] += (pts[i][d] - c[j][d]) / count[j];
    }
    $(`${t} 回目。${batch} 点だけを引いて、中心を動かす。`, Plane("点と中心", { box: [0, 0, 6.5, 6.5], pt: { i: pts, c: pick.map((i) => pts[i]), d: c }, seg: { p: $s }, circ: { d: c.map((q) => [q[0], q[1], 0.18]) } }), Cells("中心ごとの、これまでの個数", count));
  }
  let worst = 0.0;
  for (const h of home) {
    let near = 1.0e9;
    for (const q of c) near = Math.min(near, Math.hypot(h[0] - q[0], h[1] - q[1]));
    worst = Math.max(worst, near);
  }
  return worst;
}

export const card: Card = {
  id: "mini-batch-k-means",
  name: "ミニバッチ k 平均法",
  category: "機械学習",
  sub: "教師なし学習",
  cost: "1 回が O(引いた数 × k)",
  summary: "全部の点を見ずに、くじで引いた少しの点だけで中心を動かし、大量のデータを素早く分ける。",
  about: [
    "k 平均法は、1 回ごとに全部の点を見るので、何億点もあると遅い。2010 年、スカリーは、数十点ずつ引いて、中心ごとに「これまでの個数」で割った小さな一歩だけ動かせば、ほとんど同じ答えにずっと速く着くことを示した。流れてくるデータにもそのまま使える。",
  ],
  steps: [
    "くじで少しの点を引く",
    "それぞれを、いちばん近い中心に割り当てる",
    "中心を、(1 ÷ その中心のこれまでの個数) だけ点へ寄せる",
  ],
  traits: [
    "長所: 点の数が増えても、1 回の時間が変わらない",
    "弱点: 答えは、全部を見る方法よりわずかに粗い",
  ],
  legend: { i: "点", c: "いま引いた点", d: "中心", p: "割り当て" },
  big: true,
  input: () => [60, 3, 14, 6, 4],
  main: miniBatch,
  check: (out: float) => out < 1.2,
};
