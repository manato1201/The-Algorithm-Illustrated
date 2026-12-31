import { $, Bars, Plot, fill, range, series, type Card, type int, type float } from "../kit.ts";

function additive(amp: int[], n: int): float[] {
  const out = fill(n, 0.0);
  for (let k = 0; k < amp.length; k++) {
    if (amp[k] === 0) continue;
    const $one: number[] = [];
    for (let t = 0; t < n; t++) {
      const v = (amp[k] / 100) * Math.sin((2 * Math.PI * (k + 1) * t) / n);
      out[t] += v;
      $one.push(v);
    }
    $(`${k + 1} 倍の高さの波を、${amp[k]}% の大きさで足す。${k > 3 ? "四角い波に近づいてきた。" : ""}`, Bars("倍音の大きさ(%)", amp, { c: k, p: range(k).filter((i) => amp[i]) }), Plot("いま足した波", { line: { c: [series($one)], i: [[[0, 1], [n, 1]], [[0, -1], [n, -1]]] } }), Plot("合計の波", { line: { d: [series(out)] } }));
  }
  return out;
}

export const card: Card = {
  id: "additive-synthesis",
  name: "加算合成",
  category: "音響・信号処理",
  sub: "音声合成・分析",
  cost: "1 標本が O(倍音の数)",
  summary: "正弦波を何本も足し合わせ、倍音の混ぜ方で好きな音色を作る。",
  about: [
    "1822 年、フーリエは、どんなくり返しの波も正弦波の足し算で書けることを示した。逆に、足していけば好きな波が作れることになる。パイプオルガンは何百年も前から、長さの違う管を混ぜて音色を作っていた。計算機の音作りの、いちばん初めの方法でもある。",
  ],
  steps: [
    "基本の高さの正弦波を用意する",
    "2 倍、3 倍…の高さの波を、決めた大きさで足す",
    "大きさの組み合わせを変えると、音色が変わる",
  ],
  traits: [
    "例: 奇数倍を 1/n の大きさで足すと、四角い波に近づく",
    "弱点: 本数が多いと計算が重い",
  ],
  legend: { c: "足した波", d: "合計の波", p: "倍音の大きさ" },
  input: () => [[100, 0, 33, 0, 20, 0, 14, 0, 11], 64],
  main: additive,
  check: (out: float[]) => out.length === 64 && Math.abs(out[16] - 0.785) < 0.15,
};
