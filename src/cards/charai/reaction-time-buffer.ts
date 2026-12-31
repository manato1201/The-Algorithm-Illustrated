import { $, Cells, Plot, fill, series, type Card, type int, type float } from "../kit.ts";

function reaction(player: int[], delay: int): float[] {
  const ring = fill(delay + 1, player[0]), out: float[] = [];
  let x = 0.0;
  const $s: number[] = [];
  for (let t = 0; t < player.length; t++) {
    ring[t % (delay + 1)] = player[t];
    const seen = ring[(t + 1) % (delay + 1)];
    x += Math.max(-1.2, Math.min(1.2, seen - x));
    out.push(x);
    $s.push(seen);
    $(`時刻 ${t}。相手は ${player[t]} にいるが、敵が知っているのは ${delay} コマ前の ${seen}。`, Cells("輪の形の入れ物", ring, { c: t % (delay + 1), p: (t + 1) % (delay + 1) }), Plot("位置", { line: { c: [series(player.slice(0, t + 1))], p: [series($s)], d: [series(out)], i: [[[0, 0], [17, 0]], [[0, 6.5], [17, 6.5]]] } }));
  }
  return out;
}

export const card: Card = {
  id: "reaction-time-buffer",
  name: "反応の遅れ(人らしい敵)",
  category: "キャラクターAI・空間AI",
  sub: "ビヘイビア制御",
  cost: "1 回が O(1)",
  summary: "見えたことをすぐに使わず、何コマか前の情報をもとに動かして、人のような反応の遅れを作る。",
  about: [
    "計算機の敵は、こちらが動いた瞬間に反応できてしまう。それでは避けようがなく、ずるいと感じる。人の反応には 0.2 秒ほどかかるので、その分だけ古い情報を渡せばよい。輪の形の入れ物に最近の情報をためるだけで、急な切り返しに引っかかる敵になる。",
  ],
  steps: [
    "いまの相手の位置を、輪の形の入れ物に書く",
    "「遅れ」の分だけ前の位置を読み出す",
    "その位置へ向かって動く",
  ],
  traits: [
    "計算量: 書いて読むだけ",
    "調整: 難しいほど遅れを短くする。0 にはしない",
  ],
  legend: { c: "本当の位置", p: "敵が見ている位置", d: "敵の動き" },
  input: () => [[0, 0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1, 0, 0, 0, 0, 0], 3],
  main: reaction,
  check: (out: float[]) => out[7] > out[4] && out.length === 18,
};
