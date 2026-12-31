import { $, Cells, f, near, range, str, type Card, type int, type float } from "../kit.ts";

function common(a: str, b: str, a0: int, a1: int, b0: int, b1: int): int {
  if (a0 === a1 || b0 === b1) return 0;
  let best = 0, x = 0, y = 0;
  for (let i = a0; i < a1; i++) {
    for (let j = b0; j < b1; j++) {
      let k = 0;
      while (i + k < a1 && j + k < b1 && a[i + k] === b[j + k]) k++;
      if (k > best) {
        best = k;
        x = i;
        y = j;
      }
    }
  }
  const $m = (n: number, lo: number, hi: number, at: number) => ({ d: range(n).filter((i) => i >= at && i < at + best), p: range(n).filter((i) => i >= lo && i < hi && (i < at || i >= at + best)) });
  $(best ? `この範囲で最も長い共通部分は ${a.slice(x, x + best)}。` : `「${a.slice(a0, a1)}」と「${b.slice(b0, b1)}」に、共通する文字はない。`, Cells("文字列 A", [...a], $m(a.length, a0, a1, x)), Cells("文字列 B", [...b], $m(b.length, b0, b1, y)));
  if (best === 0) return 0;
  return best + common(a, b, a0, x, b0, y) + common(a, b, x + best, a1, y + best, b1);
}
function similarity(a: str, b: str): float {
  $("2 つの文字列を並べ、いちばん長い共通部分から探す。", Cells("文字列 A", [...a]), Cells("文字列 B", [...b]));
  const same = common(a, b, 0, a.length, 0, b.length);
  const out = (2 * same) / (a.length + b.length);
  $(`同じ文字は ${same} 個。似ている度合いは 2 × ${same} ÷ ${a.length + b.length} = ${f(out, 3)}。`, { 度合い: f(out, 3) });
  return out;
}

export const card: Card = {
  id: "ratcliff-obershelp",
  name: "ゲシュタルトパターンマッチング",
  category: "文字列",
  sub: "パターンマッチング",
  cost: "O(n²) 〜 O(n³)",
  summary: "最も長い共通部分を見つけ、その左右でも同じことを繰り返して似ている度合いを出す。",
  about: [
    "人は 2 つの文を見比べるとき、大きく同じ部分をまず見つけ、残りを左右に分けて比べる。1983 年のこの方法は、その見方をそのまま手順にした。Python の difflib の類似度は、これをもとにしている。",
  ],
  steps: [
    "2 つの文字列に共通する、最も長い続いた部分を見つける",
    "その左どうし、右どうしで同じことを繰り返す",
    "見つかった文字の数の 2 倍 ÷ 長さの合計が、似ている度合い",
  ],
  traits: [
    "計算量: ふつうは O(n²)",
    "注意: 入れる順番を変えると、答えが変わることがある",
    "編集距離との違い: まとまった一致を大切にする",
  ],
  legend: { d: "見つかった共通部分", p: "いま比べる範囲" },
  input: () => ["WIKIMEDIA", "WIKIMANIA"],
  main: similarity,
  check: (out: float) => near(out, 14 / 18),
};
