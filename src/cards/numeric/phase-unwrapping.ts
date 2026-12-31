import { $, Plot, series, type Card, type int } from "../kit.ts";

function unwrap(a: int[]): int[] {
  const out = [a[0]];
  let turn = 0;
  for (let i = 1; i < a.length; i++) {
    const d = a[i] - a[i - 1];
    if (d > 180) turn -= 360;
    else if (d < -180) turn += 360;
    out.push(a[i] + turn);
    $(Math.abs(d) > 180 ? `${a[i - 1]} 度から ${a[i]} 度へ飛んだ。${d < 0 ? "360 度を足して" : "360 度を引いて"}つなぐ。` : `差は ${d} 度。飛んでいないので、そのまま。`, Plot("角度(横は番号)", { line: { s: [series(a.slice(0, i + 1))], d: [series(out)], i: [[[0, 180], [17, 180]], [[0, -180], [17, -180]]] }, pt: { c: Math.abs(d) > 180 ? [[i, a[i]], [i, out[i]]] : [], d: [[i, out[i]]] } }), { 足している角度: turn });
  }
  return out;
}

export const card: Card = {
  id: "phase-unwrapping",
  name: "位相のつなぎ直し",
  category: "数値計算",
  sub: "信号処理",
  cost: "O(長さ)",
  summary: "−180 度から 180 度の間に折りたたまれた角度を、急に飛んだ所で 360 度ずつ足し引きして、元の続いた値に戻す。",
  about: [
    "レーダーで地面の動きを測ったり、MRI で体の中を撮ったりすると、答えは「角度」で出てくる。角度は 1 周すると 0 に戻るので、本当は少しずつ増えているのに、ギザギザに見える。となりとの差が半周より大きければ折り返しだ、と考えてつなぎ直す。",
  ],
  steps: [
    "となりとの差を見る",
    "差が 180 度より大きければ 360 度を引き、−180 度より小さければ足す",
    "直した分は、その先の全部に加える",
  ],
  traits: [
    "条件: 本当の変化が、となりどうしで半周より小さいこと",
    "2 次元では: 道順で答えが変わるので、良い所から順につなぐ",
  ],
  legend: { s: "折りたたまれた角度", d: "つないだ角度", c: "飛んだ所" },
  input: () => [[0, 70, 150, -130, -50, 40, 130, -140, -60, 10, 60, 80, 60, 10, -60, -140, 130, 50]],
  main: unwrap,
  check: (out: int[], a: int[]) => out.every((v, i) => (v - a[i]) % 360 === 0 && (i === 0 || Math.abs(v - out[i - 1]) <= 180)),
};
