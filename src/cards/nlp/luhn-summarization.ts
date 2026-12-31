import { $, Bars, Table, f, fill, range, str, type Card, type int, type float, type CellMarks } from "../kit.ts";

function luhn(sentence: str[][], key: str[], gap: int): int {
  const set = new Set<str>(), score: float[] = [];
  for (const k of key) set.add(k);
  let best = 0;
  const $w = Math.max(...sentence.map((s) => s.length)), $see = (m: CellMarks) => Table("文(1 行が 1 文)", sentence.map((s) => [...s, ...fill($w - s.length, null as string | null)]), m), $keys = sentence.flatMap((s, i) => range(s.length).filter((j) => key.includes(s[j])).map((j) => [i, j]));
  $("大事な言葉に印を付ける。", $see({ p: $keys }));
  for (let i = 0; i < sentence.length; i++) {
    let top = 0.0, start = -1, last = -1, count = 0;
    let $a = 0, $b = 0;
    for (let j = 0; j < sentence[i].length; j++) {
      if (!set.has(sentence[i][j])) continue;
      if (start < 0 || j - last > gap) {
        start = j;
        count = 0;
      }
      count++;
      last = j;
      const v = (count * count) / (j - start + 1);
      if (v > top) {
        top = v;
        $a = start;
        $b = j;
      }
    }
    score.push(top);
    if (top > score[best]) best = i;
    $(`${i} 番の文: 大事な言葉の集まりは ${$b - $a + 1} 語。点数は ${f(top)}。`, $see({ c: range($a, $b + 1).map((j) => [i, j]) }), Bars("文の点数", score.map((v) => f(v)), { c: i }));
  }
  $(`点数の最も高い ${best} 番の文を、要約に選ぶ。`, $see({ d: range(sentence[best].length).map((j) => [best, j]) }), Bars("文の点数", score.map((v) => f(v)), { d: best }));
  return best;
}

export const card: Card = {
  id: "luhn-summarization",
  name: "ルーンの自動要約",
  category: "自然言語処理",
  sub: "要約・訂正",
  cost: "O(単語の数)",
  summary: "大事な言葉が固まっている文ほど点を高くし、上位の文を抜き出して要約にする。",
  about: [
    "1950 年代、論文が増えすぎて、読むべきかを決めるだけで時間がかかった。ルーンは「大事な言葉どうしが近くに集まっている文」が内容をよく表すと考えた。集まりの長さで割ることで、長いだけの文が選ばれるのを防いでいる。",
  ],
  steps: [
    "大事な言葉を決める",
    "文の中で、大事な言葉が離れすぎずに並ぶ範囲を見つける",
    "(その中の大事な言葉の数)² ÷ 範囲の長さ を点数にし、高い文を選ぶ",
  ],
  traits: [
    "計算量: 単語の数に比例",
    "弱点: 言いかえを、別の言葉として扱ってしまう",
  ],
  legend: { p: "大事な言葉", c: "点数を付けた範囲", d: "選んだ文" },
  input: () => [[["cats", "sleep", "a", "lot"], ["wild", "cats", "hunt", "fish", "at", "night"], ["people", "like", "the", "sea", "and", "fish"], ["cats", "hunt", "and", "eat", "fish"]], ["cats", "hunt", "fish"], 3],
  main: luhn,
  check: (out: int) => out === 1,
};
