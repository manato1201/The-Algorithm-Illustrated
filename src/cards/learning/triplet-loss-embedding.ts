import { $, Plane, copy2, f, maxOf, minOf, nextRand, pairs, type Card, type int, type float, type Pt } from "../kit.ts";

function triplet(start: float[][], kind: int[], steps: int, room: float, seed: int): float[][] {
  const p = copy2(start), n = p.length;
  let s = seed;
  for (let t = 0; t < steps; t++) {
    s = nextRand(nextRand(s));
    const a = s % n;
    // 仲間とよそ者を、くじで 1 つずつ選ぶ
    s = nextRand(nextRand(s));
    let far = s % n;
    while (far === a || kind[far] !== kind[a]) far = (far + 1) % n;
    s = nextRand(nextRand(s));
    let near2 = s % n;
    while (kind[near2] === kind[a]) near2 = (near2 + 1) % n;
    const df = Math.pow(p[far][0] - p[a][0], 2) + Math.pow(p[far][1] - p[a][1], 2);
    const dn = Math.pow(p[near2][0] - p[a][0], 2) + Math.pow(p[near2][1] - p[a][1], 2);
    const loss = Math.max(0, df - dn + room);
    if (t < 6 || t % 20 === 0) $(loss > 0 ? `${t + 1} 組目。仲間まで ${f(Math.sqrt(df))}、よそ者まで ${f(Math.sqrt(dn))}。損失 ${f(loss)} なので、引き寄せて押し離す。` : `${t + 1} 組目。もう十分に離れている。動かさない。`, Plane("置き場所", { box: [0, 1, 5.5, 6], seg: { d: [[...p[a], ...p[far]]], s: [[...p[a], ...p[near2]]] }, pt: { p: p.filter((_, i) => kind[i] === 0 && ![a, far, near2].includes(i)) as Pt[], i: p.filter((_, i) => kind[i] === 1 && ![a, far, near2].includes(i)) as Pt[], c: [p[a] as Pt], d: [p[far] as Pt], s: [p[near2] as Pt] }, text: p.map((q, i) => [q[0] + 0.15, q[1] + 0.15, "AB"[kind[i]]]) }), { 損失: f(loss) });
    if (loss <= 0) continue;
    for (let k = 0; k < 2; k++) {
      const u = p[a][k] - p[far][k], w = p[a][k] - p[near2][k];
      p[a][k] -= 0.05 * (u - w);
      p[far][k] += 0.05 * u;
      p[near2][k] -= 0.05 * w;
    }
  }
  return p;
}

export const card: Card = {
  id: "triplet-loss-embedding",
  name: "三つ組の損失(似た物を近くへ)",
  category: "機械学習",
  sub: "最適化基礎",
  cost: "1 組につき O(次元)",
  summary: "「基準・同じ仲間・違う仲間」の 3 つを組にして、同じ仲間を近づけ、違う仲間を決めた差より遠ざけるように置き場所を学ぶ。",
  about: [
    "顔の見分けでは、人の数だけ種類があり、新しい人も増える。種類を当てる代わりに、「同じ人は近く、違う人は遠く」なる置き場所を学べば、後から来た人も距離だけで見分けられる。2015 年、グーグルの FaceNet がこの方法で当時の記録を大きく塗りかえた。",
  ],
  steps: [
    "基準 a、同じ仲間 p、違う仲間 n を選ぶ",
    "損失 = max(0, d(a, p)² − d(a, n)² + 余裕)",
    "損失が 0 より大きければ、p を引き寄せ、n を押し離す",
    "組を替えてくり返す",
  ],
  traits: [
    "組の選び方: すでに離れている組では何も学べない。まぎらわしい組を選ぶ",
  ],
  legend: { c: "基準", d: "同じ仲間", s: "違う仲間", p: "仲間 A", i: "仲間 B" },
  big: true,
  input: () => [[[1, 2], [4, 3], [2, 5], [3, 2.2], [1.6, 3.6], [4.4, 4.8]], [0, 0, 0, 1, 1, 1], 240, 4, 3],
  main: triplet,
  check: (out: float[][], _start: float[][], kind: int[]) => maxOf(pairs(6).filter(([i, j]) => kind[i] === kind[j]).map(([i, j]) => Math.hypot(out[i][0] - out[j][0], out[i][1] - out[j][1]))) < minOf(pairs(6).filter(([i, j]) => kind[i] !== kind[j]).map(([i, j]) => Math.hypot(out[i][0] - out[j][0], out[i][1] - out[j][1]))),
};
