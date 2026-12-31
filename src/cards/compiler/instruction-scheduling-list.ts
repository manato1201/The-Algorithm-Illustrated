import { $, Graph, Lanes, fill, layerXY, range, type Card, type int, type Marks } from "../kit.ts";

function listSchedule(delay: int[], edges: int[][]): int {
  const n = delay.length, rank = fill(n, 0), ready = fill(n, 0), done = fill(n, false);
  const $name = ["読む a", "a+1", "読む b", "b×2", "足す", "書く"], $xy = layerXY([[0, 2], [1, 3], [4], [5]]), $slot: [number, number, string, "c" | "d"][] = [];
  for (let i = n - 1; i >= 0; i--) {
    rank[i] = delay[i];
    for (const e of edges) {
      if (e[0] === i) rank[i] = Math.max(rank[i], delay[i] + rank[e[1]]);
    }
  }
  const $g = (m: Marks) => Graph("命令の前後の決まり(下の数は残りの長さ)", n, edges as [number, number][], m, {}, { dir: true, names: $name, sub: rank.map(String), xy: $xy });
  $("後ろから、終わりまでのいちばん長い道の長さを書いた。", $g({}), Lanes("実行の様子", [["CPU", []]], 0));
  let left = n, time = 0;
  while (left > 0) {
    let best = -1;
    const $ok: number[] = [];
    for (let i = 0; i < n; i++) {
      if (done[i]) continue;
      let ok = ready[i] <= time;
      for (const e of edges) {
        if (e[1] === i && !done[e[0]]) ok = false;
      }
      if (ok) $ok.push(i);
      if (ok && (best < 0 || rank[i] > rank[best])) best = i;
    }
    if (best >= 0) {
      done[best] = true;
      left--;
      for (const e of edges) {
        if (e[0] === best) ready[e[1]] = Math.max(ready[e[1]], time + delay[best]);
      }
      $slot.push([time, time + 1, $name[best], "c"]);
    }
    $(best >= 0 ? `周期 ${time}: 準備のできた中で、残りの道が最も長い「${$name[best]}」を出す。` : `周期 ${time}: まだ答えを待っている。出せる命令がない。`, $g({ d: range(n).filter((i) => done[i] && i !== best), c: best, p: $ok.filter((i) => i !== best) }), Lanes("実行の様子", [["CPU", $slot.map(([a, b, s], k) => [a, b, s, k === $slot.length - 1 && best >= 0 ? "c" : "d"])]], time));
    time++;
  }
  return time;
}

export const card: Card = {
  id: "instruction-scheduling-list",
  name: "命令のリストスケジューリング",
  category: "コンパイラ・構文解析",
  sub: "コード生成・最適化",
  cost: "O(命令の数²)",
  summary: "待ち時間の長い道にある命令から先に出し、CPU の空き時間を減らす。",
  about: [
    "メモリから読む命令は、答えが出るまで何周期もかかる。その間に関係のない命令を入れれば、待ち時間を無駄にしない。最適な並べ方を求めるのは難しい問題なので、「いちばん長い道にある命令を先に」という貪欲な決め方が、長く使われている。",
  ],
  steps: [
    "命令ごとに、最後までのいちばん長い道の長さを求める",
    "周期ごとに、準備のできた命令から、その値が最大のものを出す",
    "なければ 1 周期待つ",
  ],
  traits: [
    "計算量: 命令の数の 2 乗ほど",
    "いま: CPU も実行中に並べ替えるが、見える範囲が限られる",
  ],
  legend: { c: "いま出した命令", p: "準備ができている命令", d: "出し終わった命令" },
  input: () => [[3, 1, 3, 1, 1, 1], [[0, 1], [1, 4], [2, 3], [3, 4], [4, 5]]],
  main: listSchedule,
  check: (out: int) => out === 7,
};
