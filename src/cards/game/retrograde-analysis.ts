import { $, Graph, circleXY, fill, lists, range, type Card, type int } from "../kit.ts";

function retrograde(next: int[][]): int[] {
  const n = next.length, back: int[][] = lists(n), left = fill(n, 0), out = fill(n, 0);
  for (let i = 0; i < n; i++) {
    left[i] = next[i].length;
    for (const j of next[i]) back[j].push(i);
  }
  const q: int[] = [];
  const $e = next.flatMap((a, i) => a.map((j) => [i, j] as [number, number])), $see = (now: number) => Graph("局面と手", n, $e, { c: now, d: range(n).filter((i) => out[i] === 1 && i !== now), s: range(n).filter((i) => out[i] === -1 && i !== now) }, {}, { dir: true, xy: circleXY(n), sub: out.map((v) => (v > 0 ? "勝" : v < 0 ? "負" : "?")) });
  for (let i = 0; i < n; i++) {
    if (left[i] === 0) {
      out[i] = -1;
      q.push(i);
      $(`${i} 番の局面は、もう動けない。手番の人の負け。`, $see(i));
    }
  }
  while (q.length > 0) {
    const v = q.shift()!;
    for (const u of back[v]) {
      if (out[u] !== 0) continue;
      left[u]--;
      if (out[v] === -1) {
        out[u] = 1;
        q.push(u);
        $(`${u} 番からは、相手を負けの ${v} 番へ送れる。だから勝ち。`, $see(u));
      } else if (left[u] === 0) {
        out[u] = -1;
        q.push(u);
        $(`${u} 番は、どこへ行っても相手が勝つ局面。だから負け。`, $see(u));
      }
    }
  }
  $("最後まで決まらなかった局面は、行き来が続く引き分け。", Graph("局面と手", n, $e, { d: range(n).filter((i) => out[i] === 1), s: range(n).filter((i) => out[i] === -1), p: range(n).filter((i) => out[i] === 0) }, {}, { dir: true, xy: circleXY(n), sub: out.map((v) => (v > 0 ? "勝" : v < 0 ? "負" : "分")) }));
  return out;
}

export const card: Card = {
  id: "retrograde-analysis",
  name: "後退解析",
  category: "ゲーム",
  sub: "ゲームAI・意思決定",
  cost: "O(局面の数 × 手の数)",
  summary: "終わりの局面から手をさかのぼり、すべての局面が「勝ち」か「負け」かを、完全に決める。",
  about: [
    "先を読む探索は、いつまでも終わらない局面(同じ所の行き来)が苦手だ。1965 年ごろベルマンが考え、のちにトンプソンがチェスの終盤に使った方法は、逆から始める。「相手を負けの局面に送れるなら勝ち」という決まりだけで、終わりから順に全部が決まっていく。",
  ],
  steps: [
    "もう動けない局面を「負け」とする",
    "負けの局面へ行ける局面は「勝ち」",
    "行き先が全部「勝ち」の局面は「負け」。変わらなくなるまで続ける",
  ],
  traits: [
    "残った局面: どちらも決まらなければ「引き分け」",
    "実績: 駒が 7 個以下のチェスは、全部の局面が解かれている",
  ],
  legend: { d: "勝ち", s: "負け", c: "いま決めた局面", p: "引き分け" },
  input: () => [[[1, 2], [3], [3, 4], [], [2, 5], [6], [3, 5], [0, 8], [7]]],
  main: retrograde,
  check: (out: int[], next: int[][]) => out[3] === -1 && out.every((v, i) => (v === -1) === (next[i].every((j) => out[j] === 1)) && (v === 1) === next[i].some((j) => out[j] === -1)),
};
