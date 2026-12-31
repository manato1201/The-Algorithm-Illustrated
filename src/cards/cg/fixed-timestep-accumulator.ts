import { $, Lanes, Plot, f, sum, type Card, type int } from "../kit.ts";

function fixedStep(frames: int[], step: int): int {
  let saved = 0, ticks = 0, clock = 0, old = 0.0, now = 0.0;
  const $p: [number, number, string, string][] = [], $f: [number, number, string, string][] = [], $d: number[][] = [];
  for (const ms of frames) {
    $f.push([clock, clock + ms, `${ms}`, "c"]);
    saved += ms;
    clock += ms;
    let $n = 0;
    while (saved >= step) {
      old = now;
      now += 1.0;
      $p.push([ticks * step, (ticks + 1) * step, String(ticks + 1), "p"]);
      ticks++;
      saved -= step;
      $n++;
    }
    const t = saved / step;
    const show = old * (1 - t) + now * t;
    $d.push([clock, show]);
    $(`${ms} ミリ秒のコマ。物理を ${$n} 刻み進め、余りは ${saved}。割合 ${f(t)} で混ぜて描く。`, Lanes("時間(ミリ秒)", [["画面", $f.map((q) => [...q] as [number, number, string, string])], ["物理", $p.map((q) => [...q] as [number, number, string, string])]] as never, clock), Plot("描いた場所(横は時間)", { line: { d: [$d], i: [[[0, 0], [200, 12.5]]] }, pt: { d: $d } }), { 物理の刻み: ticks, 余り: saved });
  }
  return ticks;
}

export const card: Card = {
  id: "fixed-timestep-accumulator",
  name: "固定した時間刻みと残りの繰り越し",
  category: "CG・3Dレンダリング",
  sub: "アニメーション",
  cost: "1 コマが O(進む回数)",
  summary: "画面の速さと関係なく物理を同じ刻みで進め、余った時間を次に繰り越して、間を混ぜて描く。",
  about: [
    "画面の速さをそのまま物理の刻みにすると、速い機械と遅い機械で飛べる高さが変わる。2004 年ごろ広まったこの書き方では、たまった時間を決まった刻みで使い切り、余りは次へ回す。描くときは、前と今の間を余りの割合で混ぜるので、どんな画面でもなめらかに見える。",
  ],
  steps: [
    "画面 1 コマ分の時間を、ためる",
    "刻みより多くたまっている間、物理を 1 刻み進める",
    "余り ÷ 刻み の割合で、前と今の場所を混ぜて描く",
  ],
  traits: [
    "大切な点: 物理の結果は、画面の速さによらず同じ",
    "注意: 物理が遅すぎると、たまる一方になる(上限を付ける)",
  ],
  legend: { p: "物理の刻み", c: "画面のコマ", d: "描く場所" },
  input: () => [[7, 25, 16, 33, 9, 16, 42, 12, 16, 24], 16],
  main: fixedStep,
  check: (out: int, frames: int[]) => out === Math.floor(sum(frames) / 16),
};
