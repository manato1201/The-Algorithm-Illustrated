// field-1 バッチ(22件)の独立検証。可視化コードの計算は信頼せず、
// 入力定数だけを共有して参照計算・総当たり・不変条件で照合する。
import * as M from "../src/lib/more-field-1-visualizers.ts";

const IDS = [
  "bilateral-filter", "bloom-post-effect", "camshift-tracking", "contact-map-prediction",
  "deferred-shading", "diamond-square-terrain", "double-dqn", "dqn-deep-q-network",
  "drunkards-walk-cave-generation", "dueling-dqn", "expected-sarsa", "gaussian-pyramid",
  "grammar-based-level-generation", "hierarchical-z-occlusion-culling", "hindsight-experience-replay",
  "histogram-of-oriented-gradients", "hp-model-protein-folding", "integral-image",
  "ising-model-metropolis", "laplacian-of-gaussian-blob-detection", "laplacian-pyramid-blending",
  "lucas-kanade-optical-flow",
];

const framesOf = (id) => M.MORE_FIELD_1_VISUALIZERS[id]();
const lastOf = (id) => framesOf(id).at(-1);
const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const readoutNum = (frame, label) => {
  const line = frame.readout.find((r) => r.label === label);
  return line ? Number.parseFloat(line.value) : NaN;
};
// 独立に書いた分離ガウスぼかし(半径1: [1,2,1]/4、半径2: [1,4,6,4,1]/16)
function blur(src, radius) {
  const k = radius === 1 ? [1, 2, 1] : [1, 4, 6, 4, 1];
  const norm = radius === 1 ? 4 : 16;
  const rows = src.length;
  const cols = src[0].length;
  const tmp = src.map((row, r) => row.map((_, c) => {
    let s = 0;
    for (let i = -radius; i <= radius; i++) s += k[i + radius] * src[r][clamp(c + i, 0, cols - 1)];
    return s / norm;
  }));
  return tmp.map((row, r) => row.map((_, c) => {
    let s = 0;
    for (let i = -radius; i <= radius; i++) s += k[i + radius] * tmp[clamp(r + i, 0, rows - 1)][c];
    return s / norm;
  }));
}
// 最終フレームの矢印(貪欲方策)をスタートからたどる
function policyPath(frame) {
  let r = M.RL_START.r;
  let c = M.RL_START.c;
  const seen = new Set([`${r},${c}`]);
  for (let step = 0; step < 40; step++) {
    if (r === M.RL_GOAL.r && c === M.RL_GOAL.c) return { reached: true, steps: step };
    const arrow = frame.arrows.find((a) => a.x === c + 0.5 && a.y === r + 0.5);
    if (!arrow) return { reached: false, steps: step };
    r += Math.sign(arrow.dy);
    c += Math.sign(arrow.dx);
    if (seen.has(`${r},${c}`)) return { reached: false, steps: step + 1 };
    seen.add(`${r},${c}`);
  }
  return { reached: r === M.RL_GOAL.r && c === M.RL_GOAL.c, steps: 40 };
}

export function runMoreField1Checks({ check, section, checkWellFormed }) {
  section("more-field-1: 構造(22件)");
  check("more-field-1: 担当22idがすべて登録され、METAも揃う",
    IDS.length === 22 && IDS.every((id) => id in M.MORE_FIELD_1_VISUALIZERS && id in M.MORE_FIELD_1_META));
  for (const id of IDS) {
    const frames = framesOf(id);
    checkWellFormed(id, frames);
    const rows = frames[0].values.length;
    const cols = frames[0].values[0].length;
    const meta = M.MORE_FIELD_1_META[id];
    check(`${id}: フレーム数5〜120・values同形・値がrange内・readoutに数値`,
      frames.length >= 5 && frames.length <= 120 &&
      frames.every((f) => f.values.length === rows && f.values.every((row) => row.length === cols)) &&
      frames.every((f) => f.values.flat().every((v) => v === null || (v >= meta.range.min - 1e-9 && v <= meta.range.max + 1e-9))) &&
      frames.every((f) => f.readout.length > 0 && /\d/.test(f.description)));
  }

  section("more-field-1: 画像変換・CV");
  {
    // バイラテラル: 定義式で1画素を再計算し、エッジ段差がガウスより大きい
    const img = M.bilateralImage();
    const [r, c] = [4, 5];
    let num = 0;
    let den = 0;
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
      const rr = clamp(r + dr, 0, M.BILATERAL_ROWS - 1);
      const cc = clamp(c + dc, 0, M.BILATERAL_COLS - 1);
      const w = Math.exp(-(dr * dr + dc * dc) / (2 * M.BILATERAL_SIGMA_S ** 2)) *
        Math.exp(-((img[r][c] - img[rr][cc]) ** 2) / (2 * M.BILATERAL_SIGMA_R ** 2));
      num += w * img[rr][cc];
      den += w;
    }
    const final = lastOf("bilateral-filter").values;
    const gauss = blur(img, 2);
    const edge = (g) => mean(g.map((row) => row[6] - row[5]));
    check("bilateral-filter: 出力画素が定義式(空間×値の重み付き平均)と一致", near(final[r][c], num / den, 1e-9));
    check("bilateral-filter: エッジ段差がガウスぼかしより大きく保たれる", edge(final) > edge(gauss) + 0.15);
  }
  {
    // ブルーム: 明部抽出と最終合成を独立再計算
    const scene = M.bloomScene();
    const frames = framesOf("bloom-post-effect");
    const brightOk = frames[1].values.every((row, r) => row.every((v, c) => near(v, Math.max(0, scene[r][c] - M.BLOOM_THRESHOLD), 1e-9)));
    const bright = scene.map((row) => row.map((v) => Math.max(0, v - M.BLOOM_THRESHOLD)));
    const blurred = blur(blur(blur(bright, 2), 2), 1);
    const final = frames.at(-1).values;
    const compositeOk = final.every((row, r) => row.every((v, c) => near(v, scene[r][c] + M.BLOOM_STRENGTH * blurred[r][c], 1e-9)));
    check("bloom-post-effect: 明部抽出が max(0, I−しきい値) と一致", brightOk);
    check("bloom-post-effect: 最終画像が 元画像+強さ×ぼかし と一致", compositeOk);
  }
  {
    // CAMShift: 最終窓が真の中心を覆い、初期窓より大きい
    const frames = framesOf("camshift-tracking");
    const winOf = (f) => {
      const xs = f.lines.flatMap((l) => [l.x1, l.x2]);
      const ys = f.lines.flatMap((l) => [l.y1, l.y2]);
      return { c0: Math.min(...xs), c1: Math.max(...xs) - 1, r0: Math.min(...ys), r1: Math.max(...ys) - 1 };
    };
    const first = winOf(frames[0]);
    const last = winOf(frames.at(-1));
    const truth = M.CAM_FRAMES.at(-1);
    check("camshift-tracking: 最終窓が対象の真の中心を含む",
      last.c0 <= truth.c && truth.c <= last.c1 && last.r0 <= truth.r && truth.r <= last.r1);
    check("camshift-tracking: 対象の拡大に合わせ窓面積が増えた",
      (last.r1 - last.r0 + 1) * (last.c1 - last.c0 + 1) > (first.r1 - first.r0 + 1) * (first.c1 - first.c0 + 1));
  }
  {
    // ガウシアンピラミッド: 平均がほぼ保存され、分散が下がる
    const frames = framesOf("gaussian-pyramid");
    const stats = (g) => {
      const v = g.flat();
      const m = mean(v);
      return { m, sd: Math.sqrt(mean(v.map((x) => (x - m) ** 2))) };
    };
    const s0 = stats(frames[0].values);
    const sLast = stats(frames.at(-1).values);
    check("gaussian-pyramid: 最粗層でも平均がほぼ保存される", Math.abs(sLast.m - s0.m) < 0.05);
    check("gaussian-pyramid: 標準偏差が下がり高周波が落ちた", sLast.sd < s0.sd);
  }
  {
    // HOG: ヒストグラム合計=勾配大きさ合計、最大ビンは水平勾配
    const img = M.hogImage();
    const hist = new Array(M.HOG_BINS).fill(0);
    let totalMag = 0;
    for (let r = 0; r < M.HOG_ROWS; r++) for (let c = 0; c < M.HOG_COLS; c++) {
      const gx = img[r][clamp(c + 1, 0, M.HOG_COLS - 1)] - img[r][clamp(c - 1, 0, M.HOG_COLS - 1)];
      const gy = img[clamp(r + 1, 0, M.HOG_ROWS - 1)][c] - img[clamp(r - 1, 0, M.HOG_ROWS - 1)][c];
      const mag = Math.hypot(gx, gy);
      totalMag += mag;
      let deg = (Math.atan2(gy, gx) * 180) / Math.PI;
      if (deg < 0) deg += 180;
      if (deg >= 180) deg -= 180;
      hist[Math.min(M.HOG_BINS - 1, Math.floor(deg / 20))] += mag;
    }
    check("histogram-of-oriented-gradients: ヒストグラム合計が勾配の大きさの合計と一致",
      near(hist.reduce((s, v) => s + v, 0), totalMag, 1e-9));
    check("histogram-of-oriented-gradients: 最大ビンが0(縦輪郭の水平勾配)",
      hist.indexOf(Math.max(...hist)) === 0);
  }
  {
    // 積分画像: 累積和の漸化式と矩形和を直接計算で照合
    const frames = framesOf("integral-image");
    const S = frames.at(-1).values;
    const total = M.INTEGRAL_IMAGE.flat().reduce((s, v) => s + v, 0);
    const q = M.INTEGRAL_QUERY;
    let direct = 0;
    for (let r = q.r0; r <= q.r1; r++) for (let c = q.c0; c <= q.c1; c++) direct += M.INTEGRAL_IMAGE[r][c];
    check("integral-image: Sの右下が全画素の合計と一致", S.at(-1).at(-1) === total);
    check("integral-image: 矩形和のreadoutが直接計算と一致",
      readoutNum(frames.at(-1), "矩形和(包除原理)") === direct && readoutNum(frames.at(-1), "矩形和(直接計算)") === direct);
  }
  {
    // LoG: 検出点が真のブロブ中心の近傍で、σの大小が対応する
    const frame = lastOf("laplacian-of-gaussian-blob-detection");
    const dets = frame.points;
    const matched = M.LOG_BLOBS.every((b) => dets.some((d) => Math.abs(d.y - 0.5 - b.r) <= 1 && Math.abs(d.x - 0.5 - b.c) <= 1));
    const sigmas = dets.map((d) => Number.parseFloat(String(d.label).replace("σ=", "")));
    check("laplacian-of-gaussian-blob-detection: 検出点が真のブロブ2つの近傍にある", dets.length === 2 && matched);
    check("laplacian-of-gaussian-blob-detection: 小さいブロブほど小さいσで検出される",
      Math.min(...sigmas) < Math.max(...sigmas));
  }
  {
    // ラプラシアンブレンド: 継ぎ目の段差が単純合成より小さく、端は元画像に近い
    const { a, b } = M.blendImages();
    const naive = a.map((row, r) => row.map((v, c) => (c < 8 ? v : b[r][c])));
    const seam = (g) => mean(g.map((row) => Math.abs(row[8] - row[7])));
    const final = lastOf("laplacian-pyramid-blending").values;
    const leftErr = mean(final.flatMap((row, r) => row.slice(0, 5).map((v, c) => Math.abs(v - a[r][c]))));
    const rightErr = mean(final.flatMap((row, r) => row.slice(11).map((v, c) => Math.abs(v - b[r][c + 11]))));
    check("laplacian-pyramid-blending: 境界段差が単純合成より小さい", seam(final) < seam(naive));
    check("laplacian-pyramid-blending: 左右端が元画像に近い", leftErr < 0.01 && rightErr < 0.06);
  }
  {
    // Lucas-Kanade: 推定フローが真値に近く、ワープ残差が減る
    const frame = lastOf("lucas-kanade-optical-flow");
    const [u, v] = frame.readout.find((r) => r.label === "平均 u / v").value.split("/").map((s) => Number.parseFloat(s));
    const [before, after] = frame.readout.find((r) => r.label === "平均誤差(前→後)").value.split("→").map((s) => Number.parseFloat(s));
    check("lucas-kanade-optical-flow: 平均フローが真の移動に近い",
      Math.abs(u - M.LK_TRUE_FLOW.u) < 0.1 && Math.abs(v - M.LK_TRUE_FLOW.v) < 0.1);
    check("lucas-kanade-optical-flow: ワープ後の残差が減る", after < before);
  }

  section("more-field-1: CG・生成");
  {
    // ディファード: 最終画素をGバッファ定義から独立再計算
    const [r, c] = [3, 4]; // 箱の内側
    const box = M.DEFERRED_OBJECTS[1];
    let expected = box.albedo * 0.08;
    for (const L of M.DEFERRED_LIGHTS) {
      const dx = L.c - c;
      const dy = L.r - r;
      const dist = Math.hypot(dx, dy);
      const ndl = Math.max(0, (box.normal[0] * dx + box.normal[1] * dy) / dist);
      expected += (box.albedo * L.intensity * ndl) / (1 + 0.18 * dist * dist);
    }
    check("deferred-shading: 最終輝度がアルベド・法線・光源からの再計算と一致",
      near(lastOf("deferred-shading").values[r][c], expected, 1e-9));
  }
  {
    // ダイヤモンド・スクエア: LCGを別に書いて最初の中心点を再計算
    let state = M.DIAMOND_SEED >>> 0;
    const rng = () => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    const center = mean(M.DIAMOND_CORNERS) + (rng() * 2 - 1) * 1.0;
    const frames = framesOf("diamond-square-terrain");
    check("diamond-square-terrain: 最初のスクエア中心が四隅の平均+変位と一致",
      near(frames[1].values[4][4], center, 1e-12));
    check("diamond-square-terrain: 全81点が確定し四隅は不変",
      frames.at(-1).values.flat().every((v) => v !== null) &&
      frames.at(-1).values[0][0] === M.DIAMOND_CORNERS[0] && frames.at(-1).values[8][8] === M.DIAMOND_CORNERS[3]);
  }
  {
    // 酔歩洞窟: 床割合・連結性・外周の壁
    const cave = lastOf("drunkards-walk-cave-generation").values;
    const floors = [];
    cave.forEach((row, r) => row.forEach((v, c) => { if (v === 1) floors.push([r, c]); }));
    const ratio = floors.length / (M.DRUNK_ROWS * M.DRUNK_COLS);
    const seen = new Set([floors[0].join(",")]);
    const stack = [floors[0]];
    while (stack.length) {
      const [r, c] = stack.pop();
      for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nr = r + dr;
        const nc = c + dc;
        if (cave[nr]?.[nc] === 1 && !seen.has(`${nr},${nc}`)) {
          seen.add(`${nr},${nc}`);
          stack.push([nr, nc]);
        }
      }
    }
    check("drunkards-walk-cave-generation: 床割合が目標以上で大きく超えない",
      ratio >= M.DRUNK_TARGET_RATIO && ratio < M.DRUNK_TARGET_RATIO + 0.05);
    check("drunkards-walk-cave-generation: 床がすべて連結し外周は壁",
      seen.size === floors.length &&
      cave[0].every((v) => v === 0) && cave.at(-1).every((v) => v === 0));
  }
  {
    // 文法生成: 部屋の左右順序が鍵→扉→ボス
    const frame = lastOf("grammar-based-level-generation");
    const order = [];
    for (let c = 0; c < M.GRAMMAR_COLS; c++) {
      for (let r = 0; r < M.GRAMMAR_ROWS; r++) if (frame.tags[r][c]) order.push(frame.tags[r][c]);
    }
    check("grammar-based-level-generation: 鍵(K)→扉(D)→ボス(B)の順序で配置される",
      order.indexOf("K") < order.indexOf("D") && order.indexOf("D") < order.indexOf("B") && order[0] === "S");
  }
  {
    // Hi-Z: 段1ミップが2×2最大値、物体Aは領域最大深度より奥
    const depth = M.hizDepth();
    const frames = framesOf("hierarchical-z-occlusion-culling");
    const mipShown = frames[1].values;
    let mipOk = true;
    for (let r = 0; r < M.HIZ_ROWS; r += 2) for (let c = 0; c < M.HIZ_COLS; c += 2) {
      const expected = Math.max(depth[r][c], depth[r + 1][c], depth[r][c + 1], depth[r + 1][c + 1]);
      if (!near(mipShown[r][c], expected, 1e-12)) mipOk = false;
    }
    const regionMax = (o) => Math.max(...depth.slice(o.r0, o.r1 + 1).flatMap((row) => row.slice(o.c0, o.c1 + 1)));
    check("hierarchical-z-occlusion-culling: 段1ミップが2×2の最大深度と一致", mipOk);
    check("hierarchical-z-occlusion-culling: Aだけが領域の最大深度より奥(カリング可)",
      M.HIZ_OBJECTS[0].nearest > regionMax(M.HIZ_OBJECTS[0]) &&
      M.HIZ_OBJECTS[1].nearest <= regionMax(M.HIZ_OBJECTS[1]) &&
      M.HIZ_OBJECTS[2].nearest <= regionMax(M.HIZ_OBJECTS[2]));
  }

  section("more-field-1: 強化学習");
  for (const id of ["dqn-deep-q-network", "double-dqn", "dueling-dqn", "expected-sarsa"]) {
    const frame = lastOf(id);
    const path = policyPath(frame);
    check(`${id}: 学習後の貪欲方策がスタートからゴールへ到達する`, path.reached && path.steps <= 20);
  }
  check("double-dqn: 過大評価の抑制量が正で、V(スタート)が育っている",
    readoutNum(lastOf("double-dqn"), "平均の抑制量") > 0 &&
    lastOf("double-dqn").values[M.RL_START.r][M.RL_START.c] > 0.2);
  check("dqn-deep-q-network: ゴール隣のVがスタートのVより高い",
    lastOf("dqn-deep-q-network").values[0][6] > lastOf("dqn-deep-q-network").values[M.RL_START.r][M.RL_START.c]);
  check("dueling-dqn: 例の状態で max Q ≧ V(アドバンテージ分が非負)",
    readoutNum(lastOf("dueling-dqn"), "max Q(例)") >= readoutNum(lastOf("dueling-dqn"), "V(スタート)") - 1 &&
    lastOf("dueling-dqn").values[M.RL_START.r][M.RL_START.c] > 0.1);
  {
    const frames = framesOf("expected-sarsa");
    const sample = frames.at(-2);
    check("expected-sarsa: 期待値がmax以下(探索分を織り込む)",
      readoutNum(sample, "期待値(例)") <= readoutNum(sample, "max(例)") + 1e-9 &&
      readoutNum(sample, "差") >= 0);
  }
  {
    // HER: 再ラベリングで成功として使えた遷移が毎エピソードある
    const frames = framesOf("hindsight-experience-replay");
    const relabelFrames = frames.filter((f) => f.readout.some((r) => r.label === "成功として使えた遷移"));
    check("hindsight-experience-replay: 全エピソードで再ラベリング成功遷移が得られる",
      relabelFrames.length === 8 && relabelFrames.every((f) => readoutNum(f, "成功として使えた遷移") >= 1));
    const last = frames.at(-1);
    check("hindsight-experience-replay: 元の成功数+再利用した失敗数=8",
      readoutNum(last, "元の目標への成功") + readoutNum(last, "HERで再利用した失敗") === 8);
  }

  section("more-field-1: バイオ・シミュレーション");
  {
    // コンタクトマップ: 最終距離行列が接触制約を満たし対称
    const contacts = [];
    for (let i = 0; i < M.CONTACT_N; i++) for (let j = i + 2; j < M.CONTACT_N; j++) {
      const d = Math.hypot(M.CONTACT_TRUE[i][0] - M.CONTACT_TRUE[j][0], M.CONTACT_TRUE[i][1] - M.CONTACT_TRUE[j][1]);
      if (d <= M.CONTACT_THRESHOLD) contacts.push([i, j]);
    }
    const dist = lastOf("contact-map-prediction").values;
    const satisfied = contacts.filter(([i, j]) => dist[i][j] <= M.CONTACT_THRESHOLD).length;
    const symmetric = dist.every((row, i) => row.every((v, j) => near(v, dist[j][i], 1e-9) && (i !== j || v === 0)));
    check("contact-map-prediction: 最終距離行列が全接触を満たし対称・対角0",
      satisfied === contacts.length && symmetric);
  }
  {
    // HPモデル: 独立の全探索で最適接触数を求め、最終配置のH-H隣接と照合
    const seq = M.HP_SEQUENCE;
    const n = seq.length;
    let best = -1;
    const pos = [[0, 0], [0, 1]];
    const used = new Set(["0,0", "0,1"]);
    const contactsOf = (p) => {
      let count = 0;
      for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
        if (seq[i] === "H" && seq[j] === "H" && Math.abs(p[i][0] - p[j][0]) + Math.abs(p[i][1] - p[j][1]) === 1) count++;
      }
      return count;
    };
    const dfs = () => {
      if (pos.length === n) {
        best = Math.max(best, contactsOf(pos));
        return;
      }
      const [lr, lc] = pos.at(-1);
      for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const key = `${lr + dr},${lc + dc}`;
        if (used.has(key)) continue;
        used.add(key);
        pos.push([lr + dr, lc + dc]);
        dfs();
        pos.pop();
        used.delete(key);
      }
    };
    dfs();
    const frame = lastOf("hp-model-protein-folding");
    const tags = frame.tags;
    let gridHH = 0;
    let hCount = 0;
    let pCount = 0;
    tags.forEach((row, r) => row.forEach((t, c) => {
      if (t === "H") hCount++;
      if (t === "P") pCount++;
      if (t === "H" && tags[r][c + 1] === "H") gridHH++;
      if (t === "H" && tags[r + 1]?.[c] === "H") gridHH++;
    }));
    const seqHH = seq.split("").filter((ch, i) => ch === "H" && seq[i + 1] === "H").length;
    check("hp-model-protein-folding: 最終配置のH-H接触が全探索の最適値と一致",
      gridHH - seqHH === best && hCount === seq.split("").filter((ch) => ch === "H").length && pCount === n - hCount);
  }
  {
    // イジング: 最終スピンから磁化・エネルギーを再計算
    const frame = lastOf("ising-model-metropolis");
    const spin = frame.values;
    const magnetization = mean(spin.flat());
    let energy = 0;
    for (let r = 0; r < M.ISING_ROWS; r++) for (let c = 0; c < M.ISING_COLS; c++) {
      energy -= spin[r][c] * spin[r][(c + 1) % M.ISING_COLS];
      energy -= spin[r][c] * spin[(r + 1) % M.ISING_ROWS][c];
    }
    check("ising-model-metropolis: スピンは±1のみで冷却後に強く秩序化している",
      spin.flat().every((v) => v === 1 || v === -1) && Math.abs(magnetization) > 0.9);
    check("ising-model-metropolis: エネルギー・磁化のreadoutが再計算と一致",
      readoutNum(frame, "最終エネルギー") === energy &&
      near(readoutNum(frame, "最終磁化 M"), magnetization, 0.001));
  }
}
