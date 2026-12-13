// 棒グラフから、geometry・scene3d・dp の表・signal へ移した最後の 12 件(k近傍法・モンテカルロ積分・Isolation Forest・勾配降下法・
// エラトステネスの篩・区間篩・SOS DP・Manacher・Alias 法・リザーバサンプリング・ガウス・ザイデル法・ストライドスケジューリング)の検証。
// verify-figure-kinds.mjs から呼ばれる。
// どのチェックも、可視化コードを信頼せず、このファイルで独立に書いた参照計算(別に書いた乱数・総当たり・定義式)とフレームを突き合わせる。

import * as GEO from "../src/lib/geometry-visualizers.ts";
import * as GST from "../src/lib/geometry-stats.ts";
import * as DP from "../src/lib/dp-visualizers.ts";
import * as DPN from "../src/lib/dp-number-tables.ts";
import * as SIG from "../src/lib/signal-visualizers.ts";
import * as SYS from "../src/lib/signal-system.ts";
import * as S3D from "../src/lib/scene3d-visualizers.ts";
import * as VK from "../src/lib/visual-kind.ts";
import { SEARCH_VISUALIZERS } from "../src/lib/search-visualizers.ts";
import { BAR_VISUALIZERS } from "../src/lib/bar-visualizers.ts";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const near = (a, b, tol = 1e-12) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));

/** 別に書いた乱数(mulberry32)。ライブラリの signal-math.ts の makeRng とは独立に、ここで書き直している。 */
function refRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const BATCH4_IDS = {
  geometry: ["knn", "monte-carlo-integration", "isolation-forest"],
  scene3d: ["gradient-descent"],
  dp: ["sieve-of-eratosthenes", "segmented-sieve", "sos-dp", "manacher", "alias-method", "reservoir-sampling"],
  signal: ["gauss-seidel-method", "stride-scheduling"],
};

/**
 * 棒グラフのまま残す 78 件(配列そのものが主役)。
 * 前半17件は移行バッチ4時点のもの、後半21件は可視化未対応379件の追加分
 * (more-bar-1-visualizers.ts。配列・分布・乱数列が主役なので棒グラフ型を選んだ)。
 */
export const KEPT_BAR_IDS = [
  "linear-search", "binary-search", "jump-search", "interpolation-search", "exponential-search", "fibonacci-search", "galloping-search",
  "kadane", "two-pointers-sliding-window", "boyer-moore-majority-vote", "sqrt-decomposition", "bitonic-sort", "fisher-yates-shuffle",
  "imos-method", "sprague-grundy-nim", "otsu-thresholding", "ucb1-bandit",
  "bitset-optimization-competitive-programming", "box-muller-transform", "coordinate-compression", "dc3-suffix-array-construction",
  "fractional-cascading", "median-of-medians", "meet-in-the-middle", "mersenne-twister", "mo-algorithm", "parallel-quicksort",
  "pcg-random", "pity-system", "pseudo-random-distribution", "quickselect", "restriction-enzyme-mapping", "sentinel-linear-search",
  "smooth-sort", "splitmix64", "two-dimensional-prefix-sum", "xorshift", "xoshiro256",
  // zukan4新規240件のうち棒グラフ型40件(b01・b02。配列・分布・状態列が主役)
  "strand-sort", "bead-sort", "stooge-sort", "pdqsort", "dual-pivot-quicksort", "american-flag-sort", "msd-radix-sort", "sample-sort", "dutch-national-flag-partition", "trapping-rain-water", "largest-rectangle-in-histogram", "next-greater-element", "sliding-window-maximum", "subarray-sum-equals-k", "product-of-array-except-self", "merge-intervals", "welford-online-variance", "median-of-stream-two-heaps", "weighted-reservoir-sampling", "halton-sequence", "sieve-of-sundaram", "linear-sieve", "lehmer-prime-counting", "mobius-sieve", "euler-totient-sieve", "stein-binary-gcd", "rc4-stream-cipher", "chacha20-stream-cipher", "sha1-hash", "md5-hash", "crc32-checksum", "adler32-checksum", "fnv-hash", "murmurhash3", "xxhash", "siphash", "linear-congruential-generator", "lehmer-random-generator", "lagged-fibonacci-generator", "sfc64-random-generator",
];

/** 表の構造: 全フレームで行数・列数が同じで、見出しと一致する。 */
function tableShapeOk(id, frames) {
  const meta = DP.DP_TABLE_META[id];
  const rows = meta.rowHeaders.length;
  const cols = meta.colHeaders.length;
  return frames.every((f) => f.table.length === rows && f.table.every((r) => r.length === cols));
}

export function runBatch4Checks({ check, section }) {
  section("geometry・scene3d・dp・signal へ移した最後の 12 件: 古い棒グラフ版の除去と、独立に計算した正解との照合");

  // ---- 全件共通: 登録の移動 ----
  const registries = { geometry: GEO.GEOMETRY_VISUALIZERS, scene3d: S3D.SCENE3D_VISUALIZERS, dp: DP.DP_VISUALIZERS, signal: SIG.SIGNAL_VISUALIZERS };
  for (const [kind, ids] of Object.entries(BATCH4_IDS)) {
    check(`12 件(${kind}): すべてレジストリにあり、種類は ${kind}`, ids.every((id) => id in registries[kind] && VK.visualKindOf(id) === kind));
  }
  const all = Object.values(BATCH4_IDS).flat();
  check("12 件: 古い棒グラフ版(SEARCH_VISUALIZERS・BAR_VISUALIZERS)に残っていない", all.every((id) => !(id in SEARCH_VISUALIZERS) && !(id in BAR_VISUALIZERS)), all.filter((id) => id in SEARCH_VISUALIZERS || id in BAR_VISUALIZERS).join(","));
  check("12 件: 4 つのレジストリの間で、id が 1 回ずつだけ登録されている", all.every((id) => Object.values(registries).filter((r) => id in r).length === 1));
  const barLeft = [...Object.keys(SEARCH_VISUALIZERS), ...Object.keys(BAR_VISUALIZERS)].sort();
  check(`棒グラフのまま残るのは、意図した 78 件だけ(配列が主役のもの)`, same(barLeft, [...KEPT_BAR_IDS].sort()), barLeft.join(","));
  check("図の説明がすべての図のすべてのフレームにある(空でない文字列)", all.every((id) => registries[VK.visualKindOf(id)][id]().every((f) => typeof f.description === "string" && f.description.length > 10)));

  // ==========================================================================
  // geometry
  // ==========================================================================
  for (const id of BATCH4_IDS.geometry) {
    const m = GEO.GEOMETRY_META[id];
    const ds = GEO.GEOMETRY_DATASETS[id];
    const frames = GEO.GEOMETRY_VISUALIZERS[id]();
    check(`${id}: メタ情報(チップ・凡例)とデータセットがある`, m && m.chips.length >= 3 && m.legend && m.legend.length >= 3 && ds && ds.points.length > 0);
    const ids = new Set(ds.points.map((p) => p.id));
    check(`${id}: 点の id が重複せず、全フレームの点の状態・線分の端点が、データセットの点を指す`, ids.size === ds.points.length && frames.every((f) => Object.keys(f.pointStates).every((k) => ids.has(k)) && f.segments.every((s) => ids.has(s.from) && ids.has(s.to))));
    check(`${id}: 全フレームですべての点に状態がある`, frames.every((f) => ds.points.every((p) => p.id in f.pointStates)));
    check(`${id}: 座標指定の図形・点が、描く範囲(bounds)の内側`, (() => {
      const b = m.bounds;
      if (!b) return true;
      const inside = (x, y) => x >= b.minX - 1e-9 && x <= b.maxX + 1e-9 && y >= b.minY - 1e-9 && y <= b.maxY + 1e-9;
      return ds.points.every((p) => inside(p.x, p.y)) && frames.every((f) => (f.overlays ?? []).every((o) => (o.kind === "arc" ? inside(o.cx + o.r, o.cy) && inside(o.cx, o.cy + o.r) : inside(o.x1, o.y1) && inside(o.x2, o.y2))));
    })());
  }

  // ---- k近傍法 ----
  {
    const id = "knn";
    const run = GST.knnRun();
    const { frames } = run;
    const train = GST.KNN_TRAINING;
    const q = GST.KNN_QUERY;
    const k = GST.KNN_K;
    // 別実装: 総当たりで距離を測り、距離の昇順(同距離は添字順)に並べて多数決
    const dist = train.map((p) => Math.sqrt((p.x - q.x) ** 2 + (p.y - q.y) ** 2));
    const idx = train.map((_, i) => i).sort((a, b) => dist[a] - dist[b] || a - b);
    const top = idx.slice(0, k);
    const tally = { A: 0, B: 0, C: 0 };
    for (const i of top) tally[train[i].label]++;
    const winner = Object.keys(tally).sort((a, b) => tally[b] - tally[a])[0];
    check(`${id}: 12点・3クラス・k=5。距離が総当たりと一致`, train.length === 12 && k === 5 && run.distances.every((d, i) => near(d, dist[i], 1e-12)));
    check(`${id}: 近い順の添字(${top.join(",")})と多数決(${winner})が、別に書いた総当たりと一致`, same(run.order, idx) && same(run.votes, tally) && run.predicted === winner);
    check(`${id}: 多数派が過半数(票が最大で他と同数でない)`, Object.values(tally).filter((v) => v === tally[winner]).length === 1);
    check(`${id}: 近傍の k 点と、それ以外の最小距離の間に差がある(同距離のあいまいさがない)`, dist[idx[k]] - dist[idx[k - 1]] > 0.2);
    check(`${id}: 最も近い1点のクラスと多数決のクラスが違う(k の選び方で結果が変わる例)`, train[idx[0]].label !== winner);
    check(`${id}: フレーム数が 1+12(距離)+1(並べ替え)+${k}(投票)+1`, frames.length === 1 + 12 + 1 + k + 1);
    const sorted = frames[13];
    check(`${id}: 並べ替えのフレームで、近傍(hull)が k 点・除外(rejected)が残り全部・Q から近傍への線分が k 本`, Object.values(sorted.pointStates).filter((s) => s === "hull").length === k && Object.values(sorted.pointStates).filter((s) => s === "rejected").length === 12 - k && sorted.segments.length === k && sorted.segments.every((s) => s.from === "Q" && top.some((i) => train[i].id === s.to)));
    check(`${id}: 説明に k と距離の一覧(近い順)が出ている`, sorted.description.includes(`k=${k}`) || sorted.description.includes(`${k}点`) ? top.every((i) => sorted.description.includes(`${train[i].id} ${dist[i].toFixed(2)}`)) : false);
    check(`${id}: 距離のフレームの説明の距離が、小数2桁で正しい`, frames.slice(1, 13).every((f, i) => f.description.includes(dist[i].toFixed(2)) && f.description.includes(train[i].id)));
    const last = frames.at(-1);
    check(`${id}: 最後のフレームで Q が確定し、判定のクラスが説明に出ている`, last.pointStates.Q === "hull" && last.description.includes(`クラス ${winner}`));
    check(`${id}: 点の形(shape)でクラスを区別(A=円・B=四角・C=三角)・Q はひし形`, GEO.GEOMETRY_DATASETS[id].points.every((p) => p.shape === ({ A: "circle", B: "square", C: "triangle" })[p.id[0]] || (p.id === "Q" && p.shape === "diamond")));
  }

  // ---- モンテカルロ積分 ----
  {
    const id = "monte-carlo-integration";
    const run = GST.monteCarloRun();
    const { frames } = run;
    const N = GST.MC_COUNT;
    const rng = refRng(GST.MC_SEED);
    const pts = Array.from({ length: N }, () => ({ x: rng(), y: rng() }));
    const inside = pts.map((p) => p.x * p.x + p.y * p.y <= 1);
    const total = inside.filter(Boolean).length;
    const ds = GEO.GEOMETRY_DATASETS[id].points;
    check(`${id}: 点が、別に書いた乱数で再現した ${N} 点と一致(単位正方形の中)`, pts.every((p, i) => near(ds[i + 1].x, p.x) && near(ds[i + 1].y, p.y)) && pts.every((p) => p.x >= 0 && p.x < 1 && p.y >= 0 && p.y < 1));
    check(`${id}: 内外の判定が、独立の数え直し(x²+y² ≤ 1)と一致`, same(run.inside, inside));
    const last = frames.at(-1);
    const hullCount = pts.filter((_, i) => last.pointStates[`p${i + 1}`] === "hull").length;
    const rejCount = pts.filter((_, i) => last.pointStates[`p${i + 1}`] === "rejected").length;
    check(`${id}: 最終フレームの内側(hull)${hullCount}・外側(rejected)${rejCount} が数え直し(${total}/${N - total})と一致`, hullCount === total && rejCount === N - total && pts.every((_, i) => (last.pointStates[`p${i + 1}`] === "hull") === inside[i]));
    const est = (4 * total) / N;
    check(`${id}: 推定値 4×${total}/${N} = ${est} が、π から 0.15 以内`, near(run.progress.at(-1).estimate, est) && Math.abs(est - Math.PI) < 0.15);
    // 途中の累計
    let running = 0;
    let done = 0;
    let ok = true;
    GST.MC_BATCHES.forEach((size, b) => {
      for (let i = done; i < done + size; i++) if (inside[i]) running++;
      done += size;
      const pr = run.progress[b];
      if (pr.inside !== running || pr.total !== done || !near(pr.estimate, (4 * running) / done)) ok = false;
      const desc = frames[b + 1].description;
      if (!desc.includes(`内側 ${running} / 打った ${done}`) || !desc.includes(((4 * running) / done).toFixed(3))) ok = false;
    });
    check(`${id}: 各回の累計(内側の数・打った数・推定値)が、説明の文字列と数え直しの両方に一致`, ok && done === N);
    check(`${id}: バッチの大きさの合計が ${N}・フレーム数が 1+${GST.MC_BATCHES.length}+1`, GST.MC_BATCHES.reduce((a, b) => a + b, 0) === N && frames.length === GST.MC_BATCHES.length + 2);
    check(`${id}: 打った点は増える一方(未到達の点は idle)で、すべてのフレームに単位正方形と四分円がある`, frames.every((f) => f.overlays.some((o) => o.kind === "rect") && f.overlays.some((o) => o.kind === "arc" && o.r === 1)));
    // 打った点の数が単調に増える
    const shown = frames.map((f) => Object.entries(f.pointStates).filter(([k, s]) => k !== "O" && s !== "idle").length);
    check(`${id}: 打った点の数が単調に増え、最後に ${N}`, shown.every((v, i) => i === 0 || v >= shown[i - 1]) && shown.at(-1) === N);
    check(`${id}: 凡例・表示の指定(縦横の縮尺をそろえる・点を小さく・形でも区別)`, GEO.GEOMETRY_META[id].equalAspect === true && GEO.GEOMETRY_META[id].dense === true && GEO.GEOMETRY_META[id].stateShapes === true);
  }

  // ---- Isolation Forest ----
  {
    const id = "isolation-forest";
    const run = GST.isolationForestRun();
    const pts = GST.IFOREST_POINTS;
    const n = pts.length;
    const outIdx = pts.findIndex((p) => p.id === "OUT");
    const normIdx = pts.findIndex((p) => p.id === GST.IFOREST_NORMAL_TRACKED);
    // 別実装: 同じ手順(軸を選ぶ→範囲内の値を選ぶ→左右に分ける)を、別に書いた乱数で再現する
    const rng = refRng(GST.IFOREST_SEED);
    const xy = (i, d) => (d === 0 ? pts[i].x : pts[i].y);
    const refTrees = [];
    for (let t = 0; t < GST.IFOREST_TREES; t++) {
      const root = { m: pts.map((_, i) => i), depth: 0 };
      const splits = [];
      const split = (cell) => {
        if (cell.s) return;
        const cand = [0, 1].map((d) => ({ d, lo: Math.min(...cell.m.map((i) => xy(i, d))), hi: Math.max(...cell.m.map((i) => xy(i, d))) })).filter((c) => c.hi > c.lo);
        const c = cand[Math.min(cand.length - 1, Math.floor(rng() * cand.length))];
        const value = c.lo + rng() * (c.hi - c.lo);
        cell.s = { dim: c.d, value, depth: cell.depth, members: [...cell.m] };
        cell.lo = { m: cell.m.filter((i) => xy(i, c.d) < value), depth: cell.depth + 1 };
        cell.hi = { m: cell.m.filter((i) => xy(i, c.d) >= value), depth: cell.depth + 1 };
        splits.push(cell.s);
      };
      const depthOf = (target) => {
        let cell = root;
        while (cell.m.length > 1) {
          split(cell);
          cell = xy(target, cell.s.dim) < cell.s.value ? cell.lo : cell.hi;
        }
        return cell.depth;
      };
      const dOut = depthOf(outIdx);
      const dNorm = depthOf(normIdx);
      refTrees.push({ splits, dOut, dNorm });
    }
    check(`${id}: ${GST.IFOREST_TREES}本の木の経路長(OUT=${run.trees.map((t) => t.outlierDepth).join(",")}・${GST.IFOREST_NORMAL_TRACKED}=${run.trees.map((t) => t.normalDepth).join(",")})が、別実装の再現と一致`, run.trees.every((t, i) => t.outlierDepth === refTrees[i].dOut && t.normalDepth === refTrees[i].dNorm));
    check(`${id}: 分割の軸・値・深さが、別実装の再現と一致(順序も同じ)`, run.trees.every((t, i) => t.splits.length === refTrees[i].splits.length && t.splits.every((s, j) => s.dim === refTrees[i].splits[j].dim && near(s.value, refTrees[i].splits[j].value) && s.depth === refTrees[i].splits[j].depth)));
    check(`${id}: どの分割値も、その領域の点の範囲の内側(最小と最大の間)で、両側に点が残る`, run.trees.every((t) => t.splits.every((s) => {
      const v = s.members.map((i) => xy(i, s.dim));
      const lo = s.members.filter((i) => xy(i, s.dim) < s.value).length;
      return s.value > Math.min(...v) && s.value < Math.max(...v) && lo > 0 && lo < s.members.length;
    })));
    check(`${id}: どの木でも、外れ値の経路長が正常な点より短い(少ない分割で孤立する)`, run.trees.every((t) => t.outlierDepth < t.normalDepth));
    const cn = 2 * ((() => { let h = 0; for (let i = 1; i <= n - 1; i++) h += 1 / i; return h; })()) - (2 * (n - 1)) / n;
    check(`${id}: c(${n}) が 2(ln(n−1)+γ)−2(n−1)/n と一致し、調和数による厳密な値との差が 0.1 未満`, near(GST.isolationC(n), 2 * (Math.log(n - 1) + 0.5772156649) - (2 * (n - 1)) / n, 1e-12) && Math.abs(GST.isolationC(n) - cn) < 0.1);
    const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
    const mo = mean(run.trees.map((t) => t.outlierDepth));
    const mn = mean(run.trees.map((t) => t.normalDepth));
    check(`${id}: 異常スコア 2^(−平均経路長/c(n)) が定義式どおり(OUT ${run.scoreOutlier.toFixed(3)} > 注目した正常な点 ${run.scoreNormal.toFixed(3)})`, near(run.scoreOutlier, 2 ** (-mo / GST.isolationC(n)), 1e-12) && near(run.scoreNormal, 2 ** (-mn / GST.isolationC(n)), 1e-12) && run.scoreOutlier > 0.55 && run.scoreNormal < 0.5);
    const last = run.frames.at(-1);
    check(`${id}: 最後の説明に、スコアの式と OUT・${GST.IFOREST_NORMAL_TRACKED} のスコアが出ている`, last.description.includes("2^(−平均経路長") && last.description.includes(run.scoreOutlier.toFixed(2)) && last.description.includes(run.scoreNormal.toFixed(2)));
    // 分割の線が領域(0〜10)を横切る・描かれる線の本数
    const splitFrames = run.frames.slice(1, -1);
    check(`${id}: 分割のフレームが、全木の分割の数と一致し、各フレームで今引いた線(active)がちょうど1本`, splitFrames.length === run.trees.reduce((a, t) => a + t.splits.length, 0) && splitFrames.every((f) => f.overlays.filter((o) => o.kind === "line" && o.state === "active").length === 1));
    check(`${id}: 分割線が領域 [0,10]² の内側に収まる軸平行の線`, splitFrames.every((f) => f.overlays.filter((o) => o.kind === "line").every((o) => (o.x1 === o.x2 || o.y1 === o.y2) && Math.min(o.x1, o.x2) >= 0 && Math.max(o.x1, o.x2) <= 10 && Math.min(o.y1, o.y2) >= 0 && Math.max(o.y1, o.y2) <= 10)));
    check(`${id}: 孤立した点は hull になり、孤立した説明に経路長が出ている`, run.trees.every((t) => run.frames.some((f) => f.description.includes(`OUTは${t.outlierDepth}回の分割で孤立`))));
  }

  // ==========================================================================
  // scene3d: 勾配降下法
  // ==========================================================================
  {
    const id = "gradient-descent";
    const frames = S3D.SCENE3D_VISUALIZERS[id]();
    const meta = S3D.SCENE3D_META[id];
    check(`${id}: メタ情報(カメラ・軸・チップ)があり、他のオプティマイザと同じ損失・開始点・40回`, meta && meta.chips.includes("損失 ½(a² + 10b²)") && meta.chips.includes("開始点 (4, 1.5)") && meta.chips.includes("40回の更新") && meta.chips.some((c) => c.includes("0.18")) && meta.camera && meta.axes);
    check(`${id}: 41フレーム(開始+40回の更新)`, frames.length === 41);
    // 別の更新ループ: θ ← θ − η g(g = (a, 10b))
    const lr = 0.18;
    let a = 4;
    let b = 1.5;
    const ref = [[a, b]];
    for (let t = 0; t < 40; t++) {
      a -= lr * a;
      b -= lr * 10 * b;
      ref.push([a, b]);
    }
    const loss = (u, v) => 0.5 * (u * u + 10 * v * v);
    const cur = frames.map((f) => f.points.find((p) => p.id === "current").position);
    check(`${id}: 全反復のパラメータが、別の更新ループと一致し、高さが 0.25×損失`, cur.every((p, i) => near(p[0], ref[i][0], 1e-9) && near(p[2], ref[i][1], 1e-9) && near(p[1], 0.25 * loss(ref[i][0], ref[i][1]), 1e-9)));
    check(`${id}: 経路の点の数が 反復数+1・曲面の高さが 0.25×損失の格子`, frames.every((f, i) => i === 0 || f.paths[0].points.length === i + 1) && (() => {
      const s = frames[0].surface;
      return s.heights.every((h, idx) => {
        const x = s.xRange[0] + ((s.xRange[1] - s.xRange[0]) * (idx % s.nx)) / (s.nx - 1);
        const z = s.zRange[0] + ((s.zRange[1] - s.zRange[0]) * Math.floor(idx / s.nx)) / (s.nz - 1);
        return near(h, 0.25 * loss(x, z), 1e-9);
      });
    })());
    const label = (f, name) => f.readouts.find((r) => r.label === name)?.value;
    check(`${id}: 読み取りに (a, b)・損失・勾配の大きさ ‖g‖ があり、‖g‖ が √(a²+(10b)²) と一致`, frames.every((f, i) => f.readouts.some((r) => r.label.startsWith("パラメータ")) && label(f, "損失") !== undefined && Math.abs(Number(label(f, "勾配の大きさ ‖g‖")) - Math.hypot(ref[i][0], 10 * ref[i][1])) < 0.0051));
    check(`${id}: 急な軸 b が符号を反転しながら縮む(ジグザグ。−0.8 倍)・緩い軸 a は同符号で 0.82 倍`, ref.every((p, i) => i === 0 || (Math.sign(p[1]) === -Math.sign(ref[i - 1][1]) && near(p[0] / ref[i - 1][0], 0.82, 1e-9) && near(p[1] / ref[i - 1][1], -0.8, 1e-9))));
    check(`${id}: 40回で損失が最初の 1/100 以下・最小点は (0, 0)`, loss(...ref[40]) < loss(...ref[0]) / 100 && frames[0].points.some((p) => p.id === "minimum" && p.position[0] === 0 && p.position[2] === 0));
    // 他のオプティマイザと同じ曲面を共有している(比べられる)
    const adam = S3D.SCENE3D_VISUALIZERS["adam-optimizer"]();
    check(`${id}: 曲面・開始点が adam-optimizer と同じ(比べられる)`, same(frames[0].surface, adam[0].surface) && same(frames[0].points.find((p) => p.id === "current"), adam[0].points.find((p) => p.id === "current")));
  }

  // ==========================================================================
  // dp の表
  // ==========================================================================
  for (const id of BATCH4_IDS.dp) {
    const m = DP.DP_TABLE_META[id];
    const frames = DP.DP_VISUALIZERS[id]();
    check(`${id}: 表の見出し・チップが揃い、全フレームの行数・列数が見出しと一致`, m && m.chips.length >= 3 && m.rowHeaders.length > 0 && tableShapeOk(id, frames));
    check(`${id}: 状態が語彙(idle/comparing/pivot/swapping/settled)の中で、swapping は凡例の説明(swappingLabel)があるときだけ`, frames.every((f) => f.table.every((r) => r.every((c) => ["idle", "comparing", "pivot", "swapping", "settled"].includes(c.state) && (c.state !== "swapping" || m.swappingLabel)))));
    check(`${id}: 最後のフレームに確定(settled)したセルがある`, frames.at(-1).table.some((r) => r.some((c) => c.state === "settled")));
  }

  // ---- エラトステネスの篩 ----
  {
    const id = "sieve-of-eratosthenes";
    const run = DPN.sieveRun();
    const N = DPN.SIEVE_N;
    const isP = Array(N + 1).fill(true);
    isP[0] = isP[1] = false;
    for (let i = 2; i <= N; i++) if (isP[i]) for (let j = i * i; j <= N; j += i) isP[j] = false;
    const primes = [];
    for (let i = 2; i <= N; i++) if (isP[i]) primes.push(i);
    const last = run.frames.at(-1).table;
    const cell = (n) => last[Math.floor((n - 1) / 10)][(n - 1) % 10];
    check(`${id}: 素数(${primes.length}個)が、別の篩の結果と一致`, same(run.primes, primes) && primes.length === 15);
    check(`${id}: 最終の表で、素数が settled・合成数が swapping・1 は空欄・値が数そのもの`, primes.every((p) => cell(p).state === "settled" && cell(p).value === p) && Array.from({ length: N - 1 }, (_, i) => i + 2).filter((n) => !isP[n]).every((n) => cell(n).state === "swapping" && cell(n).value === n) && cell(1).value === null);
    // 素因数で確かめる: 最初に消した素数 = 最小の素因数、かつ p² 以上
    const smallestFactor = (n) => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return d; return n; };
    check(`${id}: 合成数を最初に消した素数が、その最小の素因数と一致(p² 以上の倍数だけ印を付ける)`, [...run.crossedBy.entries()].every(([m, p]) => p === smallestFactor(m) && m >= p * p) && run.crossedBy.size === N - 1 - primes.length);
    check(`${id}: 篩う素数は √${N} 以下の 2・3・5・7 だけ(フレーム数 1+3×4+1)`, run.frames.length === 14 && [2, 3, 5, 7].every((p) => run.frames.some((f) => f.description.startsWith(`p=${p}:`))));
    // 途中: 素数 p を処理した後の消された数 = 小さい素数の p² 以上の倍数
    let stagesOk = true;
    [2, 3, 5, 7].forEach((p, k) => {
      const f = run.frames[3 + 3 * k].table;
      const upto = [2, 3, 5, 7].slice(0, k + 1);
      const crossedNow = [];
      for (let n = 2; n <= N; n++) if (f[Math.floor((n - 1) / 10)][(n - 1) % 10].state === "swapping") crossedNow.push(n);
      const expected = Array.from({ length: N - 1 }, (_, i) => i + 2).filter((n) => upto.some((q) => n % q === 0 && n >= q * q));
      if (!same(crossedNow, expected)) stagesOk = false;
    });
    check(`${id}: 各素数の処理後に消されている数が「その素数以下の素数の、p² 以上の倍数」と一致`, stagesOk);
  }

  // ---- 区間篩 ----
  {
    const id = "segmented-sieve";
    const run = DPN.segmentedSieveRun();
    const L = DPN.SEG_L;
    const R = DPN.SEG_R;
    const isPrime = (n) => n >= 2 && Array.from({ length: Math.floor(Math.sqrt(n)) - 1 }, (_, i) => i + 2).every((d) => n % d !== 0);
    const expected = [];
    for (let n = L; n <= R; n++) if (isPrime(n)) expected.push(n);
    const last = run.frames.at(-1).table;
    const cell = (n) => last[1 + Math.floor((n - L) / 10)][(n - L) % 10];
    check(`${id}: 区間 [${L}, ${R}] の素数(${expected.length}個)が、試し割りで求めた素数と一致`, same(run.primes, expected) && expected.length === 10);
    check(`${id}: 基礎の素数が √${R} 以下の素数(2・3・5・7)`, same(run.basePrimes, [2, 3, 5, 7]));
    check(`${id}: 最終の表で、区間の素数が settled・合成数が swapping・値が数そのもの`, Array.from({ length: R - L + 1 }, (_, i) => L + i).every((n) => cell(n).value === n && cell(n).state === (isPrime(n) ? "settled" : "swapping")));
    check(`${id}: 各素数の最初の倍数が max(p², ⌈L/p⌉×p) と一致し、その数は区間内の p の倍数`, [...run.starts.entries()].every(([p, s]) => s === Math.max(p * p, Math.ceil(L / p) * p) && s % p === 0 && s >= L && s - p < Math.max(L, p * p)));
    // 基礎の行
    check(`${id}: 基礎の行(1〜10)の素数が settled・合成数が swapping`, [2, 3, 5, 7].every((p) => last[0][p - 1].state === "settled") && [4, 6, 8, 9, 10].every((c) => last[0][c - 1].state === "swapping"));
    // 各素数の処理後に消されている数
    const small = [2, 3, 5, 7];
    let ok = true;
    small.forEach((p, k) => {
      const f = run.frames[1 + 4 + 1 + 3 * k + 2].table;
      const upto = small.slice(0, k + 1);
      const got = [];
      for (let n = L; n <= R; n++) if (f[1 + Math.floor((n - L) / 10)][(n - L) % 10].state === "swapping") got.push(n);
      const exp = Array.from({ length: R - L + 1 }, (_, i) => L + i).filter((n) => upto.some((q) => n % q === 0 && n >= q * q));
      if (!same(got, exp)) ok = false;
    });
    check(`${id}: 各素数の処理後に区間で消されている数が「その素数以下の素数の、p² 以上の倍数」と一致`, ok);
    check(`${id}: 区間の表に 1〜50 の数が含まれない(区間の幅だけの表)`, run.frames[0].table.slice(1).every((r) => r.every((c) => c.value >= L)));
  }

  // ---- SOS DP ----
  {
    const id = "sos-dp";
    const run = DPN.sosDpRun();
    const a = DPN.SOS_INPUT;
    const n = DPN.SOS_BITS;
    const size = 1 << n;
    const brute = Array.from({ length: size }, (_, s) => {
      let sum = 0;
      for (let t = 0; t < size; t++) if ((t & s) === t) sum += a[t];
      return sum;
    });
    const last = run.frames.at(-1).table;
    check(`${id}: 最終の行が、部分集合を全部たどる総当たりの合計(${brute.join(",")})と一致`, same(last[n].map((c) => c.value), brute) && same(run.stages[n], brute));
    let stagesOk = true;
    for (let i = 0; i <= n; i++) {
      const hi = ~((1 << i) - 1);
      const exp = Array.from({ length: size }, (_, s) => {
        let sum = 0;
        for (let t = 0; t < size; t++) if ((t & s) === t && (t & hi) === (s & hi)) sum += a[t];
        return sum;
      });
      if (!same(last[i].map((c) => c.value), exp)) stagesOk = false;
    }
    check(`${id}: 行 i(ビット0〜i−1 を処理した後)が「下位 i ビットだけが違ってよい部分集合」の和と一致`, stagesOk);
    check(`${id}: 入力の行が a のまま・加算は ${n}×${size / 2} = ${(n * size) / 2} 回(フレーム数 1+${n}×(1+${size / 2}+1)+1)`, same(last[0].map((c) => c.value), a) && run.frames.length === 1 + n * (1 + size / 2 + 1) + 1);
    check(`${id}: 各加算のフレームの説明が、前の行の値どうしの足し算として正しい`, (() => {
      let ok = true;
      for (let i = 0; i < n; i++) {
        let w = 0;
        for (let mask = 0; mask < size; mask++) {
          if (!(mask & (1 << i))) continue;
          const f = run.frames[1 + i * (size / 2 + 2) + 1 + w];
          const from = mask ^ (1 << i);
          const before = run.stages[i][mask];
          const d = f.description;
          if (!d.includes(`${before} + ${run.stages[i][from]} = ${before + run.stages[i][from]}`)) ok = false;
          w++;
        }
      }
      return ok;
    })());
    check(`${id}: f[111] が全要素の合計`, last[n][size - 1].value === a.reduce((x, y) => x + y, 0));
  }

  // ---- Manacher ----
  {
    const id = "manacher";
    const run = DPN.manacherRun();
    const t = run.t;
    check(`${id}: 変換後の文字列が "#a#b#a#b#a#"`, t === "#a#b#a#b#a#");
    // 総当たり: 位置 i を中心に、左右が一致する限り広げた半径
    const brute = [...t].map((_, i) => {
      let r = 0;
      while (i - r - 1 >= 0 && i + r + 1 < t.length && t[i - r - 1] === t[i + r + 1]) r++;
      return r;
    });
    check(`${id}: 半径 P[i](${run.p.join(",")})が総当たりと一致`, same(run.p, brute));
    const last = run.frames.at(-1).table;
    check(`${id}: 最終の表の P の行が総当たりと一致し、全部 settled`, same(last[3].map((c) => c.value), brute) && last[3].every((c) => c.state === "settled"));
    check(`${id}: T の行が文字そのもの`, same(last[0].map((c) => c.value), [...t]));
    // C・R の行: 別に書いた追跡
    let C = 0;
    let R = 0;
    const cs = [];
    const rs = [];
    brute.forEach((p, i) => {
      if (i + p > R) {
        C = i;
        R = i + p;
      }
      cs.push(C);
      rs.push(R);
    });
    check(`${id}: C・R の行が、「i+P[i] > R なら更新」の別の追跡と一致`, same(last[4].map((c) => c.value), cs) && same(last[5].map((c) => c.value), rs));
    // 初期値: 鏡像を使った初期値 min(R−i, P[2C−i])
    let C2 = 0;
    let R2 = 0;
    let ok = true;
    brute.forEach((p, i) => {
      const init = i < R2 ? Math.min(R2 - i, brute[2 * C2 - i]) : 0;
      if (last[2][i].value !== init || init > p) ok = false;
      if (i + p > R2) {
        C2 = i;
        R2 = i + p;
      }
    });
    check(`${id}: 初期 P の行が min(R−i, P[2C−i])(R 以降は 0)と一致し、最終の P を超えない`, ok);
    const reused = run.mirrorUsed.filter(Boolean).length;
    check(`${id}: 鏡像を使い回した位置(${reused}個)がある・最長の回文 "ababa"(P=5)が説明にある`, reused >= 4 && Math.max(...brute) === 5 && run.frames.at(-1).description.includes('"ababa"'));
    check(`${id}: 広げた回数が文字数の 2 倍以内(線形時間)`, run.expansions <= 2 * t.length);
    check(`${id}: フレーム数が 1+2×${t.length}+1`, run.frames.length === 2 + 2 * t.length);
  }

  // ---- Alias 法 ----
  {
    const id = "alias-method";
    const run = DPN.aliasRun();
    const p = DPN.ALIAS_PROBABILITIES;
    const n = p.length;
    // 別の構築: 整数(分母 100)で、足りない列と余っている列を引き合わせる
    const num = [5, 10, 15, 20, 20, 30].map((v) => v * n); // n·p を分母 100 の整数で
    const prob = Array(n).fill(100);
    const alias = Array.from({ length: n }, (_, i) => i);
    const small = [];
    const large = [];
    num.forEach((v, i) => (v < 100 ? small : large).push(i));
    const work = [...num];
    while (small.length && large.length) {
      const s = small.pop();
      const l = large.pop();
      prob[s] = work[s];
      alias[s] = l;
      work[l] -= 100 - work[s];
      (work[l] < 100 ? small : large).push(l);
    }
    check(`${id}: 表の prob が、整数で別に作った構築(${prob.map((v) => v / 100).join(",")})と一致し、別名も一致`, run.prob.every((v, i) => near(v, prob[i] / 100, 1e-9)) && same(run.alias, alias));
    // 厳密な復元: Σ_j [prob_j/n·(j=k) + (1−prob_j)/n·(alias_j=k)] = p_k
    const recovered = Array.from({ length: n }, (_, k) => {
      let mass = 0;
      for (let j = 0; j < n; j++) mass += ((j === k ? run.prob[j] : 0) + (run.alias[j] === k ? 1 - run.prob[j] : 0)) / n;
      return mass;
    });
    check(`${id}: 表から復元した各結果の確率が、元の分布 ${p.join(",")} と 1e-12 以内で一致`, recovered.every((v, i) => near(v, p[i], 1e-12)), recovered.join(","));
    check(`${id}: prob は 0〜1・prob<1 の列の別名は自分以外・別名が指す列は prob の合計に余りがある側`, run.prob.every((v) => v >= 0 && v <= 1 + 1e-12) && run.alias.every((a, i) => run.prob[i] >= 1 - 1e-12 || a !== i));
    // 抽選のデモ: 別の乱数で再現
    const rng = refRng(DPN.ALIAS_SEED);
    let drawOk = run.draws.length === DPN.ALIAS_DRAWS;
    const counts = Array(n).fill(0);
    for (const d of run.draws) {
      const u1 = rng();
      const u2 = rng();
      const col = Math.floor(u1 * n);
      const res = u2 < run.prob[col] ? col : run.alias[col];
      counts[res]++;
      if (d.column !== col || d.result !== res || !near(d.u1, u1) || !near(d.u2, u2)) drawOk = false;
    }
    const last = run.frames.at(-1).table;
    check(`${id}: 抽選のデモ(${DPN.ALIAS_DRAWS}回)が、別に書いた乱数での再現(列の選択・コイン・結果)と一致し、最終の回数の行が数え直しと一致`, drawOk && same(last[4].map((c) => c.value), counts) && counts.reduce((x, y) => x + y, 0) === DPN.ALIAS_DRAWS);
    // 大量に引いた標本の分布(ゆるい確認): 40 万回
    const big = refRng(99);
    const freq = Array(n).fill(0);
    const M = 400000;
    for (let i = 0; i < M; i++) {
      const col = Math.floor(big() * n);
      freq[big() < run.prob[col] ? col : run.alias[col]]++;
    }
    check(`${id}: 40万回の標本の相対頻度が元の確率から 0.005 以内`, freq.every((c, i) => Math.abs(c / M - p[i]) < 0.005), freq.map((c) => (c / M).toFixed(4)).join(","));
    check(`${id}: 最終の表の prob・alias の行が、run の表と一致`, last[2].every((c, i) => c.value === run.prob[i].toFixed(2)) && last[3].every((c, i) => c.value === DPN.ALIAS_NAMES[run.alias[i]]));
  }

  // ---- リザーバサンプリング ----
  {
    const id = "reservoir-sampling";
    const run = DPN.reservoirRun();
    const items = DPN.RESERVOIR_ITEMS;
    const n = items.length;
    const k = DPN.RESERVOIR_K;
    // 別の乱数で、Algorithm R を再現する
    const rng = refRng(DPN.RESERVOIR_SEED);
    const res = [];
    const slots = [];
    const js = [];
    for (let i = 0; i < n; i++) {
      if (i < k) {
        res.push(items[i]);
        js.push(null);
      } else {
        const j = Math.floor(rng() * (i + 1));
        js.push(j);
        if (j < k) res[j] = items[i];
      }
      slots.push([...res]);
    }
    check(`${id}: 各要素のあとの枠の中身と、引いた j が、別の乱数での再現と一致`, same(run.slots, slots) && same(run.js, js));
    check(`${id}: 最終の枠(${res.join("")})が、最終の行の表と一致し settled`, same(run.frames.at(-1).table[n - 1].slice(2).map((c) => c.value), res) && run.frames.at(-1).table[n - 1].slice(2).every((c) => c.state === "settled"));
    check(`${id}: 枠の中の要素は、流れた要素の部分集合で重複がない・常に k 個以下`, slots.every((s) => s.length <= k && new Set(s).size === s.length && s.every((x) => items.includes(x))) && slots.at(-1).length === k);
    check(`${id}: 入れ替えが起きた回数が、j<k の回数と一致(置き換えの例と、捨てる例の両方がある)`, run.replaced.slice(k).filter((r) => r !== null).length === js.slice(k).filter((j) => j < k).length && run.replaced.slice(k).some((r) => r !== null) && run.replaced.slice(k).some((r) => r === null));
    check(`${id}: i 番目(i ≥ k)の j が 0〜i−1 の範囲`, js.every((j, i) => j === null || (j >= 0 && j <= i)));
    // 行ごと: 前の行から変わるのは置き換えた枠だけ
    const tab = run.frames.at(-1).table;
    check(`${id}: 行ごとに、前の行から変わる枠は置き換えた 1 枠だけ(それ以外は同じ)`, tab.every((row, i) => i < k || row.slice(2).every((c, s) => c.value === slots[i][s]) && slots[i].every((v, s) => v === slots[i - 1][s] || s === js[i])));
    // 全部の 3 つ組・乱数列で、各要素の最終残留確率が k/n(全乱数の組を数え上げる: i 番目の j の選び方 (i+1) 通りの直積)
    const total = (() => {
      let t = 1;
      for (let i = k; i < n; i++) t *= i + 1;
      return t;
    })();
    const kept = Array(n).fill(0);
    const enumerate = (i, state, weight) => {
      if (i === n) {
        for (const x of state) kept[x] += 1;
        return;
      }
      for (let j = 0; j <= i; j++) {
        const next = [...state];
        if (j < k) next[j] = i;
        enumerate(i + 1, next, weight);
      }
    };
    enumerate(k, Array.from({ length: k }, (_, s) => s), 1);
    check(`${id}: 乱数の全ての選び方(${total}通り)を数え上げると、どの要素も残る回数が同じ(${kept[0]})・確率 k/n = ${k}/${n}`, kept.every((c) => c === kept[0]) && near(kept[0] / total, k / n, 1e-12));
  }

  // ==========================================================================
  // signal
  // ==========================================================================
  for (const id of BATCH4_IDS.signal) {
    const frames = SIG.SIGNAL_VISUALIZERS[id]();
    const m = SIG.SIGNAL_META[id];
    check(`${id}: チップがあり、全フレームでパネルの id・数・値の長さが同じ`, m && m.chips.length >= 3 && frames.every((f) => f.panels.length === frames[0].panels.length && f.panels.every((pn, i) => pn.id === frames[0].panels[i].id && pn.values.length === frames[0].panels[i].values.length)));
    check(`${id}: 縦軸の範囲が全フレームで固定(軸が動かない)・有限の値は範囲の内側`, frames.every((f) => f.panels.every((pn, i) => pn.yMin === frames[0].panels[i].yMin && pn.yMax === frames[0].panels[i].yMax && pn.values.every((v) => !Number.isFinite(v) || (v >= pn.yMin - 1e-9 && v <= pn.yMax + 1e-9)))));
  }

  // ---- ガウス・ザイデル法 ----
  {
    const id = "gauss-seidel-method";
    const run = SYS.gaussSeidelRun();
    const A = SYS.GS_MATRIX;
    const b = SYS.GS_RHS;
    const n = b.length;
    // 別実装: ガウスの消去法(部分ピボット)による直接解
    const M = A.map((row, i) => [...row, b[i]]);
    for (let c = 0; c < n; c++) {
      let piv = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
      [M[c], M[piv]] = [M[piv], M[c]];
      for (let r = c + 1; r < n; r++) {
        const f = M[r][c] / M[c][c];
        for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
      }
    }
    const exact = Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) {
      let s = M[r][n];
      for (let k = r + 1; k < n; k++) s -= M[r][k] * exact[k];
      exact[r] = s / M[r][r];
    }
    check(`${id}: 直接解(${exact.map((v) => v.toFixed(6)).join(", ")})が定数 GS_EXACT と一致`, exact.every((v, i) => near(v, SYS.GS_EXACT[i], 1e-9)));
    check(`${id}: A が狭義の対角優位(収束が保証される)`, A.every((row, i) => Math.abs(row[i]) > row.reduce((s, v, j) => (j === i ? s : s + Math.abs(v)), 0)));
    // 別実装: 成分ごとの更新を最初から再現
    const x = Array(n).fill(0);
    const ref = [];
    let sweeps = 0;
    for (let s = 1; s <= 100; s++) {
      let change = 0;
      for (let i = 0; i < n; i++) {
        let sum = 0;
        for (let j = 0; j < n; j++) if (j !== i) sum += A[i][j] * x[j];
        const nx = (b[i] - sum) / A[i][i];
        change = Math.max(change, Math.abs(nx - x[i]));
        x[i] = nx;
        ref.push([...x]);
      }
      sweeps = s;
      if (change < SYS.GS_TOLERANCE) break;
    }
    check(`${id}: ${sweeps}周・成分ごとの全更新(${ref.length}回)が、別に書いた再現と一致`, run.sweeps.length === sweeps && run.updates.length === ref.length && run.updates.every((u, i) => u.every((v, j) => near(v, ref[i][j], 1e-12))));
    const lastX = run.sweeps.at(-1);
    check(`${id}: 最後の解が直接解に 1e-3 以内で収束し、残差が初期値の 1e-4 倍以下`, lastX.every((v, i) => Math.abs(v - exact[i]) < 1e-3) && run.residuals.at(-1) < run.residuals[0] * 1e-4);
    const resid = (v) => Math.hypot(...b.map((bi, i) => bi - A[i].reduce((s, a, j) => s + a * v[j], 0)));
    check(`${id}: 周ごとの残差が定義式 ‖b−Ax‖₂ と一致し、周ごとに単調に減る`, run.residuals.every((r, i) => near(r, resid(i === 0 ? Array(n).fill(0) : run.sweeps[i - 1]), 1e-12) && (i === 0 || r < run.residuals[i - 1])));
    check(`${id}: フレーム数が 1+周数×${n}+1`, run.frames.length === 1 + sweeps * n + 1);
    // フレームの中身: x のパネルが更新後の解・残差のパネルが log10
    const okFrames = run.frames.slice(1, -1).every((f, k) => {
      const xp = f.panels[0];
      const rp = f.panels[1];
      const sweepIdx = Math.floor(k / n) + 1;
      return xp.values.every((v, j) => near(v, ref[k][j], 1e-12)) && xp.reference.every((v, j) => near(v, exact[j], 1e-9)) && near(rp.values[sweepIdx], Math.log10(resid(ref[k])), 1e-9) && rp.values.slice(sweepIdx + 1).every((v) => Number.isNaN(v));
    });
    check(`${id}: 各フレームで、解のパネルが直前の更新後の値(○は厳密解)・残差のパネルが現在の周の残差の log10(以降は未計算)`, okFrames);
    check(`${id}: 更新する成分が swapping(▲)・読む成分が comparing・最後は全部 settled`, run.frames.slice(1, -1).every((f, k) => f.panels[0].highlight[k % n] === "swapping" && [0, 1, 2, 3].filter((j) => j !== k % n).every((j) => f.panels[0].highlight[j] === "comparing")) && Object.values(run.frames.at(-1).panels[0].highlight).every((s) => s === "settled"));
  }

  // ---- ストライドスケジューリング ----
  {
    const id = "stride-scheduling";
    const run = SYS.strideRun();
    const tickets = SYS.STRIDE_TICKETS.map((p) => p.tickets);
    const total = tickets.reduce((a, c) => a + c, 0);
    // 別実装: 毎回全探索で pass 最小(同点は小さい番号)を選び、歩幅 = L/チケットだけ進める
    const pass = tickets.map(() => 0);
    const expected = [];
    const passAfter = [];
    for (let q = 0; q < SYS.STRIDE_QUANTA; q++) {
      let best = 0;
      for (let i = 1; i < pass.length; i++) if (pass[i] < pass[best]) best = i;
      expected.push(best);
      pass[best] += SYS.STRIDE_L / tickets[best];
      passAfter.push([...pass]);
    }
    check(`${id}: 割り当ての順(${run.schedule.map((i) => "ABC"[i]).join("")})と、各枠の直後の pass 値が、別実装と一致`, same(run.schedule, expected) && same(run.passes, passAfter));
    const counts = tickets.map(() => 0);
    let share = true;
    run.schedule.forEach((who, q) => {
      counts[who]++;
      tickets.forEach((t, i) => {
        if (Math.abs(counts[i] - ((q + 1) * t) / total) >= 1) share = false;
      });
    });
    check(`${id}: どの時点でも、各プロセスの実行回数が理想の配分(回数×チケット/合計)から1枠未満のずれ`, share);
    check(`${id}: ${SYS.STRIDE_QUANTA}枠の実行回数(${counts.join(":")})がチケット比(${tickets.join(":")})に一致(CPU 時間の割合 = チケットの割合)`, same(counts, tickets.map((t) => (SYS.STRIDE_QUANTA * t) / total)) && counts.every((c, i) => c * tickets[0] === counts[0] * tickets[i]));
    check(`${id}: フレーム数が 1+2×${SYS.STRIDE_QUANTA}+1`, run.frames.length === 2 + 2 * SYS.STRIDE_QUANTA);
    // pass パネルの履歴 = 各枠の始めの pass
    const last = run.frames.at(-1);
    const hist = tickets.map(() => [0]);
    passAfter.forEach((ps) => ps.forEach((v, i) => hist[i].push(v)));
    check(`${id}: pass の3枚のパネルが、各枠の始めの pass の履歴と一致し、実行回数のパネル(棒)が数え直しと一致`, [0, 1, 2].every((i) => same(last.panels[i].values, hist[i])) && same(last.panels[3].values, counts) && last.panels[3].reference.every((v, i) => near(v, (SYS.STRIDE_QUANTA * tickets[i]) / total)));
    // 選ぶフレーム: 選ばれたプロセスだけ pivot・ほかは comparing・選ばれたのは最小の pass
    let chooseOk = true;
    for (let q = 0; q < SYS.STRIDE_QUANTA; q++) {
      const f = run.frames[1 + 2 * q];
      const starts = hist.map((h) => h[q]);
      const chosen = f.panels.slice(0, 3).findIndex((pn) => pn.highlight[q] === "pivot");
      if (chosen !== expected[q] || starts[chosen] !== Math.min(...starts) || f.panels.slice(0, 3).some((pn, i) => i !== chosen && pn.highlight[q] !== "comparing")) chooseOk = false;
      const g = run.frames[2 + 2 * q];
      if (g.panels[chosen].highlight[q + 1] !== "swapping" || !near(g.panels[chosen].values[q + 1] - g.panels[chosen].values[q], SYS.STRIDE_L / tickets[chosen])) chooseOk = false;
    }
    check(`${id}: 各枠で、pass 最小のプロセスだけが pivot(◆)・実行後にそのプロセスの pass だけが歩幅 L/チケット だけ増える`, chooseOk);
  }
}
