import type { StateColorKey } from "./design-tokens.ts";
import { makeLcg } from "./figure-common.ts";
import { fnv1a, type HashFrame, type HashKey, type HashLink, type HashMeta, type HashRow } from "./hash.ts";

/**
 * hash 型のうち、表を書き換えていく 2 件(カッコウフィルタ・ロビンフッドハッシュ)。
 * ※ 相対importに拡張子(.ts)を付けているのは、Node の型除去実行(scripts/*.mjs)からも直接読めるようにするため。
 */

// ---------------------------------------------------------------------------
// カッコウフィルタ: 8 バケット × 2 スロット。要素そのものではなく、4 ビットの指紋だけを入れる
// ---------------------------------------------------------------------------

export const CF_BUCKETS = 8;
export const CF_SLOTS = 2;
export const CF_MAX_KICKS = 50;
export const CF_SEED = 3;
export const CF_ITEMS = ["cherry", "date", "elder", "fig", "grape", "honey", "iris", "jade", "kiwi", "lemon", "mango"];
/** 問い合わせ: 追加済み・未追加で全部違う(確実に「なし」)・未追加なのに指紋が一致(偽陽性)。 */
export const CF_QUERIES = ["fig", "apple", "nut"];

/** 指紋は 1〜15(4 ビット。0 は「空き」と区別するため使わない)。 */
export const cfFingerprint = (item: string): number => (fnv1a(`fp:${item}`) % 15) + 1;
export const cfBucket1 = (item: string): number => fnv1a(item) % CF_BUCKETS;
/** もう一方の候補 i2 = i1 XOR hash(指紋)。バケット数が 2 のべきなので、2 回求めると元に戻る(指紋だけから行き来できる)。 */
export const cfAlt = (index: number, fp: number): number => index ^ (fnv1a(String(fp)) % CF_BUCKETS);

export type CuckooFilterRun = {
  frames: HashFrame[];
  /** table[バケット][スロット](空きは null)。 */
  table: (number | null)[][];
  kicks: number[];
  lookups: { item: string; found: boolean; inserted: boolean }[];
};

export function cuckooFilterRun(): CuckooFilterRun {
  const rng = makeLcg(CF_SEED);
  const table: (number | null)[][] = Array.from({ length: CF_BUCKETS }, () => Array(CF_SLOTS).fill(null));
  const all = [...CF_ITEMS, ...CF_QUERIES];
  const keyState: StateColorKey[] = all.map(() => "idle");
  const keyNote: (string | undefined)[] = all.map((item) => `f=${cfFingerprint(item)} i=${cfBucket1(item)},${cfAlt(cfBucket1(item), cfFingerprint(item))}`);
  const rowId = (s: number) => `slot${s}`;
  const rows = (marks: Partial<Record<string, { state: StateColorKey; note?: string }>> = {}): HashRow[] =>
    Array.from({ length: CF_SLOTS }, (_, s) => ({
      id: rowId(s),
      label: `スロット ${s}(列 = バケット番号)`,
      slots: table.map((bucket, i) => {
        const v = bucket[s];
        const mark = marks[`${s}:${i}`];
        return { value: v, state: mark?.state ?? (v === null ? "idle" : "settled"), note: mark?.note };
      }),
    }));
  const keys = (active = -1, targets: { bucket: number; state: StateColorKey }[] = []): HashKey[] =>
    all.map((item, i) => ({
      id: `k${i}`,
      key: i >= CF_ITEMS.length ? `${item} ?` : item,
      state: keyState[i],
      note: keyNote[i],
      targets: i === active ? targets.map((t) => ({ row: rowId(0), index: t.bucket, state: t.state })) : undefined,
    }));
  /** バケットの両方のスロットを、同じ状態で印をつける(注記は 1 つ目のスロットだけ)。 */
  const bucketMarks = (list: { bucket: number; state: StateColorKey; note?: string }[]) => {
    const marks: Record<string, { state: StateColorKey; note?: string }> = {};
    for (const { bucket, state, note } of list) {
      for (let s = 0; s < CF_SLOTS; s++) marks[`${s}:${bucket}`] = { state, note: s === 0 ? note : undefined };
    }
    return marks;
  };
  const freeSlot = (bucket: number): number => table[bucket].indexOf(null);
  const used = () => table.flat().filter((v) => v !== null).length;

  const frames: HashFrame[] = [
    {
      description: `${CF_BUCKETS} バケット × ${CF_SLOTS} スロットの表。要素そのものは入れず、4 ビットの指紋だけを、2 つの候補バケットのどちらかに置く。もう一方の候補は「i2 = i1 XOR hash(指紋)」で、指紋だけから求められる`,
      rows: rows(),
      keys: keys(),
      links: [],
      readout: [
        { label: "バケット × スロット", value: `${CF_BUCKETS} × ${CF_SLOTS}(${CF_BUCKETS * CF_SLOTS} マス)` },
        { label: "追加する要素", value: `${CF_ITEMS.length} 個` },
        { label: "候補", value: "i1 = hash(x) mod 8、i2 = i1 XOR hash(指紋)" },
      ],
    },
  ];
  const kickCounts: number[] = [];

  CF_ITEMS.forEach((item, ki) => {
    let fp = cfFingerprint(item);
    const i1 = cfBucket1(item);
    const i2 = cfAlt(i1, fp);
    keyState[ki] = "pivot";
    frames.push({
      description: `「${item}」を入れる。指紋 ${fp}、候補バケットは i1=${i1} と i2=${i1} XOR hash(${fp}) mod 8=${i2}${i1 === i2 ? "(同じバケット)" : ""}`,
      rows: rows(bucketMarks([{ bucket: i1, state: "pivot", note: "i1" }, ...(i2 === i1 ? [] : [{ bucket: i2, state: "comparing" as StateColorKey, note: "i2" }])])),
      keys: keys(ki, [{ bucket: i1, state: "pivot" }, { bucket: i2, state: "comparing" }]),
      links: [],
      readout: [
        { label: "指紋", value: String(fp) },
        { label: "i1", value: String(i1) },
        { label: "i2", value: String(i2) },
      ],
    });

    let kicks = 0;
    const links: HashLink[] = [];
    let placed = false;
    // まず、候補のバケットに空きがあれば置く
    for (const bucket of i1 === i2 ? [i1] : [i1, i2]) {
      const s = freeSlot(bucket);
      if (s >= 0) {
        table[bucket][s] = fp;
        keyState[ki] = "settled";
        frames.push({
          description: `バケット ${bucket} に空きがある → 指紋 ${fp} をスロット ${s} に置く`,
          rows: rows({ [`${s}:${bucket}`]: { state: "settled", note: "置いた" } }),
          keys: keys(ki, [{ bucket, state: "settled" }]),
          links: [],
          readout: [
            { label: "置いた場所", value: `バケット ${bucket}・スロット ${s}` },
            { label: "使ったマス", value: `${used()} / ${CF_BUCKETS * CF_SLOTS}` },
          ],
        });
        placed = true;
        break;
      }
    }
    if (!placed) {
      // 両方が満杯: 乱数で候補のバケットを選び、そのスロットの指紋を追い出す(追い出された指紋は、もう一方の候補へ)
      // 乱数は、候補が同じバケットのときも 1 回使う(列が候補の一致に左右されないように)
      let bucket = rng() < 0.5 ? i1 : i2;
      frames.push({
        description: `バケット ${i1}・${i2} はどちらも満杯 → 乱数でバケット ${bucket} を選び、そのスロットの指紋を追い出して場所を空ける`,
        rows: rows(bucketMarks([{ bucket: i1, state: "comparing", note: "満杯" }, ...(i2 === i1 ? [] : [{ bucket: i2, state: "comparing" as StateColorKey, note: "満杯" }])])),
        keys: keys(ki, [{ bucket: i1, state: "comparing" }, { bucket: i2, state: "comparing" }]),
        links: [],
        readout: [
          { label: "追い出す先", value: `バケット ${bucket}` },
          { label: "上限", value: `${CF_MAX_KICKS} 回` },
        ],
      });
      let prev: { row: string; index: number } | null = null;
      while (!placed && kicks < CF_MAX_KICKS) {
        const s = Math.floor(rng() * CF_SLOTS);
        const evicted = table[bucket][s] as number;
        table[bucket][s] = fp;
        kicks++;
        const here = { row: rowId(s), index: bucket };
        if (prev) links.push({ from: prev, to: here, state: "swapping", label: String(kicks - 1) });
        const next = cfAlt(bucket, evicted);
        frames.push({
          description: `バケット ${bucket} のスロット ${s} にあった指紋 ${evicted} を追い出し、指紋 ${fp} を置く。追い出した ${evicted} の行き先は、もう一方の候補 ${bucket} XOR hash(${evicted}) mod 8 = バケット ${next}${next === bucket ? "(いまと同じバケット。空きがなければ別のスロットを追い出す)" : ""}`,
          rows: rows({ ...bucketMarks([{ bucket: next, state: "comparing", note: "行き先" }]), [`${s}:${bucket}`]: { state: "swapping", note: `←${fp}` } }),
          keys: keys(ki, [{ bucket, state: "swapping" }]),
          links: [...links],
          readout: [
            { label: "追い出した指紋", value: `${evicted}(${kicks} 回目)` },
            { label: `${evicted} の行き先`, value: `バケット ${next}` },
          ],
        });
        prev = here;
        fp = evicted;
        bucket = next;
        const free = freeSlot(bucket);
        if (free >= 0) {
          table[bucket][free] = fp;
          links.push({ from: prev, to: { row: rowId(free), index: bucket }, state: "swapping", label: String(kicks) });
          keyState[ki] = "settled";
          frames.push({
            description: `バケット ${bucket} に空きがある → 追い出された指紋 ${fp} をスロット ${free} に置いて、連鎖が終わる(追い出し ${kicks} 回)`,
            rows: rows({ [`${free}:${bucket}`]: { state: "settled", note: "置いた" } }),
            keys: keys(ki, [{ bucket, state: "settled" }]),
            links: [...links],
            readout: [
              { label: "置いた場所", value: `バケット ${bucket}・スロット ${free}` },
              { label: "追い出しの回数", value: String(kicks) },
              { label: "使ったマス", value: `${used()} / ${CF_BUCKETS * CF_SLOTS}` },
            ],
          });
          placed = true;
        }
      }
      // 上限を超えたら、本物のカッコウフィルタは表を大きくして作り直す。黙って指紋を落とした図にならないよう、ここで止める
      if (!placed) throw new Error(`cuckoo-filter: 「${item}」の追い出しが ${CF_MAX_KICKS} 回を超えた(表を作り直す必要がある)`);
    }
    kickCounts.push(kicks);
  });

  frames.push({
    description: `${CF_ITEMS.length} 個を入れ終えた(使ったマス ${used()} / ${CF_BUCKETS * CF_SLOTS}、追い出しは合計 ${kickCounts.reduce((a, b) => a + b, 0)} 回)。追い出しても、指紋は必ず 2 つの候補のどちらかにあるので、あとから探せる`,
    rows: rows(),
    keys: keys(),
    links: [],
    readout: [
      { label: "使ったマス", value: `${used()} / ${CF_BUCKETS * CF_SLOTS}` },
      { label: "追い出しの合計", value: `${kickCounts.reduce((a, b) => a + b, 0)} 回` },
    ],
  });

  const lookups: CuckooFilterRun["lookups"] = [];
  CF_QUERIES.forEach((item, qi) => {
    const ki = CF_ITEMS.length + qi;
    const f = cfFingerprint(item);
    const a = cfBucket1(item);
    const b = cfAlt(a, f);
    const cand = a === b ? [a] : [a, b];
    keyState[ki] = "comparing";
    frames.push({
      description: `「${item}」は入っているか? 指紋 ${f} を、候補バケット ${cand.join(" と ")} の中から探す`,
      rows: rows(bucketMarks(cand.map((bucket, k) => ({ bucket, state: "comparing" as StateColorKey, note: k === 0 ? "i1" : "i2" })))),
      keys: keys(ki, cand.map((bucket) => ({ bucket, state: "comparing" as StateColorKey }))),
      links: [],
      readout: [
        { label: "探す指紋", value: String(f) },
        ...cand.map((bucket) => ({ label: `バケット ${bucket}`, value: table[bucket].map((v) => (v === null ? "空" : String(v))).join(" ") })),
      ],
    });
    const hits: string[] = [];
    const marks: Record<string, { state: StateColorKey; note?: string }> = {};
    cand.forEach((bucket) =>
      table[bucket].forEach((v, s) => {
        if (v === f) {
          hits.push(`バケット ${bucket}・スロット ${s}`);
          marks[`${s}:${bucket}`] = { state: "settled", note: "一致" };
        } else if (v !== null) marks[`${s}:${bucket}`] = { state: "comparing", note: "≠" };
      }),
    );
    const found = hits.length > 0;
    const inserted = CF_ITEMS.includes(item);
    lookups.push({ item, found, inserted });
    keyState[ki] = found ? "settled" : "swapping";
    keyNote[ki] = found ? (inserted ? "あり(正しい)" : "あり?→偽陽性") : "なし(確実)";
    frames.push({
      description: !found
        ? `「${item}」: 指紋 ${f} はどちらのバケットにもない → 「確実に入っていない」(偽陰性は起きない)`
        : inserted
          ? `「${item}」: 指紋 ${f} が ${hits.join("、")} にある → 「たぶん入っている」。実際に追加済み(真陽性)`
          : `「${item}」: 指紋 ${f} が ${hits.join("、")} にある → 「たぶん入っている」。しかし実際は追加していない(偽陽性: 別の要素が同じ指紋を同じバケットに置いていた)`,
      rows: rows(marks),
      keys: keys(ki, cand.map((bucket) => ({ bucket, state: found ? ("settled" as StateColorKey) : ("swapping" as StateColorKey) }))),
      links: [],
      readout: [
        { label: "判定", value: found ? "たぶん入っている" : "入っていない" },
        { label: "実際", value: inserted ? "追加済み" : "未追加" },
      ],
    });
  });

  const fpRate = (2 * CF_SLOTS) / 15;
  frames.push({
    description: `終了。追加した要素はすべて見つかる(偽陰性なし)。指紋は 4 ビットなので、未追加の要素でも指紋が重なれば「あり」になる(偽陽性)。偽陽性率の上限の目安は 2·b/2^4 = ${(fpRate * 100).toFixed(1)}%(b=${CF_SLOTS})`,
    rows: rows(),
    keys: keys(),
    links: [],
    readout: [
      { label: "偽陽性率の上限の目安", value: `${(fpRate * 100).toFixed(1)}%` },
      { label: "問い合わせ", value: lookups.map((l) => `${l.item}:${l.found ? "あり" : "なし"}`).join(" ") },
    ],
  });
  return { frames, table, kicks: kickCounts, lookups };
}

export const cuckooFilterSteps = (): HashFrame[] => cuckooFilterRun().frames;

// ---------------------------------------------------------------------------
// ロビンフッドハッシュ: 線形探査で、本来の位置から遠い鍵が、近い鍵から場所を奪う
// ---------------------------------------------------------------------------

export const RH_SIZE = 11;
export const RH_KEYS = [3, 14, 25, 6, 17, 4, 9, 20, 31];
/** 検索: 表にある鍵(20)と、ない鍵(15。本来の位置は 4)。 */
export const RH_LOOKUPS = [20, 15];

export type RhSlot = { key: number; dib: number } | null;
export const rhHome = (key: number): number => key % RH_SIZE;

export type RobinHoodRun = {
  frames: HashFrame[];
  table: RhSlot[];
  /** 検索ごとの、見た位置の数と結果。 */
  lookups: { key: number; probes: number; found: boolean; stoppedEarly: boolean }[];
};

export function robinHoodRun(): RobinHoodRun {
  const table: RhSlot[] = Array(RH_SIZE).fill(null);
  const all = [...RH_KEYS, ...RH_LOOKUPS];
  const keyState: StateColorKey[] = all.map(() => "idle");
  const keyNote: (string | undefined)[] = all.map((k) => `本来 ${rhHome(k)}`);
  // 挿入する鍵だけを引く(検索の鍵に同じ数 20 があるので、全部を入れると挿入の鍵が検索の鍵の項目に化ける)
  const keyIndex = new Map(RH_KEYS.map((k, i) => [k, i]));
  const rows = (marks: Partial<Record<number, { state: StateColorKey; note?: string }>> = {}): HashRow[] => [
    {
      id: "table",
      label: `表(鍵 mod ${RH_SIZE}。d = 本来からの距離)`,
      slots: table.map((s, i) => ({
        value: s === null ? null : s.key,
        state: marks[i]?.state ?? (s === null ? "idle" : "settled"),
        note: marks[i]?.note ?? (s === null ? undefined : `d=${s.dib}`),
      })),
    },
  ];
  const keys = (active = -1, slot = -1, state: StateColorKey = "pivot"): HashKey[] =>
    all.map((k, i) => ({
      id: `k${i}`,
      key: i >= RH_KEYS.length ? `${k} ?` : String(k),
      state: keyState[i],
      note: keyNote[i],
      targets: i === active ? [{ row: "table", index: slot, state }] : undefined,
    }));

  const frames: HashFrame[] = [
    {
      description: `${RH_SIZE} スロットのハッシュ表(ハッシュ = 鍵 mod ${RH_SIZE}、衝突は線形探査で次のスロットへ)。本来の位置からの距離 d が大きい「貧しい」鍵が、d の小さい「裕福な」居住者から場所を奪い、奪われた鍵が先へ進む`,
      rows: rows(),
      keys: keys(),
      links: [],
      readout: [
        { label: "スロット数", value: String(RH_SIZE) },
        { label: "入れる鍵", value: RH_KEYS.join(", ") },
        { label: "規則", value: "居住者の d < 持ち込む鍵の d なら入れ替える" },
      ],
    },
  ];

  RH_KEYS.forEach((key, ki) => {
    let slot = rhHome(key);
    let carried = { key, dib: 0 };
    keyState[ki] = "pivot";
    const links: HashLink[] = [];
    frames.push({
      description: `鍵 ${key} を入れる。本来の位置はスロット ${slot}(${key} mod ${RH_SIZE})。距離 d=0 で探査を始める`,
      rows: rows({ [slot]: { state: "pivot", note: "本来" } }),
      keys: keys(ki, slot),
      links: [],
      readout: [
        { label: "本来の位置", value: String(slot) },
        { label: "d", value: "0" },
      ],
    });
    for (let guard = 0; guard < RH_SIZE * 2; guard++) {
      const cur = table[slot];
      const ci = keyIndex.get(carried.key)!;
      if (cur === null) {
        table[slot] = carried;
        keyState[ci] = "settled";
        keyNote[ci] = `スロット ${slot} d=${carried.dib}`;
        frames.push({
          description: `スロット ${slot} は空き → 鍵 ${carried.key} を距離 d=${carried.dib} で置く`,
          rows: rows({ [slot]: { state: "settled", note: `d=${carried.dib}` } }),
          keys: keys(ci, slot, "settled"),
          links: [...links],
          readout: [
            { label: "置いた鍵", value: `${carried.key}(d=${carried.dib})` },
            { label: "使ったスロット", value: `${table.filter((s) => s !== null).length} / ${RH_SIZE}` },
          ],
        });
        break;
      }
      if (cur.dib < carried.dib) {
        // 居住者のほうが裕福(本来の位置に近い)→ 場所を奪い、居住者を次へ押し出す
        const resident = cur;
        table[slot] = carried;
        const nextSlot = (slot + 1) % RH_SIZE;
        links.push({ from: { row: "table", index: slot }, to: { row: "table", index: nextSlot }, state: "swapping", label: String(links.length + 1) });
        const ri = keyIndex.get(resident.key)!;
        keyState[ci] = "settled";
        keyNote[ci] = `スロット ${slot} d=${carried.dib}`;
        keyState[ri] = "swapping";
        keyNote[ri] = `追い出された d=${resident.dib + 1}`;
        frames.push({
          description: `スロット ${slot} の鍵 ${resident.key}(d=${resident.dib})は、鍵 ${carried.key}(d=${carried.dib})より本来の位置に近い(裕福) → 場所を奪い、鍵 ${resident.key} を次のスロット ${nextSlot} へ押し出す`,
          rows: rows({ [slot]: { state: "swapping", note: `d=${carried.dib}` } }),
          keys: keys(ri, nextSlot, "swapping"),
          links: [...links],
          readout: [
            { label: "奪った鍵", value: `${carried.key}(d=${carried.dib})` },
            { label: "押し出された鍵", value: `${resident.key}(d=${resident.dib} → ${resident.dib + 1})` },
          ],
        });
        carried = { key: resident.key, dib: resident.dib + 1 };
      } else {
        frames.push({
          description: `スロット ${slot} の鍵 ${cur.key}(d=${cur.dib})は、鍵 ${carried.key}(d=${carried.dib})以上に遠い → 奪えないので次のスロットへ(d を 1 増やす)`,
          rows: rows({ [slot]: { state: "comparing", note: `d=${cur.dib}` } }),
          keys: keys(ci, slot, "comparing"),
          links: [...links],
          readout: [
            { label: "居住者", value: `${cur.key}(d=${cur.dib})` },
            { label: "持ち込む鍵", value: `${carried.key}(d=${carried.dib})` },
          ],
        });
        carried = { key: carried.key, dib: carried.dib + 1 };
      }
      slot = (slot + 1) % RH_SIZE;
    }
  });

  const maxD = Math.max(...table.map((s) => s?.dib ?? 0));
  frames.push({
    description: `${RH_KEYS.length} 個を入れ終えた。最も遠い鍵でも本来の位置から d=${maxD}。距離のばらつきが小さく保たれるので、あとの検索を早く打ち切れる`,
    rows: rows(),
    keys: keys(),
    links: [],
    readout: [
      { label: "最大の距離", value: String(maxD) },
      { label: "距離の合計", value: String(table.reduce((s, x) => s + (x?.dib ?? 0), 0)) },
    ],
  });

  const lookups: RobinHoodRun["lookups"] = [];
  RH_LOOKUPS.forEach((key, qi) => {
    const ki = RH_KEYS.length + qi;
    keyState[ki] = "pivot";
    let slot = rhHome(key);
    frames.push({
      description: `鍵 ${key} を探す。本来の位置スロット ${slot} から、距離 t=0, 1, 2 … と見ていく。居住者の d が t より小さいスロットに着いたら、${key} はここまでの道のりにいない(いたら場所を奪っていたはず)ので打ち切る`,
      rows: rows({ [slot]: { state: "pivot", note: "t=0" } }),
      keys: keys(ki, slot),
      links: [],
      readout: [
        { label: "本来の位置", value: String(slot) },
        { label: "打ち切り", value: "居住者の d < t、または空き" },
      ],
    });
    let probes = 0;
    for (let t = 0; t < RH_SIZE; t++) {
      probes++;
      const cur = table[slot];
      if (cur !== null && cur.key === key) {
        lookups.push({ key, probes, found: true, stoppedEarly: false });
        keyState[ki] = "settled";
        keyNote[ki] = `${probes} 回で発見`;
        frames.push({
          description: `t=${t}: スロット ${slot} の鍵が ${key} → 見つかった(見たスロット ${probes} 個)`,
          rows: rows({ [slot]: { state: "settled", note: "発見" } }),
          keys: keys(ki, slot, "settled"),
          links: [],
          readout: [
            { label: "見たスロット", value: String(probes) },
            { label: "結果", value: "あり" },
          ],
        });
        break;
      }
      if (cur === null || cur.dib < t) {
        lookups.push({ key, probes, found: false, stoppedEarly: true });
        keyState[ki] = "swapping";
        keyNote[ki] = `${probes} 回で打ち切り`;
        frames.push({
          description:
            cur === null
              ? `t=${t}: スロット ${slot} は空き → 見つからない`
              : `t=${t}: スロット ${slot} の鍵 ${cur.key} は d=${cur.dib} で、いまの t=${t} より小さい。${key} がここまでの道のりにいたなら、この鍵に場所を奪われていたはず → 見つからないと判定して打ち切る(見たスロット ${probes} 個)`,
          rows: rows({ [slot]: { state: "swapping", note: cur === null ? "空き" : `d=${cur.dib}` } }),
          keys: keys(ki, slot, "swapping"),
          links: [],
          readout: [
            { label: "見たスロット", value: String(probes) },
            { label: "結果", value: "なし(早く打ち切った)" },
            { label: "打ち切りがなければ", value: `${nextEmptyDistance(table, rhHome(key)) + 1} 個(空きまで)` },
          ],
        });
        break;
      }
      frames.push({
        description: `t=${t}: スロット ${slot} の鍵 ${cur.key}(d=${cur.dib})は ${key} ではなく、d=${cur.dib} ≧ t=${t} なので打ち切らず次へ`,
        rows: rows({ [slot]: { state: "comparing", note: `d=${cur.dib}` } }),
        keys: keys(ki, slot, "comparing"),
        links: [],
        readout: [
          { label: "居住者", value: `${cur.key}(d=${cur.dib})` },
          { label: "t", value: String(t) },
        ],
      });
      slot = (slot + 1) % RH_SIZE;
    }
  });

  const miss = lookups.find((l) => !l.found);
  frames.push({
    description: `終了。表にある鍵は d 以内の探査で見つかり、表にない鍵 ${RH_LOOKUPS[1]} は ${miss?.probes ?? "?"} 個見ただけで打ち切れた(普通の線形探査なら空きスロットまで ${nextEmptyDistance(table, rhHome(RH_LOOKUPS[1])) + 1} 個見る)`,
    rows: rows(),
    keys: keys(),
    links: [],
    readout: lookups.map((l) => ({ label: `鍵 ${l.key}`, value: `${l.found ? "あり" : "なし"}・見たスロット ${l.probes}` })),
  });
  return { frames, table, lookups };
}

/** home から数えて、最初の空きスロットまでの距離(普通の線形探査で、存在しない鍵を探したときに見るスロットの数 − 1)。 */
export function nextEmptyDistance(table: readonly RhSlot[], home: number): number {
  for (let t = 0; t < table.length; t++) if (table[(home + t) % table.length] === null) return t;
  return table.length;
}

export const robinHoodSteps = (): HashFrame[] => robinHoodRun().frames;

// ---------------------------------------------------------------------------

export const TABLE_HASH: Record<string, () => HashFrame[]> = {
  "cuckoo-filter": cuckooFilterSteps,
  "robin-hood-hashing": robinHoodSteps,
};

export const TABLE_HASH_META: Record<string, HashMeta> = {
  "cuckoo-filter": {
    chips: [`${CF_BUCKETS} バケット × ${CF_SLOTS} スロット`, "4 ビットの指紋(1〜15)", "i2 = i1 XOR hash(指紋)", `追い出しの上限 ${CF_MAX_KICKS} 回`, `シード ${CF_SEED}`],
    keysTitle: "要素",
    legend: [
      { key: "pivot", label: "入れる要素の候補 i1" },
      { key: "comparing", label: "候補 i2・調べているバケット" },
      { key: "swapping", label: "追い出された指紋・「なし」の問い合わせ" },
      { key: "settled", label: "置いた指紋・一致した指紋" },
    ],
  },
  "robin-hood-hashing": {
    chips: [`${RH_SIZE} スロット`, `ハッシュ = 鍵 mod ${RH_SIZE}`, "線形探査", "居住者の d < 持ち込む d なら奪う", `鍵 ${RH_KEYS.length} 個・検索 ${RH_LOOKUPS.length} 回`],
    keysTitle: "鍵・検索",
    legend: [
      { key: "pivot", label: "本来の位置・いま扱う鍵" },
      { key: "comparing", label: "奪えなかった(居住者の d ≧ 持ち込む d)" },
      { key: "swapping", label: "場所を奪った・押し出された鍵・打ち切り" },
      { key: "settled", label: "置いた鍵・発見" },
    ],
  },
};
