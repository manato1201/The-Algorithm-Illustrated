import { $, Cells, INF, Table, fill, minOf, range, subsets, sum, type Card, type int } from "../kit.ts";

function breakLines(word: int[], width: int): int[] {
  const n = word.length, best = fill(n + 1, INF), back = fill(n + 1, 0);
  best[0] = 0;
  const $w = "犬猫鳥魚虫花木山川", $line = (a: number, b: number, d: string[] = []) => { for (let i = a; i < b; i++) { if (i > a) d.push(""); d.push(...range(word[i]).map(() => $w[i])); } while (d.length < width) d.push(""); return d.slice(0, width); }, $brk = (e: number) => { const r: number[][] = []; for (let x = e; x > 0; x = back[x]) r.unshift([back[x], x]); return r; };
  const $see = (say: string, e: number, d: boolean) => { const b = $brk(e); $(say, Table("ここまでの、いちばん良い段落", range(6).map((r) => (r < b.length ? $line(b[r][0], b[r][1]) : fill(width, ""))), { [d ? "d" : "p"]: b.flatMap(([x, y], r) => $line(x, y).flatMap((v, k) => (v ? [[r, k]] : []))) }), Cells("最小の悪さ(場所 = 語の数)", best.map((v) => (v >= INF ? "" : v)), { [d ? "d" : "c"]: e, p: d ? -1 : back[e] })); };
  for (let e = 1; e <= n; e++) {
    let len = -1;
    for (let s = e - 1; s >= 0; s--) {
      len += word[s] + 1;
      if (len > width) break;
      const gap = width - len;
      const bad = e === n ? 0 : gap * gap * gap;
      if (best[s] + bad < best[e]) {
        best[e] = best[s] + bad;
        back[e] = s;
      }
    }
    $see(`${e} 語目で改行する。最後の行を ${back[e] + 1} 語目から始めるのが、いちばん良い。悪さは ${best[e]}。`, e, false);
  }
  const out: int[] = [];
  let x = n;
  while (x > 0) {
    x = back[x];
    out.push(x);
  }
  out.reverse();
  $see(`後ろからたどって、改行の場所が決まった。`, n, true);
  return out;
}

export const card: Card = {
  id: "knuth-plass-line-breaking",
  name: "クヌース・プラスの改行",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(語の数 × 1 行の語数)",
  summary: "段落の全部の行を見渡して、すき間のばらつきの合計がいちばん小さくなる改行の場所を選ぶ。",
  about: [
    "1 行ずつ詰められるだけ詰めると、その行はよくても、次の行がすかすかになることがある。1981 年、クヌースとプラスは、組版の道具 TeX のために、段落全体を 1 つの最短経路の問題として解く方法を発表した。いまも本や論文の、美しい改行の手本になっている。",
  ],
  steps: [
    "「ここまでの語で改行したときの、最小の悪さ」を覚える",
    "最後の行の始まりを、いくつも試す",
    "悪さ = 余った幅の 3 乗(最後の行は数えない)",
    "後ろから、改行の場所をたどる",
  ],
  traits: [
    "1 行ずつ詰める方法との違い: 後の行のために、わざと早く改行できる",
    "本物では: 単語の途中の切れ目や、続けて切らない決まりも、悪さに入れる",
  ],
  legend: { c: "いまの終わり", p: "選んだ行の始まり", d: "できた段落" },
  input: () => [[3, 2, 2, 5, 4, 3, 2, 6, 3], 9],
  main: breakLines,
  check: (out: int[], word: int[]) => sum(out.map((s, i) => { const e = out[i + 1] ?? 9, g = 9 - sum(word.slice(s, e)) - (e - s - 1); return g < 0 ? 1e9 : e === 9 ? 0 : g ** 3; })) === minOf(subsets(range(8)).map((q) => { const c = [0, ...q.map((v) => v + 1)]; return sum(c.map((s, i) => { const e = c[i + 1] ?? 9, g = 9 - sum(word.slice(s, e)) - (e - s - 1); return g < 0 ? 1e9 : e === 9 ? 0 : g ** 3; })); })),
};
