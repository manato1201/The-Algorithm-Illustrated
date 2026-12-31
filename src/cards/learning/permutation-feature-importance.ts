import { $, Bars, Table, f, nextRand, range, type Card, type int, type float } from "../kit.ts";

function importance(rows: float[][], seed: int): float[] {
  // 予想 = 3 × 特徴 0 + 1 × 特徴 1。特徴 2 は使っていない
  const n = rows.length, out: float[] = [];
  let s = seed;
  for (let c = 0; c < 3; c++) {
    const col = range(n);
    for (let i = n - 1; i > 0; i--) {
      s = nextRand(nextRand(s));
      const j = s % (i + 1), t = col[i];
      col[i] = col[j];
      col[j] = t;
    }
    let miss = 0.0;
    const $m: number[] = [], $t = rows.map((r, i) => r.map((v, k) => (k === c ? rows[col[i]][k] : v))), $see = (say: string, k: number) => $(say, Table("データ(混ぜた後)", $t, { c: range(n).map((r) => [r, c]) }, undefined, ["特徴 0", "特徴 1", "特徴 2"]), Bars("予想のずれ", range(n).map((i) => $m[i] ?? 0), { p: range(k) }), Bars("大切さ", range(3).map((q) => (q < out.length ? Math.round(out[q] * 10) / 10 : 0)), { d: range(out.length) }));
    $see(`特徴 ${c} の列だけを混ぜる。ほかの列はそのまま。`, 0);
    for (let i = 0; i < n; i++) {
      const v = c === 0 ? rows[col[i]][0] : rows[i][0], w = c === 1 ? rows[col[i]][1] : rows[i][1];
      const gap = Math.abs(3 * v + w - 3 * rows[i][0] - rows[i][1]);
      miss += gap / n;
      const $a = $m.push(gap);
    }
    out.push(miss);
    $see(c === 2 ? "この予想は特徴 2 を使っていないので、混ぜても何も変わらない。" : `予想が平均 ${f(miss)} ずれた。これが特徴 ${c} の大切さ。`, n);
  }
  return out;
}

export const card: Card = {
  id: "permutation-feature-importance",
  name: "特徴の大切さを、混ぜて測る",
  category: "機械学習",
  sub: "教師あり学習",
  cost: "O(特徴の数 × データ)",
  summary: "特徴を 1 つだけでたらめに並べ替え、予想がどれだけ悪くなるかを見て、その特徴の大切さを測る。",
  about: [
    "複雑な予想では、何を見て答えたのかが分からない。2001 年、ブライマンはランダムフォレストの論文で、1 つの列だけを客の間で混ぜて関係を壊し、間違いの増え方を見る方法を示した。予想の中身を知らなくても、どんな物にも使える。",
  ],
  steps: [
    "そのままのデータで、ずれを測る",
    "特徴を 1 列だけ、でたらめに並べ替える",
    "もう一度ずれを測る",
    "増えた分が、その特徴の大切さ",
  ],
  traits: [
    "注意: 似た特徴が 2 つあると、片方を壊しても、もう片方が代わりをして小さく見える",
  ],
  legend: { c: "混ぜた列", p: "予想のずれ", d: "大切さ" },
  big: true,
  input: () => [[[1, 5, 3], [2, 3, 8], [3, 8, 1], [4, 1, 6], [5, 6, 4], [6, 2, 7], [7, 7, 2], [8, 4, 5]], 13],
  main: importance,
  check: (out: float[]) => out[0] > out[1] && out[1] > out[2],
};
