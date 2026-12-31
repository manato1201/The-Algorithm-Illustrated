import { $, Graph, Plot, circleXY, f, fill, near, range, type Card, type int, type float } from "../kit.ts";

function echo(x: int[], size: int, back: int): float[] {
  const box = fill(size, 0.0), out: float[] = [];
  let at = 0;
  for (let i = 0; i < x.length; i++) {
    const old = box[at];
    const v = x[i] + (old * back) / 100;
    out.push(v);
    box[at] = v;
    $(v > 0 ? (old > 0 ? `一周前の ${f(old)} が返ってきた。${back}% にして出す。` : "音が入った。箱にも書いておく。") : "一周前の音はない。", Graph("輪の形の箱", size, [], { c: at, p: range(size).filter((k) => k !== at && box[k] > 0) }, {}, { xy: circleXY(size), names: box.map((b) => (b ? f(b, 1) : "0")) }), Plot("出力(横は時間)", { line: { i: [[[0, 0], [x.length, 0]]] }, pt: { d: out.map((q, k) => [k, q]) } }));
    at = (at + 1) % size;
  }
  return out;
}

export const card: Card = {
  id: "feedback-delay-echo",
  name: "ディレイ(やまびこ)",
  category: "音響・信号処理",
  sub: "音響効果・DSP",
  cost: "1 標本が O(1)",
  summary: "少し前の音を小さくして足し戻すだけで、だんだん小さくなってくり返すやまびこを作る。",
  about: [
    "1950 年代、録音テープの録る所と読む所の距離を使うと、遅れて聞こえることに音楽家が気づき、音を戻してくり返すやまびこを作った。計算機では、輪の形の箱に音を書き、一周前の値を読むだけ。残響やコーラスなど、多くの効果の土台になっている。",
  ],
  steps: [
    "いまの場所から、一周前に書いた音を読む",
    "入力に、読んだ音を少し小さくして足し、出力する",
    "その出力を箱に書き、場所を 1 つ進める",
  ],
  traits: [
    "計算量: 1 標本につき、読みと書きが 1 回ずつ",
    "注意: 戻す割合を 1 以上にすると、音が限りなく大きくなる",
  ],
  legend: { i: "入力", d: "出力", c: "いま読み書きする場所", p: "箱の中の音" },
  input: () => [[10, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 4, 60],
  main: echo,
  check: (out: float[]) => near(out[0], 10) && near(out[4], 6) && near(out[8], 3.6),
};
