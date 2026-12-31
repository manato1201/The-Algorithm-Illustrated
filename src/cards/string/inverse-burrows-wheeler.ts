import { $, Cells, Table, code, fill, range, sortBy, str, text, type Card, type ch } from "../kit.ts";

function inverseBwt(last: str): str {
  const n = last.length, order = range(n);
  sortBy(order, (i) => code(last[i]) * n + i);
  const to = fill(n, 0);
  for (let r = 0; r < n; r++) to[order[r]] = r;
  const out: ch[] = [];
  const $first = order.map((i) => last[i]);
  $("並べ替えて先頭の列を作り、同じ文字どうしを順に結んだ。", Table("先頭と最後の列", [$first, [...last], to], undefined, ["先頭", "最後", "次の行"]), Cells("拾った文字(後ろから)", out));
  let row = last.indexOf('$');
  for (let i = 0; i < n; i++) {
    out.push(last[row]);
    $(`${row} 行目の最後の文字は ${last[row]}。次は ${to[row]} 行目へ。`, Table("先頭と最後の列", [$first, [...last], to], { c: [[1, row], [2, row]] }, ["先頭", "最後", "次の行"]), Cells("拾った文字(後ろから)", out, { d: range(i + 1) }));
    row = to[row];
  }
  out.reverse();
  return text(out);
}

export const card: Card = {
  id: "inverse-burrows-wheeler",
  name: "BWT の逆変換",
  category: "文字列",
  sub: "接尾辞構造",
  cost: "O(n)",
  summary: "BWT で並べ替えた文字列だけから、もとの文字列を戻す。",
  about: [
    "並べ替えた後の文字しか残っていないのに、もとに戻せるのが BWT の不思議なところ。並べ替えると「先頭の列」になり、同じ文字どうしの順番は先頭の列と最後の列で変わらない。この対応をたどるだけで、後ろから 1 文字ずつ出てくる。",
  ],
  steps: [
    "文字を並べ替えて、先頭の列を作る",
    "「最後の列の k 番目の a」=「先頭の列の k 番目の a」と対応させる",
    "終わりの印から始めて対応をたどり、文字を後ろから拾う",
  ],
  traits: [
    "計算量: 数えるだけなので O(n)",
    "なぜ順番が変わらないか: どちらも、後ろに続く文字列の順に並ぶから",
    "使いどころ: bzip2 の復元、FM インデックス",
  ],
  legend: { c: "いまの行", d: "拾った文字" },
  input: () => ["annb$aa"],
  main: inverseBwt,
  check: (out: str) => out === "banana$",
};
