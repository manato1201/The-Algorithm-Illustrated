import { $, Bars, Cells, INF, Table, code, fill, range, sortBy, str, type Card, type int } from "../kit.ts";

function identify(sample: str[], s: str): int {
  const ranks: int[][] = [];
  const all = [...sample];
  all.push(s);
  for (const t of all) {
    const many = fill(26, 0), order = range(26);
    for (let i = 0; i < t.length; i++) {
      if (t[i] !== ' ') many[code(t[i]) - 97]++;
    }
    sortBy(order, (c) => -many[c] * 100 + c);
    ranks.push(order.slice(0, 7));
  }
  const mine = ranks.pop()!;
  const $name = ["英語", "ドイツ語", "フランス語"], $ch = (c: number) => String.fromCharCode(97 + c), $sum = fill(sample.length, 0);
  let best = 0, low = INF;
  for (let k = 0; k < ranks.length; k++) {
    let gap = 0;
    for (let i = 0; i < mine.length; i++) {
      let at = -1;
      for (let j = 0; j < ranks[k].length; j++) {
        if (ranks[k][j] === mine[i]) at = j;
      }
      gap += at < 0 ? 7 : Math.abs(at - i);
      const $a = $sum.splice(k, 1, gap);
      if (i % 2 === 0) $(`${$name[k]}と比べる。「${$ch(mine[i])}」は ${i + 1} 位で、表では${at < 0 ? "圏外。ずれは最大の 7" : ` ${at + 1} 位。ずれは ${Math.abs(at - i)}`}。`, Cells("調べる文の、よく出る文字", mine.map($ch), { c: i }), Table("言葉ごとの、よく出る文字", ranks.map((r) => r.map($ch)), at < 0 ? { s: [[k, 0]] } : { p: [[k, at]] }, $name, range(7).map((v) => `${v + 1} 位`)), Bars("ずれの合計", $sum, { c: k }));
    }
    if (gap < low) {
      low = gap;
      best = k;
    }
  }
  $(`ずれがいちばん小さい${$name[best]}と答える。`, Cells("調べる文の、よく出る文字", mine.map($ch), {}), Table("言葉ごとの、よく出る文字", ranks.map((r) => r.map($ch)), { d: range(7).map((c) => [best, c]) }, $name, range(7).map((v) => `${v + 1} 位`)), Bars("ずれの合計", $sum, { d: best }));
  return best;
}

export const card: Card = {
  id: "ngram-language-identification",
  name: "何語で書かれているかを当てる",
  category: "自然言語処理",
  sub: "トークン化・前処理",
  cost: "O(文字数 + 順位表の長さ)",
  summary: "文の中のよく出る切れ端の順位を、言葉ごとの順位表と比べ、順位のずれがいちばん小さい言葉を答える。",
  about: [
    "1994 年、キャヴナーとトレンクルは、文字の切れ端を多い順に並べた表だけで、短い文でも 99% 以上、何語かを当てられることを示した。辞書も文法も要らず、数えるだけでよい。検索の前の振り分けや、メールの仕分けなどで長く使われてきた。",
  ],
  steps: [
    "言葉ごとに、見本の文からよく出る切れ端の順位表を作る",
    "調べる文の順位表も作る",
    "切れ端ごとに順位のずれを足す。表にない物は最大のずれにする",
    "合計が最も小さい言葉を答える",
  ],
  traits: [
    "長所: 書き間違いや、知らない語があっても崩れにくい",
  ],
  legend: { c: "いま比べる切れ端", p: "言葉の表での順位", s: "表にない", d: "答え" },
  model: "1 文字の切れ端だけを使い、短い見本で作った表にしている。",
  input: () => [["the cat sat on the mat and the hat", "der hund und die katze und der mann", "le chat est sur la table et la chaise"], "the man and the hen"],
  main: identify,
  check: (out: int) => out === 0,
};
