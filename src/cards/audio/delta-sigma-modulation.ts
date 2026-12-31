import { $, Plot, f, series, sum, type Card, type int } from "../kit.ts";

function deltaSigma(n: int): int[] {
  const out: int[] = [];
  let hold = 0.0, last = 0.0;
  const $x: number[] = [], $h: number[] = [];
  for (let i = 0; i < n; i++) {
    const x = 0.7 * Math.sin((2 * Math.PI * i) / n);
    hold += x - last;
    last = hold >= 0 ? 1.0 : -1.0;
    out.push(hold >= 0 ? 1 : -1);
    $x.push(x);
    $h.push(hold);
    if (i % 8 === 7) $(i < 30 ? "音が高いところでは、1 が多く出る。" : i > 40 && i < 66 ? "音が低いところでは、−1 が多く出る。" : "1 と −1 が半分ずつ出ると、平均は 0。", Plot("出した値(1 か −1)", { line: { i: [series($x)] }, pt: { c: out.map((v, k) => [k, v]) } }), Plot("まわりの平均で戻した音", { line: { i: [series($x)], d: [out.map((_, k) => [k, sum(out.slice(Math.max(0, k - 6), k + 7)) / out.slice(Math.max(0, k - 6), k + 7).length])] } }), { ためた値: f(hold) });
  }
  return out;
}

export const card: Card = {
  id: "delta-sigma-modulation",
  name: "ΔΣ 変調",
  category: "音響・信号処理",
  sub: "オーディオ圧縮・符号化",
  cost: "1 標本が O(1)",
  summary: "ずれを次へ持ち越しながら、とても速く 0 と 1 だけを出し、平均でなめらかな音を表す。",
  about: [
    "1962 年、東京大学にいた猪瀬博・安田靖彦たちが発表した方法。細かい段階を正確に作るのは難しいが、0 と 1 だけなら簡単に作れる。ずれをため込んで次に回すと、間違いは耳に聞こえない高い音の方へ追いやられる。今の音の変換器の多くと、SACD がこの方法。",
  ],
  steps: [
    "入力から、前に出した値を引いて、ためておく",
    "ためた値が 0 以上なら 1、負なら −1 を出す",
    "出てきた 0 と 1 の列を平均すると、もとの音に戻る",
  ],
  traits: [
    "長所: 部品の正確さがほとんどいらない",
    "しくみ: 間違いを高い周波数へ押しやる(ノイズシェーピング)",
  ],
  legend: { i: "もとの音", c: "出した 1 と −1", d: "平均して戻した音", p: "ためた値" },
  input: () => [72],
  main: deltaSigma,
  check: (out: int[]) => sum(out.map((v) => v)) >= -3,
};
