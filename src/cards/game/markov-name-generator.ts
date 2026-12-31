import { $, Cells, Table, chars, grid, nextRand, range, str, sum, text, type Card, type int, type ch, type CellMarks } from "../kit.ts";

function makeNames(sample: str[], n: int, seed: int): str[] {
  const letters = chars("^aeilnr$"), m = letters.length, next = grid(m, m, 0), out: str[] = [];
  for (const w of sample) {
    let last = 0;
    for (const c of w) {
      const k = letters.indexOf(c);
      next[last][k]++;
      last = k;
    }
    next[last][m - 1]++;
  }
  const $t = (m2: CellMarks) => Table("次に来た文字の数(縦 → 横)", next.slice(0, -1), m2, letters.slice(0, -1).map((c) => (c === "^" ? "始" : c)), letters.map((c) => (c === "^" ? "始" : c === "$" ? "終" : c)));
  $("お手本の名前から、文字のつながりを数えた。", Cells("お手本", sample), $t({}));
  let s = seed;
  while (out.length < n) {
    let at = 0;
    const name: ch[] = [];
    while (name.length < 8) {
      s = nextRand(s);
      let r = Math.floor(s / 32) % sum(next[at]), k = 0;
      while (r >= next[at][k]) {
        r -= next[at][k];
        k++;
      }
      if (out.length < 2) $(`${at ? `「${letters[at]}」` : "始まり"}の次に、くじで「${k === m - 1 ? "終わり" : letters[k]}」を選ぶ。`, $t({ p: range(m).filter((j) => next[at][j] && j !== k).map((j) => [at, j]), c: [[at, k]] }), Cells("作っている名前", k === m - 1 ? name : [...name, letters[k]], { c: k === m - 1 ? -1 : name.length }), Cells("できた名前", out));
      if (k === m - 1) break;
      name.push(letters[k]);
      at = k;
    }
    out.push(text(name));
    $(`「${out.at(-1)}」ができた。`, Cells("できた名前", out, { d: out.length - 1 }));
  }
  return out;
}

export const card: Card = {
  id: "markov-name-generator",
  name: "マルコフ連鎖による名前作り",
  category: "ゲーム",
  sub: "手続き型コンテンツ生成",
  cost: "1 文字が O(1)",
  summary: "お手本の名前から「この文字の次に来やすい文字」を数え、それらしい新しい名前を作る。",
  about: [
    "何千もの町や人の名前を手で考えるのは大変だが、でたらめに文字を並べると読めない名前になる。1948 年、シャノンは、英語の文字のつながりを数えるだけで、英語らしい文字列ができることを示した。北欧風の名前を集めて数えれば、北欧風の新しい名前が出てくる。",
  ],
  steps: [
    "お手本の名前で、文字の次に来た文字を数える",
    "始まりの印から、数の割合に合わせて次の文字をくじで選ぶ",
    "終わりの印が出たら、名前のできあがり",
  ],
  traits: [
    "調整: 前の 2 文字まで見ると、本物に近いがお手本と同じになりやすい",
    "注意: できた名前がお手本と同じなら、作り直す",
  ],
  legend: { c: "いま選んだ文字", p: "選べる文字", d: "できた名前" },
  big: true,
  input: () => [["arin", "elna", "rina", "lara", "nael", "erin"], 6, 9],
  main: makeNames,
  check: (out: str[]) => out.length === 6 && out.every((s) => s.length > 0),
};
