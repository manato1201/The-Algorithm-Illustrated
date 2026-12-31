import { $, Cells, Graph, fill, layerXY, range, sum, type Card, type int } from "../kit.ts";

function termination(n: int, calls: int[][]): int[] {
  const parent = fill(n, -1), debt = fill(n, 0), done = fill(n, 0);
  parent[0] = 0;
  let sent = 0, back = 0;
  const $e: number[][] = [], $see = (say: string, v: number) => $(say, Graph("頼んだ順の木", n, $e.map(([a, b]) => [a, b]), { c: v, d: range(n).filter((i) => done[i] && i !== v), p: range(n).filter((i) => !done[i] && parent[i] >= 0 && i !== v), i: range(n).filter((i) => parent[i] < 0) } as never, {}, { dir: true, xy: layerXY([[0], [1, 2], [3, 4, 6], [5]]) }), Cells("返事を待っている数", debt, { c: v }), { 頼んだ数: sent, 返事の数: back });
  for (const [a, b] of calls) {
    sent++;
    debt[a]++;
    const $q = $e.push([a, b]);
    if (parent[b] < 0) {
      parent[b] = a;
      $see(`台 ${a} が ${b} に頼む。初めてなので、${a} が親になる。`, b);
    } else {
      debt[a]--;
      back++;
      $see(`台 ${a} が ${b} にも頼む。${b} には親がいるので、すぐに返事をする。`, b);
    }
  }
  while (done[0] === 0) {
    for (let v = n - 1; v >= 0; v--) {
      if (done[v] === 1 || debt[v] > 0) continue;
      done[v] = 1;
      if (v > 0) {
        debt[parent[v]]--;
        back++;
      }
      $see(v ? `台 ${v} は、仕事も返事もそろった。親の ${parent[v]} へ「済んだ」と返す。` : "根の返事がそろった。全体が終わったと分かる。", v);
      break;
    }
  }
  return [sum(done), back];
}

export const card: Card = {
  id: "dijkstra-scholten-termination",
  name: "ダイクストラ・ショルテンの終わりの検出",
  category: "分散システム",
  sub: "障害検出・選出",
  cost: "知らせの数に比例",
  summary: "仕事を頼んだ相手から「済んだ」が全部返ったら、自分も親へ返す。根に返ってきたとき、全体が終わったと分かる。",
  about: [
    "あちこちの機械が互いに仕事を頼み合うと、「全部終わった」のがいつなのか、だれにも見えない。いま静かでも、途中の知らせが新しい仕事を起こすかもしれない。1980 年、ダイクストラとショルテンは、頼んだ順を木にして、葉から返事を返す方法を考えた。",
  ],
  steps: [
    "初めて頼まれた相手を「親」として覚える",
    "2 度目からは、すぐに返事をする",
    "自分の仕事が済み、頼んだ分の返事が全部そろったら、親へ返す",
    "根の返事がそろったら、全体が終わり",
  ],
  traits: [
    "知らせの数: 頼んだ数と同じだけの返事が増える",
    "長所: 終わりを、早すぎず確実に知らせる",
  ],
  legend: { c: "いま動いた台", p: "返事を待っている", d: "終わった", i: "まだ頼まれていない" },
  input: () => [7, [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [4, 5], [2, 6]]],
  main: termination,
  check: (out: int[]) => out[0] === 7 && out[1] === 7,
};
