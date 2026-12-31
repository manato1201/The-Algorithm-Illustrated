import { $, Cells, Plot, range, series, type Card, type int } from "../kit.ts";

function backpressure(room: int, slow: int, steps: int): int[] {
  let credit = room, queue2 = 0, done = 0, sent = 0, most = 0, wild = 0;
  const $q: number[] = [0], $w: number[] = [0];
  for (let t = 1; t <= steps; t++) {
    const $can = credit > 0;
    // 送る側は、1 つの時刻に 1 件送りたい
    if (credit > 0) {
      credit--;
      queue2++;
      sent++;
    }
    wild++;
    most = Math.max(most, queue2);
    // 受け取る側は、slow 回に 1 件しか片付けられない
    const $end = t % slow === 0;
    if (t % slow === 0) {
      queue2--;
      done++;
      credit++;
      wild--;
    }
    const $a = $q.push(queue2), $b = $w.push(wild);
    if (t <= 8 || t % 3 === 0) $(`時刻 ${t}。${$can ? "許可があるので 1 件送る。" : "許可がないので、送る側は待つ。"}${$end ? "受け取る側が 1 件片付け、許可を 1 つ返す。" : ""}`, Cells("置き場(4 件まで)", range(room).map((i) => (i < queue2 ? "●" : "")), { p: range(queue2).filter((i) => !$can || i !== queue2 - 1), c: $can && queue2 > 0 ? queue2 - 1 : -1 }), Plot("たまった数(赤は、許可の仕組みがないとき)", { line: { p: [series($q, 0, 1)], s: [series($w, 0, 1)] }, box: [0, 0, steps, 18] }), { 許可: credit, 送った数: sent, 片付いた数: done });
  }
  return [most, wild];
}

export const card: Card = {
  id: "request-backpressure",
  name: "背圧(受け取れる分だけ送ってもらう)",
  category: "分散システム",
  sub: "データ分散・整合性",
  cost: "1 件が O(1)",
  summary: "受け取る側が「あと何件受け取れるか」を送る側に伝え、送る側はその数だけ送る。追いつかない仕事が、たまってあふれるのを防ぐ。",
  about: [
    "送る側が速く、受け取る側が遅いと、間の置き場にたまり続け、最後は記憶を使い切って全部が止まる。TCP が受け取る窓の大きさを知らせるのと同じ考えを、2013 年ごろから、プログラムどうしの流れにも決まりとして入れたのが「リアクティブ・ストリーム」。遅い側に合わせて、流れ全体が自然に落ち着く。",
  ],
  steps: [
    "受け取る側が、置き場の空きの分だけ「許可」を送る",
    "送る側は、許可のある分だけ送る",
    "許可がなくなったら、待つ",
    "受け取る側は、1 件片付けるたびに許可を返す",
  ],
  traits: [
    "代わりの方法: 捨てる、まとめる、受け取る側を増やす",
  ],
  legend: { c: "いま送った分", p: "置き場にたまった仕事", s: "許可なしの場合のたまり", d: "片付いた数" },
  input: () => [4, 3, 24],
  main: backpressure,
  check: (out: int[]) => out[0] <= 4 && out[1] > 12,
};
