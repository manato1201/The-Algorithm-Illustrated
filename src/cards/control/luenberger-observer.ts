import { $, Plot, f, series, type Card, type int, type float } from "../kit.ts";

function observer(steps: int): float[] {
  // 振り子: 位置は見えるが、速さは見えない
  let x = 2.0, v = 0.0, ex = 0.0, ev = 0.0;
  const gap: float[] = [];
  const $x: number[] = [], $v: number[] = [], $ex: number[] = [], $ev: number[] = [];
  for (let t = 0; t < steps; t++) {
    const e = x - ex;
    const nx = ex + 0.2 * ev + 0.5 * e;
    const nv = ev - 0.2 * ex + 0.5 * e;
    ex = nx;
    ev = nv;
    const px = x + 0.2 * v;
    v -= 0.2 * x;
    x = px;
    gap.push(v - ev);
    $x.push(x);
    $v.push(v);
    $ex.push(ex);
    $ev.push(ev);
    if (t % 3 === 2) $(t < 9 ? "位置のずれを使って、位置も速さも直していく。" : "見えないはずの速さも、本物と重なってきた。", Plot("位置(見える)", { line: { i: [series($x)], c: [series($ex)] } }), Plot("速さ(見えない)", { line: { i: [series($v)], c: [series($ev)] } }), { "速さのずれ": f(gap[t], 3) });
  }
  return gap;
}

export const card: Card = {
  id: "luenberger-observer",
  name: "ルーエンバーガー観測器",
  category: "制御・ロボティクス",
  sub: "状態推定",
  cost: "1 回が O(1)",
  summary: "見えない値を、手元の模型で計算しながら、見える値のずれで直し続けて当てる。",
  about: [
    "位置は測れても、速さは直接測れないことが多い。1964 年、ルーエンバーガーは、相手と同じ動きをする模型を計算機の中で走らせ、測れた値との差で模型を引き寄せれば、見えない値まで自然に合ってくることを示した。カルマンフィルタは、引き寄せる強さをゆれから決めるものとみなせる。",
  ],
  steps: [
    "模型を 1 歩進め、測れるはずの値を予想する",
    "実際に測った値との差を求める",
    "差に決まった強さを掛けて、模型の全部の値を直す",
  ],
  traits: [
    "強さの決め方: 速く合わせるほど、測った値のゆれも拾ってしまう",
    "条件: 見える値から、残りが分かる仕組みであること(可観測)",
  ],
  legend: { i: "本物", c: "模型の当てた値", s: "測った値とのずれ" },
  input: () => [30],
  main: observer,
  check: (out: float[]) => Math.abs(out[29]) < 0.1,
};
