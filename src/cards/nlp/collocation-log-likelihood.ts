import { $, Bars, Table, f, type Card, type int, type float } from "../kit.ts";

function collocation(n: int, rows: int[][]): float[] {
  const out: float[] = [];
  const $name = ["強い 雨", "強い 人", "ほっと 息", "その 人", "深い 眠り"], $rows: (string | number)[][] = [];
  for (const [a, b, ab] of rows) {
    // 2 × 2 の表: 実際の回数と、無関係なときの見込み
    const seen = [ab, a - ab, b - ab, n - a - b + ab];
    const row = [a, a, n - a, n - a], col = [b, n - b, b, n - b];
    let g = 0.0;
    for (let k = 0; k < 4; k++) {
      const hope = (row[k] * col[k]) / n;
      if (seen[k] > 0) g += 2 * seen[k] * Math.log(seen[k] / hope);
    }
    out.push(g);
    const $k = out.length - 1, $a = $rows.push([a, b, ab, f((a * b) / n, 1), f(g, 1)]);
    $(`「${$name[$k]}」。無関係なら ${f((a * b) / n, 1)} 回の見込みだが、実際は ${ab} 回。点数は ${f(g, 1)}${g > 10.8 ? "で、偶然とは言えない。" : "。偶然でも起こる。"}`, Table("語の組", $rows, { c: [[$k, 2]], p: [[$k, 3]], d: out.flatMap((v, q) => (v > 10.8 ? [[q, 4]] : [])) }, $name.slice(0, $rows.length), ["前の語", "後の語", "続けて", "見込み", "点数"]), Bars("続けて出た回数と、見込み", [ab, Math.round((a * b) / n)], { c: 0, p: 1 }));
  }
  return out;
}

export const card: Card = {
  id: "collocation-log-likelihood",
  name: "いっしょに出やすい語の組を見つける",
  category: "自然言語処理",
  sub: "言語モデル・分散表現",
  cost: "O(語の数)",
  summary: "2 語が続けて出る回数を、「たまたま続いた」と考えたときの確率と比べ、偶然とは言えない組を取り出す。",
  about: [
    "「強い雨」とは言うが「強力な雨」とは言わない。こうした決まった組は、翻訳や言葉の学習で大切になる。回数だけで選ぶと「の は」のようなありふれた組ばかりになり、割合だけで選ぶと 1 回しか出ない組が上に来る。1993 年、ダニングは、まれな語でも信頼できる尤度比の検定を持ち込んだ。",
  ],
  steps: [
    "語の回数と、続けて出た組の回数を数える",
    "2 語が無関係なときの見込みの回数を出す",
    "見込みとのずれを、尤度比の点数にする",
    "点数の高い順に並べる",
  ],
  traits: [
    "目安: 点数が 10.8 を超えると、偶然の見込みは 1000 回に 1 回以下",
  ],
  legend: { c: "いま調べる組", p: "無関係なときの見込み", d: "決まった組と言える物" },
  input: () => [1000, [[60, 30, 20], [60, 40, 3], [8, 5, 4], [50, 50, 2], [12, 30, 6]]],
  main: collocation,
  check: (out: float[]) => out[0] > 10.8 && out[3] < 10.8 && out[2] > 10.8,
};
