import type { StateColorKey } from "./design-tokens.ts";
import { fnv1a, type HashFrame, type HashKey, type HashLink, type HashMeta, type HashRow } from "./hash.ts";

import { SKETCH_HASH, SKETCH_HASH_META } from "./hash-sketches.ts";
import { TABLE_HASH, TABLE_HASH_META } from "./hash-tables.ts";
import { MORE_MISC_1_HASH_META, MORE_MISC_1_HASH_VISUALIZERS } from "./more-misc-1-visualizers.ts";

export type { HashFrame, HashMeta } from "./hash.ts";
export * from "./hash-sketches.ts";
export * from "./hash-tables.ts";

/**
 * ハッシュ表・ビット列の型(kind = "hash")のレジストリ。
 * ※ 相対importに拡張子(.ts)を付けているのは、Node の型除去実行(scripts/*.mjs)からも直接読めるようにするため。
 */

// ---------------------------------------------------------------------------
// ブルームフィルタ: m=16 ビット・k=3 個のハッシュ(二重ハッシュ h1 + i·h2)
// ---------------------------------------------------------------------------

export const BLOOM_M = 16;
export const BLOOM_K = 3;
export const BLOOM_BASIS_2 = (0x01000193 ^ 0x5bd1e995) >>> 0;
export const BLOOM_INSERT = ["cat", "dog", "fox", "owl"];
/** 問い合わせ: 追加済み・未追加(どこかが 0)・未追加だが全部 1(偽陽性)。結果は下の計算で決まる。 */
export const BLOOM_QUERIES = ["dog", "bee", "frog"];

/** i 番目のハッシュ位置 (h1 + i·h2) mod m。h2 は 1..m−1(0 だと全部同じ位置になるため)。 */
export function bloomPositions(key: string, m = BLOOM_M, k = BLOOM_K): number[] {
  const h1 = fnv1a(key) % m;
  const h2 = (fnv1a(key, BLOOM_BASIS_2) % (m - 1)) + 1;
  return Array.from({ length: k }, (_, i) => (h1 + i * h2) % m);
}

export type BloomRun = { frames: HashFrame[]; bits: number[]; verdicts: { key: string; maybe: boolean; inserted: boolean }[] };

export function bloomRun(): BloomRun {
  const bits: number[] = Array(BLOOM_M).fill(0);
  const allKeys = [...BLOOM_INSERT.map((k) => ({ key: k, query: false })), ...BLOOM_QUERIES.map((k) => ({ key: k, query: true }))];
  const keyState: StateColorKey[] = allKeys.map(() => "idle");
  const keyNote: (string | undefined)[] = allKeys.map((k) => (k.query ? "問い合わせ" : "追加"));
  const row = (states: Partial<Record<number, StateColorKey>> = {}, notes: Partial<Record<number, string>> = {}): HashRow => ({
    id: "bits",
    label: `ビット列(m=${BLOOM_M})`,
    slots: bits.map((b, i) => ({ value: b, state: states[i] ?? (b ? "settled" : "idle"), note: notes[i] })),
  });
  // 矢印の色は、指すビットのマスの色と同じにする(位置ごとに「既に 1」「0 だった」などが違うため)
  const keys = (active = -1, targets: number[] = [], stateAt: (index: number) => StateColorKey = () => "pivot"): HashKey[] =>
    allKeys.map((k, i) => ({
      id: `k${i}`,
      key: k.query ? `${k.key} ?` : k.key,
      state: keyState[i],
      note: keyNote[i],
      targets: i === active ? targets.map((index) => ({ row: "bits", index, state: stateAt(index) })) : undefined,
    }));
  const frames: HashFrame[] = [
    {
      description: `長さ ${BLOOM_M} のビット列をすべて 0 にする。キーごとに ${BLOOM_K} 個のハッシュ位置を使う`,
      rows: [row({})],
      keys: keys(),
      links: [],
      readout: [
        { label: "m(ビット数)", value: String(BLOOM_M) },
        { label: "k(ハッシュの数)", value: String(BLOOM_K) },
        { label: "位置", value: "(h1 + i·h2) mod m" },
      ],
    },
  ];

  BLOOM_INSERT.forEach((key, ki) => {
    const pos = bloomPositions(key);
    keyState[ki] = "pivot";
    keyNote[ki] = `h=${pos.join(",")}`;
    const marks: Partial<Record<number, StateColorKey>> = {};
    const labels: Partial<Record<number, string>> = {};
    pos.forEach((p, i) => {
      marks[p] = "pivot";
      labels[p] = `h${i + 1}`;
    });
    frames.push({
      description: `「${key}」を追加: ${BLOOM_K} つのハッシュ位置は ${pos.join("・")}`,
      rows: [row(marks, labels)],
      keys: keys(ki, pos),
      links: [],
      readout: pos.map((p, i) => ({ label: `h${i + 1}(${key})`, value: String(p) })),
    });
    const distinct = [...new Set(pos)];
    const already = distinct.filter((p) => bits[p] === 1);
    const set: Partial<Record<number, StateColorKey>> = {};
    const notes: Partial<Record<number, string>> = {};
    for (const p of pos) {
      if (bits[p] === 1) {
        set[p] = "comparing";
        notes[p] = "既に1";
      } else {
        set[p] = "swapping";
        notes[p] = "0→1";
      }
    }
    pos.forEach((p) => {
      bits[p] = 1;
    });
    keyState[ki] = "settled";
    keyNote[ki] = `済 ${pos.join(",")}`;
    frames.push({
      description:
        already.length === 0
          ? `位置 ${pos.join("・")} のビットを 1 にする`
          : `位置 ${pos.join("・")} のビットを 1 にする(${already.join("・")} は他のキーで既に 1。ビットは共有されるので、どのキーが立てたかは残らない)`,
      rows: [row(set, notes)],
      keys: keys(ki, pos, (p) => set[p] ?? "swapping"),
      links: [],
      readout: [
        { label: "1 のビット", value: `${bits.filter(Boolean).length} / ${BLOOM_M}` },
        { label: "新しく立てた", value: String(distinct.length - already.length) },
      ],
    });
  });

  const verdicts: BloomRun["verdicts"] = [];
  BLOOM_QUERIES.forEach((key, qi) => {
    const ki = BLOOM_INSERT.length + qi;
    const pos = bloomPositions(key);
    keyState[ki] = "comparing";
    keyNote[ki] = `h=${pos.join(",")}`;
    const look: Partial<Record<number, StateColorKey>> = {};
    pos.forEach((p) => {
      look[p] = "comparing";
    });
    frames.push({
      description: `「${key}」は入っているか? 位置 ${pos.join("・")} のビットを調べる`,
      rows: [row(look, Object.fromEntries(pos.map((p, i) => [p, `h${i + 1}`])))],
      keys: keys(ki, pos, () => "comparing"),
      links: [],
      readout: pos.map((p, i) => ({ label: `h${i + 1}(${key}) → ビット`, value: `${p} → ${bits[p]}` })),
    });
    const maybe = pos.every((p) => bits[p] === 1);
    const inserted = BLOOM_INSERT.includes(key);
    verdicts.push({ key, maybe, inserted });
    const res: Partial<Record<number, StateColorKey>> = {};
    const notes: Partial<Record<number, string>> = {};
    pos.forEach((p) => {
      res[p] = bits[p] ? "settled" : "swapping";
      notes[p] = bits[p] ? "1" : "0!";
    });
    keyState[ki] = maybe ? "settled" : "swapping";
    keyNote[ki] = maybe ? (inserted ? "あり(正しい)" : "あり?→偽陽性") : "なし(確実)";
    const verdict = !maybe
      ? `位置 ${pos.filter((p) => !bits[p]).join("・")} が 0 → 「確実に入っていない」`
      : inserted
        ? "全部 1 → 「たぶん入っている」。実際に追加済み(真陽性)"
        : "全部 1 → 「たぶん入っている」。しかし実際は追加していない(偽陽性: 他のキーが立てたビットが重なった)";
    frames.push({
      description: `「${key}」: ${verdict}`,
      rows: [row(res, notes)],
      keys: keys(ki, pos, (p) => res[p] ?? "swapping"),
      links: [],
      readout: [
        { label: "判定", value: maybe ? "たぶん入っている" : "入っていない" },
        { label: "実際", value: inserted ? "追加済み" : "未追加" },
      ],
    });
  });

  const n = BLOOM_INSERT.length;
  const rate = (1 - Math.exp((-BLOOM_K * n) / BLOOM_M)) ** BLOOM_K;
  frames.push({
    description: `終了。0 があれば確実に「なし」(偽陰性は起きない)。全部 1 でも偽陽性がありうる。n=${n}・m=${BLOOM_M}・k=${BLOOM_K} の偽陽性率の目安は (1 − e^(−kn/m))^k ≈ ${(rate * 100).toFixed(1)}%`,
    rows: [row({})],
    keys: keys(),
    links: [],
    readout: [
      { label: "1 のビット", value: `${bits.filter(Boolean).length} / ${BLOOM_M}` },
      { label: "偽陽性率の目安", value: `${(rate * 100).toFixed(1)}%` },
    ],
  });
  return { frames, bits, verdicts };
}

export const bloomFilterSteps = (): HashFrame[] => bloomRun().frames;

// ---------------------------------------------------------------------------
// カッコウハッシュ: 表 2 つ(各 11 マス)・h1(k)=k mod 11・h2(k)=⌊k/11⌋ mod 11
// ---------------------------------------------------------------------------

export const CUCKOO_SIZE = 11;
export const CUCKOO_KEYS = [20, 50, 53, 75, 100, 67, 105, 3, 36, 39];
export const CUCKOO_MAX_KICKS = 20;
export const cuckooH1 = (k: number): number => k % CUCKOO_SIZE;
export const cuckooH2 = (k: number): number => Math.floor(k / CUCKOO_SIZE) % CUCKOO_SIZE;

export type CuckooRun = { frames: HashFrame[]; tables: [(number | null)[], (number | null)[]]; chains: number[] };

export function cuckooRun(): CuckooRun {
  const tables: [(number | null)[], (number | null)[]] = [Array(CUCKOO_SIZE).fill(null), Array(CUCKOO_SIZE).fill(null)];
  const rowIds = ["t1", "t2"];
  const keyState: StateColorKey[] = CUCKOO_KEYS.map(() => "idle");
  const keyNote: (string | undefined)[] = CUCKOO_KEYS.map((k) => `h1=${cuckooH1(k)} h2=${cuckooH2(k)}`);
  const rows = (marks: Partial<Record<string, { state: StateColorKey; note?: string }>> = {}): HashRow[] =>
    tables.map((table, t) => ({
      id: rowIds[t],
      label: t === 0 ? `表1  h1(k) = k mod ${CUCKOO_SIZE}` : `表2  h2(k) = ⌊k/${CUCKOO_SIZE}⌋ mod ${CUCKOO_SIZE}`,
      slots: table.map((v, i) => {
        const mark = marks[`${t}:${i}`];
        return { value: v, state: mark?.state ?? (v === null ? "idle" : "settled"), note: mark?.note };
      }),
    }));
  const keys = (active = -1, targets: { t: number; i: number; state: StateColorKey }[] = []): HashKey[] =>
    CUCKOO_KEYS.map((k, idx) => ({
      id: `k${k}`,
      key: String(k),
      state: keyState[idx],
      note: keyNote[idx],
      targets: idx === active ? targets.map((x) => ({ row: rowIds[x.t], index: x.i, state: x.state })) : undefined,
    }));

  const frames: HashFrame[] = [
    {
      description: `大きさ ${CUCKOO_SIZE} の表を 2 つ用意する。各キーの置き場所は「表1 の h1(k)」か「表2 の h2(k)」の 2 か所だけ`,
      rows: rows(),
      keys: keys(),
      links: [],
      readout: [
        { label: "表の大きさ", value: `${CUCKOO_SIZE} × 2` },
        { label: "キーの数", value: String(CUCKOO_KEYS.length) },
      ],
    },
  ];
  const chains: number[] = [];

  CUCKOO_KEYS.forEach((key, ki) => {
    const indexOf = new Map(CUCKOO_KEYS.map((k, i) => [k, i]));
    keyState[ki] = "pivot";
    frames.push({
      description: `キー ${key} を入れる。候補は 表1[${cuckooH1(key)}] と 表2[${cuckooH2(key)}]。まず表1 を見る`,
      rows: rows({ [`0:${cuckooH1(key)}`]: { state: "comparing", note: "h1" }, [`1:${cuckooH2(key)}`]: { state: "comparing", note: "h2" } }),
      keys: keys(ki, [
        { t: 0, i: cuckooH1(key), state: "pivot" },
        { t: 1, i: cuckooH2(key), state: "comparing" },
      ]),
      links: [],
      readout: [
        { label: `h1(${key})`, value: `${key} mod ${CUCKOO_SIZE} = ${cuckooH1(key)}` },
        { label: `h2(${key})`, value: `⌊${key}/${CUCKOO_SIZE}⌋ mod ${CUCKOO_SIZE} = ${cuckooH2(key)}` },
      ],
    });
    let cur = key;
    let t = 0;
    let kicks = 0;
    const links: HashLink[] = [];
    let prev: { row: string; index: number } | null = null;
    let placed = false;
    for (let step = 0; step <= CUCKOO_MAX_KICKS; step++) {
      const idx = t === 0 ? cuckooH1(cur) : cuckooH2(cur);
      const here = { row: rowIds[t], index: idx };
      if (prev) links.push({ from: prev, to: here, state: "swapping", label: String(kicks) });
      const ci = indexOf.get(cur)!;
      if (tables[t][idx] === null) {
        tables[t][idx] = cur;
        keyState[ci] = "settled";
        keyNote[ci] = `表${t + 1}[${idx}]`;
        frames.push({
          description:
            kicks === 0
              ? `表${t + 1}[${idx}] は空き → キー ${cur} を置く`
              : `表${t + 1}[${idx}] は空き → 追い出されたキー ${cur} を置いて、連鎖が終わる(追い出し ${kicks} 回)`,
          rows: rows({ [`${t}:${idx}`]: { state: "settled", note: "置いた" } }),
          keys: keys(ci, [{ t, i: idx, state: "settled" }]),
          links: [...links],
          readout: [
            { label: "置いた場所", value: `表${t + 1}[${idx}]` },
            { label: "追い出しの回数", value: String(kicks) },
          ],
        });
        placed = true;
        break;
      }
      const evicted = tables[t][idx] as number;
      tables[t][idx] = cur;
      kicks++;
      keyState[ci] = "settled";
      keyNote[ci] = `表${t + 1}[${idx}]`;
      const ei = indexOf.get(evicted)!;
      keyState[ei] = "swapping";
      keyNote[ei] = "追い出された";
      const nt = 1 - t;
      const nextIdx = nt === 0 ? cuckooH1(evicted) : cuckooH2(evicted);
      frames.push({
        description: `表${t + 1}[${idx}] にはキー ${evicted} がいる → ${cur} を置き、${evicted} を追い出す。${evicted} はもう一方の場所 表${nt + 1}[${nextIdx}] へ`,
        rows: rows({ [`${t}:${idx}`]: { state: "swapping", note: `←${evicted}` }, [`${nt}:${nextIdx}`]: { state: "comparing", note: `h${nt + 1}` } }),
        keys: keys(ei, [{ t: nt, i: nextIdx, state: "swapping" }]),
        links: [...links],
        readout: [
          { label: "追い出し", value: `${evicted}(${kicks} 回目)` },
          { label: `${evicted} の行き先`, value: `表${nt + 1}[${nextIdx}]` },
        ],
      });
      prev = here;
      cur = evicted;
      t = nt;
    }
    // 循環して置けないときは表を作り直す(再ハッシュ)必要がある。見本のキーは循環しない組を選んであり、
    // 黙ってキーを落とした図にならないよう、ここで止める(npm run verify が気づく)
    if (!placed) throw new Error(`cuckoo-hashing: キー ${key} の追い出しが ${CUCKOO_MAX_KICKS} 回を超えた(再ハッシュが必要)`);
    chains.push(kicks);
  });

  const longest = Math.max(...chains);
  frames.push({
    description: `全 ${CUCKOO_KEYS.length} 個を入れ終えた(最長の追い出しの連鎖は ${longest} 回)。どのキーも 表1[h1] か 表2[h2] のどちらかにあるので、探すときは 2 か所を見るだけで済む`,
    rows: rows(),
    keys: keys(),
    links: [],
    readout: [
      { label: "使ったマス", value: `${tables.flat().filter((v) => v !== null).length} / ${CUCKOO_SIZE * 2}` },
      { label: "最長の連鎖", value: `${longest} 回` },
    ],
  });
  return { frames, tables, chains };
}

export const cuckooHashingSteps = (): HashFrame[] => cuckooRun().frames;

// ---------------------------------------------------------------------------

export const HASH_VISUALIZERS: Record<string, () => HashFrame[]> = {
  "bloom-filter": bloomFilterSteps,
  "cuckoo-hashing": cuckooHashingSteps,
  ...SKETCH_HASH,
  ...TABLE_HASH,
  // more-misc-1-visualizers.ts(可視化未対応379件のうちハッシュ型6件)
  ...MORE_MISC_1_HASH_VISUALIZERS,
};

export const HASH_META: Record<string, HashMeta> = {
  "bloom-filter": {
    chips: [`m = ${BLOOM_M} ビット`, `k = ${BLOOM_K}`, "FNV-1a の二重ハッシュ", `追加 ${BLOOM_INSERT.length} 個・問い合わせ ${BLOOM_QUERIES.length} 個`],
    keysTitle: "キー",
    legend: [
      { key: "pivot", label: "追加するキーのハッシュ位置" },
      { key: "swapping", label: "0→1 にしたビット・0 だった位置" },
      { key: "comparing", label: "調べている位置・既に 1 だった位置" },
      { key: "settled", label: "1 のビット・判定「あり」" },
    ],
  },
  "cuckoo-hashing": {
    chips: [`表 2 つ × ${CUCKOO_SIZE} マス`, `h1 = k mod ${CUCKOO_SIZE}`, `h2 = ⌊k/${CUCKOO_SIZE}⌋ mod ${CUCKOO_SIZE}`, `キー ${CUCKOO_KEYS.length} 個`],
    keysTitle: "キー",
    legend: [
      { key: "pivot", label: "入れるキー" },
      { key: "comparing", label: "候補の場所(h1・h2)" },
      { key: "swapping", label: "追い出し・追い出されたキー" },
      { key: "settled", label: "置いたキー" },
    ],
  },
  ...SKETCH_HASH_META,
  ...TABLE_HASH_META,
  ...MORE_MISC_1_HASH_META,
};
