import { $, Bars, Cells, f, fill, nextRand, range, sum, type Card, type int, type float } from "../kit.ts";

function dropout(x: float[], keep: float, rounds: int, seed: int): float[] {
  const n = x.length, total = fill(n, 0.0);
  let s = seed;
  for (let t = 1; t <= rounds; t++) {
    const now: float[] = [];
    for (let i = 0; i < n; i++) {
      s = nextRand(s);
      const v = s / 2147483647 < keep ? x[i] / keep : 0.0;
      now.push(v);
      total[i] += v;
    }
    const $off = range(n).filter((i) => now[i] === 0);
    if (t < 5 || t % 6 === 0) $(`${t} 回目の学習。${$off.length} 個を休ませ、残りを ${f(1 / keep, 1)} 倍する。`, Cells("元の値", x), Cells("くじの後の値", now.map((v) => f(v, 1)), { d: range(n).filter((i) => now[i] > 0), s: $off }), Bars("これまでの平均(元の値に近づく)", total.map((v) => Math.round((v / t) * 10) / 10), { c: range(n) }), { 合計: `元 ${sum(x)} / いま ${f(sum(now), 0)}` });
  }
  const out: float[] = [];
  for (const v of total) out.push(v / rounds);
  return out;
}

export const card: Card = {
  id: "dropout-regularization",
  name: "ドロップアウト",
  category: "機械学習",
  sub: "最適化基礎",
  cost: "O(値の数)",
  summary: "学習中だけ、値をくじで 0 にして通さず、特定の部品に頼りすぎない、ばらばらに役立つ特徴を学ばせる。",
  about: [
    "大きなネットワークは、部品どうしが「この相手がいるから間違いを直してもらえる」とかみ合いすぎて、初めて見るデータに弱くなる。2012 年、ヒントンたちは、毎回くじで半分を休ませると、これを防げることを示した。たくさんの小さなネットワークの平均を取るのと似た効き目がある。",
  ],
  steps: [
    "部品ごとに、残す確率 p でくじを引く",
    "外れた部品の値を 0 にする",
    "残った値を 1 ÷ p 倍して、合計の大きさを保つ",
    "使うときは、全部の部品をそのまま使う",
  ],
  traits: [
    "目安: 残す確率は、中の層で 0.5、入り口で 0.8 ほど",
    "注意: バッチ正規化と一緒に使うと、効き目がぶつかることがある",
  ],
  legend: { d: "残した部品", s: "休ませた部品", c: "何回もの平均" },
  big: true,
  input: () => [[4, 2, 6, 3, 5, 1, 7, 2], 0.5, 40, 6],
  main: dropout,
  check: (out: float[], x: float[]) => out.every((v, i) => Math.abs(v - x[i]) < x[i] * 0.45),
};
