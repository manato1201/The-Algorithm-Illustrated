import { $, Plot, Table, f, near, series, sum, type Card, type float } from "../kit.ts";

function four(v: float): float {
  // 4 けたに丸める
  if (v === 0) return 0.0;
  const e = Math.floor(Math.log10(Math.abs(v)));
  const unit = Math.pow(10.0, e - 3);
  return Math.floor(v / unit + 0.5) * unit;
}
function kahan(a: float[]): float[] {
  let plain = 0.0, total = 0.0, lost = 0.0;
  const $s: number[] = [], $k: number[] = [];
  for (const v of a) {
    plain = four(plain + v);
    const y = four(v - lost);
    const t = four(total + y);
    lost = four(four(t - total) - y);
    total = t;
    $s.push(plain);
    $k.push(total);
    const $true = sum(a.slice(0, $s.length));
    $(`${v} に前のこぼれを戻して ${f(y, 2)} を足す。${Math.abs(lost) > 1e-9 ? `こぼれた ${f(-lost, 2)} を覚えておく。` : "こぼれは無い。"}`, Table("4 けたの計算", [["そのまま足す", f(plain, 1)], ["こぼれを戻す", f(total, 1)], ["覚えているこぼれ", f(-lost, 2)], ["正しい合計", f($true, 1)]], { s: [[0, 1]], d: [[1, 1]], p: [[2, 1]] }), Plot("1000 からの増え方", { line: { s: [series($s.map((q) => q - 1000))], d: [series($k.map((q) => q - 1000))], i: [[[0, 0], [10, 4]]] } }));
  }
  return [plain, total];
}

export const card: Card = {
  id: "kahan-summation",
  name: "カハンの加算(誤差を取り戻す)",
  category: "数値計算",
  sub: "線形代数計算",
  cost: "O(個数)",
  summary: "足したときにこぼれ落ちた下の桁を覚えておき、次の値に混ぜて戻すことで、何度足しても誤差がたまらない。",
  about: [
    "計算機の小数は桁数が決まっているので、大きな数に小さな数を足すと、下の桁が捨てられる。1965 年、カハンは「足した後に引き直せば、こぼれた分が分かる」ことに気付いた。のちに、小数の計算の国際的な決まり(IEEE 754)を作る中心になった人である。",
  ],
  steps: [
    "足す値から、前にこぼれた分 c を引く",
    "合計に足す(ここで下の桁がこぼれる)",
    "(新しい合計 − 前の合計) − 足した値 が、こぼれた分",
  ],
  traits: [
    "手間: 足し算が 4 回になるが、誤差は個数によらず小さい",
    "注意: 式を勝手に省略する設定で翻訳すると、効かなくなる",
  ],
  legend: { s: "そのまま足した合計", d: "こぼれた分を戻した合計", c: "足す値", p: "こぼれた分" },
  model: "小数の桁が 4 けたの計算機のつもりで、毎回 4 けたに丸めている。",
  input: () => [[1000, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4]],
  main: kahan,
  check: (out: float[]) => near(out[0], 1000) && near(out[1], 1004),
};
