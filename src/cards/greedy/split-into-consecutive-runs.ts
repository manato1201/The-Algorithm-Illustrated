import { $, Cells, Table, fill, range, type Card, type int, type bool } from "../kit.ts";

function canSplit(a: int[], top: int): bool {
  const left = fill(top + 3, 0), want = fill(top + 3, 0);
  for (const x of a) left[x]++;
  const $runs: number[][] = [], $see = (say: string, x: number, two: boolean) => $(say, Cells("残りの枚数(数 1〜9)", left.slice(1, 10), { c: x - 1, p: two ? [x, x + 1] : [] }), Table("組", range(3).map((r) => range(9).map((c) => $runs[r]?.[c] ?? "")), { d: $runs.flatMap((r, q) => r.map((v, c) => (v === x || (two && q === $runs.length - 1) ? [-1, 0] : [q, c])).filter(([v]) => v >= 0)), c: $runs.flatMap((r, q) => (r.includes(x) && (two ? q === $runs.length - 1 : r[r.length - 1] === x) ? [[q, r.indexOf(x)]] : [])).slice(0, 1) }));
  for (const x of a) {
    if (left[x] === 0) continue;
    left[x]--;
    if (want[x] > 0) {
      want[x]--;
      want[x + 1]++;
      const $r = $runs.find((r) => r[r.length - 1] === x - 1)!.push(x);
      $see(`${x} で続く組がある。後ろに付ける。`, x, false);
    } else if (left[x + 1] > 0 && left[x + 2] > 0) {
      left[x + 1]--;
      left[x + 2]--;
      want[x + 3]++;
      const $r = $runs.push([x, x + 1, x + 2]);
      $see(`${x} で続く組はない。${x + 1} と ${x + 2} も使って、新しい組を作る。`, x, true);
    } else return false;
  }
  return true;
}

export const card: Card = {
  id: "split-into-consecutive-runs",
  name: "続き番号の組に分ける",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n)",
  summary: "並んだ数を、3 つ以上の続き番号の組に分けられるかを、「いまある組の後ろに付ける」ことを優先して調べる。",
  about: [
    "トランプの続き札の組に全部の札を分けられるか、という問題。新しい組を作ると、後の 2 枚が必ず要るようになる。すでにある組の後ろに付ければ、何も約束しなくてよい。だから付けられるなら必ず付ける。「損をしない方を先に」という、入れ替えの証明がきれいに通る例。",
  ],
  steps: [
    "数ごとの残りの枚数を数える",
    "小さい順に見て、その数で続く組があれば、後ろに付ける",
    "なければ、次の 2 枚も使って新しい組を作る",
    "どちらもできなければ失敗",
  ],
  traits: [
    "覚える物: 「次に x が来れば続く組」の数だけ",
  ],
  legend: { c: "いまの数", p: "予約した後の 2 枚", d: "組に入った数" },
  input: () => [[1, 2, 3, 3, 4, 4, 5, 5, 6, 7, 8, 9], 10],
  main: canSplit,
  check: (out: bool) => out === true,
};
