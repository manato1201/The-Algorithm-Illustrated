import { $, Graph, Plot, fill, range, series, type Card, type int, type float } from "../kit.ts";

function walkRhythm(start: int[], gait: int[], steps: int): float[] {
  const n = start.length, a: float[] = [];
  for (const s of start) a.push(s + 0.0);
  const $h: number[][] = range(n).map(() => []);
  for (let t = 0; t < steps; t++) {
    const d = fill(n, 0.0);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) d[i] += 0.8 * Math.sin(a[j] - a[i] - ((gait[j] - gait[i]) * Math.PI) / 2);
    }
    for (let i = 0; i < n; i++) {
      a[i] += (2.0 + d[i]) * 0.15;
      $h[i].push(Math.sin(a[i]));
    }
    if (t % 5 === 4) $(t < 20 ? "初めは、足のリズムがばらばら。引き合って、ずれを直していく。" : "決めたとおりに、1/4 周期ずつずれてそろった。", Graph("4 本の足のリズム(輪の上の位置)", 4, [], { c: range(n).filter((i) => Math.sin(a[i]) > 0), d: range(n).filter((i) => Math.sin(a[i]) <= 0) }, {}, { names: ["左前", "右前", "左後", "右後"], xy: a.map((v) => [0.5 + 0.4 * Math.cos(v), 0.5 - 0.4 * Math.sin(v)]) }), Plot("足の高さ(横は時間)", { line: { c: [series($h[0])], p: [series($h[1])], d: [series($h[2])], i: [series($h[3])] } }), { 時刻: t + 1 });
  }
  return a;
}

export const card: Card = {
  id: "central-pattern-generator",
  name: "中枢パターン発生器",
  category: "制御・ロボティクス",
  sub: "姿勢・軌道生成",
  cost: "1 歩が O(足の数²)",
  summary: "自分で揺れ続ける小さな振り子どうしを弱くつなぎ、足並みのそろった歩き方を自然に生み出す。",
  about: [
    "頭を切り離した猫でも、動く床の上では歩く。歩き方のリズムは、背骨の中の神経の回路が作っていると分かった。ロボットでも、足ごとに揺れる仕組みを持たせ、「前の足と半周期ずらす」などの好みでつなぐだけで、押されても元のリズムに戻る歩き方になる。",
  ],
  steps: [
    "足ごとに、自分のリズムで進む角度を持つ",
    "ほかの足とのずれが、決めたずれに近づくように少し引き合う",
    "角度から、足を上げるか下ろすかを決める",
  ],
  traits: [
    "歩き方の切り替え: 決めるずれを変えるだけで、歩く・走る・跳ねるになる",
    "計算量: つながりの数に比例",
  ],
  legend: { c: "前に出している足", d: "地面についた足", p: "リズムのずれ" },
  input: () => [[0, 3, 1, 5], [0, 2, 1, 3], 60],
  main: walkRhythm,
  check: (out: float[], _start: int[], gait: int[]) => range(4).every((i) => { const d = (((out[i] - out[0]) - (gait[i] * Math.PI) / 2) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; return Math.abs(d) < 0.2; }),
};
