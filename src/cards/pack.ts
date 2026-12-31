import type { StateColorKey } from "../lib/design-tokens.ts";
import type { LegendItem, ReadoutLine } from "../lib/figure-common.ts";
import { runCard, type Card, type Mark, type Pane } from "./kit.ts";

/** ブラウザへ渡す形。前のコマと同じ図は繰り返さず、番号で指す。 */
export type PackedCard = {
  panes: Pane[];
  frames: { p: number[]; d: string; r: ReadoutLine[] }[];
  legend: LegendItem[];
  chips: string[];
};

export const MARK_STATE: Record<Mark, StateColorKey> = { c: "comparing", s: "swapping", p: "pivot", d: "settled" };
const WORDS: Record<Mark, string> = { c: "いま見ている", s: "動かした・書きかえた", p: "目印・基準", d: "決まった" };

const usedMarks = (panes: readonly Pane[]): Set<Mark> => {
  const out = new Set<Mark>();
  const add = (m?: Record<string | number, Mark>) => { if (m) for (const v of Object.values(m)) out.add(v); };
  const tone = (c: string) => { if (c !== "i") out.add(c as Mark); };
  for (const p of panes) {
    if ("m" in p) add(p.m);
    if (p.k === "graph") { add(p.nm); add(p.em); }
    if (p.k === "plane" || p.k === "plot") p.g.forEach((g) => tone(g.c));
    if (p.k === "lanes") p.rows.forEach(([, s]) => s.forEach((q) => tone(q[3])));
    if (p.k === "seq") p.msg.forEach((q) => tone(q[3]));
  }
  return out;
};

export function packCard(card: Card): PackedCard {
  const { frames } = runCard(card), panes: Pane[] = [], at = new Map<string, number>();
  const packed = frames.map((f) => ({
    p: f.panes.map((pane) => {
      const key = JSON.stringify(pane);
      if (!at.has(key)) { at.set(key, panes.length); panes.push(pane); }
      return at.get(key)!;
    }),
    d: f.description,
    r: f.readout,
  }));
  const used = usedMarks(panes);
  const input = JSON.stringify(card.input()).slice(1, -1).replace(/,/g, ", ");
  return {
    panes, frames: packed,
    legend: (["c", "s", "p", "d"] as const).filter((m) => used.has(m)).map((m) => ({ key: MARK_STATE[m], label: card.legend?.[m] ?? WORDS[m] })),
    chips: input.length <= 72 ? [`入力 ${input}`] : [],
  };
}
