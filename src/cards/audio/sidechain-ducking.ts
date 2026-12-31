import { $, Bars, Plot, f, range, series, type Card, type float } from "../kit.ts";

function ducking(voice: float[], low: float, limit: float): float[] {
  const out: float[] = [];
  let gain = 1.0;
  for (let i = 0; i < voice.length; i++) {
    const goal = voice[i] > limit ? low : 1.0;
    // 下げるときは速く、戻すときはゆっくり
    if (goal < gain) gain += (goal - gain) * 0.6;
    else gain += (goal - gain) * 0.25;
    out.push(gain);
    if (i % 2 === 1 || i === 3 || i === 8) $(voice[i] > limit ? `${i} 番。声が鳴っているので、音楽を ${f(gain * 100, 0)}% まで速く下げる。` : gain > 0.99 ? `${i} 番。声がないので、音楽はそのまま。` : `${i} 番。声が止んだ。音楽を ${f(gain * 100, 0)}% まで、ゆっくり戻す。`, Bars("声の大きさ(× 100)", voice.map((v) => Math.round(v * 100)), { p: range(i + 1).filter((k) => voice[k] > limit && k !== i), c: i }), Plot("音楽の大きさ", { line: { d: out.length > 1 ? [series(out, 0, 1)] : [] }, pt: { c: [[i, gain]] }, box: [0, 0, voice.length - 1, 1.1] }));
  }
  return out;
}

export const card: Card = {
  id: "sidechain-ducking",
  name: "ダッキング(ほかの音で下げる)",
  category: "音響・信号処理",
  sub: "音響効果・DSP",
  cost: "O(サンプル数)",
  summary: "ある音が鳴っている間だけ、別の音の大きさを自動で下げる。話し声の間は音楽が引っこみ、終わると戻る。",
  about: [
    "ラジオでは、話し手がしゃべるたびに、係の人が音楽のつまみを下げていた。それを自動にしたのがこの仕組みで、店の放送や配信で使われる。1990 年代からは、太鼓に合わせて音楽全体が波打つ効果としても、踊る曲の決まり文句になった。",
  ],
  steps: [
    "きっかけの音の大きさを、なめらかに追いかける",
    "大きさがしきい値を超えたら、下げる量を決める",
    "下げるときは速く、戻すときはゆっくり",
    "もとの音に、その倍率を掛ける",
  ],
  traits: [
    "つまみ: 下げる速さ、戻す速さ、下げる深さ",
    "戻しが速すぎると: 音がばたばたして聞こえる",
  ],
  legend: { p: "きっかけの音", d: "下げた後の音楽の大きさ", c: "いま" },
  input: () => [[0, 0, 0, 0.9, 0.8, 0.9, 0.7, 0.9, 0, 0, 0, 0, 0, 0, 0.8, 0.9, 0, 0, 0, 0, 0, 0, 0, 0], 0.3, 0.25],
  main: ducking,
  check: (out: float[]) => out[7] < 0.45 && out[2] === 1 && out[23] > 0.85,
};
