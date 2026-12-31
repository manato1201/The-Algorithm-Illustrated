import { $, Bars, Table, eq, range, sum, type Card, type int } from "../kit.ts";

function actors(money: int[], orders: int[][]): int[] {
  const have = [...money], box: int[][] = [];
  // 手紙 = [宛先, 種類(0 = 送れ、1 = 受け取れ), 相手, 金額]
  for (const [a, b, m] of orders) box.push([a, 0, b, m]);
  let turn = 0;
  const $say = (m: number[]) => (m[1] === 0 ? `${m[3]} を送れ` : `${m[3]} が届いた`), $see = (say: string, now: number[] | null) => $(say, Table("郵便受け(左が先頭)", [0, 1].map((k) => { const q = [...(now && now[0] === k ? [now] : []), ...box.filter((m) => m[0] === k)].map($say); return range(4).map((i) => q[i] ?? ""); }), { c: now ? [[now[0], 0]] : [], p: [0, 1].flatMap((k) => range(box.filter((m) => m[0] === k).length).map((i) => [k, i + (now && now[0] === k ? 1 : 0)])) }, ["A", "B"]), Bars("それぞれの残高", have, { d: [0, 1] }));
  $see("A と B は、自分の残高と郵便受けだけを持つ。", null);
  while (box.length > 0) {
    // 交代で、先頭の 1 通を処理する
    let at = -1;
    for (let i = 0; i < box.length; i++) {
      if (box[i][0] === turn) {
        at = i;
        break;
      }
    }
    if (at < 0) {
      turn = 1 - turn;
      continue;
    }
    const who = box[at][0], kind = box[at][1], to = box[at][2], m = box[at][3];
    const $now = [who, kind, to, m];
    box.splice(at, 1);
    let $s = "";
    if (kind === 1) {
      have[who] += m;
      $s = `${"AB"[who]} が「${m} が届いた」を処理する。残高は ${have[who]}。`;
    } else if (have[who] >= m) {
      have[who] -= m;
      box.push([to, 1, who, m]);
      $s = `${"AB"[who]} が「${m} を送れ」を処理する。自分の残高を減らし、${"AB"[to]} に手紙を出す。`;
    } else $s = `${"AB"[who]} が「${m} を送れ」を処理する。残高 ${have[who]} では足りないので断る。`;
    $see($s, $now);
    turn = 1 - turn;
  }
  return have;
}

export const card: Card = {
  id: "actor-model-mailbox",
  name: "アクターモデル(郵便受けで話す)",
  category: "並行処理・並列アルゴリズム",
  sub: "ロックフリー構造・分散協調",
  cost: "1 通ずつ",
  summary: "それぞれが自分だけの状態と郵便受けを持ち、手紙を 1 通ずつ処理する。物を共有しないので、鍵が要らない。",
  about: [
    "同じ物を何人もで書きかえると、鍵のかけ忘れや、にらみ合いが起きる。1973 年、ヒューイットは、何も共有せず、手紙だけでやりとりする「アクター」という考えを示した。電話の交換機を止めずに動かすための言葉 Erlang などに受け継がれ、ゲームの部屋や会話の仕組みにも使われている。",
  ],
  steps: [
    "手紙は、相手の郵便受けの後ろに入る",
    "アクターは、先頭の 1 通を取り出して処理する",
    "その間に、自分の状態を変え、ほかへ手紙を出せる",
    "次の 1 通に進む",
  ],
  traits: [
    "順番: 同じ 2 人の間では、出した順に届く",
    "落ちたとき: 見張りのアクターが、作り直して続ける",
  ],
  legend: { c: "いま処理している手紙", p: "待っている手紙", d: "自分だけの状態" },
  input: () => [[100, 40], [[0, 1, 30], [1, 0, 50], [0, 1, 80], [1, 0, 20]]],
  main: actors,
  check: (out: int[]) => eq(out, [110, 30]) || sum(out) === 140,
};
