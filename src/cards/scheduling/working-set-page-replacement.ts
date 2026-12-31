import { $, Cells, Plot, eq, fill, range, series, type Card, type int } from "../kit.ts";

function workingSet(request: int[], tau: int): int[] {
  const last = fill(10, -100), out: int[] = [];
  let have: int[] = [];
  for (let t = 0; t < request.length; t++) {
    last[request[t]] = t;
    if (!have.includes(request[t])) have.push(request[t]);
    const keep: int[] = [];
    const $drop: number[] = [];
    for (const p of have) {
      if (t - last[p] < tau) keep.push(p);
      if (t - last[p] >= tau) $drop.push(p);
    }
    have = keep;
    out.push(have.length);
    $($drop.length ? `ページ ${$drop.join("・")} は、直前の ${tau} 回に使われなかったので手放す。` : `ページ ${request[t]} を使う。`, Cells("要求", request, { c: t, p: range(Math.max(0, t - tau + 1), t) }), Cells("ワーキングセット", have, { c: have.indexOf(request[t]) }), Plot("必要な枠の数", { line: { p: [series(out)] }, pt: { c: [[t, out[t]]] } }));
  }
  return out;
}

export const card: Card = {
  id: "working-set-page-replacement",
  name: "ワーキングセット法",
  category: "スケジューリング",
  sub: "キャッシュ置換ポリシー",
  cost: "1 回が O(1)",
  summary: "最近の決まった時間に使ったページだけを残し、必要な枠の数そのものを増やし減らしする。",
  about: [
    "たくさんのプログラムを同時に動かしすぎると、どれも必要なページが足りず、入れ替えばかりで何も進まなくなる(スラッシング)。1968 年にデニングは「今まとまって使っているページの集まり」を測り、それが入りきる数だけ動かせばよいと示した。",
  ],
  steps: [
    "直前の τ 回に使ったページの集まりを求める(ワーキングセット)",
    "集まりから外れたページは手放す",
    "全部のプログラムの合計がメモリを超えたら、1 つを休ませる",
  ],
  traits: [
    "τ の決め方: 短いと足りず、長いと要らないページまで残る",
    "考えの元: プログラムは、しばらく同じ場所ばかり使う(局所性)",
  ],
  legend: { c: "いま使ったページ", p: "ワーキングセット", s: "手放したページ" },
  input: () => [[1, 2, 1, 3, 2, 1, 5, 6, 5, 6, 6, 5, 6, 2], 4],
  main: workingSet,
  check: (out: int[], request: int[]) => eq(out, request.map((_, i) => new Set(request.slice(Math.max(0, i - 3), i + 1)).size)),
};
