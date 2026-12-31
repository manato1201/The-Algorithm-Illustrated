import { $, Bars, Heat, f, grid, type Card, type int, type float } from "../kit.ts";

function gabor(n: int, turns: int): int {
  const half = Math.floor(n / 2), img: float[][] = grid(n, n, 0.0), score: float[] = [];
  // 60 度の向きに並んだ縞の画像
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) img[y][x] = Math.cos(1.8 * ((x - half) * Math.cos(Math.PI / 3) + (y - half) * Math.sin(Math.PI / 3)));
  }
  let best = 0;
  for (let k = 0; k < turns; k++) {
    const a = (Math.PI * k) / turns;
    let s = 0.0;
    const $g = grid(n, n, 0);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const u = (x - half) * Math.cos(a) + (y - half) * Math.sin(a), r = (x - half) * (x - half) + (y - half) * (y - half);
        const w = Math.exp(-r / 9) * Math.cos(1.8 * u);
        s += w * img[y][x];
        $g[y][x] = w;
      }
    }
    score.push(Math.abs(s));
    if (score[k] > score[best]) best = k;
    $(`${(180 / turns) * k} 度の縞に合わせたフィルタ。反応の強さは ${f(score[k])}。`, Heat("画像", img, undefined, -1, 1), Heat("フィルタ", $g, undefined, -1, 1), Bars("向きごとの反応", score.map((v) => f(v, 1)), { c: k }));
  }
  $(`いちばん強く反応したのは ${(180 / turns) * best} 度。縞の向きが分かった。`, Bars("向きごとの反応", score.map((v) => f(v, 1)), { d: best }));
  return best;
}

export const card: Card = {
  id: "gabor-filter",
  name: "ガボールフィルタ",
  category: "コンピュータビジョン",
  sub: "エッジ・特徴検出",
  cost: "O(画素数 × フィルタの大きさ)",
  summary: "決まった向きと細かさの縞だけに反応する、波の形をしたフィルタ。",
  about: [
    "布目や指紋には、向きのある細かい縞がある。波を釣りがね形で包んだフィルタを使えば、向きと細かさが合う所だけに強く反応する。目で見た情報を最初に受け取る脳の細胞も、同じような反応をすることが知られている。",
  ],
  steps: [
    "波(コサイン)に釣りがね形を掛けて、フィルタを作る",
    "画像に重ねて、掛け算の合計を取る",
    "向きを変えたフィルタで比べ、いちばん強い向きを選ぶ",
  ],
  traits: [
    "使いどころ: 指紋の補正、布の傷の検査、模様の分類",
    "計算量: 向きの数だけフィルタを掛ける",
  ],
  legend: { c: "いま試している向き", d: "いちばん強い向き" },
  input: () => [9, 6],
  main: gabor,
  check: (out: int) => out === 2,
};
