import { $, Cells, chars, eq, range, sortBy, str, text, type Card, type int } from "../kit.ts";

function findOrf(s: str): int[][] {
  const a = chars(s), n = a.length, out: int[][] = [];
  for (let frame = 0; frame < 3; frame++) {
    let start = -1;
    for (let i = frame; i + 3 <= n; i += 3) {
      const c = text(a.slice(i, i + 3));
      const stop = c === "TAA" || c === "TAG" || c === "TGA";
      const $old = start;
      if (c === "ATG" && start < 0) start = i;
      if (stop && start >= 0) {
        out.push([start, i + 3]);
        start = -1;
      }
      $(stop && $old >= 0 ? `終わりの印 ${c}。${$old}〜${i + 2} を候補とする。` : c === "ATG" && $old < 0 ? `始まりの印 ATG。ここから数える。` : `${frame} 文字ずらした読み方で、${c} を読む。`, Cells("DNA", a, { [stop && $old >= 0 ? "d" : "c"]: stop && $old >= 0 ? range($old, i + 3) : range(i, i + 3), p: start >= 0 && !(stop && $old >= 0) ? range(start, i) : [] }), Cells("見つけた候補", out.map((p) => `${p[0]}〜${p[1] - 1}`)), { ずらし: frame });
    }
  }
  sortBy(out, (p) => p[0]);
  return out;
}

export const card: Card = {
  id: "open-reading-frame",
  name: "オープンリーディングフレーム探索",
  category: "バイオインフォマティクス",
  sub: "配列アラインメント",
  cost: "O(n)",
  summary: "3 文字ずつの読み方を 3 通り試し、開始から終止までの長い区間を、遺伝子の候補として取り出す。",
  about: [
    "DNA は 3 文字で 1 つのアミノ酸を表すが、区切りの印はない。どこから数えるかで 3 通りの読み方がある。でたらめな並びなら終わりの印がすぐに現れるので、「終わりなしで長く続く」区間は、本物の遺伝子の可能性が高い。",
  ],
  steps: [
    "読み始めを 0・1・2 文字ずらした 3 通りで読む",
    "ATG(開始)を見つけたら、そこから数え始める",
    "TAA・TAG・TGA(終止)が来たら、そこまでを候補とする",
  ],
  traits: [
    "計算量: 配列の長さに比例",
    "実際には: 逆向きの鎖も調べるので、全部で 6 通り",
  ],
  legend: { c: "いま読んだ 3 文字", p: "開始からの区間", d: "見つけた候補" },
  input: () => ["CATGGCATAACTGATGTTTCCCTGA"],
  main: findOrf,
  check: (out: int[][]) => eq(out, [[1, 10], [13, 25]]),
};
