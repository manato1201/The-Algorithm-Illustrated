import { $, Table, Tree, eq, type Card, type int } from "../kit.ts";

function persistent(ops: int[][]): int[] {
  // [元にする時点, 値(-1 は取り出し)]
  const val = [0], below = [-1], top = [0], $day: string[] = ["空"];
  const $line = (v: number) => { const r: number[] = []; for (let x = v; x > 0; x = below[x]) r.push(x); return r; };
  for (const [from, v] of ops) {
    if (v < 0) top.push(below[top[from]]);
    else {
      val.push(v);
      below.push(top[from]);
      top.push(val.length - 1);
    }
    const $t = top.length - 1, $l = $line(top[$t]), $q = $day.push($l.map((x) => val[x]).join(" ") || "空");
    $(v < 0 ? `時点 ${from} から 1 つ取り出したものを、時点 ${$t} とする。新しい点は作らない。` : `時点 ${from} の上に ${v} を積み、時点 ${$t} とする。前の時点はそのまま残る。`, Tree("点(線の上が、下にある値)", below, { c: top[$t], p: $l.slice(1) }, { names: val.map((x, i) => (i ? `${x}` : "空")) }), Table("時点ごとの中身(左が上)", $day.map((s, i) => [i, s]), { c: [[$t, 0], [$t, 1]] }, undefined, ["時点", "中身"]));
  }
  const out: int[] = [];
  let x = top[top.length - 1];
  while (x > 0) {
    out.push(val[x]);
    x = below[x];
  }
  return out;
}

export const card: Card = {
  id: "persistent-stack",
  name: "永続スタック",
  category: "データ構造",
  sub: "区間・累積クエリ構造",
  cost: "O(1)",
  summary: "積む・取り出すをしても前の状態が消えず、どの時点にでも戻って、そこから別の続きを作れるスタック。",
  about: [
    "やり直しの機能や、いくつもの先読みでは、前の状態を残したまま先へ進みたい。毎回まるごと写すと、場所も時間もかかる。「自分の下は誰か」を指す矢印だけで作れば、新しい 1 つを足すだけで済み、下の部分はみんなで分け合える。変えない、というのが鍵になる。",
  ],
  steps: [
    "積む: 新しい点を作り、下に「いまの上」を指す",
    "取り出す: 「上」を、その下の点に替えるだけ",
    "時点ごとに、どの点が上だったかを覚える",
    "前の時点の「上」から、また積める",
  ],
  traits: [
    "長所: 前の状態を写さない",
    "仲間: 関数型の言語の、つながったリスト",
  ],
  legend: { c: "いまの上", p: "その下にある値", i: "ほかの時点の値" },
  input: () => [[[0, 4], [1, 7], [2, 2], [2, -1], [4, 9], [1, 5], [6, 3]]],
  main: persistent,
  check: (out: int[]) => eq(out, [3, 5, 4]),
};
