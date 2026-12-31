import { $, Table, chars, eq, lists, str, text, type Card, type ch } from "../kit.ts";

function firstSets(rule: str[][]): str[] {
  const head = ["E", "R", "T", "Q", "F"], first: ch[][] = lists(5);
  let again = true;
  let $t = 0;
  $("e は「何もない」を表す。FIRST は、その記号が始まりうる文字の集まり。", Table("規則", rule.map((r) => [r[0], r.slice(1).join(" ")]), {}, undefined, ["左", "右"]), Table("FIRST", head.map((h, i) => [h, first[i].join("")])));
  while (again) {
    again = false;
    $t++;
    for (const r of rule) {
      const at = head.indexOf(r[0]);
      let add: ch[] = chars(r[1]);
      if (head.includes(r[1])) add = [...first[head.indexOf(r[1])]];
      const fresh: ch[] = [];
      for (const c of add) {
        if (first[at].includes(c)) continue;
        first[at].push(c);
        fresh.push(c);
      }
      if (fresh.length === 0) continue;
      again = true;
      $(`規則 ${r[0]} → ${r.slice(1).join(" ")} から、${r[0]} は「${fresh.join("")}」で始まりうる。`, Table("規則", rule.map((q) => [q[0], q.slice(1).join(" ")]), { p: [[rule.indexOf(r), 0], [rule.indexOf(r), 1]] }, undefined, ["左", "右"]), Table("FIRST", head.map((h, i) => [h, first[i].join("")]), { c: [[at, 1]] }), { 周: $t });
    }
  }
  $("1 周しても何も増えなくなったので、完成。", Table("FIRST", head.map((h, i) => [h, first[i].join("")]), { c: head.map((_, i) => [i, 1]) }), { 周: $t });
  const out: str[] = [];
  for (const s of first) out.push(text(s));
  return out;
}

export const card: Card = {
  id: "first-follow-sets",
  name: "FIRST 集合と FOLLOW 集合",
  category: "コンパイラ・構文解析",
  sub: "構文解析",
  cost: "O(規則の大きさ × 回数)",
  summary: "それぞれの記号が「何で始まり、後に何が来るか」を、変わらなくなるまで集める。",
  about: [
    "次の 1 文字を見ただけでどの規則を使うか決めるには、「この規則は何の文字で始まりうるか」を前もって知っておく必要がある。規則は互いに呼び合うので、1 回では求まらない。変わらなくなるまで足し続ける、という考え方で解く。",
  ],
  steps: [
    "各規則の先頭の記号が始まる文字を、左辺の FIRST に足す",
    "変わらなくなるまでくり返す",
    "規則の中で後に続く記号の FIRST を、FOLLOW に足す",
  ],
  traits: [
    "使いどころ: LL(1) と SLR(1) の表作り",
    "計算量: 規則の数 × 変わる回数",
  ],
  legend: { c: "いま増えた所", p: "使った規則" },
  input: () => [[["E", "T", "R"], ["R", "+", "T", "R"], ["R", "e"], ["T", "F", "Q"], ["Q", "*", "F", "Q"], ["Q", "e"], ["F", "(", "E", ")"], ["F", "i"]]],
  main: firstSets,
  check: (out: str[]) => eq(out.slice(0, 5), ["(i", "+e", "(i", "*e", "(i"]),
};
