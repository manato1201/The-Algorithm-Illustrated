import { $, Cells, Table, lists, range, str, text, type Card, type int, type ch } from "../kit.ts";

function railFence(plain: str, rails: int): str {
  const row: ch[][] = lists(rails);
  let r = 0, step = 1;
  const $g: (string | null)[][] = range(rails).map(() => [...plain].map(() => null));
  for (let i = 0; i < plain.length; i++) {
    row[r].push(plain[i]);
    $g[r][i] = plain[i];
    $(`${plain[i]} を ${r} 段目に置く。`, Table("ジグザグ", $g, { c: [[r, i]] }));
    if (r + step < 0 || r + step >= rails) step = -step;
    r += step;
  }
  const out: ch[] = [];
  for (let k = 0; k < rails; k++) {
    for (const c of row[k]) out.push(c);
    $(`${k} 段目を横に読み出した。`, Table("ジグザグ", $g, { d: range(plain.length).filter((i) => $g[k][i]).map((i) => [k, i]) }), Cells("暗号文", out));
  }
  return text(out);
}

export const card: Card = {
  id: "rail-fence-cipher",
  name: "レールフェンス暗号",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(n)",
  summary: "文字をジグザグに書き、段ごとに読み出す、並べ替えの暗号。",
  about: [
    "文字を別の文字に変えるのではなく、順番だけを入れ替える「転置暗号」の代表。文字の出やすさは変わらないので単独では弱いが、「置きかえる」と「並べ替える」を重ねる考えは、いまの暗号にも残っている。",
  ],
  steps: [
    "文字を、段の数だけ下りては上がるジグザグに置く",
    "上の段から順に、横に読み出す",
    "戻すときは、各段の文字数を数えて同じ形に置き直す",
  ],
  traits: [
    "計算量: 文字数に比例",
    "弱点: 段の数を全部試せば解ける",
    "いまの暗号: AES も、置きかえ(SubBytes)と並べ替え(ShiftRows)を重ねる",
  ],
  legend: { c: "置いた文字", d: "読み出した段" },
  input: () => ["WEAREDISCOVERED", 3],
  main: railFence,
  check: (out: str) => out === "WECRERDSOEEAIVD",
};
