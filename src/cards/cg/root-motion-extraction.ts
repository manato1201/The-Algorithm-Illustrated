import { $, Bars, Plot, f, near, type Card, type int, type float, type Pt } from "../kit.ts";

function rootMotion(hip: float[], frames: int): float[] {
  const out = [0.0], n = hip.length - 1;
  const $d: Pt[] = [[0, 0]];
  for (let k = 1; k < frames; k++) {
    const i = (k - 1) % n, step = hip[i + 1] - hip[i];
    out.push(out[k - 1] + step);
    const $a = $d.push([k, out[k]]), $even = (hip[n] / n) * k;
    $(`${k} コマ目。腰は ${f(step)} 進んだ。その分だけキャラクターを動かす。${i === 0 && k > 1 ? "動きは初めに戻ったが、位置は戻さない。" : ""}`, Bars("腰の位置のデータ(× 100)", hip.map((v) => Math.round(v * 100)), { c: i + 1, p: i }), Plot("キャラクターの位置(横はコマ)", { line: { d: [$d.slice()], s: [[[0, 0], [k, $even]]] }, pt: { c: [[k, out[k]]] }, box: [0, 0, frames - 1, 2.7] }), { "一定の速さとの差(足のすべり)": f(Math.abs(out[k] - $even)) });
  }
  return out;
}

export const card: Card = {
  id: "root-motion-extraction",
  name: "ルートモーションの取り出し",
  category: "CG・3Dレンダリング",
  sub: "アニメーション",
  cost: "O(コマ数)",
  summary: "歩く動きのデータから、体全体の進みだけを取り出し、キャラクターの位置に渡して、足がすべるのを防ぐ。",
  about: [
    "キャラクターを一定の速さで動かしながら歩く動きを再生すると、足が地面をすべって見える。人の体は、1 歩の中でも速くなったり遅くなったりするからだ。動きのデータの方に入っている進み方をそのまま使えば、足が地面に付いて見える。",
  ],
  steps: [
    "腰の位置の、コマごとの差を取る",
    "その差を、キャラクターの位置に足す",
    "動きの方からは、進みを引いて、その場の動きにする",
    "くり返しの継ぎ目では、位置を戻さず差だけを足す",
  ],
  traits: [
    "選び方: 操作の軽さが大事なら一定の速さ、重みが大事ならこの方法",
  ],
  legend: { c: "いまのコマ", d: "取り出した進みの位置", s: "一定の速さの位置", p: "腰の位置のデータ" },
  input: () => [[0, 0.1, 0.35, 0.75, 1.05, 1.2, 1.3], 13],
  main: rootMotion,
  check: (out: float[]) => near(out[12], 2.6) && near(out[6], 1.3),
};
