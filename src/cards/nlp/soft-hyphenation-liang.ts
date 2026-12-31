import { $, Cells, chars, code, fill, range, str, text, type Card, type int, type ch } from "../kit.ts";

function hyphenate(word: str, patterns: str[]): str {
  const w = chars(word), n = w.length, level = fill(n + 1, 0);
  for (const p of patterns) {
    const letter: ch[] = [], at: int[] = [0];
    for (const c of chars(p)) {
      const d = code(c) - 48;
      const last = at.length - 1;
      if (d >= 0 && d <= 9) at[last] = d;
      else {
        letter.push(c);
        at.push(0);
      }
    }
    for (let i = 0; i + letter.length <= n; i++) {
      if (text(w.slice(i, i + letter.length)) !== text(letter)) continue;
      for (let k = 0; k < at.length; k++) level[i + k] = Math.max(level[i + k], at[k]);
      $(`型「${p}」が合った。数字を文字の間に書き、大きい方を残す。`, Cells("単語", w, { c: range(i, i + letter.length) }), Cells("文字の前の数字", level.slice(0, n), { c: range(i, i + at.length).filter((k) => k < n && at[k - i] > 0) }), Cells("型", patterns, { c: patterns.indexOf(p) }));
    }
  }
  const out: ch[] = [];
  for (let i = 1; i < n - 1; i++) {
    // 端の 2 文字以内では切らない
    if (level[i] % 2 === 1 && i > 2 && i < n - 3) out.push('-');
    out.push(w[i]);
  }
  $(`奇数の所で切れる。${text(out)}`, Cells("単語", w), Cells("文字の前の数字", level.slice(0, n), { d: range(n).filter((i) => level[i] % 2 === 1 && i > 2 && i < n - 3) }));
  return text(out);
}

export const card: Card = {
  id: "soft-hyphenation-liang",
  name: "リアンのハイフネーション",
  category: "自然言語処理",
  sub: "トークン化・前処理",
  cost: "O(文字数 × 型の長さ)",
  summary: "「ここは切ってよい・だめ」と書いた短い型を重ね、英単語を行の終わりで切る場所を決める。",
  about: [
    "英語の本では、行の終わりに入りきらない単語をハイフンで切る。どこで切れるかを全部の単語について覚えるのは大変。1983 年、リアンは数字入りの短い型を重ねて最大の数を取るだけで、9 割近くを正しく切れることを示した。TeX の組版で使われている。",
  ],
  steps: [
    "単語の前後に点を付け、合う型をすべて探す",
    "型の数字を文字の間に書き、大きい方を残す",
    "数が奇数の所で切ってよい",
  ],
  traits: [
    "数字の意味: 奇数は「切ってよい」、偶数は「だめ」。大きいほど強い",
    "長所: 数千個の型だけで、知らない単語にも使える",
  ],
  legend: { c: "いま合った型", d: "切ってよい所" },
  input: () => [".hyphenation.", ["hy3ph", "he2n", "hena4", "hen5at", "1na", "n2at", "1tio", "2io", "o2n"]],
  main: hyphenate,
  check: (out: str) => out === "hy-phen-ation",
};
