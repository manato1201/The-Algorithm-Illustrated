import { $, INF, Plot, Tree, eq, fill, range, type Card, type int, type Marks } from "../kit.ts";

function liChao(lines: int[][], n: int, asks: int[]): int[] {
  const own = fill(2 * n, -1);
  const $lab = range(2 * n - 1).map((v) => { let lo = 0, hi = n; const path = []; for (let u = v + 1; u > 1; u = Math.floor(u / 2)) path.push(u % 2); for (const s of path.reverse()) { const m = (lo + hi) / 2; if (s) lo = m; else hi = m; } return `${lo}〜${hi - 1}`; });
  const $see = (m: Marks) => Tree("区間ごとに残した直線", range(2 * n - 1).map((i) => (i ? Math.floor((i + 1) / 2) - 1 : -1)), m, { names: own.slice(1).map((v) => (v < 0 ? "・" : `L${v}`)), sub: $lab }), $line = (hot: number, k: number, pt: [number, number][] = []) => Plot("直線", { line: { d: range(k).filter((i) => i !== hot).map((i) => [[0, lines[i][1]], [n - 1, lines[i][0] * (n - 1) + lines[i][1]]]), c: hot < 0 ? [] : [[[0, lines[hot][1]], [n - 1, lines[hot][0] * (n - 1) + lines[hot][1]]]] }, pt: { s: pt } });
  for (let i = 0; i < lines.length; i++) {
    let v = 1, lo = 0, hi = n, cur = i;
    while (true) {
      if (own[v] < 0) {
        own[v] = cur;
        $(`L${cur} は、空いている ${lo}〜${hi - 1} の点に入る。`, $line(i, i + 1), $see({ c: v - 1 }));
        break;
      }
      const mid = Math.floor((lo + hi) / 2), old = own[v];
      const a = lines[cur][0] * mid + lines[cur][1], b = lines[old][0] * mid + lines[old][1];
      if (a < b) {
        own[v] = cur;
        cur = old;
      }
      const keep = own[v];
      $(`${lo}〜${hi - 1} の真ん中 x = ${mid} では L${keep} が低いので残す。`, $line(i, i + 1), $see({ d: v - 1 }));
      if (hi - lo === 1) break;
      // 傾きが大きい方は、左側でだけ勝てる
      if (lines[cur][0] > lines[keep][0]) {
        v = 2 * v;
        hi = mid;
      } else if (lines[cur][0] < lines[keep][0]) {
        v = 2 * v + 1;
        lo = mid;
      } else {
        break;
      }
    }
  }
  const out: int[] = [];
  for (const x of asks) {
    let best = INF;
    const $path: number[] = [];
    for (let v = n + x; v > 0; v = Math.floor(v / 2)) {
      $path.push(v - 1);
      if (own[v] >= 0) best = Math.min(best, lines[own[v]][0] * x + lines[own[v]][1]);
    }
    out.push(best);
    $(`x = ${x}: 葉から根までの直線の中で、最小は ${best}。`, $line(-1, lines.length, [[x, best]]), $see({ c: $path }));
  }
  return out;
}

export const card: Card = {
  id: "li-chao-tree",
  name: "リー・チャオ木",
  category: "データ構造",
  sub: "区間・累積クエリ構造",
  cost: "O(log n)",
  summary: "直線を 1 本ずつ加えながら、「この x で最も低い直線の値」をすぐに答える。",
  about: [
    "2 本の直線は多くて 1 回しか交わらない。だから区間の真ん中で勝った方をその場に残せば、負けた方が勝てるのは左右どちらか片方だけになる。負けた直線をそちらへ送り続けるだけで、いちばん下の輪郭を持つことができる。",
  ],
  steps: [
    "区間の真ん中で、いまの直線と新しい直線を比べる",
    "低い方をその場に残す",
    "高い方は、まだ勝てる可能性がある側の半分へ送る",
    "質問は、葉までの道にある直線の値の最小",
  ],
  traits: [
    "計算量: 追加も質問も O(log(x の範囲))",
    "使いどころ: 直線の形をした動的計画法(凸包の技)",
    "長所: 直線をどんな順番で加えてもよい",
  ],
  legend: { c: "新しい直線", d: "残っている直線", s: "質問の答え" },
  input: () => [[[2, 3], [-1, 12], [0, 6]], 8, [1, 5, 7]],
  main: liChao,
  check: (out: int[], lines: int[][], _n: int, asks: int[]) => eq(out, asks.map((x) => Math.min(...lines.map(([a, b]) => a * x + b)))),
};
