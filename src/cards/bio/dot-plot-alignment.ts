import { $, Table, chars, grid, range, str, type Card, type int, type CellMarks } from "../kit.ts";

function dotPlot(s: str, t: str, k: int): int {
  const a = chars(s), b = chars(t), run = grid(a.length, b.length, 0);
  let best = 0;
  const $see = (m: CellMarks) => Table("2 つの配列(数字は、そこまで続いた長さ)", run.map((r) => r.map((v) => v || null)), m, a, b), $all = (p: (v: number) => boolean) => range(a.length).flatMap((i) => range(b.length).filter((j) => p(run[i][j])).map((j) => [i, j]));
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      if (a[i] === b[j]) run[i][j] = (i > 0 && j > 0 ? run[i - 1][j - 1] : 0) + 1;
      best = Math.max(best, run[i][j]);
    }
    $(`${i} 行目「${a[i]}」と同じ文字のマスに、左上から続いた長さを書く。`, $see({ c: range(b.length).filter((j) => run[i][j]).map((j) => [i, j]) }), { いちばん長い: best });
  }
  $("1 文字だけの一致は、偶然でもたくさん起こる。", $see({ p: $all((v) => v === 1) }), { いちばん長い: best });
  const $keep = $all((v) => v >= k).flatMap(([i, j]) => range(run[i][j]).map((q) => [i - q, j - q]));
  $(`${k} 文字以上続く所だけを残すと、似た部分が斜めの線で見える。`, $see({ d: $keep }), { いちばん長い: best });
  return best;
}

export const card: Card = {
  id: "dot-plot-alignment",
  name: "ドットプロット",
  category: "バイオインフォマティクス",
  sub: "配列アラインメント",
  cost: "O(n × m)",
  summary: "2 つの配列を縦横に並べ、同じ文字の所に点を打ち、似た部分を斜めの線として見つける。",
  about: [
    "1970 年、ギブスとマッキンタイアは、たんぱく質の並びを比べるのに、計算する前にまず目で見る方法を考えた。似た部分は斜めの線、くり返しは平行な線、逆向きの並びは直角の線になる。今も、2 つのゲノムを比べる最初の一歩に使われる。",
  ],
  steps: [
    "2 つの配列を、縦と横に並べる",
    "同じ文字のマスに点を打つ",
    "続けて k 個以上そろう所だけを残して、偶然の一致を消す",
  ],
  traits: [
    "計算量: n × m",
    "読み方: 線のずれは、文字が足されたか消えたかを表す",
  ],
  legend: { p: "1 文字だけ同じ", d: "続けて同じ", c: "調べている行" },
  input: () => ["GATTACAG", "GCATTACG", 3],
  main: dotPlot,
  check: (out: int) => out === 5,
};
