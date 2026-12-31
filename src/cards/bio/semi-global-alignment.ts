import { $, Cells, Table, chars, grid, range, str, type Card, type int, type CellMarks } from "../kit.ts";

function semiGlobal(read: str, genome: str, gap: int): int {
  const a = chars(read), b = chars(genome), n = a.length, m = b.length, d = grid(n + 1, m + 1, 0);
  const $see = (k: CellMarks) => Table("点数(縦: 断片、横: ゲノム)", d, k, ["", ...a], ["", ...b]);
  $("上の行は全部 0。ゲノムのどこから始めても罰がない。", $see({ c: range(m + 1).map((j) => [0, j]) }));
  for (let i = 1; i <= n; i++) {
    d[i][0] = -i * gap;
    for (let j = 1; j <= m; j++) {
      const same = d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 1 : -1);
      d[i][j] = Math.max(same, Math.max(d[i - 1][j], d[i][j - 1]) - gap);
    }
    $(`断片の「${a[i - 1]}」の行を埋めた。`, $see({ c: range(m + 1).map((j) => [i, j]) }));
  }
  let end = 0;
  for (let j = 1; j <= m; j++) {
    if (d[n][j] > d[n][end]) end = j;
  }
  $(`最後の行でいちばん高いのは ${d[n][end]} 点。ここで断片が終わる。`, $see({ p: [[n, end]] }));
  let i = n, j = end;
  const $way = [[i, j]];
  while (i > 0) {
    if (j > 0 && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 1 : -1)) {
      i--;
      j--;
    } else if (d[i][j] === d[i - 1][j] - gap) i--;
    else j--;
    $way.push([i, j]);
  }
  $(`戻ると、ゲノムの ${j} 番から始まると分かった。`, $see({ d: $way }), Cells("ゲノム", b, { d: range(j, end) }), { 点数: d[n][end] });
  return d[n][end];
}

export const card: Card = {
  id: "semi-global-alignment",
  name: "準大域アラインメント",
  category: "バイオインフォマティクス",
  sub: "配列アラインメント",
  cost: "O(n × m)",
  summary: "短い配列を、長い配列のどこかにまるごと当てはめる。両端の余りには罰を与えない。",
  about: [
    "短く読んだ DNA の断片が、長いゲノムのどこから来たかを知りたい。全体どうしを並べる方法では、両端の余りに大きな罰がついてしまう。端のすき間だけを無料にすれば、いちばんよく合う場所が見つかる。断片を元の場所に戻す計算の基本。",
  ],
  steps: [
    "表のいちばん上の行を、すべて 0 にする(どこから始めてもよい)",
    "合えば +1、違えば −1、すき間は −1 で表を埋める",
    "最後の行でいちばん高い所を選ぶ(どこで終わってもよい)",
  ],
  traits: [
    "計算量: n × m",
    "違い: 一部どうしでよいのがスミス・ウォーターマン法",
  ],
  legend: { c: "いま埋めた行", d: "選んだ道", p: "最後の行の最大" },
  input: () => ["TACG", "GGATTACCGAG", 1],
  main: semiGlobal,
  check: (out: int) => out === 3,
};
