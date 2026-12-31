import { $, Cells, Table, eq, f, nextRand, range, type Card, type int } from "../kit.ts";

function rollout(hands: int[], times: int, seed: int): int[] {
  const out: int[] = [];
  let s = seed;
  const $a: number[][] = [];
  for (const h of hands) {
    // 止める: そのままの点。振る: 1 回振り、17 以上になるまで続ける
    let win = 0;
    const $r: number[] = [];
    for (let t = 0; t < times; t++) {
      let v = h;
      while (v < 17 || v === h) {
        s = nextRand(s);
        v += 1 + (Math.floor(s / 256) % 6);
      }
      if (v <= 21) win += v;
      $r.push(v <= 21 ? v : 0);
      if (t === 5) $(`いま ${h} 点。「振る」を選び、そのあとは「17 以上で止める」打ち方で最後まで試す。`, Cells("試した結果(超えたら 0)", $r, { p: range(6) }), Table("平均の点", [...$a, [h, null]], { c: [[$a.length, 1]] }, hands.slice(0, $a.length + 1).map((q) => `${q} 点`), ["止める", "振る"]));
    }
    const roll = win / times;
    out.push(roll > h ? 1 : 0);
    $a.push([h, Math.round(roll * 10) / 10]);
    $(`${times} 回の平均は ${f(roll, 1)}。止めた ${h} 点と比べ、「${roll > h ? "振る" : "止める"}」を選ぶ。`, Cells("試した結果(超えたら 0)", $r.slice(0, 40), { p: range(40).filter((i) => $r[i]) }), Table("平均の点", $a, { d: $a.map(([x, y], i) => [i, y > x ? 1 : 0]) }, hands.slice(0, $a.length).map((q) => `${q} 点`), ["止める", "振る"]));
  }
  return out;
}

export const card: Card = {
  id: "rollout-policy-improvement",
  name: "ロールアウト法",
  category: "強化学習",
  sub: "モデルベース・探索",
  cost: "1 手が O(手の数 × 回数 × 長さ)",
  summary: "それぞれの手のあとを、いまの下手な打ち方で最後まで何度も試し、平均のいちばんよい手を選ぶ。",
  about: [
    "1997 年、テサウロたちは、双六に似たゲームで、手ごとに何千回も最後まで転がして平均を取ると、もとの打ち方よりはっきり強くなることを示した。下手な打ち方でも、その先を試して比べれば必ず同じかよくなる。木を作るモンテカルロ木探索は、この考えの先にある。",
  ],
  steps: [
    "打てる手を 1 つずつ試す",
    "そのあとは、いまの打ち方で最後まで進める。何度もくり返す",
    "得の平均がいちばんよい手を選ぶ",
  ],
  traits: [
    "保証: もとの打ち方より悪くならない(十分に試せば)",
    "計算量: 手ごとに別々に試せるので、並列に向く",
  ],
  legend: { c: "試している手", d: "選んだ手", p: "くじで試した結果" },
  model: "さいころを振って足していき、21 を超えたら負け、というゲームで「振るか止めるか」を選びます。",
  big: true,
  input: () => [[8, 12, 15, 17, 20], 60, 7],
  main: rollout,
  check: (out: int[]) => eq(out, [1, 1, 1, 0, 0]),
};
