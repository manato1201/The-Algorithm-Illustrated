import { $, Bars, Plot, f, fill, range, series, type Card, type int, type float } from "../kit.ts";

function soft(z: float[], temp: float): float[] {
  const out: float[] = [];
  let total = 0.0;
  for (const v of z) {
    out.push(Math.exp(v / temp));
    total += Math.exp(v / temp);
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}
function distill(teacher: float[], temp: float, steps: int, rate: float): float[] {
  const z = fill(teacher.length, 0.0), goal = soft(teacher, temp);
  const $n = "犬・おおかみ・ねこ・車", $p = (a: number[]) => a.map((v) => Math.round(v * 100)), $h: number[] = [];
  $(`先生のふつうの答えは ${$p(soft(teacher, 1)).join("・")}%。温度 ${temp} で割ると、似ている物の割合が見える。`, Bars(`先生の割合(${$n})(%)`, $p(goal), { d: range(4) }), Bars("生徒の割合(%)", $p(soft(z, temp)), { c: range(4) }), Plot("先生とのずれ(横は回数)", { line: { i: [[[0, 0], [steps, 0]]] } }));
  for (let t = 1; t <= steps; t++) {
    const now = soft(z, temp);
    let gap = 0.0;
    for (let i = 0; i < z.length; i++) {
      gap += goal[i] * Math.log(goal[i] / now[i]);
      z[i] += rate * (goal[i] - now[i]);
    }
    $h.push(gap);
    $(`${t} 回目。先生の割合との差だけ、点数を直す。ずれは ${f(gap, 4)}。`, Bars(`先生の割合(${$n})(%)`, $p(goal), { d: range(4) }), Bars("生徒の割合(%)", $p(soft(z, temp)), { c: range(4) }), Plot("先生とのずれ(横は回数)", { line: { c: [series($h, 1)], i: [[[0, 0], [steps, 0]]] } }));
  }
  return soft(z, temp);
}

export const card: Card = {
  id: "knowledge-distillation",
  name: "知識の蒸留",
  category: "機械学習",
  sub: "最適化基礎",
  cost: "1 回が O(種類の数)",
  summary: "大きな先生の「犬 90%、おおかみ 9%」という迷い方まで生徒にまねさせ、小さいモデルに賢さを移す。",
  about: [
    "大きなモデルは賢いが、電話の中では動かせない。正解だけを教えると「犬は、車よりおおかみに似ている」という先生の知識が伝わらない。2015 年、ヒントンたちは、温度を上げて先生の答えをなだらかにし、小さな割合まで見えるようにして生徒に教える方法を広めた。",
  ],
  steps: [
    "先生の点数を温度 T で割り、なだらかな割合にする",
    "生徒の点数も、同じ温度で割合にする",
    "割合の差の分だけ、生徒の点数を直す",
    "使うときは、温度を 1 に戻す",
  ],
  traits: [
    "長所: 正解だけより、少ないデータでよく学べる",
    "目安: 温度は 2〜20 ほど。高いほど細かな似方が伝わる",
  ],
  legend: { d: "先生の割合", c: "生徒の割合", p: "正解だけのとき" },
  input: () => [[9, 6, 1, 0], 4, 16, 6],
  main: distill,
  check: (out: float[]) => out.every((v, i) => i === 0 || v < out[i - 1]),
};
