import { $, Bars, Lanes, eq, range, type Card, type int, type Mark } from "../kit.ts";

function hedge(time: int[][], limit: int): int[] {
  const out: int[] = [];
  let extra = 0;
  const $b: [string, [number, number, string, Mark][]][] = [];
  for (const [a, b] of time) {
    let t = a;
    if (a > limit) {
      extra++;
      t = Math.min(a, limit + b);
    }
    out.push(t);
    const $k = out.length - 1, $p = $b.push([`${$k} の 1 台目`, [[0, Math.min(a, t), "", a <= t ? "d" : "s"]]], [`${$k} の 2 台目`, a > limit ? [[limit, limit + b, "", limit + b <= a ? "d" : "s"]] : []]);
    $(a > limit ? `頼み ${$k}。${limit} を過ぎても返らないので、2 台目にも頼む。${t} で返り、待つ時間は ${a} から ${t} に縮んだ。` : `頼み ${$k}。${a} で返った。頼み直しは要らない。`, Lanes("頼みと返事の時間", $b.slice(-6), t), Bars("待った時間", time.map((_, i) => out[i] ?? 0), { c: a > limit ? $k : -1, d: range(out.length).filter((i) => i !== $k || a <= limit) }), { 頼み直した数: extra, "頼み直さないときの最悪": Math.max(...time.slice(0, out.length).map((q) => q[0])) });
  }
  return out;
}

export const card: Card = {
  id: "hedged-requests",
  name: "先回りの頼み直し(ヘッジリクエスト)",
  category: "分散システム",
  sub: "データ分散・整合性",
  cost: "頼みが数 % 増えるだけ",
  summary: "返事が少し遅いと感じたら、もう 1 台にも同じ頼みを送り、先に返った方を使う。たまに起きる大きな遅れを、わずかな追加で消せる。",
  about: [
    "1 台ずつはたいてい速くても、100 台に頼んで全部を待つと、どれか 1 台の遅れで全体が遅くなる。2013 年、グーグルのディーンとバローゾは、はじめから 2 台に頼むのではなく、「いつもなら返っている時刻」を過ぎたときだけ頼み直せば、頼みを数 % 増やすだけで、遅い場合の時間が大きく縮むことを示した。",
  ],
  steps: [
    "いつもの 95% が返ってくる時間を、しきい値にする",
    "1 台目に頼む",
    "しきい値を過ぎても返らなければ、2 台目にも頼む",
    "先に返った方を使い、もう片方は取り消す",
  ],
  traits: [
    "向かない物: 2 回実行すると困る頼み(支払いなど)",
  ],
  legend: { d: "使った返事", s: "捨てた返事", c: "頼み直した分" },
  input: () => [[[8, 9], [10, 7], [60, 9], [9, 12], [7, 8], [48, 11], [11, 9], [8, 40]], 15],
  main: hedge,
  check: (out: int[]) => eq(out, [8, 10, 24, 9, 7, 26, 11, 8]),
};
