import { $, Cells, chars, range, str, type Card, type int, type bool } from "../kit.ts";

function regexMatch(s: str, p: str): bool {
  const a = chars(s), b = chars(p), todo: int[][] = [[0, 0]];
  let $k = 0;
  while (todo.length > 0) {
    const [i, j] = todo.pop()!;
    $k++;
    if (j === b.length) {
      $(i === a.length ? "型も文字も終わった。ぴったり合った。" : "型が先に終わった。戻ってやり直す。", Cells("文字列", a, { [i === a.length ? "d" : "s"]: i === a.length ? range(i) : i }), Cells("型", b, { [i === a.length ? "d" : "s"]: range(j) }), { 試した回数: $k, 残した道: todo.length });
      if (i === a.length) return true;
      continue;
    }
    const same = i < a.length && (b[j] === '.' || a[i] === b[j]);
    if (j + 1 < b.length && b[j + 1] === '*') {
      if (same) todo.push([i + 1, j]);
      todo.push([i, j + 2]);
      $(`「${b[j]}*」がある。まず 0 回で済ませ、だめなら ${same ? `「${a[i]}」を飲み込む` : "ほかの道に戻る"}。`, Cells("文字列", a, { c: i < a.length ? i : -1 }), Cells("型", b, { c: [j, j + 1] }), { 試した回数: $k, 残した道: todo.length });
    } else {
      if (same) todo.push([i + 1, j + 1]);
      $(same ? `「${a[i]}」は「${b[j]}」に合う。1 つ進む。` : `「${i < a.length ? a[i] : "終わり"}」は「${b[j]}」に合わない。前の分かれ道に戻る。`, Cells("文字列", a, { [same ? "c" : "s"]: i < a.length ? i : -1 }), Cells("型", b, { [same ? "c" : "s"]: j }), { 試した回数: $k, 残した道: todo.length });
    }
  }
  return false;
}

export const card: Card = {
  id: "backtracking-regex-matcher",
  name: "後戻り型の正規表現マッチング",
  category: "コンパイラ・構文解析",
  sub: "字句解析",
  cost: "最悪は指数、ふつうは O(文字数)",
  summary: "「*」の後をまず試し、だめなら 1 文字飲み込んでやり直す、とても短い照合器。",
  about: [
    "1968 年、トンプソンは同時に全部の道を進む方法を作ったが、多くの言語は、機能を足しやすい「試してだめなら戻る」方式を選んだ。30 行ほどで書けるほど簡単な一方、(a+)+ のような型では指数的に遅くなり、サイトが止まる事故の原因にもなった。",
  ],
  steps: [
    "型の先頭と、文字の先頭を比べる",
    "次が「*」なら、0 回で済ませる道をまず試す",
    "だめなら 1 文字飲み込んで、もう一度試す",
  ],
  traits: [
    "弱点: 型と文字列の組によっては、とても時間がかかる",
    "対策: 同じ場所を 2 度調べないように覚えておく",
  ],
  legend: { c: "比べている所", s: "行き止まり", d: "合った" },
  input: () => ["xaabab", "xa*b.b"],
  main: regexMatch,
  check: (out: bool, s: str, p: str) => out === new RegExp("^(" + p + ")$").test(s),
};
