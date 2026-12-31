import { $, Bars, Heat, fill, grid, maxOf, nextRand, range, type Card, type int, type float } from "../kit.ts";

function successor(n: int, steps: int, g: float, seed: int): float[][] {
  const m = grid(n, n, 0.0), out = [fill(n, 0.0), fill(n, 0.0)];
  let s = 2, r = seed;
  const $see = (say: string, c: number, v: number[], goal: number) => $(say, Heat("通う回数の見込み(縦 = いまの場所、横 = 行き先)", m.map((q) => q.map((x) => +x.toFixed(1))), { c: c >= 0 ? range(n).map((k) => [c, k]) : [] }), Bars("場所の価値(× 100)", v.map((x) => Math.round(x * 100)), { p: goal, d: range(n).filter((k) => v[k] > 0 && k !== goal) }));
  for (let t = 1; t <= steps; t++) {
    r = nextRand(nextRand(r));
    const next = Math.max(0, Math.min(n - 1, s + (Math.floor(r / 8) % 2 === 0 ? 1 : -1)));
    for (let k = 0; k < n; k++) {
      const goal = (k === s ? 1.0 : 0.0) + g * m[next][k];
      m[s][k] += 0.1 * (goal - m[s][k]);
    }
    if (t <= 3 || t === 30 || t % 100 === 0) $see(`${t} 歩目。場所 ${s} から ${next} へ。${s} の行を、${next} の行に近づける。`, s, fill(n, 0), -1);
    s = next;
  }
  // ごほうびが右はしにあるときと、左はしに移ったとき
  for (let i = 0; i < n; i++) {
    out[0][i] = m[i][n - 1];
    out[1][i] = m[i][0];
  }
  $see(`ごほうびが ${n - 1} 番にあるとき。表とごほうびを掛けるだけで、価値が出る。`, -1, out[0], n - 1);
  $see("ごほうびが 0 番に移った。学び直さずに、掛け算だけで新しい価値が出る。", -1, out[1], 0);
  return out;
}

export const card: Card = {
  id: "successor-representation",
  name: "後継表現(どこへ行きそうかを覚える)",
  category: "強化学習",
  sub: "モデルベース・探索",
  cost: "更新 1 回が O(状態の数)",
  summary: "「ここから出ると、どの場所にどれくらい通うか」を学んでおく。ごほうびの場所が変わっても、掛け算だけで価値を出し直せる。",
  about: [
    "価値だけを学ぶ方法は、ごほうびの場所が変わると、初めから学び直しになる。地図を全部学ぶ方法は、考える手間が大きい。1993 年、ダヤンはその中間として、通う回数の見込みを学ぶ方法を考えた。脳の海馬の場所細胞の働きを、うまく説明できるとして、いまも注目されている。",
  ],
  steps: [
    "表 M[いまの場所][行き先] を 0 で始める",
    "動くたびに、M[s] を「いまの場所に 1 + γ × M[次の場所]」へ近づける",
    "価値 = M × ごほうび",
    "ごほうびが変わったら、掛け算だけやり直す",
  ],
  traits: [
    "強み: ごほうびが変わっても、学び直しが要らない",
    "弱点: 道がふさがるなど、動き方が変わると学び直す",
  ],
  legend: { c: "いまの場所の行", d: "価値", p: "ごほうびの場所" },
  big: true,
  input: () => [6, 400, 0.8, 4],
  main: successor,
  check: (out: float[][]) => out[1].indexOf(maxOf(out[1])) === 0 && out[0].indexOf(maxOf(out[0])) === 5,
};
