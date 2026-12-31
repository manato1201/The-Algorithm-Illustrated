import { $, Bars, Cells, eq, range, sortAsc, type Card, type int } from "../kit.ts";

function berkeley(clock: int[], limit: int): int[] {
  const n = clock.length, sorted: int[] = [];
  for (const v of clock) sorted.push(v);
  sortAsc(sorted);
  const mid = sorted[Math.floor(n / 2)];
  const $names = ["まとめ役", "台 1", "台 2", "台 3", "台 4"], $diff: (string | number)[] = clock.map(() => "");
  let total = 0, many = 0;
  const $bad: number[] = [];
  for (let i = 0; i < n; i++) {
    if (Math.abs(clock[i] - mid) > limit) {
      const $q = $bad.push(i);
    } else {
      total += clock[i];
      many++;
    }
    $(Math.abs(clock[i] - mid) > limit ? `${$names[i]} は ${clock[i]} 秒。真ん中の ${mid} から大きく外れているので、平均に入れない。` : `${$names[i]} は ${clock[i]} 秒。平均に入れる。`, Bars("それぞれの時計(秒)", clock, { c: i, s: $bad.filter((v) => v !== i) }), Cells("動かす量(秒)", $diff), { 合計: total, 数: many });
  }
  const mean = Math.floor(total / many), out: int[] = [];
  for (let i = 0; i < n; i++) {
    out.push(clock[i] + (mean - clock[i]));
    $diff[i] = mean - clock[i];
    $(`平均は ${mean} 秒。${$names[i]} に「${mean - clock[i]} 秒動かして」と送る。`, Bars("それぞれの時計(秒)", [...out, ...clock.slice(i + 1)], { d: range(i + 1) }), Cells("動かす量(秒)", $diff, { c: i }), { 合計: total, 数: many });
  }
  return out;
}

export const card: Card = {
  id: "berkeley-clock-synchronization",
  name: "バークレーの時刻合わせ",
  category: "分散システム",
  sub: "障害検出・選出",
  cost: "1 回が O(台数)",
  summary: "正しい時計が 1 台もないとき、まとめ役が全員の時刻を集め、外れた時計を除いた平均に、全員で寄せる。",
  about: [
    "1989 年、グゼラとザッティは、正確な時計を持つサーバーがない大学の機械どうしで時刻をそろえる方法を作った。大切なのは本当の時刻ではなく「互いにずれていないこと」。平均の時刻ではなく「何秒進めるか」を送るので、知らせが遅れてもずれが増えない。",
  ],
  steps: [
    "まとめ役が、全員に時刻を聞く",
    "大きく外れた時計を除いて、平均を出す",
    "それぞれに「何秒進める(遅らせる)か」を送る",
  ],
  traits: [
    "長所: 正しい時計がなくても、互いにそろう",
    "注意: 時計を急に戻すと困るので、進み方を遅くして合わせる",
  ],
  legend: { c: "聞いた時計", s: "外れているので除く", d: "そろった時計" },
  input: () => [[180, 185, 172, 260, 179], 30],
  main: berkeley,
  check: (out: int[]) => eq(out, [179, 179, 179, 179, 179]),
};
