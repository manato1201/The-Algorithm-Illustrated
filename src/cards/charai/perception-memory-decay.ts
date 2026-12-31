import { $, Cells, Plot, range, series, type Card, type int } from "../kit.ts";

function memory(seen: int[], up: int, down: int): int[] {
  let sure = 0, state = 0;
  const out: int[] = [], $h: number[] = [], $n = ["見回り", "疑う", "追う"];
  for (const s of seen) {
    if (s === 1) sure = Math.min(100, sure + up);
    else sure = Math.max(0, sure - down);
    if (sure >= 70) state = 2;
    else if (sure === 0) state = 0;
    else if (state === 0 || sure < 40) state = 1;
    out.push(state);
    $h.push(sure);
    $(`${s ? "見えている。確かさが上がる。" : sure ? "見えない。確かさが下がる。" : "見えない。すっかり忘れた。"}行動は「${$n[state]}」。`, Cells("相手が見えたか", seen.slice(0, out.length).map((v) => (v ? "見" : "")), { c: range(out.length).filter((i) => seen[i]) }), Plot("確かさ", { line: { d: [series($h)], p: [[[0, 70], [20, 70]]], s: [[[0, 40], [20, 40]]], i: [[[0, 100], [20, 100]]] } }), { 行動: $n[state], 確かさ: sure });
  }
  return out;
}

export const card: Card = {
  id: "perception-memory-decay",
  name: "見失った相手の記憶",
  category: "キャラクターAI・空間AI",
  sub: "空間認識・知覚",
  cost: "1 回が O(1)",
  summary: "相手が見えている間は確かさを上げ、見えなくなったら少しずつ下げて、「気づく・探す・あきらめる」を自然につなぐ。",
  about: [
    "見えた瞬間に追いかけ、隠れた瞬間に忘れる敵は、機械のように見える。確かさを 0〜100 の数で持てば、ちらっと見えただけなら「気のせいか」と首をかしげ、長く見えたら追いかけ、見失ったら最後に見た場所を探す。隠れる遊びのゲームの多くが、この考えを使っている。",
  ],
  steps: [
    "見えていれば確かさを上げ、最後に見た場所を覚える",
    "見えなければ、確かさを少しずつ下げる",
    "確かさの大きさで、行動を「見回り・疑う・追う」に分ける",
  ],
  traits: [
    "調整: 近いほど早く、暗いほど遅く上がるようにする",
    "大切な点: 上がる線と下がる線を別にすると、行動がちらつかない",
  ],
  legend: { c: "いま見えている", d: "確かさ", p: "追い始める線", s: "やめる線" },
  input: () => [[0, 1, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0], 25, 15],
  main: memory,
  check: (out: int[]) => out.includes(2) && out.at(-1) === 0,
};
