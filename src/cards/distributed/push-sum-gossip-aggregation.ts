import { $, Graph, Plot, f, near, nextRand, series, sum, type Card, type int, type float } from "../kit.ts";

function pushSum(value: int[], rounds: int, seed: int): float[] {
  const n = value.length;
  let s: float[] = [], w: float[] = [];
  let r = seed;
  for (const v of value) {
    s.push(v);
    w.push(1.0);
  }
  const $h = value.map((v) => [v]), $mean = sum(value) / n;
  for (let t = 1; t <= rounds; t++) {
    const s2: float[] = [], w2: float[] = [];
    for (let i = 0; i < n; i++) {
      s2.push(s[i] / 2);
      w2.push(w[i] / 2);
    }
    const $e: number[][] = [];
    for (let i = 0; i < n; i++) {
      r = nextRand(r);
      const j = (i + 1 + (Math.floor(r / 64) % (n - 1))) % n;
      s2[j] += s[i] / 2;
      w2[j] += w[i] / 2;
      $e.push([i, j]);
    }
    s = s2;
    w = w2;
    $h.forEach((a, i) => a.push(s[i] / w[i]));
    $(`${t} 回目。半分ずつを、くじの相手に渡した。見積もりの幅は ${f(Math.max(...$h.map((a) => a.at(-1)!)) - Math.min(...$h.map((a) => a.at(-1)!)), 1)}。`, Graph("だれに渡したか", n, $e, {}, {}, { dir: true, sub: s.map((v, i) => f(v / w[i], 1)) }), Plot("それぞれの見積もり(横は回数)", { line: { c: $h.map((a) => series(a)), i: [[[0, $mean], [rounds, $mean]]] } }), { "s の合計": f(sum(s), 1), "w の合計": f(sum(w), 1) });
  }
  const out: float[] = [];
  for (let i = 0; i < n; i++) out.push(s[i] / w[i]);
  return out;
}

export const card: Card = {
  id: "push-sum-gossip-aggregation",
  name: "プッシュサム(うわさで平均を出す)",
  category: "分散システム",
  sub: "データ分散・整合性",
  cost: "およそ O(log 台数) 回",
  summary: "値と重みを半分ずつでたらめな相手に渡し続けると、まとめ役がいなくても、全員が全体の平均を知る。",
  about: [
    "何千台もの機械の平均の負荷を知りたいとき、1 台に集めるとそこが混み、止まれば何も分からない。2003 年、ケンペらは、値と重みの両方を配り、割り算をするだけで平均に近づくことを示した。合計は渡し合っても変わらないので、答えがずれていかない。",
  ],
  steps: [
    "値 s と重み w = 1 を持つ",
    "半分を手元に残し、半分をくじの相手に送る",
    "届いた分を足す",
    "s ÷ w が、いまの平均の見積もり",
  ],
  traits: [
    "長所: まとめ役がいらず、数回で全員がほぼ同じ答えになる",
    "注意: 途中で知らせが失われると、合計が変わってしまう",
  ],
  legend: { c: "見積もり", i: "本当の平均" },
  big: true,
  input: () => [[8, 40, 16, 72, 24, 56, 4, 36], 14, 3],
  main: pushSum,
  check: (out: float[]) => out.every((v) => near(v, 32, 0.5)),
};
