import { $, Lanes, Table, eq, fill, range, sortBy, type Card, type int } from "../kit.ts";

function leastLaxity(work: int[], due: int[], cpu: int): int[] {
  const n = work.length, left = [...work], late = fill(n, 0);
  const $bar: [number, number, string, "c" | "d"][][] = range(cpu).map(() => []);
  let time = 0, rest = n;
  while (rest > 0) {
    const ready: int[] = [];
    for (let i = 0; i < n; i++) {
      if (left[i] > 0) ready.push(i);
    }
    sortBy(ready, (i) => due[i] - time - left[i]);
    const $lax = range(n).map((i) => (left[i] > 0 ? due[i] - time - left[i] : "済"));
    for (let k = 0; k < cpu && k < ready.length; k++) {
      const i = ready[k];
      left[i]--;
      $bar[k].push([time, time + 1, `仕事 ${i}`, "c"]);
      if (left[i] === 0) {
        rest--;
        late[i] = Math.max(0, time + 1 - due[i]);
      }
    }
    $(`時刻 ${time}。余裕の小さい${ready.slice(0, cpu).map((i) => ` ${i} 番`).join("と")}を動かす。`, Table("仕事", [work, due, $lax, left], { p: range(n).map((i) => [2, i]), c: ready.slice(0, cpu).map((i) => [3, i]) }, ["長さ", "しめきり", "余裕", "残り"]), Lanes("CPU の使われ方", $bar.map((b, k) => [`CPU ${k}`, b.map(([a, z, s]) => [a, z, s, z === time + 1 ? "c" : "d"])]), time + 1));
    time++;
  }
  return late;
}

export const card: Card = {
  id: "least-laxity-first",
  name: "余裕の小さい順スケジューリング",
  category: "スケジューリング",
  sub: "CPUスケジューリング",
  cost: "1 回が O(n)",
  summary: "「しめきり − いま − 残りの仕事」が最も小さい仕事から動かし、しめきりを守る。",
  about: [
    "しめきりが近い順(EDF)では、しめきりは遠いが仕事がとても長いものを後回しにして、気づいたときには間に合わないことがある。残りの仕事を引いた「余裕」で比べれば、危ない順に手を付けられる。CPU が複数あるときに特に効く。",
  ],
  steps: [
    "仕事ごとに「しめきり − いまの時刻 − 残りの仕事」を計算する",
    "余裕の小さい順に、CPU の数だけ選んで動かす",
    "時刻を進めて、計算し直す",
  ],
  traits: [
    "弱点: 余裕が同じ仕事どうしで、入れ替えが頻繁に起こる",
    "保証: CPU が 1 つなら、守れる並びがあれば必ず守れる",
  ],
  legend: { c: "動かした仕事", d: "終わった仕事", p: "余裕" },
  input: () => [[2, 2, 5], [3, 3, 6], 2],
  main: leastLaxity,
  check: (out: int[]) => eq(out, [0, 0, 0]),
};
