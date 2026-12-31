import { $, Plot, series, type Card, type int, type float } from "../kit.ts";

function wsola(n: int, size: int, speed: int): float[] {
  const x: float[] = [], half = Math.floor(size / 2);
  for (let i = 0; i < n; i++) x.push(Math.sin((2 * Math.PI * i) / 11));
  const out: float[] = [];
  for (let i = 0; i < half; i++) out.push(x[i]);
  let last = half;
  // last は、直前のかけらの「続き」が始まる場所
  for (let k = 1; k * half * speed + size + 4 < n; k++) {
    const near = k * half * speed;
    let best = near, low: float = 1e9;
    for (let s = near - 4; s <= near + 4; s++) {
      let e = 0.0;
      for (let i = 0; i < half; i++) e += (x[last + i] - x[s + i]) * (x[last + i] - x[s + i]);
      if (e < low - 1e-12) {
        low = e;
        best = s;
      }
    }
    for (let i = 0; i < half; i++) {
      const w = i / half;
      out.push(x[last + i] * (1 - w) + x[best + i] * w);
    }
    $(`${near} 番のあたりから取る。続きに最も似ているのは、${best - near >= 0 ? "+" : ""}${best - near} ずらした ${best} 番。`, Plot("元の波", { line: { i: [series(x)], p: [series(x.slice(near - 4, near + 4 + half), near - 4)], c: [series(x.slice(best, best + size), best)] } }), Plot("できた波(高さは同じで短い)", { line: { d: [series(out)], i: [[[0, 0], [n / speed + 8, 0]]] } }));
    last = best + half;
  }
  return out;
}

export const card: Card = {
  id: "wsola-time-stretch",
  name: "WSOLA(波形を合わせた時間伸縮)",
  category: "音響・信号処理",
  sub: "音声合成・分析",
  cost: "O(n × 探す幅)",
  summary: "短く切った波を、いちばん形の合う所を探しながら重ね直し、高さを変えずに速さだけを変える。",
  about: [
    "録音を速く再生すると、声が高くなってしまう。短く切って重ねる間隔を変えれば高さは変わらないが、山と谷がぶつかると音がにごる。1993 年、フェルヘルストたちは「前のかけらの続きに最も似た場所」を少しだけ探してから重ねることで、きれいにつないだ。",
  ],
  steps: [
    "元の波から、進み方を変えて次のかけらの場所を決める",
    "その前後で、直前のかけらの続きに最も似た場所を探す",
    "山形の重みを掛けて、重ねて足す",
  ],
  traits: [
    "計算量: 標本の数 × 探す幅",
    "使いどころ: 動画の倍速再生、語学の練習",
  ],
  legend: { i: "元の波", c: "切り取ったかけら", d: "できた波", p: "探した範囲" },
  input: () => [140, 16, 2],
  main: wsola,
  check: (out: float[]) => out.length === 64 && out.every((v, i) => i < 1 || Math.abs(v - out[i - 1]) < 0.75),
};
