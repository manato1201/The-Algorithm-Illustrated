import { $, Cells, INF, code, fill, range, str, type Card } from "../kit.ts";

function minWindow(s: str, need: str): str {
  const want = fill(128, 0);
  for (const c of need) want[code(c)]++;
  let lack = need.length, left = 0, from = 0, best = INF;
  for (let i = 0; i < s.length; i++) {
    if (want[code(s[i])] > 0) lack--;
    want[code(s[i])]--;
    $(`${s[i]} を窓に入れた。${lack ? `あと ${lack} 文字足りない` : "全部そろった"}。`, Cells("文字列", [...s], { d: range(s.length).filter((x) => x >= left && x < i), c: i }), { 最短: best < INF ? s.slice(from, from + best) : "まだない" });
    while (lack === 0) {
      if (i - left + 1 < best) {
        best = i - left + 1;
        from = left;
        $(`いまの窓が最も短い。長さ ${best}。`, Cells("文字列", [...s], { p: range(s.length).filter((x) => x >= left && x <= i) }), { 最短: s.slice(from, from + best) });
      }
      want[code(s[left])]++;
      if (want[code(s[left])] > 0) lack++;
      left++;
    }
  }
  return best < INF ? s.slice(from, from + best) : "";
}

export const card: Card = {
  id: "minimum-window-substring",
  name: "必要な文字を含む最短の窓",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(n)",
  summary: "決まった文字を全部含む、最も短い部分文字列を見つける。",
  about: [
    "右端を進めて「全部そろう」まで広げ、そろったら左端を縮められるだけ縮める。広げる・縮めるを交互に行えば、どちらの端も右にしか動かない。足りない文字の数を 1 つ持つだけで、そろったかどうかがすぐ分かる。",
  ],
  steps: [
    "必要な文字の数を数えておく",
    "右端を進め、必要な文字が入ったら不足を減らす",
    "不足が 0 なら、左端を縮めながら最短を記録する",
  ],
  traits: [
    "計算量: O(n)",
    "コツ: 文字ごとの数と、不足の合計の 2 つを持つ",
  ],
  legend: { d: "いまの窓", c: "新しい文字", p: "いちばん短い窓" },
  input: () => ["adobecodebanc", "abc"],
  main: minWindow,
  check: (out: str) => out === "banc",
};
