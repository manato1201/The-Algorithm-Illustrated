import { $, Cells, Plot, curve, range, type Card, type int } from "../kit.ts";

function activeLearning(n: int, truth: int, most: int): int[] {
  // 点 0〜n-1。truth より小さければ A、以上なら B
  let lo = 0, hi = n - 1, asked = 0;
  const $a: number[] = [0], $b: number[] = [n - 1], $see = (say: string, c: number[]) => $(say, Cells("候補の点", range(n), { c, d: $a, s: $b }), Plot("自信の度合い(境目の予想で 0)", { line: { p: [curve((x) => Math.min(1, Math.abs(x - (lo + hi) / 2) / 8), 0, n - 1, 62)] }, pt: { c: c.map((x) => [x, Math.min(1, Math.abs(x - (lo + hi) / 2) / 8)]) } }), { 聞いた数: asked });
  $see("両端の答えだけを知っている。境目は、その真ん中あたりだと予想する。", []);
  while (hi - lo > 1 && asked < most) {
    const mid = Math.floor((lo + hi) / 2);
    asked++;
    $see(`いちばん自信のない点 ${mid} を、人に聞く。`, [mid]);
    const $q = (mid < truth ? $a : $b).push(mid);
    if (mid < truth) lo = mid;
    else hi = mid;
    $see(`答えは ${mid < truth ? "A" : "B"}。境目は ${lo} と ${hi} の間にある。`, []);
  }
  return [hi, asked];
}

export const card: Card = {
  id: "uncertainty-sampling-active-learning",
  name: "能動学習(自信のない所を聞く)",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "1 回が O(候補の数)",
  summary: "正解を付けてもらう点を、いちばん自信のない所から選び、少ない質問で境目を見つける。",
  about: [
    "写真に正解を付ける仕事は人の手間がかかる。でたらめに選んで聞くと、分かりきった点ばかり聞いてしまう。1994 年、ルイスとゲイルは、いまのモデルが最も迷っている点を人に聞くと、同じ成績に必要な数が大きく減ることを、文章の分類で示した。",
  ],
  steps: [
    "いまの正解だけで学ぶ",
    "いちばん自信のない点を選び、人に聞く",
    "答えを足して学び直す",
  ],
  traits: [
    "長所: 質問の数が大きく減る(境目が 1 つなら二分探索と同じ速さ)",
    "弱点: 境目の近くばかり聞くので、離れた所の別のかたまりに気付きにくい",
  ],
  legend: { i: "まだ聞いていない点", d: "答え A", s: "答え B", c: "いま聞く点", p: "境目の予想" },
  input: () => [32, 21, 6],
  main: activeLearning,
  check: (out: int[]) => out[0] === 21 && out[1] <= 6,
};
