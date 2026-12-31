"use client";

import { useEffect, useMemo, useState } from "react";
import { FigureShell } from "./FigureShell";
import shell from "./FigureShell.module.css";
import styles from "./CardVisualizer.module.css";
import { MARK_TONE, measure, PaneView } from "./card-panes";
import { buildStepKinds, type EntityStates } from "./step-timeline";
import { useStepPlayer } from "./useStepPlayer";
import type { Mark, Pane } from "@/cards/kit";
import type { PackedCard } from "@/cards/pack";
import type { ReadoutLine } from "@/lib/figure-common";

type CardFrame = { panes: Pane[]; description: string; readout: readonly ReadoutLine[] };

const entities = (frame: CardFrame): EntityStates => {
  const out: EntityStates = new Map();
  for (const p of frame.panes) {
    const put = (key: string, m: Mark | "i") => out.set(`${p.t}:${key}`, MARK_TONE[m]);
    const all = (m: Record<string | number, Mark> | undefined, tag = "") => { for (const [i, v] of Object.entries(m ?? {})) put(tag + i, v); };
    if ("m" in p) all(p.m);
    if (p.k === "graph") { all(p.nm, "n"); all(p.em, "e"); }
    if (p.k === "plane" || p.k === "plot") for (const g of p.g) if (g.c !== "i") put(`${g.s}${g.c}${JSON.stringify(g.p)}`, g.c);
    if (p.k === "lanes") p.rows.forEach(([, s], r) => s.forEach((q) => put(`${r},${q[0]}`, q[3])));
    if (p.k === "seq") p.msg.forEach((q, i) => put(String(i), q[3]));
  }
  return out;
};

/** ビルド時に作ったコマを読む。 */
function useCard(id: string) {
  const [got, setGot] = useState<{ id: string; card: PackedCard } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  useEffect(() => {
    const stop = new AbortController();
    fetch(`/algorithms/${id}/frames.json`, { signal: stop.signal })
      .then((r) => (r.ok ? (r.json() as Promise<PackedCard>) : Promise.reject(new Error(String(r.status)))))
      .then((card) => setGot({ id, card }))
      .catch(() => { if (!stop.signal.aborted) setFailed(id); });
    return () => stop.abort();
  }, [id]);
  return { card: got?.id === id ? got.card : null, failed: failed === id };
}

/**
 * カード(src/cards)で書いたアルゴリズムの図。1 コマに、配列・表・グラフ・平面・時間の帯などの図を何枚か並べる。
 * 図ごとの高さは全コマの最大に合わせて空けておき、再生中に上下へ動かないようにする。
 */
export function CardVisualizer({ algorithmId }: { algorithmId: string }) {
  const { card, failed } = useCard(algorithmId);
  const frames = useMemo<CardFrame[]>(() => card?.frames.map((f) => ({ panes: f.p.map((i) => card.panes[i]), description: f.d, readout: f.r })) ?? [], [card]);
  const player = useStepPlayer(frames.length);
  const stepKinds = useMemo(() => buildStepKinds(frames, entities), [frames]);
  const readoutRows = useMemo(() => Math.max(0, ...frames.map((f) => f.readout.length)), [frames]);
  const extents = useMemo(() => measure(card?.panes ?? []), [card]);
  if (failed) return <p className={shell.description}>図を読み込めませんでした。ページを読み込み直してください。</p>;
  return (
    <FigureShell
      figure={{ frames, frame: frames[player.stepIndex], isComputing: !card, player, stepKinds, readoutRows }}
      chips={card?.chips ?? []}
      legend={card?.legend ?? []}
      placeholderHeight={260}
      busyText="図を読み込み中…"
    >
      {({ frame, width, maxHeight, idPrefix }) => (
        <div className={styles.stack} role="img" aria-label={frame.description}>
          {[...extents.values()].map((e) => (
            <PaneView key={e.title} pane={frame.panes.find((p) => p.t === e.title)} e={e} width={width} maxHeight={maxHeight / Math.min(2, extents.size)} idPrefix={idPrefix} />
          ))}
        </div>
      )}
    </FigureShell>
  );
}
