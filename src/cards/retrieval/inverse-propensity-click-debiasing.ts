import { $, Bars, f, fill, nextRand, range, type Card, type int, type float } from "../kit.ts";

function debias(truth: int[], seen: int[], shows: int, seed: int): float[] {
  // 文書 i はいつも i 位に出る。truth = 良さ(%)、seen = その順位が見られる確率(%)
  const n = truth.length, click = fill(n, 0), out = fill(n, 0.0);
  let s = seed;
  for (let t = 1; t <= shows; t++) {
    for (let i = 0; i < n; i++) {
      s = nextRand(s);
      const look = Math.floor(s / 64) % 100 < seen[i];
      s = nextRand(s);
      if (look && Math.floor(s / 64) % 100 < truth[i]) click[i]++;
    }
    if (t % 50 === 0) $(`${t} 回見せた。上の文書ほど見られるので、よく押される。`, Bars("押された数(1 位から 4 位)", click, { c: range(n) }), Bars("押された割合(%)", click.map((v) => Math.round((v / t) * 100)), { s: range(n) }), Bars("補った良さ(%)", out.map((v) => Math.round(v)), {}), { "本当の良さ(%)": truth.join(" / ") });
  }
  for (let i = 0; i < n; i++) {
    out[i] = (click[i] * 100 * 100) / (seen[i] * shows);
    $(`${i + 1} 位は ${seen[i]}% しか見られない。${seen[i]}% で割り戻すと、良さは ${f(out[i], 0)}%。`, Bars("押された数(1 位から 4 位)", click, { c: i }), Bars("押された割合(%)", click.map((v) => Math.round((v / shows) * 100)), { s: i }), Bars("補った良さ(%)", out.map((v) => Math.round(v)), { d: range(i + 1) }), { "本当の良さ(%)": truth.join(" / ") });
  }
  return out;
}

export const card: Card = {
  id: "inverse-propensity-click-debiasing",
  name: "クリックのかたよりの補正",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "O(クリックの数)",
  summary: "上にあるだけで押されやすい分を、「その順位が見られる確率」で割って戻し、本当に良い文書を見つける。",
  about: [
    "検索の結果は、1 位にあるだけでよく押される。押された数で学ぶと、いま上にある物がさらに上がり、下の良い物は見つからないままになる。2017 年、ヨアヒムスたちは、見られにくい順位の 1 クリックを重く数えれば、かたよりを打ち消せることを示した。",
  ],
  steps: [
    "順位ごとに、見られる確率を前もって測る",
    "クリック 1 回を、1 ÷ 確率 として数える",
    "補った数 ÷ 出した回数 が、本当の良さの見積もり",
  ],
  traits: [
    "確率の測り方: ときどき、わざと順番を入れ替えて比べる",
    "弱点: 確率がとても小さい順位では、数が大きく揺れる",
  ],
  legend: { i: "押された数", c: "補っている文書", d: "補った良さ", s: "補う前の良さ" },
  big: true,
  input: () => [[30, 80, 50, 20], [90, 60, 35, 20], 400, 7],
  main: debias,
  check: (out: float[]) => Math.abs(out[1] - 80) < 15 && Math.abs(out[2] - 50) < 15,
};
