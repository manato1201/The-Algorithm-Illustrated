import { $, Table, eq, range, sorted, str, type Card } from "../kit.ts";

function permuterm(words: str[], ask: str): str[] {
  const turned: str[] = [], from2: str[] = [], out: str[] = [];
  for (const w of words) {
    const s = w + "$";
    for (let k = 0; k < s.length; k++) {
      turned.push(s.slice(k) + s.slice(0, k));
      from2.push(w);
    }
  }
  const order = range(turned.length);
  for (let i = 1; i < order.length; i++) {
    let j = i;
    while (j > 0 && turned[order[j]] < turned[order[j - 1]]) {
      const t = order[j];
      order[j] = order[j - 1];
      order[j - 1] = t;
      j--;
    }
  }
  let star = 0;
  while (ask[star] !== '*') star++;
  const key = ask.slice(star + 1) + "$" + ask.slice(0, star);
  let lo = 0, hi = order.length;
  const $see = (say: string, c: number, d: number[] = []) => $(say, Table("回した形(並べた順)", order.map((o) => [turned[o], from2[o]]), { c: c >= 0 ? [[c, 0]] : [], p: d.length ? [] : range(hi - lo).map((i) => [lo + i, 0]).filter(([r]) => r !== c), d: d.flatMap((r) => [[r, 0], [r, 1]]) }, undefined, ["回した形", "元の語"]), { 調べる形: `${ask} → ${key}*` });
  $see(`「${ask}」に $ を付けて、* が最後に来るまで回すと「${key}*」。`, -1);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const $c = turned[order[mid]] < key;
    $see(`真ん中の「${turned[order[mid]]}」は「${key}」より${$c ? "前。後ろ半分へ" : "後ろか同じ。前半分へ"}。`, mid);
    if (turned[order[mid]] < key) lo = mid + 1;
    else hi = mid;
  }
  const $d: number[] = [];
  while (lo < order.length && turned[order[lo]].slice(0, key.length) === key) {
    out.push(from2[order[lo]]);
    const $a = $d.push(lo);
    lo++;
    $see(`「${key}」で始まる物が続く間、元の語を取り出す。「${out[out.length - 1]}」。`, -1, $d);
  }
  return out;
}

export const card: Card = {
  id: "permuterm-index",
  name: "回した語の索引(あいまいな検索)",
  category: "情報検索・ランキング",
  sub: "近似検索",
  cost: "1 回の二分探索 + 当たりの数",
  summary: "語の後ろに印を付け、回した形を全部並べておくと、「b*n」のような真ん中が抜けた検索も、先頭が同じ物を探すだけになる。",
  about: [
    "語を並べておけば「ban*」のような先頭の一致はすぐ探せるが、「*na」や「b*n」では並び順が役に立たない。1976 年、ガーフィールドは、語をぐるぐる回した形を全部索引に入れておき、調べる方も「*」が最後に来るように回せばよいと考えた。場所は増えるが、探し方は 1 通りで済む。",
  ],
  steps: [
    "語に終わりの印 $ を付け、回した形を全部並べる",
    "調べる形にも $ を付け、「*」が最後に来るまで回す",
    "「*」より前の部分で始まる物を、二分探索で探す",
    "見つかった形の、元の語を答える",
  ],
  traits: [
    "場所: 語の長さの倍だけ索引が大きくなる。2 文字ずつの索引なら小さく済む",
  ],
  legend: { c: "二分探索で見ている所", p: "探す範囲", d: "当たった語" },
  input: () => [["ban", "bin", "bean", "tan"], "b*n"],
  main: permuterm,
  check: (out: str[]) => eq(sorted(out as unknown as string[]), sorted(["ban", "bin", "bean"])),
};
