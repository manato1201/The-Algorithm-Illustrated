import { $, Heat, Plot, near, series, type Card, type int, type float } from "../kit.ts";

function unsharp(a: int[], amount: float): float[] {
  const n = a.length, soft: float[] = [], fine: float[] = [], out: float[] = [];
  $("なだらかで、ぼやけて見える輪郭。", Plot("明るさ", { line: { i: [series(a)] } }));
  for (let i = 0; i < n; i++) soft.push((a[Math.max(0, i - 1)] + 2 * a[i] + a[Math.min(n - 1, i + 1)]) / 4);
  $("さらにぼかしたものを作る。", Plot("明るさ", { line: { i: [series(a)], p: [series(soft)] } }));
  for (let i = 0; i < n; i++) fine.push(a[i] - soft[i]);
  $("もとから引くと、輪郭の両わきだけに差が残る。", Plot("細かい部分", { line: { s: [series(fine)] } }));
  for (let i = 0; i < n; i++) out.push(a[i] + 4 * amount * fine[i]);
  $(`差を ${4 * amount} 倍して足した。輪郭が急になり、くっきり見える。`, Plot("明るさ", { line: { i: [series(a)], d: [series(out)] } }), Heat("上: もと、下: くっきりさせた後", [a, out], undefined, 0, 10));
  $("両わきの行きすぎが、縁取りのように見える部分。強くしすぎに注意。", Plot("明るさ", { line: { i: [series(a)], d: [series(out)] }, pt: { s: [[4, out[4]], [8, out[8]]] } }));
  return out;
}

export const card: Card = {
  id: "unsharp-masking",
  name: "アンシャープマスク",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(画素数)",
  summary: "ぼかした画像との差を足し戻して、輪郭をくっきり見せる。",
  about: [
    "写真の現像では、わざとぼかしたネガを重ねて焼き、輪郭を引き立てる技が 1930 年代から使われてきた。ぼかすと失われる分が「細かい部分」なので、それを余分に足せばくっきりする。名前は「ぼけた(unsharp)マスク」から来ている。",
  ],
  steps: [
    "画像をぼかす",
    "もとの画像からぼかした画像を引き、細かい部分を取り出す",
    "それを何倍かして、もとの画像に足す",
  ],
  traits: [
    "強すぎると: 輪郭のまわりに、白や黒の縁取りが出る",
    "計算量: ぼかし 1 回と足し引き",
  ],
  legend: { i: "もと", p: "ぼかした値", s: "細かい部分", d: "くっきりさせた値" },
  input: () => [[2, 2, 2, 2, 2, 3, 5, 7, 8, 8, 8, 8, 8], 1.5],
  main: unsharp,
  check: (out: float[]) => out[4] < 2 && out[8] > 8 && near(out[0], 2) && near(out.at(-1)!, 8),
};
