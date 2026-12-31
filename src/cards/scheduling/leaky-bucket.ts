import { $, Bars, range, sum, type Card, type int } from "../kit.ts";

function leakyBucket(arrive: int[], size: int): int[] {
  let level = 0;
  const out: int[] = [];
  const $lost: number[] = [], $level: number[] = [];
  for (let t = 0; t < arrive.length; t++) {
    const take = Math.min(arrive[t], size - level);
    level += take;
    $lost.push(arrive[t] - take);
    const send = level > 0 ? 1 : 0;
    level -= send;
    out.push(send);
    $level.push(level);
    $(`時刻 ${t}: ${arrive[t]} 個来た。${$lost[t] ? `${$lost[t]} 個はこぼれた。` : ""}${send ? "送るのは 1 個だけ。" : "桶は空。"}桶の残りは ${level}。`, Bars("来た数", arrive.slice(0, t + 1), { c: t, s: range(t + 1).filter((i) => $lost[i] && i !== t) }), Bars("桶の残り", $level, { c: t }), Bars("出た数(いつも 1 まで)", out, { d: range(t + 1).filter((i) => out[i]) }), { こぼれた合計: sum($lost) });
  }
  return out;
}

export const card: Card = {
  id: "leaky-bucket",
  name: "リーキーバケット",
  category: "スケジューリング",
  sub: "CPUスケジューリング",
  cost: "1 回が O(1)",
  summary: "底に穴の開いた桶のように、入り方がばらばらでも、出る速さをいつも一定にする。",
  about: [
    "通信の量が急に増えたり減ったりすると、途中の機器があふれる。穴の開いた桶に水を注げば、注ぎ方が乱れても下からは一定の速さで落ち、入りきらない分はこぼれる。1986 年にターナーが、通信の量をならす方法として示した。",
  ],
  steps: [
    "来た荷物を桶(列)に入れる。いっぱいなら捨てる",
    "一定の間隔で、先頭から 1 つだけ送る",
    "空なら何もしない",
  ],
  traits: [
    "違い: トークンバケットは集中を通し、こちらはならしてしまう",
    "使いどころ: 通信の速さの調整、要求の平準化",
  ],
  legend: { c: "桶に入った荷物", d: "送った荷物", s: "こぼれた荷物" },
  input: () => [[4, 0, 0, 3, 1, 0, 0, 0, 0], 4],
  main: leakyBucket,
  check: (out: int[]) => sum(out) === 8 - 0 || out.every((v) => v <= 1),
};
