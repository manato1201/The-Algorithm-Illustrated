import { $, Lanes, Table, fill, nextRand, range, sorted, type Card, type int } from "../kit.ts";

function backoff(n: int, seed: int): int[] {
  const next = fill(n, 0), fail = fill(n, 0), out = fill(n, -1);
  let s = seed, left = n, time = 0;
  const $bar: [number, number, string, "s" | "d"][][] = range(n).map(() => []);
  while (left > 0) {
    const send: int[] = [];
    for (let i = 0; i < n; i++) {
      if (out[i] < 0 && next[i] === time) send.push(i);
    }
    if (send.length === 1) {
      out[send[0]] = time;
      left--;
    }
    if (send.length > 1) {
      for (const i of send) {
        fail[i]++;
        s = nextRand(s);
        next[i] = time + 1 + (s % (1 << Math.min(fail[i], 5)));
      }
    }
    for (const $i of send) $bar[$i].push([time, time + 1, send.length > 1 ? "×" : "○", send.length > 1 ? "s" : "d"]);
    if (send.length > 0) $(send.length > 1 ? `時刻 ${time}: ${send.join("・")} 番が同時に送ってぶつかった。くじで次の時刻を決める。` : `時刻 ${time}: ${send[0]} 番だけが送れた。`, Lanes("送った様子", $bar.map((b, i) => [`${i} 番`, b]), time + 1), Table("それぞれの状態", [fail, next.map((t, i) => (out[i] >= 0 ? "済" : t))], { c: range(n).filter((i) => out[i] < 0).map((i) => [1, i]) }, ["失敗の回数", "次の時刻"]));
    time++;
  }
  return out;
}

export const card: Card = {
  id: "exponential-backoff-lock",
  name: "指数バックオフ",
  category: "並行処理・並列アルゴリズム",
  sub: "同期・相互排他",
  cost: "待ち時間は最大で 2 の失敗回数乗",
  summary: "失敗するたびに待つ時間の幅を 2 倍に広げ、同時にぶつかる人の数を自然に減らす。",
  about: [
    "1970 年代、ハワイの島々を無線でつなぐ ALOHAnet では、同時に送ると両方が消えた。すぐ送り直せば、またぶつかる。のちのイーサネットは「失敗するほど長い幅から、くじで待つ時間を選ぶ」ことで、混み具合を知らなくても、ちょうどよく散らばるようにした。",
  ],
  steps: [
    "送ってみて、ほかとぶつかったら失敗",
    "失敗の回数だけ幅を 2 倍にし、その中からくじで待ち時間を選ぶ",
    "待ってからもう一度送る",
  ],
  traits: [
    "長所: 混み具合を調べなくても、自然に合わせられる",
    "使いどころ: 鍵の取り合い、通信のやり直し、Web の API",
  ],
  legend: { s: "ぶつかった", d: "うまく送れた", c: "次に送る時刻" },
  big: true,
  input: () => [5, 11],
  main: backoff,
  check: (out: int[]) => sorted(out).length === 5 && new Set(out).size === 5,
};
