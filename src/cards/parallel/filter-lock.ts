import { $, Cells, Table, eq, fill, nextRand, range, sorted, type Card, type int } from "../kit.ts";

function filterLock(n: int, seed: int): int[] {
  const level = fill(n, 0), last = fill(n, -1), out: int[] = [];
  const need = fill(n, 0);
  let s = seed;
  const $w = fill(n, 0);
  const $see = (i: number, w: boolean) => Table("ふるい(上の段ほど入り口に近い)", range(n).map((l) => range(n).map((k) => (level[k] === l ? `${k}` : null))), { [w ? "p" : level[i] === n - 1 && need[i] === 0 ? "d" : "c"]: [[level[i], i]] }, range(n).map((l) => (l ? `${l} 段目` : "外")), range(n).map((k) => `${k} 番`));
  while (out.length < n) {
    s = nextRand(s);
    const i = Math.floor(s / 64) % n;
    if (out.includes(i)) continue;
    if (need[i] === 0) {
      if (level[i] === n - 1) {
        out.push(i);
        $(`${i} 番が最後の段を抜けて、中で仕事をした。`, $see(i, false), Cells("中に入った順", out, { d: out.length - 1 }));
        level[i] = 0;
        continue;
      }
      level[i]++;
      last[level[i]] = i;
      need[i] = 1;
      $w[i] = 0;
      $(`${i} 番が ${level[i]} 段目へ上がり、「最後に来た」と書く。`, $see(i, false), Cells("中に入った順", out));
    } else {
      let block = false;
      for (let k = 0; k < n; k++) {
        if (k !== i && level[k] >= level[i]) block = true;
      }
      if (last[level[i]] !== i || !block) {
        need[i] = 0;
        $(`${i} 番は、${block ? "あとから別の人が来たので" : "上にだれもいないので"}、${level[i]} 段目を通れる。`, $see(i, false), Cells("中に入った順", out));
      } else if (!$w[i]++) $(`${i} 番は、この段の最後の人なので待つ。`, $see(i, true), Cells("中に入った順", out));
    }
  }
  return out;
}

export const card: Card = {
  id: "filter-lock",
  name: "フィルターロック",
  category: "並行処理・並列アルゴリズム",
  sub: "同期・相互排他",
  cost: "O(n²)",
  summary: "n 階建ての部屋を 1 階ずつ進み、各階で必ず 1 人は足止めされるようにして、最後の部屋を 1 人だけにする。",
  about: [
    "ピーターソンの方法は 2 人の間でしか使えない。これを n 人に広げるため、ピーターソン自身が 1981 年に示した形で、n−1 段のふるいを順に通る。各段で「最後に来た人」が待つので、段を上がるごとに少なくとも 1 人ずつ減っていく。",
  ],
  steps: [
    "いまの段に自分の名前を書き、「最後に来たのは自分」とする",
    "同じか上の段にほかの人がいて、最後が自分のままなら待つ",
    "そうでなくなったら次の段へ。全部抜けたら入ってよい",
  ],
  traits: [
    "保証: 同時に入るのは 1 人だけ。いつか必ず入れる",
    "弱点: 人数が多いと、待つ間の読み取りが多い",
  ],
  legend: { c: "いま動いた人", p: "足止めされている人", d: "中に入った人" },
  big: true,
  input: () => [4, 5],
  main: filterLock,
  check: (out: int[]) => eq(sorted(out), [0, 1, 2, 3]),
};
