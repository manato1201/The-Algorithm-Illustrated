import { $, Bars, Plot, f, near, series, type Card, type int, type float } from "../kit.ts";

function gate(v: float): float {
  return 1 / (1 + Math.exp(-v));
}
function lstm(x: float[], write: int[], show: int[]): float[] {
  let cell = 0.0;
  const out: float[] = [], $c: number[] = [];
  for (let t = 0; t < x.length; t++) {
    // 書きこむ合図があれば忘れる門を閉じ、書きこむ門を開く
    const forget = gate(6 - 12 * write[t]);
    const input = gate(12 * write[t] - 6);
    const output = gate(12 * show[t] - 6);
    const $o = cell;
    cell = forget * cell + input * x[t];
    out.push(output * cell);
    $c.push(cell);
    $(write[t] ? `書きこむ合図。前の記憶 ${f($o, 1)} を忘れ、新しい ${x[t]} を入れる。` : show[t] ? `出す合図。記憶の ${f(cell, 1)} を、そのまま外へ出す。` : `合図なし。記憶の ${f(cell, 1)} を、ほぼそのまま次へ運ぶ。`, Bars("門の開き具合(忘れる=残す割合、書きこむ、出す)(%)", [forget, input, output].map((v) => Math.round(v * 100)), { c: [0, 1, 2].filter((i) => [forget, input, output][i] > 0.5) }), Plot("値(横は時刻)", { line: { d: [series($c)], p: [series(out)] }, pt: { i: x.map((v, i) => [i, v]), c: [[t, cell]] } }));
  }
  return out;
}

export const card: Card = {
  id: "lstm-memory-cell",
  name: "LSTM(長く覚える記憶)",
  category: "機械学習",
  sub: "最適化基礎",
  cost: "1 歩が O(部品の数²)",
  summary: "「忘れる・書きこむ・出す」の 3 つの門を付けた記憶の通り道で、ずっと前の情報を消さずに運ぶ。",
  about: [
    "順番に読むネットワークは、くり返し掛け算するので、昔の情報や学習の手がかりがすぐに 0 へ薄れてしまう。1997 年、ホッホライターとシュミットフーバーは、足し算だけで先へ運ぶ記憶の道と、開け閉めする門を作った。長い間、音声認識や翻訳の主役だった。",
  ],
  steps: [
    "忘れる門: 前の記憶をどれだけ残すか(0〜1)",
    "書きこむ門: 新しい内容をどれだけ足すか",
    "出す門: 記憶のどれだけを外へ見せるか",
    "記憶 = 残した分 + 足した分",
  ],
  traits: [
    "効き目: 門が開いたままなら、記憶は何歩でもそのまま運ばれる",
    "後の工夫: 門を 2 つに減らした GRU",
  ],
  legend: { i: "入ってきた値", d: "記憶", c: "いまの値", p: "外へ出した値" },
  model: "門の開け方は、合図で決まるように手で決めてある(学習はしていない)。",
  input: () => [[0, 5, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0], [0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1]],
  main: lstm,
  check: (out: float[]) => near(out[4], 5, 0.2) && near(out[9], 3, 0.2) && near(out[11], 3, 0.2),
};
