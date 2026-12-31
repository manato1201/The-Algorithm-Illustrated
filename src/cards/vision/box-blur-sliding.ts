import { $, Bars, Cells, f, near, range, type Card, type int, type float } from "../kit.ts";

function boxBlur(a: int[], size: int): float[] {
  const n = a.length, half = Math.floor(size / 2), out: float[] = [];
  let total = 0;
  for (let i = 0; i < half; i++) total += a[i];
  for (let i = 0; i < n; i++) {
    const come = i + half, go = i - half - 1;
    if (come < n) total += a[come];
    if (go >= 0) total -= a[go];
    out.push(total / size);
    $(`${come < n ? `${a[come]} が入り` : "入る値はなく"}、${go >= 0 ? `${a[go]} が出る` : "出る値はない"}。合計は ${total}。`, Cells("もとの値", a, { c: range(Math.max(0, i - half), Math.min(n, i + half)), p: come < n ? come : -1, s: go }), Bars("ぼかした値", out.map((v) => f(v, 1)), { c: i }), { 合計: total, 平均: f(total / size) });
  }
  return out;
}

export const card: Card = {
  id: "box-blur-sliding",
  name: "移動窓の箱型ぼかし",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(画素数)",
  summary: "窓の合計を「入る 1 つを足し、出る 1 つを引く」で更新し、幅が広くても同じ速さでぼかす。",
  about: [
    "大きくぼかすほど遅くなるのは困る。となりへ窓を動かすとき、変わるのは両端の 1 つずつだけなので、合計を足し引きで更新すればよい。箱型のぼかしを 3 回重ねると釣りがね形にとても近くなり、映像の速いぼかしによく使われる。",
  ],
  steps: [
    "最初の窓の合計を求める",
    "窓を 1 つ動かし、入る値を足して出る値を引く",
    "合計を幅で割って書く。これを数回重ねる",
  ],
  traits: [
    "計算量: 窓の幅によらず、1 画素に足し引き 1 回ずつ",
    "3 回重ねると: 釣りがね形(ガウス)とほとんど見分けがつかない",
  ],
  legend: { c: "いまの窓", p: "入る値", s: "出る値", d: "できた値" },
  input: () => [[0, 0, 0, 0, 9, 9, 9, 0, 0, 0, 0, 0, 27, 0, 0, 0], 3],
  main: boxBlur,
  check: (out: float[]) => near(out[5], 9) && near(out[12], 9) && near(out[4], 6),
};
