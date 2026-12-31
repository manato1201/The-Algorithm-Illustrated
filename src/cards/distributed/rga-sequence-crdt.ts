import { $, Cells, eq, range, type Card, type int } from "../kit.ts";

function rga(ops: int[][], orders: int[][], erase: int): int[][] {
  // 操作 = [番号, どの番号の後ろか, 文字]。番号の 1 の位が書いた人
  const out: int[][] = [], $done: string[] = ["", ""];
  for (const order of orders) {
    const who = out.length;
    const ids = [0], text = [32], wait: int[] = [];
    const $see = (say: string, id: number) => { const $row = Cells(`${who ? "B" : "A"} さんの文章`, text.slice(1).map((v) => String.fromCharCode(v)), { c: ids.indexOf(id) - 1, s: ids.indexOf(erase) - 1 >= 0 && ids.includes(-1) ? ids.indexOf(erase) - 1 : -1 }); $(say, $row, Cells("文字の番号", ids.slice(1), { c: ids.indexOf(id) - 1 }), Cells("まだ入れられない知らせ", wait.map((k) => ops[k][0]))); };
    for (const k of order) {
      wait.push(k);
      let more = true;
      while (more) {
        more = false;
        for (let w = 0; w < wait.length; w++) {
          const id = ops[wait[w]][0], after = ops[wait[w]][1], ch = ops[wait[w]][2];
          if (!ids.includes(after)) continue;
          let at = ids.indexOf(after) + 1;
          while (at < ids.length && ids[at] > id) at++;
          ids.splice(at, 0, id);
          text.splice(at, 0, ch);
          wait.splice(w, 1);
          $see(`番号 ${id} を、${after ? `番号 ${after} の後ろ` : "先頭"}に入れる。${at + 1 < ids.length ? "同じ場所なら、番号の大きい方が前。" : ""}`, id);
          more = true;
          break;
        }
      }
      if (wait.length > 0) $see(`番号 ${ops[k][0]} が先に届いた。付ける相手がまだないので、待たせる。`, -5);
    }
    const line: int[] = [];
    for (let i = 1; i < ids.length; i++) {
      if (ids[i] !== erase) line.push(text[i]);
    }
    $(`番号 ${erase} の文字に、消した印を付ける。残りは「${line.map((v) => String.fromCharCode(v)).join("")}」。`, Cells(`${who ? "B" : "A"} さんの文章`, text.slice(1).map((v) => String.fromCharCode(v)), { s: ids.indexOf(erase) - 1, d: range(ids.length - 1).filter((i) => ids[i + 1] !== erase) }), Cells("文字の番号", ids.slice(1), { s: ids.indexOf(erase) - 1 }), Cells("まだ入れられない知らせ", []));
    out.push(line);
  }
  return out;
}

export const card: Card = {
  id: "rga-sequence-crdt",
  name: "RGA(文章を合わせる CRDT)",
  category: "分散システム",
  sub: "データ分散・整合性",
  cost: "入れるのに O(長さ)",
  summary: "文字ごとに「どの文字の後ろに入れたか」と番号を持たせ、同時に書いても、全員が同じ並びになる文章を作る。",
  about: [
    "2 人が同時に同じ文章を直すと、「3 文字目に入れる」という指示は、相手の直しでずれてしまう。2011 年、ローらは、場所の番号ではなく「この文字の後ろ」と名前で指す方法をまとめた。まとめ役のサーバーがなくても使える共同編集の、土台の 1 つになった。",
  ],
  steps: [
    "文字に(時計, 書いた人)の番号を付ける",
    "「どの番号の後ろか」と一緒に送る",
    "同じ場所に重なったら、番号の大きい方を前に置く",
    "消した文字は、印だけ付けて残す",
  ],
  traits: [
    "長所: 届く順番が違っても、同じ文章になる",
    "弱点: 消した文字の印がたまっていく",
  ],
  legend: { c: "いま入れた文字", s: "消した文字", d: "残っている文字" },
  input: () => [[[11, 0, 72], [21, 11, 73], [32, 21, 33], [31, 21, 63], [41, 11, 69]], [[2, 0, 1, 3, 4], [0, 1, 3, 2, 4]], 21],
  main: rga,
  check: (out: int[][]) => eq(out[0], out[1]),
};
