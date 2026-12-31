import { $, Bars, Cells, Lanes, eq, f, type Card, type int } from "../kit.ts";

function tokenBucket(arrive: int[], every: int, size: int): int[] {
  // every ごとに 1 枚増える。時刻も 1 枚の値段も every 倍して整数で数える
  let token = size * every, last = 0;
  const out: int[] = [];
  for (let i = 0; i < arrive.length; i++) {
    token = Math.min(size * every, token + (arrive[i] - last));
    last = arrive[i];
    const ok = token >= every;
    if (ok) token -= every;
    out.push(ok ? 1 : 0);
    $(ok ? `時刻 ${arrive[i]}: 札を 1 枚使って通す。残りは ${f(token / every, 1)} 枚。` : `時刻 ${arrive[i]}: 札がない。断る。`, Lanes("要求の時刻", [["通した", arrive.slice(0, i + 1).flatMap((t, k) => (out[k] ? [[t + out.slice(0, k).filter((_, j) => arrive[j] === t).length * 0.2, t + 0.2 + out.slice(0, k).filter((_, j) => arrive[j] === t).length * 0.2, "", "d"]] : [])) as [number, number, string, "d"][]], ["断った", arrive.slice(0, i + 1).flatMap((t, k) => (out[k] ? [] : [[t + 0.6 + out.slice(0, k).filter((v, j) => !v && arrive[j] === t).length * 0.2, t + 0.8 + out.slice(0, k).filter((v, j) => !v && arrive[j] === t).length * 0.2, "", "s"]])) as [number, number, string, "s"][]]], arrive[i]), Bars("桶の札(×10)", [Math.round((token * 10) / every)], { p: 0 }), Cells("結果(1 = 通した)", out, { [ok ? "d" : "s"]: i }));
  }
  return out;
}

export const card: Card = {
  id: "token-bucket",
  name: "トークンバケット",
  category: "スケジューリング",
  sub: "CPUスケジューリング",
  cost: "1 回が O(1)",
  summary: "一定の速さで増える札を 1 枚ずつ使わせ、平均の速さを守りながら、短い集中は許す。",
  about: [
    "サーバーに要求が集まりすぎると、全員が遅くなる。毎秒の回数で区切ると、ふつうの使い方の「たまの集中」まで断ってしまう。札をためておける桶を考えれば、ふだん使わない人は少しだけまとめて使える。多くの Web の API の回数制限が、この形。",
  ],
  steps: [
    "札が一定の速さで増える(桶がいっぱいなら捨てる)",
    "要求が来たら札を 1 枚使って通す",
    "札がなければ断る(または待たせる)",
  ],
  traits: [
    "決める値: 増える速さ(平均)と、桶の大きさ(一度に許す数)",
    "仲間: 出る速さを一定にするのがリーキーバケット",
  ],
  legend: { d: "通した要求", s: "断った要求", p: "桶の札" },
  input: () => [[0, 0, 0, 0, 0, 3, 4, 10, 10, 10, 10], 2, 3],
  main: tokenBucket,
  check: (out: int[]) => eq(out, [1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 0]),
};
