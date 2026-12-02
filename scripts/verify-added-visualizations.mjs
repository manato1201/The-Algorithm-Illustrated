// 「アルゴリズム追加50件」(2026-11)で足した可視化の検証。verify-visualizations.mjs から呼ばれる。
// どのチェックも、可視化コードそのものを信頼せず、このファイルで独立に書いた参照計算
// (総当たり・定義式・別実装)と最終フレーム・途中フレームを突き合わせる。

import * as BAR from "../src/lib/bar-visualizers.ts";
import * as VK from "../src/lib/visual-kind.ts";
import * as STR from "../src/lib/structure-visualizers.ts";
import { GRAPH_VISUALIZERS, GRAPH_DATASETS } from "../src/lib/graph-visualizers.ts";
import * as GX from "../src/lib/graph-extra-visualizers.ts";
import { STRING_VISUALIZERS } from "../src/lib/string-visualizers.ts";
import * as SX from "../src/lib/string-extra-visualizers.ts";
import { GEOMETRY_VISUALIZERS, GEOMETRY_DATASETS } from "../src/lib/geometry-visualizers.ts";
import * as GEX from "../src/lib/geometry-extra-visualizers.ts";
import * as EST from "../src/lib/estimate-visualizers.ts";
import { SIGNAL_VISUALIZERS, SIGNAL_META } from "../src/lib/signal-visualizers.ts";
import * as SGX from "../src/lib/signal-extra-visualizers.ts";

const sorted = (a) => [...a].sort((x, y) => x - y);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function runAddedChecks({ check, section, checkWellFormed }) {
  // =========================================================================
  section("追加分(構造): バイトニックソート");
  // =========================================================================
  {
    const group = BAR.BAR_GROUPS.structure;
    const ids = ["bitonic-sort"];
    check("追加(構造): 棒グラフのグループ structure に登録され、種類は search", ids.every((id) => id in group && BAR.barGroupOf(id) === "structure" && VK.visualKindOf(id) === "search"));
    for (const id of ids) checkWellFormed(id, group[id]());

    // ---- バイトニックソート ----
    {
      const frames = group["bitonic-sort"]();
      const input = STR.BITONIC_INPUT;
      const n = input.length;
      // 比較交換の組と向きを、定義から独立に作る
      const comparators = [];
      for (let k = 2; k <= n; k *= 2) {
        for (let j = k / 2; j >= 1; j /= 2) {
          for (let i = 0; i < n; i++) {
            const l = i ^ j;
            if (l > i) comparators.push({ i, l, asc: (i & k) === 0 });
          }
        }
      }
      const apply = (arr, c) => {
        const out = [...arr];
        if (c.asc ? out[c.i] > out[c.l] : out[c.i] < out[c.l]) [out[c.i], out[c.l]] = [out[c.l], out[c.i]];
        return out;
      };
      check("bitonic-sort: 比較交換の数が 段数×n/2、フレーム数が 1+比較数+1", comparators.length === (STR.bitonicStageCount(n) * n) / 2 && frames.length === comparators.length + 2);
      let replay = [...input];
      let ok = true;
      comparators.forEach((c, idx) => {
        replay = apply(replay, c);
        const f = frames[idx + 1];
        const keys = Object.keys(f.highlight).map(Number).sort((a, b) => a - b);
        if (!same(keys, [c.i, c.l]) || !same(f.array, replay)) ok = false;
      });
      check("bitonic-sort: 各フレームが、独立に作った比較交換の列(組・向き)を順に適用した配列と一致", ok);
      check("bitonic-sort: 最終の配列が昇順で、全要素が確定", same(frames.at(-1).array, sorted(input)) && Object.keys(frames.at(-1).highlight).length === n);
      // 0-1原理: 全ての0/1入力を整列できるネットワークは、全ての入力を整列できる
      let all01 = true;
      for (let bits = 0; bits < 1 << n; bits++) {
        let arr = Array.from({ length: n }, (_, b) => (bits >> b) & 1);
        for (const c of comparators) arr = apply(arr, c);
        if (!same(arr, sorted(arr))) all01 = false;
      }
      check(`bitonic-sort: 比較ネットワークが、${1 << n}通りの0/1入力をすべて整列する(0-1原理)`, all01);
    }

  }

  // =========================================================================
  section("追加分(グラフ): コサラジュ法・ブロン・ケルボッシュ法");
  // =========================================================================
  {
    for (const id of ["kosaraju-scc", "bron-kerbosch"]) {
      const frames = GRAPH_VISUALIZERS[id]();
      const dataset = GRAPH_DATASETS[id];
      checkWellFormed(id, frames);
      check(`${id}: データセットが登録され、種類は graph`, dataset !== undefined && VK.visualKindOf(id) === "graph");
      const nodeIds = new Set(dataset.nodes.map((n) => n.id));
      const edgeIds = new Set(dataset.edges.map((e) => e.id));
      check(`${id}: フレームが参照する頂点・辺が全てデータセットにある`, frames.every((f) => Object.keys(f.nodeStates).every((k) => nodeIds.has(k)) && Object.keys(f.edgeStates).every((k) => edgeIds.has(k))));
      check(`${id}: 2回生成しても同一(決定的)`, same(GRAPH_VISUALIZERS[id](), frames));
    }
    // ---- コサラジュ法: 相互到達可能性(推移閉包)から強連結成分を求めて比べる ----
    {
      const nodes = GX.KOSARAJU_NODES.map((n) => n.id);
      const idx = new Map(nodes.map((id, i) => [id, i]));
      const reach = nodes.map((_, i) => nodes.map((_, j) => i === j));
      for (const e of GX.KOSARAJU_EDGES) reach[idx.get(e.from)][idx.get(e.to)] = true;
      for (let k = 0; k < nodes.length; k++) for (let i = 0; i < nodes.length; i++) for (let j = 0; j < nodes.length; j++) if (reach[i][k] && reach[k][j]) reach[i][j] = true;
      const expected = new Map();
      nodes.forEach((v, i) => {
        const comp = nodes.filter((_, j) => reach[i][j] && reach[j][i]).join(",");
        expected.set(comp, true);
      });
      const frames = GRAPH_VISUALIZERS["kosaraju-scc"]();
      const last = frames.at(-1);
      const found = [...last.description.matchAll(/\{([A-Z,]+)\}/g)].map((m) => m[1]);
      check(`kosaraju-scc: 最終の強連結成分(${found.join(" ")})が、相互到達可能性から求めた成分と一致`, same(found.sort(), [...expected.keys()].sort()), found.join(" "));
      check("kosaraju-scc: 全頂点が確定", Object.values(last.nodeStates).every((s) => s === "settled"));
      // 見つかった順は、成分間の辺の向き(上流→下流)に沿う
      const order = [...last.description.matchAll(/\{([A-Z,]+)\}/g)].map((m) => m[1].split(","));
      const compOf = new Map();
      order.forEach((c, i) => c.forEach((v) => compOf.set(v, i)));
      check("kosaraju-scc: 成分の見つかった順が、成分間の辺の向き(上流から下流)に沿っている", GX.KOSARAJU_EDGES.every((e) => compOf.get(e.from) <= compOf.get(e.to)));
      check("kosaraju-scc: 1回目の終了順の記述が、全頂点を1回ずつ含む", (() => {
        const done = frames.filter((f) => f.description.includes("探索が終わった")).length;
        return done === nodes.length;
      })());
    }
    // ---- ブロン・ケルボッシュ法: 全部分集合を調べる総当たり ----
    {
      const ids = GX.CLIQUE_NODES.map((n) => n.id);
      const edge = new Set(GX.CLIQUE_EDGES.flatMap((e) => [`${e.from}${e.to}`, `${e.to}${e.from}`]));
      const isClique = (set) => set.every((u) => set.every((v) => u === v || edge.has(`${u}${v}`)));
      const cliques = [];
      for (let m = 1; m < 1 << ids.length; m++) {
        const set = ids.filter((_, i) => (m >> i) & 1);
        if (isClique(set)) cliques.push(set);
      }
      const maximal = cliques.filter((c) => !cliques.some((d) => d.length > c.length && c.every((v) => d.includes(v)))).map((c) => c.join(",")).sort();
      const frames = GRAPH_VISUALIZERS["bron-kerbosch"]();
      const reported = frames.flatMap((f) => [...f.description.matchAll(/→ \{([A-Z,]+)\} は極大クリーク/g)].map((m) => m[1])).sort();
      check(`bron-kerbosch: 報告された極大クリーク(${reported.join(" ")})が、全部分集合の総当たりで求めた極大クリークと一致(重複なし)`, same(reported, maximal), `${reported} vs ${maximal}`);
      check("bron-kerbosch: ピボットを選ぶフレームがある", frames.some((f) => f.description.includes("ピボット")));
    }
  }

  // =========================================================================
  section("追加分(文字列): ホースプール法・デュヴァル法");
  // =========================================================================
  {
    for (const id of ["boyer-moore-horspool", "duval-lyndon-factorization"]) {
      const frames = STRING_VISUALIZERS[id]();
      checkWellFormed(id, frames);
      check(`${id}: 種類は string・決定的・文字の添字が範囲内`, VK.visualKindOf(id) === "string" && same(STRING_VISUALIZERS[id](), frames) && frames.every((f) => Object.keys(f.textHighlight).every((k) => Number(k) < f.text.length) && Object.keys(f.patternHighlight).every((k) => Number(k) < Math.max(f.pattern.length, 1))));
    }
    // ---- ホースプール ----
    {
      const frames = STRING_VISUALIZERS["boyer-moore-horspool"]();
      const text = SX.HORSPOOL_TEXT;
      const pat = SX.HORSPOOL_PATTERN;
      const naive = [];
      for (let s = 0; s + pat.length <= text.length; s++) if (text.startsWith(pat, s)) naive.push(s);
      const matchedStarts = frames.filter((f) => Object.values(f.textHighlight).filter((v) => v === "matched").length === pat.length).map((f) => f.patternOffset);
      check(`horspool: 一致の報告位置(${matchedStarts})が、素朴な全探索(${naive})と一致`, same(matchedStarts, naive));
      // ずらし幅: 窓の末尾の文字が、パターン末尾を除く部分に最後に現れる位置から末尾までの距離(無ければ m)
      const shiftOf = (c) => {
        const k = pat.slice(0, -1).lastIndexOf(c);
        return k < 0 ? pat.length : pat.length - 1 - k;
      };
      const offsets = [...new Set(frames.slice(1, -1).map((f) => f.patternOffset))];
      check("horspool: 隣り合う窓の位置の差が、窓の末尾の文字から決まるずらし幅に一致", offsets.every((s, i) => i === offsets.length - 1 || offsets[i + 1] - s === shiftOf(text[s + pat.length - 1])), String(offsets));
      check(`horspool: 窓の数(${offsets.length})が全位置(${text.length - pat.length + 1})より少ない(スキップが効いている)`, offsets.length < text.length - pat.length + 1);
    }
    // ---- デュヴァル ----
    {
      const frames = STRING_VISUALIZERS["duval-lyndon-factorization"]();
      const s = SX.DUVAL_INPUT;
      const out = frames.at(-1).pattern.split("|");
      // 定義による別実装: 最長のリンドン語の接頭辞を繰り返し切り出す
      const isLyndon = (w) => w.length > 0 && Array.from({ length: w.length - 1 }, (_, i) => w.slice(i + 1)).every((suf) => suf > w);
      const byDefinition = [];
      for (let rest = s; rest.length > 0; ) {
        let len = rest.length;
        while (!isLyndon(rest.slice(0, len))) len--;
        byDefinition.push(rest.slice(0, len));
        rest = rest.slice(len);
      }
      check(`duval: 出力の因子(${out.join("|")})が、定義(最長のリンドン語の接頭辞を切り出す)による分解(${byDefinition.join("|")})と一致`, same(out, byDefinition));
      check("duval: 因子をつなぐと入力に一致し、各因子はリンドン語で、辞書順で弱い降順", out.join("") === s && out.every(isLyndon) && out.every((f, i) => i === 0 || out[i - 1] >= f));
      check("duval: ライブラリの分解(duvalFactors)も同じ結果", same(SX.duvalFactors(s), byDefinition));
      let totalOk = true;
      for (const t of ["banana", "abababc", "aaaa", "zyx", "abcabcabc", "bab", "a", "abaabaaabaababaaab"]) {
        const ref = [];
        for (let rest = t; rest.length > 0; ) {
          let len = rest.length;
          while (!isLyndon(rest.slice(0, len))) len--;
          ref.push(rest.slice(0, len));
          rest = rest.slice(len);
        }
        if (!same(SX.duvalFactors(t), ref)) totalOk = false;
      }
      check("duval: 8通りの別の文字列でも、デュヴァル法の分解が定義による分解と一致", totalOk);
    }
  }

  // =========================================================================
  section("追加分(2): ラマー・ダグラス・ポイカー法");
  // =========================================================================
  {
    // ---- ラマー・ダグラス・ポイカー ----
    {
      const id = "ramer-douglas-peucker";
      const frames = GEOMETRY_VISUALIZERS[id]();
      checkWellFormed(id, frames);
      check(`${id}: データセットが登録され、種類は geometry`, GEOMETRY_DATASETS[id] !== undefined && VK.visualKindOf(id) === "geometry");
      const pts = GEX.RDP_POINTS;
      const eps = GEX.RDP_EPSILON;
      // 独立実装: 明示的なスタックで、弦から最も遠い点を調べる
      const dist = (p, a, b) => {
        const dx = b.x - a.x, dy = b.y - a.y;
        const len = Math.hypot(dx, dy);
        return len === 0 ? Math.hypot(p.x - a.x, p.y - a.y) : Math.abs(dy * (p.x - a.x) - dx * (p.y - a.y)) / len;
      };
      const keep = new Set([0, pts.length - 1]);
      const stack = [[0, pts.length - 1]];
      while (stack.length) {
        const [lo, hi] = stack.pop();
        let far = -1, dm = -1;
        for (let i = lo + 1; i < hi; i++) {
          const d = dist(pts[i], pts[lo], pts[hi]);
          if (d > dm) { dm = d; far = i; }
        }
        if (far >= 0 && dm > eps) {
          keep.add(far);
          stack.push([lo, far], [far, hi]);
        }
      }
      const last = frames.at(-1);
      const hull = pts.map((p, i) => i).filter((i) => last.pointStates[pts[i].id] === "hull");
      check(`${id}: 残った点(${hull.join(",")})が、独立実装(明示的スタック)の結果(${[...keep].sort((a, b) => a - b).join(",")})と一致`, same(hull, [...keep].sort((a, b) => a - b)));
      const keptSorted = [...keep].sort((a, b) => a - b);
      check(`${id}: 除外した点がすべて、両隣の残った点を結ぶ弦から ε 以内`, pts.every((p, i) => {
        if (keep.has(i)) return true;
        const lo = Math.max(...keptSorted.filter((k) => k < i));
        const hi = Math.min(...keptSorted.filter((k) => k > i));
        return dist(p, pts[lo], pts[hi]) <= eps;
      }));
      check(`${id}: 残した内部の点は、そこで二分した弦から ε を超えている(必要な点だけを残している)`, keptSorted.slice(1, -1).every((i) => {
        // その点を除いたとき、両隣の残った点を結ぶ弦からの距離が ε を超える、とは限らないため、再帰で選ばれた時点の弦を再現して確かめる
        let lo = 0, hi = pts.length - 1;
        for (;;) {
          let far = -1, dm = -1;
          for (let k = lo + 1; k < hi; k++) { const d = dist(pts[k], pts[lo], pts[hi]); if (d > dm) { dm = d; far = k; } }
          if (far === i) return dm > eps;
          if (far < 0) return false;
          if (i < far) hi = far; else lo = far;
        }
      }));
      check(`${id}: 最終フレームの確定線分(final)が、残した点を順につないだものと一致`, (() => {
        const finals = last.segments.filter((s) => s.state === "final").map((s) => `${s.from}-${s.to}`).sort();
        const expectedSegs = keptSorted.slice(1).map((k, i) => `P${keptSorted[i]}-P${k}`).sort();
        return same(finals, expectedSegs);
      })());
    }
  }


  // =========================================================================
  section("追加分(3): スプレイグ・グランディ");
  // =========================================================================
  {
    const est = BAR.BAR_GROUPS.estimate;
    for (const id of ["sprague-grundy-nim"]) {
      checkWellFormed(id, est[id]());
      check(`${id}: 棒グラフのグループ estimate に登録され、種類は search`, BAR.barGroupOf(id) === "estimate" && VK.visualKindOf(id) === "search");
    }
    // ---- スプレイグ・グランディ ----
    {
      const frames = est["sprague-grundy-nim"]();
      const moves = EST.GRUNDY_MOVES;
      const N = EST.GRUNDY_MAX;
      // 全探索で勝敗を求める(手番の者が動けなければ負け)
      const wins = [];
      for (let n = 0; n <= N; n++) wins[n] = moves.some((m) => n >= m && !wins[n - m]);
      // 別実装のGrundy数: 到達先の値を配列に集めて最小の欠けている数を探す
      const g = [];
      for (let n = 0; n <= N; n++) {
        const reach = moves.filter((m) => n >= m).map((m) => g[n - m]);
        let v = 0;
        while (reach.includes(v)) v++;
        g[n] = v;
      }
      const last = frames.at(-1);
      check(`sprague-grundy-nim: 最終の棒が、別実装のGrundy数(${g.join(",")})と一致`, same(last.array, g), String(last.array));
      check("sprague-grundy-nim: g(n)=0 ⇔ 手番の者が負け(全探索の勝敗と一致)", g.every((v, n) => (v === 0) === !wins[n]));
      check("sprague-grundy-nim: 周期7で繰り返す(g(n)=g(n+7))", g.every((v, n) => n + 7 > N || g[n + 7] === v));
      // 2つの山の和: Grundy数のXORが0 ⇔ 全探索で負け
      const M = 14;
      const sumWins = Array.from({ length: M + 1 }, () => Array(M + 1).fill(false));
      for (let a = 0; a <= M; a++) for (let b = 0; b <= M; b++) {
        let win = false;
        for (const m of moves) {
          if (a >= m && !sumWins[a - m][b]) win = true;
          if (b >= m && !sumWins[a][b - m]) win = true;
        }
        sumWins[a][b] = win;
      }
      check(`sprague-grundy-nim: 2つの山(0〜${M}個ずつ)の和で、XORが0 ⇔ 手番の者が負け(全探索と一致)`, g.slice(0, M + 1).every((ga, a) => g.slice(0, M + 1).every((gb, b) => ((ga ^ gb) === 0) === !sumWins[a][b])));
      check("sprague-grundy-nim: n=1..20 を1フレームずつ(1+1+20+1)・各フレームで計算済みの棒は変わらない", frames.length === N + 3 && frames.slice(1).every((f, i) => i === 0 || f.array.slice(0, i).every((v, k) => v === frames[i].array[k]) ));
    }
  }


  // =========================================================================
  section("追加分(4): Soundex・メディアンフィルタ");
  // =========================================================================
  {
    // ---- Soundex ----
    {
      const id = "soundex-phonetic-encoding";
      const frames = STRING_VISUALIZERS[id]();
      checkWellFormed(id, frames);
      check(`${id}: 種類は string・決定的`, VK.visualKindOf(id) === "string" && same(STRING_VISUALIZERS[id](), frames));
      // 別の導出: H・W を取り除く → 数字に写す → 連続する同じ値を1つにする → 先頭の数字・母音の印を除く
      const digitOf = (ch) => ({ B: 1, F: 1, P: 1, V: 1, C: 2, G: 2, J: 2, K: 2, Q: 2, S: 2, X: 2, Z: 2, D: 3, T: 3, L: 4, M: 5, N: 5, R: 6 })[ch] ?? 0;
      const reference = (name) => {
        const up = name.toUpperCase();
        const rest = [...up.slice(1)].filter((c) => c !== "H" && c !== "W");
        const seq = [up[0], ...rest].map(digitOf);
        const collapsed = seq.filter((v, i) => i === 0 || v !== seq[i - 1]);
        const digits = collapsed.slice(1).filter((v) => v !== 0);
        return (up[0] + digits.join("") + "000").slice(0, 4);
      };
      // 公開されている代表的な値(独立した既知の答え)
      const known = { Robert: "R163", Rupert: "R163", Rubin: "R150", Ashcraft: "A261", Tymczak: "T522", Pfister: "P236", Honeyman: "H555", Washington: "W252", Lee: "L000", Gutierrez: "G362", Jackson: "J250" };
      check("soundex: 代表的な11個の名前で、公開されている既知の符号と一致", Object.entries(known).every(([name, code]) => SX.soundexCode(name) === code), JSON.stringify(Object.entries(known).filter(([n, c]) => SX.soundexCode(n) !== c)));
      const names = ["Smith", "Smythe", "Schmidt", "Lloyd", "Pfeiffer", "Wright", "Whitney", "Kuhn", "Cooper", "Ng", "Oxford", "Burroughs", "Vanderbilt"];
      check("soundex: 別の導出(H・W除去→数字化→連続の併合)と、13個の名前で一致", names.every((nm) => SX.soundexCode(nm) === reference(nm)), names.filter((nm) => SX.soundexCode(nm) !== reference(nm)).join(","));
      check(`soundex: 最終フレームの符号(${frames.at(-1).pattern})が、可視化の名前(${SX.SOUNDEX_NAME})の符号と一致`, frames.at(-1).pattern === SX.soundexCode(SX.SOUNDEX_NAME) && frames.at(-1).pattern === reference(SX.SOUNDEX_NAME));
      check("soundex: フレーム数が 1+文字数+1(先頭の文字と、続く文字ごとに1つ、最後の整形)", frames.length === 1 + SX.SOUNDEX_NAME.length + 1);
      check("soundex: 符号が追加される文字はすべて「matched」で印が付く", frames.slice(1, -1).every((f, i) => i === 0 || f.pattern.length === frames[i].pattern.length || Object.keys(f.textHighlight).every((k) => f.textHighlight[k] === "matched")));
    }
    // ---- メディアンフィルタ ----
    {
      const id = "median-filter";
      const frames = SIGNAL_VISUALIZERS[id]();
      checkWellFormed(id, frames);
      check(`${id}: SIGNAL_METAのチップがあり、種類は signal`, (SIGNAL_META[id]?.chips.length ?? 0) > 0 && VK.visualKindOf(id) === "signal");
      const input = SGX.medianInput();
      const N = input.length;
      const median = input.map((_, k) => {
        const w = [];
        for (let t = -2; t <= 2; t++) w.push(input[Math.min(Math.max(k + t, 0), N - 1)]);
        return w.sort((a, c) => a - c)[2];
      });
      const mean = input.map((_, k) => {
        let s = 0;
        for (let t = -2; t <= 2; t++) s += input[Math.min(Math.max(k + t, 0), N - 1)];
        return s / 5;
      });
      const last = frames.at(-1);
      const panel = (fr, pid) => fr.panels.find((p) => p.id === pid).values;
      check("median-filter: 最終フレームのメディアンのパネルが、窓を並べ替える総当たりの中央値と一致", same(panel(last, "median"), median));
      check("median-filter: 最終フレームの移動平均のパネルが、窓の合計を窓幅で割った値と一致", panel(last, "mean").every((v, k) => Math.abs(v - mean[k]) < 1e-12));
      const clean = input.map((v, k) => v - (SGX.MEDIAN_SPIKES[k] ?? 0));
      check("median-filter: 外れ値は窓の半分未満なので、メディアンは外れ値の無い元の階段と完全に一致する(階段の角も保たれる)", same(median, clean));
      check("median-filter: 移動平均は元の階段から 1 以上ずれる点がある(外れ値が広がる)", mean.some((v, k) => Math.abs(v - clean[k]) >= 1));
      check("median-filter: 時刻ごとに1フレームずつ進む(フレーム数 N+2)", frames.length === N + 2);
    }
  }


  // =========================================================================
  section("追加分(5): UCB1・α-β・ゲルツェル・FM合成");
  // =========================================================================
  {
    const est = BAR.BAR_GROUPS.estimate;
    for (const id of ["ucb1-bandit"]) {
      checkWellFormed(id, est[id]());
      check(`${id}: 棒グラフのグループ estimate に登録され、種類は search`, BAR.barGroupOf(id) === "estimate" && VK.visualKindOf(id) === "search");
    }

    // ---- UCB1 ----
    {
      const { frames, history } = EST.ucb1Run();
      const k = EST.BANDIT_PROBS.length;
      const counts = Array(k).fill(0);
      const sums = Array(k).fill(0);
      let ok = true;
      let barsOk = true;
      history.forEach(({ arm, reward }, idx) => {
        const t = idx + 1;
        if (t <= k) {
          if (arm !== t - 1) ok = false;
        } else {
          const scores = sums.map((s, i) => s / counts[i] + Math.sqrt((2 * Math.log(t)) / counts[i]));
          if (arm !== scores.indexOf(Math.max(...scores))) ok = false;
          if (!scores.every((v, i) => Math.abs(v - frames[t].array[i]) < 1e-12)) barsOk = false;
        }
        counts[arm]++;
        sums[arm] += reward;
      });
      check("ucb1-bandit: 全ラウンドの選択が、履歴から再計算した「平均 + √(2 ln n / 回数)」の最大の腕と一致(最初の3回は1腕ずつ)", ok);
      check("ucb1-bandit: 各フレームの棒が、その時点の履歴から再計算したUCBスコアと一致", barsOk);
      check("ucb1-bandit: 報酬は0か1、引いた回数の合計がラウンド数", history.every((h) => h.reward === 0 || h.reward === 1) && counts.reduce((a, b) => a + b, 0) === EST.BANDIT_ROUNDS);
      check(`ucb1-bandit: 最も当たりやすい腕(確率0.7)が最も多く引かれ、全部の腕が2回以上は引かれている(${counts})`, counts.indexOf(Math.max(...counts)) === EST.BANDIT_PROBS.indexOf(Math.max(...EST.BANDIT_PROBS)) && counts.every((c) => c >= 2));
      const last = frames.at(-1);
      check("ucb1-bandit: 最終の棒が、履歴から求めた各腕の平均報酬", last.array.every((v, i) => Math.abs(v - sums[i] / counts[i]) < 1e-12));
    }
    // ---- 信号: α-βフィルタ・ゲルツェル・FM合成 ----
    for (const id of ["alpha-beta-filter", "goertzel-algorithm", "fm-synthesis"]) {
      checkWellFormed(id, SIGNAL_VISUALIZERS[id]());
      check(`${id}: SIGNAL_METAのチップがあり、種類は signal`, (SIGNAL_META[id]?.chips.length ?? 0) > 0 && VK.visualKindOf(id) === "signal");
    }
    const panelOf = (fr, pid) => fr.panels.find((p) => p.id === pid).values;
    {
      const frames = SIGNAL_VISUALIZERS["alpha-beta-filter"]();
      const last = frames.at(-1);
      const z = panelOf(last, "z");
      const { alpha, beta, dt, velocity } = SGX.ALPHA_BETA;
      // 別実装: 測定列だけから、定義どおりにフィルタを回し直す
      let x = 0, v = 0;
      const xs = [], vs = [];
      for (const m of z) {
        const pred = x + v * dt;
        const r = m - pred;
        x = pred + alpha * r;
        v += (beta / dt) * r;
        xs.push(x);
        vs.push(v);
      }
      check("alpha-beta-filter: 最終フレームの位置・速度のパネルが、測定列から定義どおりに再計算した推定と一致", xs.every((e, i) => Math.abs(e - panelOf(last, "x")[i]) < 1e-9) && vs.every((e, i) => Math.abs(e - panelOf(last, "v")[i]) < 1e-9));
      const rms = (arr) => Math.sqrt(arr.slice(10).reduce((s, a, i) => s + (a - velocity * (i + 10) * dt) ** 2, 0) / (arr.length - 10));
      check("alpha-beta-filter: 10ステップ以降の位置の誤差(RMS)が、測定値そのものの誤差より小さい", rms(xs) < rms(z), `${rms(xs).toFixed(2)} vs ${rms(z).toFixed(2)}`);
      check("alpha-beta-filter: 最後の速度の推定が真の速度に 0.5 以内", Math.abs(vs.at(-1) - velocity) < 0.5, String(vs.at(-1)));
      check("alpha-beta-filter: 時刻ごとに1フレームずつ進む(ステップ数+2)", frames.length === SGX.ALPHA_BETA.steps + 2);
    }
    {
      const frames = SIGNAL_VISUALIZERS["goertzel-algorithm"]();
      const last = frames.at(-1);
      const { fs, n } = SGX.GOERTZEL;
      const freqs = SGX.GOERTZEL_FREQS;
      const input = panelOf(last, "x");
      // 別実装: DFTの1ビンを三角関数の和で直接計算した、パワー
      const dftPower = (freq) => {
        const k = (freq * n) / fs;
        let re = 0, im = 0;
        input.forEach((xv, i) => {
          re += xv * Math.cos((2 * Math.PI * k * i) / n);
          im -= xv * Math.sin((2 * Math.PI * k * i) / n);
        });
        return re * re + im * im;
      };
      const finalPower = panelOf(last, "power");
      check("goertzel-algorithm: 最終フレームの8つのパワーが、DFTの1ビンを直接計算した値と相対誤差 1e-9 以内で一致", freqs.every((f, i) => Math.abs(finalPower[i] - dftPower(f)) <= 1e-9 * Math.max(1, dftPower(f))));
      const rowBest = finalPower.slice(0, 4).indexOf(Math.max(...finalPower.slice(0, 4)));
      const colBest = finalPower.slice(4).indexOf(Math.max(...finalPower.slice(4)));
      check("goertzel-algorithm: パワーが最大の行・列から、DTMFのキー「5」と判定される", SGX.GOERTZEL.keys[rowBest][colBest] === "5");
      const others = finalPower.filter((_, i) => i !== 1 && i !== 5);
      check("goertzel-algorithm: 鳴っていない6つの周波数のパワーが、鳴っている2つの 1/10 未満", others.every((p) => p < Math.min(finalPower[1], finalPower[5]) / 10));
      check("goertzel-algorithm: 入力が 770Hz+1336Hz の合成音そのもの", input.every((xv, i) => Math.abs(xv - (Math.sin((2 * Math.PI * 770 * i) / fs) + Math.sin((2 * Math.PI * 1336 * i) / fs))) < 1e-12));
      // 漸化式の状態が、指定の式(x[n] + coeff·s[n−1] − s[n−2])を満たす
      const s770 = panelOf(last, "s770");
      const coeff = 2 * Math.cos((2 * Math.PI * 770) / fs);
      check("goertzel-algorithm: 770Hz の状態が漸化式 s[n] = x[n] + coeff·s[n−1] − s[n−2] を満たす(coeff = 2cos(2π·f/fs))", s770.every((s, i) => Math.abs(s - (input[i] + coeff * (i > 0 ? s770[i - 1] : 0) - (i > 1 ? s770[i - 2] : 0))) < 1e-9));
      check("goertzel-algorithm: 時刻ごとに1フレームずつ進む(サンプル数+2)", frames.length === n + 2);
    }
    {
      const frames = SIGNAL_VISUALIZERS["fm-synthesis"]();
      const last = frames.at(-1);
      const { fs, fc, fm, index, steps, spectrumN, sidebands } = SGX.FM;
      const y = panelOf(last, "y");
      check("fm-synthesis: 出力が sin(2π·fc·t + I·sin(2π·fm·t)) の定義式と一致", y.every((v, i) => Math.abs(v - Math.sin((2 * Math.PI * fc * i) / fs + index * Math.sin((2 * Math.PI * fm * i) / fs))) < 1e-12) && y.length === steps);
      // ベッセル関数(べき級数)の独立計算
      const fact = (m) => (m <= 1 ? 1 : m * fact(m - 1));
      const J = (order, x) => Array.from({ length: 30 }, (_, m) => (((-1) ** m) / (fact(m) * fact(m + order))) * (x / 2) ** (2 * m + order)).reduce((a, b) => a + b, 0);
      const spectrum = panelOf(last, "spectrum");
      // 低い側の端(fc−4fm=200Hz)には、負の周波数の側波帯(fc−6fm=−200Hz)の折り返しが J_6(2)≒0.001 だけ混ざるので、許容は 3e-3
      check("fm-synthesis: スペクトルの各側波帯 fc±n·fm の振幅が、ベッセル関数 |J_n(I)| と 3e-3 以内で一致(n=0..4、両側)", spectrum.every((a, i) => Math.abs(a - Math.abs(J(Math.abs(i - sidebands), index))) < 3e-3), spectrum.map((a) => a.toFixed(3)).join(","));
      check("fm-synthesis: 側波帯の振幅が中心について左右対称(折り返しの混入を除き 3e-3 以内)", spectrum.every((a, i) => Math.abs(a - spectrum[2 * sidebands - i]) < 3e-3));
      // 全エネルギーの保存: Σ J_n² = 1 なので、側波帯(n=−4..4)の2乗和はほぼ 1/2 の振幅2乗の和 ≒ 1
      const energy = spectrum.reduce((s, a) => s + a * a, 0);
      check(`fm-synthesis: 側波帯の振幅の2乗和が約1(ベッセル関数の恒等式 ΣJ_n² = 1。得られた値 ${energy.toFixed(3)})`, Math.abs(energy - 1) < 0.01);
      check("fm-synthesis: 時刻ごとに1フレームずつ進む(ステップ数+2)", frames.length === steps + 2 && spectrumN === 1024);
    }
  }

}
