import { $, Plot, f, fill, nextRand, range, type Card, type int, type float } from "../kit.ts";

function coalescent(n: int, seed: int): float[] {
  let time = 0.0, s = seed;
  const live = range(n), out: float[] = [];
  const $up = fill(2 * n - 1, -1), $h = fill(2 * n - 1, 0), $x = range(2 * n - 1).map((i) => (i < n ? i : 0));
  for (let k = n; k > 1; k--) {
    s = nextRand(s);
    time += (-Math.log(s / 2147483647) * 2) / (k * (k - 1));
    out.push(time);
    s = nextRand(s);
    const i = s % k, a = live[i];
    live.splice(i, 1);
    s = nextRand(s);
    const j = s % (k - 1), b = live[j];
    const made = 2 * n - k;
    live[j] = made;
    $up[a] = made;
    $up[b] = made;
    $h[made] = time;
    $x[made] = ($x[a] + $x[b]) / 2;
    $(`${k} 本から、出会うまでの時間は ${f(time - (out.at(-2) ?? 0), 3)}。系統 ${a} と ${b} がまとまった。`, Plot("系統のまとまり方(縦は過去への時間)", { line: { i: range(made).filter((v) => $up[v] >= 0 && $up[v] !== made).map((v) => [[$x[v], $h[v]], [$x[v], $h[$up[v]]], [$x[$up[v]], $h[$up[v]]]]), c: [a, b].map((v) => [[$x[v], $h[v]], [$x[v], time], [$x[made], time]]) }, pt: { [k === 2 ? "d" : "c"]: [[$x[made], time]] } }), { 残りの系統: k - 1, 時間: f(time, 3) });
  }
  return out;
}

export const card: Card = {
  id: "coalescent-simulation",
  name: "合祖過程(コアレセント)",
  category: "バイオインフォマティクス",
  sub: "系統樹・クラスタリング",
  cost: "O(標本の数)",
  summary: "今いる個体から過去へさかのぼり、共通の祖先に出会うまでの時間をくじで作る。",
  about: [
    "集団の歴史を前から順に計算すると、子孫を残さなかった大多数まで計算することになる。1982 年、キングマンは「今いる標本だけを過去へたどる」逆向きの考え方を示した。標本が k 本なら、出会う組は k(k−1)/2 通りあるので、初めは早く、最後の 2 本は長くかかる。",
  ],
  steps: [
    "k 本の系統があるとき、出会うまでの時間をくじで決める(平均 2 ÷ (k(k−1)))",
    "でたらめに 2 本を選んで 1 本にまとめる",
    "1 本になるまでくり返す",
  ],
  traits: [
    "特徴: 最後の 2 本がまとまるまでが、全体の約半分を占める",
    "使いどころ: 人類の歴史の推定、遺伝の多様さの計算",
  ],
  legend: { c: "いままとまった所", d: "共通の祖先" },
  big: true,
  input: () => [6, 7],
  main: coalescent,
  check: (out: float[]) => out.length === 5 && out.every((v, i) => i === 0 || v > out[i - 1]),
};
