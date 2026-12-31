import { $, Cells, Graph, circleXY, eq, lists, range, type Card, type int, type Marks } from "../kit.ts";

function timingWheel(wait: int[], size: int, until: int): int[] {
  const slot: int[][][] = lists(size), out: int[] = [];
  const $see = (now: number, m: Marks) => Graph("輪", size, [], m, {}, { xy: circleXY(size), names: range(size).map((i) => (i === now % size ? `▶${i}` : String(i))), sub: slot.map((s) => s.map((p) => `${p[0]}番${p[1] ? `+${p[1]}周` : ""}`).join(" ")) });
  for (let i = 0; i < wait.length; i++) {
    const at = wait[i] % size, turn = Math.floor((wait[i] - 1) / size);
    slot[at].push([i, turn]);
    $(`${wait[i]} 後の予定を、${at} の所に入れる。${turn ? `${turn} 周待つと書いておく。` : ""}`, $see(0, { p: at }));
  }
  for (let now = 1; now <= until; now++) {
    const at = now % size, stay: int[][] = [];
    const $ran: number[] = [];
    for (const p of slot[at]) {
      if (p[1] === 0) {
        out.push(now);
        $ran.push(p[0]);
      } else stay.push([p[0], p[1] - 1]);
    }
    const $had = slot[at].length;
    slot[at] = stay;
    if ($had || now % 4 === 2) $($ran.length ? `時刻 ${now}。予定 ${$ran.join("・")} 番を実行する。` : $had ? `時刻 ${now}。まだ周が残っているので、1 減らすだけ。` : `時刻 ${now}。ここには何もない。`, $see(now, { [$ran.length ? "d" : "c"]: at }), Cells("実行した時刻", out));
  }
  return out;
}

export const card: Card = {
  id: "timing-wheel",
  name: "タイミングホイール",
  category: "スケジューリング",
  sub: "タスク・ジョブスケジューリング",
  cost: "1 回が O(1)",
  summary: "時計の文字盤のような輪に予定を入れ、針が指した所だけを見て、何万ものタイマーをさばく。",
  about: [
    "通信のたびに「1 秒返事がなければやり直す」というタイマーが動く。何万個もあると、並べておくだけでも重い。1987 年、ヴァルギーズとローックは、輪の「時刻 ÷ 大きさ の余り」の所に入れておけば、足すのも消すのも一瞬で済むことを示した。",
  ],
  steps: [
    "輪の「いま + 待つ時間」を大きさで割った余りの所に入れる",
    "1 周より長いものには、残りの周の数を書いておく",
    "針を 1 つ進め、そこにある周が 0 の予定を実行する",
  ],
  traits: [
    "計算量: 足す・消す・進めるが、どれも一定",
    "使いどころ: OS のタイマー、通信のやり直し、Kafka",
  ],
  legend: { c: "針の指す所", d: "実行した予定", p: "入れた予定" },
  input: () => [[3, 5, 11, 8, 3], 8, 12],
  main: timingWheel,
  check: (out: int[]) => eq(out, [3, 3, 5, 8, 11]),
};
