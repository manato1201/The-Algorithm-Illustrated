import { $, Lanes, fill, range, type Card, type int } from "../kit.ts";

function backfill(cpus: int, jobs: int[][]): int[] {
  // jobs は [使う台数, 時間]
  const n = jobs.length, start = fill(n, -1);
  let t = 0, left = n;
  const $early: number[] = [];
  while (left > 0 && t < 100) {
    let free = cpus, head = -1, promise = 0, spare = 0;
    for (let i = 0; i < n; i++) {
      if (start[i] >= 0 && start[i] + jobs[i][1] > t) free -= jobs[i][0];
    }
    for (let i = 0; i < n; i++) {
      if (start[i] >= 0) continue;
      const need = jobs[i][0], long = jobs[i][1];
      let go = false;
      if (head < 0) {
        if (need <= free) go = true;
        else {
          // 先頭の仕事を始められる時刻を約束する
          head = i;
          promise = t;
          let room = free;
          while (room < need) {
            promise++;
            room = cpus;
            for (let k = 0; k < n; k++) {
              if (start[k] >= 0 && start[k] + jobs[k][1] > promise) room -= jobs[k][0];
            }
          }
          spare = room - need;
        }
      } else if (need <= free && (t + long <= promise || need <= spare)) {
        go = true;
        if (t + long > promise) spare -= need;
        const $a = $early.push(i);
      }
      if (go) {
        start[i] = t;
        free -= need;
        left--;
      }
      $(go ? (head >= 0 ? `時刻 ${t}。仕事 ${i}(${need} 台・${long} 時間)は、約束の ${promise} を遅らせない。先に始める。` : `時刻 ${t}。仕事 ${i}(${need} 台・${long} 時間)を順番どおりに始める。`) : head === i ? `時刻 ${t}。先頭の仕事 ${i} は ${need} 台要るが、空きは ${free} 台。時刻 ${promise} に始めると約束する。` : `時刻 ${t}。仕事 ${i} は、いま始めると約束を破るか、空きが足りない。待つ。`, Lanes("仕事の時間", range(n).map((k) => [`${k}(${jobs[k][0]} 台)`, start[k] >= 0 ? [[start[k], start[k] + jobs[k][1], "", $early.includes(k) ? "d" : "c"]] : k === head ? [[promise, promise + jobs[k][1], "約束", "p"]] : []]), t), { 空き: `${free} 台` });
    }
    t++;
    while (left > 0 && t < 100) {
      let ends = false;
      for (let k = 0; k < n; k++) {
        if (start[k] >= 0 && start[k] + jobs[k][1] === t) ends = true;
      }
      if (ends) break;
      t++;
    }
  }
  return start;
}

export const card: Card = {
  id: "easy-backfilling",
  name: "埋め戻し(EASY バックフィル)",
  category: "スケジューリング",
  sub: "タスク・ジョブスケジューリング",
  cost: "1 回の割り当てが O(待っている仕事)",
  summary: "大きな仕事が場所の空きを待つ間、その開始を遅らせない小さな仕事だけを、先にすき間へ入れる。",
  about: [
    "大きな計算機では、先に来た順に割り当てると、大きな仕事が空きを待つ間、多くの計算機が遊んでしまう。小さい仕事ばかり先に通すと、大きな仕事が永遠に始まらない。1995 年、アルゴンヌ国立研究所の IBM SP で使われた EASY は、先頭の仕事にだけ開始時刻を約束し、それを守る範囲で追い越しを許した。",
  ],
  steps: [
    "先頭の仕事を始められるなら、始める",
    "始められないなら、空きがそろう時刻を計算して約束する",
    "後ろの仕事のうち、約束までに終わるか、約束の時刻にも余る分だけを使う物を先に始める",
    "くり返す",
  ],
  traits: [
    "必要な物: 仕事が終わる時間の見積もり",
  ],
  legend: { c: "順番どおりに始めた仕事", d: "すき間に入れた仕事", p: "約束した時刻" },
  input: () => [8, [[5, 4], [2, 6], [6, 3], [1, 3], [2, 9], [3, 2], [1, 4]]],
  main: backfill,
  check: (out: int[]) => out[2] === 4 && out[3] === 0,
};
