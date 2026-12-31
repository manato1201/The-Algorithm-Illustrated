import { $, Cells, Tree, chars, eq, range, str, type Card, type int, type ch } from "../kit.ts";

function keywordTrie(words: str[], query: str[]): int[] {
  const next: Map<ch, int>[] = [new Map<ch, int>()], end: int[] = [-1], out: int[] = [];
  const $up = [-1], $n = ["●"];
  for (let k = 0; k < words.length; k++) {
    let u = 0;
    for (const c of chars(words[k])) {
      if (!next[u].has(c)) {
        const made = next.length;
        next[u].set(c, made);
        next.push(new Map<ch, int>());
        end.push(-1);
        $up.push(u);
        $n.push(c);
      }
      u = next[u].get(c)!;
    }
    end[u] = k;
    $(`予約語「${words[k]}」を木に入れた。`, Tree("予約語の木(* で終わる)", $up, { c: u }, { names: $n.map((s, i) => (end[i] >= 0 ? s + "*" : s)) }));
  }
  for (const q of query) {
    let u = 0, read = 0;
    for (const c of chars(q)) {
      if (!next[u].has(c)) {
        u = -1;
        break;
      }
      u = next[u].get(c)!;
      read++;
      $(`「${c}」へ下る。`, Tree("予約語の木(* で終わる)", $up, { c: u }, { names: $n.map((s, i) => (end[i] >= 0 ? s + "*" : s)) }), Cells("調べる単語", chars(q), { c: read - 1 }));
    }
    out.push(u < 0 ? -1 : end[u]);
    $(out.at(-1)! >= 0 ? `終わりの印がある。「${q}」は予約語。` : u < 0 ? `続く道がない。「${q}」はただの名前。` : `道はあるが終わりの印がない。「${q}」はただの名前。`, Tree("予約語の木(* で終わる)", $up, { [out.at(-1)! >= 0 ? "d" : "s"]: Math.max(0, u) }, { names: $n.map((s, i) => (end[i] >= 0 ? s + "*" : s)) }), Cells("調べる単語", chars(q), { [out.at(-1)! >= 0 ? "d" : "s"]: range(q.length) }));
  }
  return out;
}

export const card: Card = {
  id: "trie-keyword-recognition",
  name: "トライによる予約語の判定",
  category: "コンパイラ・構文解析",
  sub: "字句解析",
  cost: "O(文字数)",
  summary: "予約語を木に入れておき、文字を 1 つずつたどって、予約語かただの名前かを見分ける。",
  about: [
    "字句解析では、読んだ単語が if や while のような予約語かどうかを必ず調べる。1 つずつ比べると予約語の数だけ手間がかかる。共通の頭をまとめた木をたどれば、単語の長さだけの手間で決まる。V8 などの実行系も、これに近い分岐を自動で作っている。",
  ],
  steps: [
    "予約語を 1 文字ずつ、木に入れる",
    "単語の文字に合わせて木を下る",
    "下りきった所に「終わり」の印があれば予約語",
  ],
  traits: [
    "計算量: 単語の長さに比例(予約語の数によらない)",
    "ほかの方法: 決まった予約語だけに合う完全ハッシュ",
  ],
  legend: { c: "たどっている所", d: "予約語と分かった", s: "道がない" },
  input: () => [["if", "in", "int", "for", "fn"], ["int", "inta", "fo", "if"]],
  main: keywordTrie,
  check: (out: int[]) => eq(out, [2, -1, -1, 0]),
};
