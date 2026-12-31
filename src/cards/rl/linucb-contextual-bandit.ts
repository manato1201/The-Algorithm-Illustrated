import { $, Table, grid, nextRand, range, type Card, type int, type float } from "../kit.ts";

function linUcb(like: float[][], steps: int, alpha: float, seed: int): int[] {
  // 特徴が 0 か 1 なので、逆行列は「1 ÷ (1 + 見せた回数)」になる
  const n = like.length, seen = grid(n, 2, 0), gain = grid(n, 2, 0.0), out = [0, 0];
  let s = seed;
  for (let t = 0; t < steps; t++) {
    s = nextRand(s);
    const who = Math.floor(s / 512) % 2;
    let k = 0, high = -1.0;
    const $a: number[] = [], $b: number[] = [];
    for (let i = 0; i < n; i++) {
      const inv = 1 / (1 + seen[i][who]);
      const guess = gain[i][who] * inv, bonus = alpha * Math.sqrt(inv);
      $a.push(guess);
      $b.push(bonus);
      if (guess + bonus > high) {
        high = guess + bonus;
        k = i;
      }
    }
    s = nextRand(s);
    const r = s / 2147483647 < like[k][who] ? 1.0 : 0.0;
    seen[k][who]++;
    gain[k][who] += r;
    out[who] = k;
    if (t < 6 || t % 5 === 4) $(`${who ? "大人" : "若い人"}が来た。予想と自信のなさを足して、記事 ${k} を選ぶ。${r ? "読まれた。" : "読まれなかった。"}`, Table("この人への点(%)", [$a.map((v) => Math.round(v * 100)), $b.map((v) => Math.round(v * 100)), $a.map((v, i) => Math.round((v + $b[i]) * 100))], { d: range(n).map((i) => [0, i]), p: range(n).map((i) => [1, i]), c: [[2, k]] }, ["予想", "自信のなさ", "合計"], range(n).map((i) => `記事 ${i}`)), Table("見せた回数", [range(n).map((i) => seen[i][0]), range(n).map((i) => seen[i][1])], { c: [[who, k]] }, ["若い人", "大人"], range(n).map((i) => `記事 ${i}`)), { 人数: t + 1 });
  }
  // 最後に、見せた回数がいちばん多い記事を答えにする
  for (let w = 0; w < 2; w++) {
    let b = 0;
    for (let i = 1; i < n; i++) {
      if (seen[i][w] > seen[b][w]) b = i;
    }
    out[w] = b;
  }
  $(`若い人には記事 ${out[0]}、大人には記事 ${out[1]} を見せるようになった。`, Table("見せた回数", [range(n).map((i) => seen[i][0]), range(n).map((i) => seen[i][1])], { d: [[0, out[0]], [1, out[1]]] }, ["若い人", "大人"], range(n).map((i) => `記事 ${i}`)), { 人数: steps });
  return out;
}

export const card: Card = {
  id: "linucb-contextual-bandit",
  name: "LinUCB(文脈つきバンディット)",
  category: "強化学習",
  sub: "モデルベース・探索",
  cost: "1 回が O(腕 × 特徴²)",
  summary: "人の特徴から得を 1 次式で予想し、「まだ分からない分」を足して、相手に合わせて選ぶものを変える。",
  about: [
    "同じ記事でも、喜ぶ人と喜ばない人がいる。2010 年、リーたちは、人と記事の特徴から反応を予想し、自信のない組ほど試しに見せる方法を作り、ニュースのサイトで、文脈を使わない方法より多く読まれることを確かめた。おすすめを「試しながら直す」仕組みの基本の形。",
  ],
  steps: [
    "腕ごとに、特徴から得を予想する式を持つ",
    "予想 + 自信のなさ × α が最も大きい腕を選ぶ",
    "もらった得で、その腕の式だけを直す",
  ],
  traits: [
    "自信のなさ: 似た特徴の人に見せた回数が少ないほど大きい",
    "計算量: 特徴の数の表を、1 回ごとに直す",
  ],
  legend: { c: "選んだ腕", p: "自信のない分", d: "予想した得" },
  model: "特徴は「若い(1, 0)」と「大人(0, 1)」の 2 つで、腕は 3 つの記事です。",
  big: true,
  input: () => [[[0.9, 0.1], [0.4, 0.5], [0.1, 0.8]], 45, 0.9, 5],
  main: linUcb,
  check: (out: int[]) => out[0] === 0 && out[1] === 2,
};
