import { $, Bars, Table, fill, near, range, sum, type Card, type int, type float } from "../kit.ts";

function bradleyTerry(win: int[][], rounds: int): float[] {
  const n = win.length;
  let power: float[] = fill(n, 1 / n);
  $("勝敗の表。全員が同じ強さから始める。", Table("左が上に勝った回数", win.map((r, i) => r.map((v, j) => (i === j ? null : v))), undefined, range(n), range(n)), Bars("強さ(%)", power.map((v) => Math.round(v * 100))));
  for (let k = 0; k < rounds; k++) {
    const next: float[] = [];
    let total = 0.0;
    for (let i = 0; i < n; i++) {
      let won = 0, base = 0.0;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        won += win[i][j];
        base += (win[i][j] + win[j][i]) / (power[i] + power[j]);
      }
      next.push(won / base);
      total += won / base;
    }
    for (let i = 0; i < n; i++) next[i] /= total;
    power = next;
    $(`${k + 1} 回目。勝った数と相手の強さから、強さを計算し直した。`, Bars("強さ(%)", power.map((v) => Math.round(v * 1000) / 10), { c: range(1, n), d: 0 }));
  }
  return power;
}

export const card: Card = {
  id: "bradley-terry-model",
  name: "ブラッドリー・テリーモデル",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "1 回が O(n²)",
  summary: "「どちらがよいか」の勝ち負けだけから、それぞれの強さを数で求める。",
  about: [
    "10 点満点で点を付けてもらうと、人によって甘い辛いがある。2 つを比べるだけなら、だれでも答えやすい。勝つ確率を「自分の強さ ÷ 2 つの強さの合計」と考えると、勝敗の表から強さが逆算できる。いまは文章を作る AI の比べ合いにも使われる(1952 年)。",
  ],
  steps: [
    "全員の強さを同じ値から始める",
    "強さ = 勝った数 ÷ Σ(対戦数 ÷ 2 人の強さの合計)で直す",
    "変わらなくなるまでくり返す",
  ],
  traits: [
    "収束: 必ず 1 つの答えに近づく",
    "逐次版: 1 試合ごとに直すのがイロレーティング",
  ],
  legend: { c: "計算し直した強さ", d: "いちばん強い" },
  input: () => [[[0, 7, 8, 9], [3, 0, 6, 7], [2, 4, 0, 6], [1, 3, 4, 0]], 8],
  main: bradleyTerry,
  check: (out: float[]) => out[0] > out[1] && out[1] > out[2] && out[2] > out[3] && near(sum(out), 1),
};
