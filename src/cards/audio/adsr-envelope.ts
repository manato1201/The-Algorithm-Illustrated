import { $, Plot, curve, near, series, type Card, type int, type float } from "../kit.ts";

function adsr(set: int[], off: int, n: int): float[] {
  const out: float[] = [];
  let v = 0.0, mode = 0;
  const hold = set[2] / 100;
  for (let t = 0; t < n; t++) {
    if (t === off) mode = 3;
    if (mode === 0) {
      v += 1 / set[0];
      if (v >= 1 - 1e-9) {
        v = 1.0;
        mode = 1;
      }
    } else if (mode === 1) {
      v -= (1 - hold) / set[1];
      if (v <= hold) {
        v = hold;
        mode = 2;
      }
    } else if (mode === 3) v = Math.max(0.0, v - hold / set[3]);
    out.push(v);
    if (t % 4 === 1) $(["立ち上がり: 最大まで上げる。", "下がり: 保つ大きさまで下げる。", "保つ: 押している間は同じ大きさ。", "消える: 離したので 0 まで下げる。"][mode], Plot("音の大きさ", { line: { c: [series(out)], i: [[[0, 0], [n, 0]]], s: t >= off ? [[[off, 0], [off, 1]]] : [] } }), Plot("大きさを掛けた音の波", { line: { d: [curve((x) => out[Math.min(t, Math.floor(x))] * Math.sin(x * 2.4), 0, t, 160)], i: [[[0, 0], [n, 0]]] } }));
  }
  return out;
}

export const card: Card = {
  id: "adsr-envelope",
  name: "ADSR エンベロープ",
  category: "音響・信号処理",
  sub: "音声合成・分析",
  cost: "1 標本が O(1)",
  summary: "音の大きさを「立ち上がり・下がり・保つ・消える」の 4 つに分け、鍵盤を押してから離すまでの表情を作る。",
  about: [
    "同じ高さの音でも、ピアノは叩いた瞬間が大きく、オルガンはずっと同じ大きさで鳴る。1960 年代、モーグたちは音の大きさの変わり方を回路で作り、4 つの部分にまとめた形が標準になった。今もほとんどのシンセサイザーに、この 4 つのつまみがある。",
  ],
  steps: [
    "押した瞬間から、最大まで上げる(アタック)",
    "保つ大きさまで下げる(ディケイ)",
    "離すまで同じ大きさを保ち(サスティン)、離したら 0 まで下げる(リリース)",
  ],
  traits: [
    "計算量: 1 標本ごとに足すか引くだけ",
    "注意: 途中で離したときは、そのときの大きさから下げ始める",
  ],
  legend: { c: "音の大きさ", d: "音の波", s: "鍵盤を離した" },
  input: () => [[8, 6, 60, 12], 30, 50],
  main: adsr,
  check: (out: float[]) => near(Math.max(...out), 1) && out[49] < 0.05 && near(out[20], 0.6),
};
