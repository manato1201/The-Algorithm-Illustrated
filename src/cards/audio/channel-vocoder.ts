import { $, Plot, fill, series, type Card, type int, type float } from "../kit.ts";

function vocoder(n: int, band: int[]): float[][] {
  const voice: float[] = [], out: float[][] = [];
  for (let i = 0; i < n; i++) {
    const w = i < n / 3 ? 2 : i < (2 * n) / 3 ? 10 : 5;
    voice.push(Math.sin((2 * Math.PI * w * i) / n));
  }
  const $mix = fill(n, 0);
  $("声のかわりの波。低い、高い、中くらいと変わる。", Plot("声", { line: { i: [series(voice)] } }));
  for (const b of band) {
    // その高さの sin と cos を掛けてならすと、大きさの動きが分かる
    const level: float[] = [];
    let s = 0.0, c = 0.0;
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * b * i) / n;
      s += 0.12 * (voice[i] * Math.sin(a) - s);
      c += 0.12 * (voice[i] * Math.cos(a) - c);
      level.push(2 * Math.hypot(s, c));
    }
    out.push(level);
    $(`高さ ${b} の帯の大きさを取り出す。声がその高さのときだけ大きくなる。`, Plot("声", { line: { i: [series(voice)] } }), Plot("帯ごとの大きさ", { line: { p: out.slice(0, -1).map((v) => series(v)), c: [series(level)] } }));
    for (let $i = 0; $i < n; $i++) $mix[$i] += level[$i] * Math.sign(Math.sin((2 * Math.PI * b * $i) / n + 0.1));
    $("楽器の音の同じ帯に、その大きさを掛けて足す。", Plot("帯ごとの大きさ", { line: { p: out.map((v) => series(v)) } }), Plot("しゃべる楽器の音", { line: { d: [series($mix)] } }));
  }
  return out;
}

export const card: Card = {
  id: "channel-vocoder",
  name: "チャンネルボコーダ",
  category: "音響・信号処理",
  sub: "音声合成・分析",
  cost: "O(帯の数) 倍",
  summary: "声を高さの帯に分けて大きさの動きだけを取り出し、別の音に掛けて「しゃべる楽器」を作る。",
  about: [
    "1938 年、ベル研究所のダドリーは、声をそのまま送らず「帯ごとの大きさ」だけを送れば、電話線が何倍も使えると考えた。戦争中には暗号の電話にも使われた。のちに音楽家が、声の動きを楽器の音に掛けて、ロボットのような声を作るのに使い始めた。",
  ],
  steps: [
    "声をいくつかの高さの帯に分ける",
    "帯ごとに、大きさのゆっくりした動きを取り出す",
    "楽器の音も同じ帯に分け、その大きさを掛けて足す",
  ],
  traits: [
    "計算量: 帯の数に比例",
    "もとの目的: 声の情報を小さくして送ること",
  ],
  legend: { i: "声", c: "声の帯の大きさ", d: "しゃべる楽器の音" },
  model: "帯は 3 つだけにし、声のかわりに、途中で高さの変わる波を使います。",
  input: () => [60, [2, 5, 10]],
  main: vocoder,
  check: (out: float[][]) => out.length === 3,
};
