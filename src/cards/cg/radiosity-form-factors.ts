import { $, Bars, Graph, f, near, range, sum, type Card, type int, type float } from "../kit.ts";

function radiosity(light: float[], back: float[], share: float[][], steps: int): float[] {
  const n = light.length, bright = [...light], left = [...light];
  const $n = ["明かり", "左の壁", "床", "右の壁", "奥の壁"];
  for (let t = 0; t < steps; t++) {
    let k = 0;
    for (let i = 1; i < n; i++) {
      if (left[i] > left[k]) k = i;
    }
    const give = left[k];
    left[k] = 0;
    for (let i = 0; i < n; i++) {
      const add = back[i] * share[i][k] * give;
      bright[i] += add;
      left[i] += add;
    }
    $(`配っていない光が最も多い「${$n[k]}」から、${f(give, 1)} を全部の面へ配る。`, Graph("面と、光のやりとり", n, range(n).filter((i) => i !== k && back[i] > 0).map((i) => [k, i] as [number, number]), { c: k, p: range(n).filter((i) => i !== k && back[i] > 0) }, {}, { names: $n, dir: true, xy: [[0.5, 0.05], [0.08, 0.5], [0.5, 0.95], [0.92, 0.5], [0.5, 0.5]], sub: bright.map((v) => f(v, 0)) }), Bars("明るさ", bright.map((v) => Math.round(v)), { d: range(n).filter((i) => i !== k), c: k }), Bars("まだ配っていない光", left.map((v) => Math.round(v * 10) / 10), { p: range(n) }));
  }
  return bright;
}

export const card: Card = {
  id: "radiosity-form-factors",
  name: "ラジオシティ(はね返る光を解く)",
  category: "CG・3Dレンダリング",
  sub: "ライティング・シェーディング",
  cost: "O(面² × 回数)",
  summary: "面どうしが光をやりとりする割合を先に求め、つり合うまで光を配り続けて、間接の光まで明るさを決める。",
  about: [
    "光は壁ではね返って、影の中まで届く。1984 年、コーネル大学の人たちは、熱の伝わり方の計算を借りて、ざらざらした面の間の光のやりとりを連立方程式にした。赤い壁のとなりの白い床がほんのり赤くなる様子が、初めて計算で描かれた。その実験に使った箱は、いまも見本として使われている。",
  ],
  steps: [
    "面と面の間の、光の届く割合(形態係数)を求める",
    "明るさ = 自分の光 + 反射率 × 届いた光の合計",
    "配っていない光が最も多い面から、全部へ配る",
    "配る光がなくなったら終わり",
  ],
  traits: [
    "長所: 見る場所が変わっても、計算し直さなくてよい",
    "限界: 鏡のような反射は表せない",
  ],
  legend: { c: "いま配る面", p: "受け取った面", d: "明るさ" },
  input: () => [[100, 0, 0, 0, 0], [0, 0.7, 0.5, 0.7, 0.8], [[0, 0.2, 0.3, 0.2, 0.3], [0.2, 0, 0.25, 0.3, 0.25], [0.3, 0.25, 0, 0.25, 0.2], [0.2, 0.3, 0.25, 0, 0.25], [0.3, 0.25, 0.2, 0.25, 0]], 14],
  main: radiosity,
  check: (out: float[], light: float[], back: float[], share: float[][]) => out.every((b, i) => near(b, light[i] + back[i] * sum(out.map((v, j) => v * share[i][j])), 0.6)),
};
