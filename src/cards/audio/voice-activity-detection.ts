import { $, Plot, Table, eq, range, series, type Card, type int, type float, type CellMarks } from "../kit.ts";

function voiceActivity(n: int, size: int): int[] {
  const x: float[] = [], out: int[] = [];
  for (let i = 0; i < n; i++) {
    let v = 0.03 * Math.sin(i * 0.9);
    if (i >= 8 && i < 16) v = 0.18 * Math.sin(i * 2.8);
    if (i >= 16 && i < 40) v = 0.9 * Math.sin(i * 0.7);
    x.push(v);
  }
  const $lv: number[] = [], $zc: number[] = [];
  for (let k = 0; k * size < n; k++) {
    let level = 0.0, cross = 0;
    for (let i = k * size; i < (k + 1) * size; i++) {
      level += Math.abs(x[i]) / size;
      if (i > k * size && x[i] * x[i - 1] < 0) cross++;
    }
    const talk = level > 0.2 || (level > 0.05 && cross >= 5);
    out.push(talk ? 1 : 0);
    $lv.push(Math.round(level * 100));
    $zc.push(cross);
    $(level > 0.2 ? "大きいので、話している。" : talk ? `小さいが、0 を ${cross} 回もまたぐ。「さ」のような音なので、話している。` : "小さくて、またぐ回数も少ない。話していない。", Plot("音の波", { line: { i: [series(x)], d: range(k).filter((q) => out[q]).map((q) => series(x.slice(q * size, (q + 1) * size), q * size)), c: [series(x.slice(k * size, (k + 1) * size), k * size)] } }), Table("区間ごとの値", [$lv, $zc, out.map((v) => (v ? "話" : "-"))], { c: [[0, k], [1, k]], [talk ? "d" : "i"]: [[2, k]] } as CellMarks, ["大きさ", "またぐ回数", "判定"]));
  }
  return out;
}

export const card: Card = {
  id: "voice-activity-detection",
  name: "音声区間検出",
  category: "音響・信号処理",
  sub: "音声合成・分析",
  cost: "O(n)",
  summary: "短い区間ごとの大きさと、波が 0 をまたぐ回数を調べ、話している部分だけを取り出す。",
  about: [
    "録音の半分以上は、だれも話していない時間だ。1975 年、ラビナーとサンバーは、大きさだけでなく「0 をまたぐ回数」も見ることで、「さ」の始まりのような小さくて高い音も落とさずに見つけた。通話のむだな通信を省くしくみや、音声入力の始まりと終わりの判定に使われる。",
  ],
  steps: [
    "波を短い区間に分ける",
    "区間ごとに、大きさの平均と 0 をまたぐ回数を求める",
    "大きい、または、またぐ回数が多く小さすぎない区間を「話している」とする",
  ],
  traits: [
    "計算量: 標本を 1 回見るだけ",
    "弱点: 騒がしい所では間違えやすい。今は学習した模型を使う",
  ],
  legend: { c: "調べている区間", d: "話している", i: "話していない" },
  input: () => [64, 8],
  main: voiceActivity,
  check: (out: int[]) => eq(out, [0, 1, 1, 1, 1, 0, 0, 0]),
};
