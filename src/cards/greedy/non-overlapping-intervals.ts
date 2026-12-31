import { $, Lanes, sortBy, subsets, type Card, type int, type Mark } from "../kit.ts";

function removeOverlaps(list: int[][]): int {
  sortBy(list, (x) => x[1]);
  let end = 0, removed = 0;
  const $m: Mark[] = [];
  $("終わりの早い順に並べた。", Lanes("区間", list.map((x) => [`${x[0]}〜${x[1]}`, [[x[0], x[1], "", "i"]]])));
  for (const [a, b] of list) {
    const ok = a >= end;
    if (ok) end = b;
    else removed++;
    $m.push(ok ? "d" : "s");
    $(ok ? `${a}〜${b} は重ならないので残す。` : `${a}〜${b} は、残した区間に重なるので取り除く。`, Lanes("区間", list.map((x, i) => [`${x[0]}〜${x[1]}`, [[x[0], x[1], "", $m[i] ?? "i"]]]), end), { 取り除いた数: removed });
  }
  return removed;
}

export const card: Card = {
  id: "non-overlapping-intervals",
  name: "重ならないように取り除く",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n log n)",
  summary: "重なりがなくなるように取り除く区間の数を、最小にする。",
  about: [
    "残せる区間を最大にするのと同じ問題。重なった 2 つのうち、終わりが遅い方を捨てれば、後の区間とぶつかりにくい。「早く終わるものを残す」という、区間の問題でいつも出てくる考え。",
  ],
  steps: [
    "区間を終わりの順に並べる",
    "最後に残した区間の終わりより後に始まれば、残す",
    "重なっていれば取り除く",
  ],
  traits: [
    "計算量: 並べ替えの O(n log n)",
    "始まりの順だと: 長い区間を最初に選んでしまい、失敗する",
    "関係: 残る数は区間スケジューリング問題の答え",
  ],
  legend: { d: "残した区間", s: "取り除いた区間", c: "いま見る区間" },
  input: () => [[[1, 8], [2, 4], [3, 6], [5, 7], [6, 11], [9, 10]]],
  main: removeOverlaps,
  check: (out: int, list: int[][]) => out === list.length - Math.max(...subsets(list).filter((s) => s.every((x) => s.every((y) => x === y || x[1] <= y[0] || y[1] <= x[0]))).map((s) => s.length)),
};
