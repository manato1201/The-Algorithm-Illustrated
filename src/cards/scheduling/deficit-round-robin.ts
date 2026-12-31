import { $, Bars, Table, copy2, eq, fill, range, sorted, type Card, type int } from "../kit.ts";

function deficit(queue: int[][], quantum: int): int[] {
  const n = queue.length, q = copy2(queue), credit = fill(n, 0), sent = fill(n, 0);
  let left = 0;
  for (const a of q) left += a.length;
  while (left > 0) {
    for (let i = 0; i < n; i++) {
      if (q[i].length === 0) continue;
      credit[i] += quantum;
      const $out: number[] = [];
      while (q[i].length > 0 && q[i][0] <= credit[i]) {
        const p = q[i].shift()!;
        credit[i] -= p;
        sent[i] += p;
        left--;
        $out.push(p);
      }
      if (q[i].length === 0) credit[i] = 0;
      $($out.length ? `列 ${i} に ${quantum} 点を足す。${$out.join("、")} の荷物を送れた。${credit[i] ? `残りの ${credit[i]} 点は貯めておく。` : ""}` : `列 ${i} に ${quantum} 点を足したが、先頭の荷物は大きくて送れない。点を貯めて次を待つ。`, Table("待っている荷物", range(3).map((k) => q.map((a) => a[k] ?? null)), {}, ["先頭", "2 番目", "3 番目"], range(n).map((k) => `列 ${k}`)), Bars("持ち点", credit, { p: i }), Bars("送った合計", sent, { [$out.length ? "d" : "c"]: i }));
    }
  }
  return sent;
}

export const card: Card = {
  id: "deficit-round-robin",
  name: "不足分ラウンドロビン",
  category: "スケジューリング",
  sub: "CPUスケジューリング",
  cost: "1 個が O(1)",
  summary: "順番に持ち点を足し、足りなければ次の番まで貯めることで、大きさの違う荷物を公平に送る。",
  about: [
    "通信の順番を 1 個ずつ回すと、大きな荷物を送る人が得をしてしまう。正確に公平にするには時刻の計算と並べ替えがいる。1995 年、シュリーダルとヴァルギーズは「持ち点を貯める」だけで、ほぼ公平にできる簡単な方法を示した。Linux の通信でも使われている。",
  ],
  steps: [
    "順番が来た列に、決まった持ち点を足す",
    "先頭の荷物が持ち点以下なら送り、その分を引く",
    "足りなければ持ち点を残して次の列へ。空になったら 0 にする",
  ],
  traits: [
    "計算量: 1 個につき一定の手間",
    "公平さ: どの列も、送った量の差が荷物 1 つ分ほどに収まる",
  ],
  legend: { c: "順番の列", d: "送った荷物", p: "残した持ち点" },
  input: () => [[[200, 700, 200], [300, 300, 300], [600, 400]], 500],
  main: deficit,
  check: (out: int[]) => out[0] > 0 && eq(sorted(out), [900, 1000, 1100]),
};
