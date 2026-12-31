import { $, Cells, Table, code, eq, grid, range, str, type Card, type int } from "../kit.ts";

function automaton(textBody: str, word: str): int[] {
  const m = word.length, go = grid(m + 1, 2, 0);
  let back = 0;
  for (let s = 0; s <= m; s++) {
    for (let c = 0; c < 2; c++) {
      if (s < m && code(word[s]) - code('a') === c) go[s][c] = s + 1;
      else if (s > 0) go[s][c] = go[back][c];
    }
    if (s > 0 && s < m) back = go[back][code(word[s]) - code('a')];
  }
  const out: int[] = [];
  let state = 0;
  const $e = range(m + 1).flatMap((s) => [0, 1].map((c) => [s, go[s][c], "ab"[c]] as [number, number, string])).filter((e) => e[0] !== e[1]);
  $("行き先の表を作った。状態の数字は、合っている文字数。", Table("行き先", go, undefined, range(m + 1), ["a", "b"]), Cells("本文", [...textBody]));
  for (let i = 0; i < textBody.length; i++) {
    const c = code(textBody[i]) - code('a'), $from = state;
    state = go[state][c];
    if (state === m) out.push(i - m + 1);
    $(state === m ? `状態 ${m} に着いた。${i - m + 1} 番から見つかった。` : `${textBody[i]} を読んで、状態 ${$from} から ${state} へ。`, Table("行き先", go, { c: [[$from, c]] }, range(m + 1), ["a", "b"]), Cells("本文", [...textBody], state === m ? { d: range(m).map((k) => i - k) } : { c: i }), { 状態: state });
  }
  return out;
}

export const card: Card = {
  id: "finite-automaton-matching",
  name: "有限オートマトンによる照合",
  category: "文字列",
  sub: "パターンマッチング",
  cost: "準備 O(m × 文字の種類)、照合 O(n)",
  summary: "「いま何文字合っているか」を状態にした表を作り、本文を 1 文字ずつ読むだけで探す。",
  about: [
    "途中まで合っていた情報を捨てずに使いたい。何文字合っているかだけを覚え、次の文字ごとの行き先を表にしておけば、本文は 1 回読むだけでよい。KMP 法は、この表を小さく持つ工夫と見ることができる。",
  ],
  steps: [
    "状態 = いままでに合っている文字数",
    "状態と次の文字の組ごとに、行き先を計算しておく",
    "本文を読みながら表をたどり、最後の状態に着いたら見つかった",
  ],
  traits: [
    "計算量: 照合は 1 文字につき表を 1 回引くだけ",
    "場所: 文字の種類が多いと、表が大きくなる",
    "関係: 正規表現も、同じようにオートマトンに直して調べる",
  ],
  legend: { c: "いまの状態と文字", d: "見つかった" },
  input: () => ["aabaabaaab", "aabaaa"],
  main: automaton,
  check: (out: int[]) => eq(out, [3]),
};
