import { $, Lanes, Table, f, perms, range, sortBy, type Card, type int } from "../kit.ts";

function smithRule(jobs: int[][]): int {
  // 長さ × 重要さの比は小数になるので、大きな数を掛けて比べる
  sortBy(jobs, (x) => -(x[1] * 1000) / x[0]);
  let now = 0, total = 0;
  const $done: [number, number, string, string][] = [];
  $("重要さ ÷ 長さの大きい順に並べた。", Table("仕事", [jobs.map((x) => x[0]), jobs.map((x) => x[1]), jobs.map((x) => f(x[1] / x[0], 2))], undefined, ["長さ", "重要さ", "比"]));
  for (const [len, weight] of jobs) {
    now += len;
    total += now * weight;
    $done.push([now - len, now, `重${weight}`, "c"]);
    $(`時刻 ${now} に終わる。${now} × ${weight} = ${now * weight} を足す。`, Table("仕事", [jobs.map((x) => x[0]), jobs.map((x) => x[1]), jobs.map((x) => f(x[1] / x[0], 2))], { c: [[2, $done.length - 1]], d: range($done.length - 1).map((i) => [2, i]) }, ["長さ", "重要さ", "比"]), Lanes("時間の流れ", [["仕事", $done.map((x, i) => [x[0], x[1], x[2], i === $done.length - 1 ? "c" : "d"])]]), { 合計: total });
  }
  return total;
}

export const card: Card = {
  id: "smith-ratio-rule",
  name: "スミスの比の規則",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n log n)",
  summary: "仕事の重要さと長さの比で順番を決め、重み付きの待ち時間の合計を最小にする。",
  about: [
    "短い仕事を先にすると待ち時間は減る。でも大事な仕事を後回しにもしたくない。隣り合う 2 つを入れ替えたときの損得を式にすると、「重要さ ÷ 長さ」の大きい順が最適だと分かる。1956 年に示された、交換して考える証明の手本。",
  ],
  steps: [
    "仕事ごとに、重要さ ÷ 長さを計算する",
    "比の大きい順に並べる",
    "順に行い、終わる時刻 × 重要さを足していく",
  ],
  traits: [
    "計算量: 並べ替えの O(n log n)",
    "重要さが全部同じなら: 短い順(SPT 規則)になる",
    "証明: 隣どうしの交換で、合計が減らないことを示す",
  ],
  legend: { c: "いま行う仕事", d: "終わった仕事" },
  input: () => [[[3, 6], [1, 5], [4, 4], [2, 7], [5, 9]]],
  main: smithRule,
  check: (out: int, jobs: int[][]) => out === Math.min(...perms(jobs).map((p) => { let t = 0, s = 0; for (const [d, w] of p) { t += d; s += t * w; } return s; })),
};
