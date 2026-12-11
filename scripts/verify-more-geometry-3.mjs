// geometry-3 バッチ(25件)の独立照合。
// 可視化コードの計算結果を信頼せず、総当たり・定義式・最終フレームの図形
// (overlay の座標・点の状態)から再計算した値と突き合わせる。
// 入力定数だけを担当ファイルから import する(計算は共有しない)。

import * as G from "../src/lib/more-geometry-3-visualizers.ts";

const VIZ = G.MORE_GEOMETRY_3_VISUALIZERS;
const DATA = G.MORE_GEOMETRY_3_DATASETS;
const META = G.MORE_GEOMETRY_3_META;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const mean = (vs) => vs.reduce((s, v) => s + v, 0) / Math.max(1, vs.length);
const approx = (a, b, tol) => Math.abs(a - b) <= tol;
const num = (text, re) => {
  const m = text.match(re);
  return m ? Number(m[1]) : NaN;
};
function polygonArea(vs) {
  let s = 0;
  vs.forEach((v, i) => {
    const w = vs[(i + 1) % vs.length];
    s += v.x * w.y - w.x * v.y;
  });
  return Math.abs(s) / 2;
}
/** label の付いた overlay 線分列から多角形の頂点列を取り出す。 */
function overlayPolygon(frame, label) {
  return (frame.overlays ?? [])
    .filter((o) => o.kind === "line" && o.label === label)
    .map((o) => ({ x: o.x1, y: o.y1 }));
}
function pointInPolygon(p, vs) {
  let inside = false;
  vs.forEach((v, i) => {
    const w = vs[(i + 1) % vs.length];
    if ((v.y > p.y) !== (w.y > p.y) && p.x < ((w.x - v.x) * (p.y - v.y)) / (w.y - v.y) + v.x) inside = !inside;
  });
  return inside;
}
/** スナップショット点群を時刻ごとに取り出す。id は <prefix><個体>t<時刻>。 */
function snapshots(id, prefix) {
  const byTime = new Map();
  for (const p of DATA[id].points) {
    const m = p.id.match(new RegExp(`^${prefix}(\\d+)t(\\d+)$`));
    if (!m) continue;
    const t = Number(m[2]);
    if (!byTime.has(t)) byTime.set(t, []);
    byTime.get(t)[Number(m[1])] = p;
  }
  return [...byTime.entries()].sort((a, b) => a[0] - b[0]).map(([, pts]) => pts);
}
const lastFrame = (id) => VIZ[id]().at(-1);
const idsWithState = (frame, state) =>
  Object.entries(frame.pointStates).filter(([, s]) => s === state).map(([id]) => id);

export function runMoreGeometry3Checks({ check, section, checkWellFormed }) {
  section("geometry-3(構造): 25件のフレーム・データセット・meta");
  const ids = Object.keys(VIZ);
  check("geometry-3: 担当は25件で dataset/meta が全件そろう",
    ids.length === 25 && ids.every((id) => DATA[id] && META[id]?.chips?.length > 0));
  for (const id of ids) {
    const frames = VIZ[id]();
    checkWellFormed(id, frames);
    const pointIds = new Set(DATA[id].points.map((p) => p.id));
    const structural = frames.length >= 5 && frames.length <= 120
      && frames.every((f) => {
        const keys = Object.keys(f.pointStates);
        return keys.length === pointIds.size
          && keys.every((k) => pointIds.has(k))
          && f.segments.every((s) => pointIds.has(s.from) && pointIds.has(s.to))
          && /\d/.test(f.description);
      });
    check(`${id}: フレーム数5〜120・pointStates全点・segments実在id・説明に数値`, structural,
      `frames=${frames.length}`);
    check(`${id}: 決定性(2回生成して一致)`, JSON.stringify(frames) === JSON.stringify(VIZ[id]()));
  }

  section("geometry-3(幾何): クリッピング・パワー図・キャリパー・最小包含円");
  {
    // サザーランド・ホッジマン: 独立に半平面クリップして面積を比較
    let poly = G.SH_SUBJECT.map(([x, y]) => ({ x, y }));
    const planes = [
      (p) => p.x - G.SH_CLIP.minX, (p) => G.SH_CLIP.maxX - p.x,
      (p) => p.y - G.SH_CLIP.minY, (p) => G.SH_CLIP.maxY - p.y,
    ];
    for (const value of planes) {
      const out = [];
      poly.forEach((cur, i) => {
        const next = poly[(i + 1) % poly.length];
        const vc = value(cur);
        const vn = value(next);
        if (vc >= 0 && vn >= 0) out.push(next);
        else if (vc >= 0 && vn < 0) { const t = vc / (vc - vn); out.push({ x: cur.x + t * (next.x - cur.x), y: cur.y + t * (next.y - cur.y) }); }
        else if (vc < 0 && vn >= 0) { const t = vc / (vc - vn); out.push({ x: cur.x + t * (next.x - cur.x), y: cur.y + t * (next.y - cur.y) }, next); }
      });
      poly = out;
    }
    const drawn = overlayPolygon(lastFrame("polygon-clipping-sutherland-hodgman"), "poly");
    check("polygon-clipping-sutherland-hodgman: 最終多角形の面積が独立クリップと一致し、全頂点が矩形内",
      approx(polygonArea(drawn), polygonArea(poly), 1e-6)
      && drawn.every((p) => p.x >= G.SH_CLIP.minX - 1e-9 && p.x <= G.SH_CLIP.maxX + 1e-9
        && p.y >= G.SH_CLIP.minY - 1e-9 && p.y <= G.SH_CLIP.maxY + 1e-9),
      `drawn=${polygonArea(drawn)} expected=${polygonArea(poly)}`);
  }
  {
    // パワー図: セル面積の合計と、格子点のパワー距離による帰属との一致
    const frame = lastFrame("power-diagram");
    const cells = G.POWER_SITES.map((s) => overlayPolygon(frame, s.id));
    const total = cells.reduce((sum, c) => sum + polygonArea(c), 0);
    let mismatches = 0;
    let samples = 0;
    for (let gx = 0; gx < 40; gx++) for (let gy = 0; gy < 40; gy++) {
      const p = { x: gx / 4 + 0.013, y: gy / 4 + 0.017 };
      const powers = G.POWER_SITES.map((s) => (p.x - s.x) ** 2 + (p.y - s.y) ** 2 - s.w);
      const best = powers.indexOf(Math.min(...powers));
      samples++;
      if (!pointInPolygon(p, cells[best])) mismatches++;
    }
    check("power-diagram: 5セルの面積合計が領域100で、格子点の帰属がパワー距離の最小母点と一致",
      approx(total, 100, 0.01) && mismatches / samples < 0.02,
      `total=${total} mismatches=${mismatches}/${samples}`);
  }
  {
    // 回転キャリパー: 全ペア総当たりの直径・全辺法線の最小幅と比較
    const pts = G.RC_POLYGON.map(([x, y]) => ({ x, y }));
    let diameter = 0;
    pts.forEach((a) => pts.forEach((b) => { diameter = Math.max(diameter, dist(a, b)); }));
    let minWidth = Infinity;
    pts.forEach((a, i) => {
      const b = pts[(i + 1) % pts.length];
      const edge = { x: b.x - a.x, y: b.y - a.y };
      const len = Math.hypot(edge.x, edge.y);
      const width = Math.max(...pts.map((p) => Math.abs(edge.x * (p.y - a.y) - edge.y * (p.x - a.x)) / len));
      minWidth = Math.min(minWidth, width);
    });
    const desc = lastFrame("rotating-calipers").description;
    check("rotating-calipers: 最小幅・直径が総当たりと一致",
      approx(num(desc, /最小幅 ([\d.]+)/), minWidth, 0.01)
      && approx(num(desc, /直径 ([\d.]+)/), diameter, 0.01),
      `width=${minWidth} diameter=${diameter} desc=${desc}`);
  }
  {
    // ウェルツル: 2点直径円・3点外接円の候補を総当たりした最小包含円と比較
    const pts = G.WELZL_POINTS_RAW.map(([x, y]) => ({ x, y }));
    const candidates = [];
    pts.forEach((a, i) => pts.forEach((b, j) => {
      if (j > i) candidates.push({ c: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, r: dist(a, b) / 2 });
    }));
    pts.forEach((a, i) => pts.forEach((b, j) => pts.forEach((c, k) => {
      if (!(i < j && j < k)) return;
      const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
      if (Math.abs(d) < 1e-9) return;
      const ux = ((a.x ** 2 + a.y ** 2) * (b.y - c.y) + (b.x ** 2 + b.y ** 2) * (c.y - a.y) + (c.x ** 2 + c.y ** 2) * (a.y - b.y)) / d;
      const uy = ((a.x ** 2 + a.y ** 2) * (c.x - b.x) + (b.x ** 2 + b.y ** 2) * (a.x - c.x) + (c.x ** 2 + c.y ** 2) * (b.x - a.x)) / d;
      candidates.push({ c: { x: ux, y: uy }, r: Math.hypot(ux - a.x, uy - a.y) });
    })));
    const enclosing = candidates.filter((cand) => pts.every((p) => dist(p, cand.c) <= cand.r + 1e-9));
    const best = enclosing.reduce((m, cand) => (cand.r < m.r ? cand : m));
    const arc = (lastFrame("welzl-smallest-enclosing-circle").overlays ?? []).find((o) => o.kind === "arc");
    check("welzl-smallest-enclosing-circle: 最終円が総当たりの最小包含円と一致し全点を含む",
      arc && approx(arc.r, best.r, 1e-6) && approx(arc.cx, best.c.x, 1e-6) && approx(arc.cy, best.c.y, 1e-6)
      && pts.every((p) => dist(p, { x: arc.cx, y: arc.cy }) <= arc.r + 1e-9),
      `arc r=${arc?.r} best r=${best.r}`);
  }
  {
    // Shamos-Hoey: 全ペア総当たりで交差組を求め、報告された組と比較
    const segs = G.SH_SEGMENTS;
    const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const intersects = (s, t) => {
      const p1 = { x: s.a[0], y: s.a[1] };
      const p2 = { x: s.b[0], y: s.b[1] };
      const p3 = { x: t.a[0], y: t.a[1] };
      const p4 = { x: t.b[0], y: t.b[1] };
      const d1 = cross(p3, p4, p1);
      const d2 = cross(p3, p4, p2);
      const d3 = cross(p1, p2, p3);
      const d4 = cross(p1, p2, p4);
      return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
    };
    const pairs = [];
    segs.forEach((s, i) => segs.forEach((t, j) => { if (j > i && intersects(s, t)) pairs.push([s.id, t.id]); }));
    const desc = lastFrame("shamos-hoey-algorithm").description;
    const reported = desc.match(/線分 (s\d+) と (s\d+) が交差/);
    check("shamos-hoey-algorithm: 報告された交差組が総当たりの交差組に含まれ、判定回数が全ペア未満",
      reported && pairs.some(([a, b]) => (a === reported[1] && b === reported[2]) || (a === reported[2] && b === reported[1]))
      && num(desc, /隣接判定 (\d+) 回/) < (segs.length * (segs.length - 1)) / 2,
      `pairs=${JSON.stringify(pairs)} desc=${desc}`);
  }

  section("geometry-3(空間構造): 四分木・R木・シャドウキャスティング");
  {
    const expected = G.QT_POINTS_RAW
      .map(([x, y], i) => ({ x, y, i }))
      .filter((p) => p.x >= G.QT_QUERY.minX && p.x <= G.QT_QUERY.maxX && p.y >= G.QT_QUERY.minY && p.y <= G.QT_QUERY.maxY)
      .map((p) => `P${p.i}`).sort();
    const got = idsWithState(lastFrame("quad-tree"), "hull").sort();
    check("quad-tree: クエリ結果が総当たりの範囲内点と一致", JSON.stringify(got) === JSON.stringify(expected),
      `got=${got} expected=${expected}`);
  }
  {
    const overlaps = (r, q) => r.x1 <= q.x2 && r.x2 >= q.x1 && r.y1 <= q.y2 && r.y2 >= q.y1;
    const expected = G.RT_RECTS.filter((r) => overlaps(r, G.RT_QUERY)).map((r) => r.id).sort();
    const frame = lastFrame("r-tree");
    const got = idsWithState(frame, "hull").sort();
    const leafRects = (frame.overlays ?? []).filter((o) => o.kind === "rect" && /^L\d+$/.test(o.label ?? ""));
    const everyObjectInSomeLeaf = G.RT_RECTS.every((r) =>
      leafRects.some((leaf) => leaf.x1 <= r.x1 + 1e-9 && leaf.y1 <= r.y1 + 1e-9 && leaf.x2 >= r.x2 - 1e-9 && leaf.y2 >= r.y2 - 1e-9));
    check("r-tree: クエリ結果が総当たりと一致し、全矩形がどれかの葉MBRに含まれる",
      JSON.stringify(got) === JSON.stringify(expected) && everyObjectInSomeLeaf && leafRects.length >= 3,
      `got=${got} expected=${expected} leaves=${leafRects.length}`);
  }
  {
    const frame = lastFrame("recursive-shadowcasting");
    const visible = new Set(Object.entries(frame.pointStates)
      .filter(([, s]) => s === "hull" || s === "sweep" || s === "current").map(([id]) => id));
    const withinRadius = [...visible].every((id) => {
      const [x, y] = id.slice(1).split("_").map(Number);
      return Math.hypot(x - G.SC_VIEWER.x, y - G.SC_VIEWER.y) <= G.SC_RADIUS + 1e-9;
    });
    // 独立照合: 視点からセル中心への線分を細かくサンプリングし、壁セルを通れば遮蔽とみなす
    const wallSet = new Set(G.SC_WALLS.map(([x, y]) => `${x},${y}`));
    let agree = 0;
    let total = 0;
    for (let x = 0; x < G.SC_SIZE; x++) for (let y = 0; y < G.SC_SIZE; y++) {
      if (Math.hypot(x - G.SC_VIEWER.x, y - G.SC_VIEWER.y) > G.SC_RADIUS) continue;
      total++;
      let blocked = false;
      for (let t = 0.05; t < 0.95; t += 0.02) {
        const sx = Math.round(G.SC_VIEWER.x + (x - G.SC_VIEWER.x) * t);
        const sy = Math.round(G.SC_VIEWER.y + (y - G.SC_VIEWER.y) * t);
        if (wallSet.has(`${sx},${sy}`) && !(sx === x && sy === y)) { blocked = true; break; }
      }
      if (blocked !== visible.has(`c${x}_${y}`)) agree++;
    }
    check("recursive-shadowcasting: 可視セルは半径内・壁(7,5)の真後ろは影・隣接セルは可視・視線サンプリングと概ね一致",
      withinRadius && !visible.has("c8_5") && !visible.has("c9_5")
      && visible.has("c6_5") && visible.has("c5_6") && visible.has("c7_5")
      && agree / total > 0.8
      && num(frame.description, /可視セルは視点を含め (\d+) 個/) === visible.size,
      `visible=${visible.size} agree=${agree}/${total}`);
  }

  section("geometry-3(機械学習・検索): 森・LSH・正則化・SOM・SVM・t-SNE・Word2Vec");
  {
    const frames = VIZ["random-forest"]();
    const votes = G.RF_TREE_INFOS.map((info) => info.vote);
    const v1 = votes.filter((v) => v === 1).length;
    const majority = v1 * 2 > votes.length ? 1 : 0;
    const leafVoteOk = G.RF_TREE_INFOS.every((info, t) => {
      const leaf = (frames[t + 1].overlays ?? []).find((o) => o.kind === "rect"
        && G.RF_QUERY.x >= o.x1 && G.RF_QUERY.x <= o.x2 && G.RF_QUERY.y >= o.y1 && G.RF_QUERY.y <= o.y2);
      return leaf && leaf.label === `class${info.vote}`
        && info.bootstrap.length === G.RF_DATA.length
        && info.bootstrap.every((i) => i >= 0 && i < G.RF_DATA.length);
    });
    check("random-forest: 各木の葉領域がQの票と一致し、多数決が最終説明と一致",
      leafVoteOk && num(frames.at(-1).description, /Q はクラス (\d)/) === majority,
      `votes=${votes} majority=${majority}`);
  }
  {
    const bits = G.LSH_VECTORS.map((v) => G.LSH_NORMAL_ANGLES.map((a) =>
      (v.x * Math.cos(a) + v.y * Math.sin(a) >= 0 ? 1 : 0)));
    const hamming = bits.slice(1).map((row) => row.filter((b, k) => b !== bits[0][k]).length);
    const q = G.LSH_VECTORS[0];
    const cosines = G.LSH_VECTORS.slice(1).map((v) =>
      (v.x * q.x + v.y * q.y) / (Math.hypot(v.x, v.y) * Math.hypot(q.x, q.y)));
    const bestHamming = G.LSH_VECTORS[1 + hamming.indexOf(Math.min(...hamming))].id;
    const bestCosine = G.LSH_VECTORS[1 + cosines.indexOf(Math.max(...cosines))].id;
    const desc = lastFrame("random-projection-lsh").description;
    check("random-projection-lsh: ハッシュとハミング最寄りが再計算と一致し、真の最近傍とも一致",
      desc.includes(`ハッシュ ${bits[0].join("")}`) && bestHamming === bestCosine
      && desc.includes(`最寄り候補は ${bestHamming}`),
      `bits=${bits[0].join("")} hamming=${hamming} best=${bestHamming}/${bestCosine}`);
  }
  {
    const xs = G.RL_DATA.map(([x]) => x);
    const ys = G.RL_DATA.map(([, y]) => y);
    const mx = mean(xs);
    const my = mean(ys);
    const sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0);
    const sxy = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0);
    const lambda = G.RL_LAMBDAS.at(-1);
    const frame = lastFrame("ridge-lasso-regularization");
    const ridgeLine = (frame.overlays ?? []).find((o) => o.label === "ridge");
    const lassoLine = (frame.overlays ?? []).find((o) => o.label === "lasso");
    const ridgeSlope = (ridgeLine.y2 - ridgeLine.y1) / (ridgeLine.x2 - ridgeLine.x1);
    check("ridge-lasso-regularization: λ最大でLassoは水平(傾き厳密に0)、Ridgeの傾きが閉形式 Sxy/(Sxx+λ) と一致",
      approx(lassoLine.y2 - lassoLine.y1, 0, 1e-12)
      && approx(ridgeSlope, sxy / (sxx + lambda), 1e-9) && ridgeSlope > 0.1
      && Math.abs(sxy) - lambda / 2 < 0,
      `ridgeSlope=${ridgeSlope} expected=${sxy / (sxx + lambda)}`);
  }
  {
    const frame = lastFrame("self-organizing-map");
    const units = new Map();
    for (const o of frame.overlays ?? []) {
      const m = (o.label ?? "").match(/^u(\d+)-u(\d+)$/);
      if (!m) continue;
      units.set(Number(m[1]), { x: o.x1, y: o.y1 });
      units.set(Number(m[2]), { x: o.x2, y: o.y2 });
    }
    const unitList = [...units.values()];
    const qe = mean(G.SOM_DATA.map(([x, y]) => Math.min(...unitList.map((u) => dist({ x, y }, u)))));
    const firstError = num(VIZ["self-organizing-map"]()[0].description, /平均距離\)は ([\d.]+)/);
    check("self-organizing-map: 格子線から復元したユニットで量子化誤差を再計算すると最終説明と一致し初期より小さい",
      unitList.length === G.SOM_GRID.w * G.SOM_GRID.h
      && approx(qe, num(frame.description, /→([\d.]+) に下がり/), 0.01) && qe < firstError,
      `qe=${qe} first=${firstError}`);
  }
  {
    const frame = lastFrame("svm");
    const boundary = (frame.overlays ?? []).find((o) => o.label === "boundary");
    const marginPlus = (frame.overlays ?? []).find((o) => o.label === "margin+");
    const marginMinus = (frame.overlays ?? []).find((o) => o.label === "margin-");
    const side = (line, p) => (line.x2 - line.x1) * (p.y - line.y1) - (line.y2 - line.y1) * (p.x - line.x1);
    const signs = G.SVM_DATA.map((d) => Math.sign(side(boundary, d)) * d.label);
    const orientation = signs.filter((s) => s > 0).length >= signs.length / 2 ? 1 : -1;
    const errors = signs.filter((s) => s * orientation <= 0).length;
    const lineDist = (line, p) => Math.abs(side(line, p)) / Math.hypot(line.x2 - line.x1, line.y2 - line.y1);
    const marginWidth = lineDist(marginPlus, { x: marginMinus.x1, y: marginMinus.y1 });
    const supportIds = idsWithState(frame, "hull");
    const supportNear = supportIds.every((id) => {
      const p = DATA.svm.points.find((q) => q.id === id);
      return lineDist(boundary, p) <= marginWidth / 2 + 0.25;
    });
    check("svm: 最終境界が全点を正しく分け、マージン線間隔が説明と一致し、サポートベクターが境界近傍",
      errors === 0 && approx(marginWidth, num(frame.description, /マージン幅は ([\d.]+)/), 0.02)
      && supportIds.length >= 2 && supportNear,
      `errors=${errors} margin=${marginWidth} support=${supportIds}`);
  }
  {
    // t-SNE: perplexity から P を独立に作り、最終埋め込みで KL を再計算
    const high = G.TSNE_HIGH;
    const n = high.length;
    const cond = high.map((a, i) => {
      let beta = 1;
      let lo = -Infinity;
      let hi = Infinity;
      let row = new Array(n).fill(0);
      for (let iter = 0; iter < 80; iter++) {
        row = high.map((b, j) => (i === j ? 0 : Math.exp(-beta * a.reduce((s, v, k) => s + (v - b[k]) ** 2, 0))));
        const sum = row.reduce((s, v) => s + v, 0) || 1e-12;
        row = row.map((v) => v / sum);
        const perplexity = Math.exp(-row.reduce((s, p) => s + (p > 1e-12 ? p * Math.log(p) : 0), 0));
        if (Math.abs(perplexity - G.TSNE_PERPLEXITY) < 1e-4) break;
        if (perplexity > G.TSNE_PERPLEXITY) { lo = beta; beta = hi === Infinity ? beta * 2 : (beta + hi) / 2; }
        else { hi = beta; beta = lo === -Infinity ? beta / 2 : (beta + lo) / 2; }
      }
      return row;
    });
    const P = cond.map((row, i) => row.map((p, j) => Math.max((p + cond[j][i]) / (2 * n), 1e-12)));
    const Y = snapshots("t-sne-dimensionality-reduction", "A").at(-1);
    const numQ = Y.map((a, i) => Y.map((b, j) => (i === j ? 0 : 1 / (1 + dist(a, b) ** 2))));
    const sumQ = numQ.flat().reduce((s, v) => s + v, 0);
    let kl = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (i !== j) kl += P[i][j] * Math.log(P[i][j] / Math.max(numQ[i][j] / sumQ, 1e-12));
    }
    const frames = VIZ["t-sne-dimensionality-reduction"]();
    check("t-sne-dimensionality-reduction: 最終埋め込みから再計算したKLが説明と一致し初期より小さい",
      approx(kl, num(frames.at(-1).description, /→([\d.]+) まで下がり/), 0.01)
      && kl < num(frames[0].description, /KL\(P\|\|Q\)=([\d.]+)/),
      `kl=${kl}`);
  }
  for (const [id, mode] of [["word2vec-cbow", "CBOW"], ["word2vec-skip-gram", "Skip-gram"]]) {
    const frames = VIZ[id]();
    const firstLoss = num(frames[0].description, /平均損失 ([\d.]+)/);
    const lastLoss = num(frames.at(-1).description, /→([\d.]+)、/);
    const snap = snapshots(id, "W").at(-1);
    const cat = { x: snap[0].x - 5, y: snap[0].y - 5 };
    let nearest = 1;
    let bestCos = -Infinity;
    snap.forEach((p, i) => {
      if (i === 0) return;
      const v = { x: p.x - 5, y: p.y - 5 };
      const cos = (cat.x * v.x + cat.y * v.y) / ((Math.hypot(cat.x, cat.y) * Math.hypot(v.x, v.y)) || 1);
      if (cos > bestCos) { bestCos = cos; nearest = i; }
    });
    check(`${id}(${mode}): 損失が下がり、「猫」の最近傍語が最終埋め込みからの再計算と一致`,
      lastLoss < firstLoss
      && frames.at(-1).description.includes(`「猫」の最近傍は「${G.W2V_VOCAB[nearest]}」`)
      && approx(bestCos, num(frames.at(-1).description, /コサイン類似度 ([\d.]+)/), 0.01),
      `loss ${firstLoss}->${lastLoss} nearest=${G.W2V_VOCAB[nearest]} cos=${bestCos}`);
  }

  section("geometry-3(制御・群れ・最適化): 軌道追従とシミュレーションの不変条件");
  {
    const frames = VIZ["pure-pursuit-path-tracking"]();
    const trail = DATA["pure-pursuit-path-tracking"].points.filter((p) => /^V\d+$/.test(p.id));
    const finalPos = trail.at(-1);
    const segDist = (p, a, b) => {
      const t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y))
        / ((b.x - a.x) ** 2 + (b.y - a.y) ** 2 || 1)));
      return dist(p, { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
    };
    const cte = Math.min(...G.PP_PATH.slice(1).map((p, i) => segDist(finalPos, G.PP_PATH[i], p)));
    const mid = frames[Math.floor(frames.length / 2)].description;
    const kappa = num(mid, /κ=2sinα\/Ld=(-?[\d.]+)/);
    const delta = num(mid, /操舵角 δ=atan\(κL\)=(-?[\d.]+)°/);
    check("pure-pursuit-path-tracking: 終端で横偏差が小さく、δ=atan(κL) が説明の数値で成り立つ",
      finalPos.x > 9.5 && cte < 0.45
      && approx(delta, (Math.atan(kappa * G.PP_WHEELBASE) * 180) / Math.PI, 0.6),
      `cte=${cte} kappa=${kappa} delta=${delta}`);
  }
  {
    const frames = VIZ["stanley-controller"]();
    const mid = frames[Math.floor(frames.length / 2)].description;
    const e = num(mid, /横偏差 e=(-?[\d.]+)/);
    const thetaE = num(mid, /方位誤差 θe=(-?[\d.]+)°/);
    const delta = num(mid, /操舵角 δ=θe\+atan2\(k·e, v\)=(-?[\d.]+)°/);
    const expected = thetaE + (Math.atan2(G.ST_GAIN * e, G.ST_SPEED) * 180) / Math.PI;
    check("stanley-controller: δ=θe+atan2(k·e, v) が説明の数値で成り立ち、最終横偏差が小さい",
      approx(delta, expected, 0.6)
      && Math.abs(num(frames.at(-1).description, /横偏差は e=(-?[\d.]+)/)) < 0.1,
      `e=${e} thetaE=${thetaE} delta=${delta} expected=${expected}`);
  }
  {
    const snaps = snapshots("predator-prey-flocking", "A");
    const finalSnap = snaps.at(-1);
    const prey = finalSnap.slice(0, G.PRED_PREY_COUNT);
    const pred = finalSnap[G.PRED_PREY_COUNT];
    const minD = Math.min(...prey.map((p) => dist(p, pred)));
    const center = { x: mean(prey.map((p) => p.x)), y: mean(prey.map((p) => p.y)) };
    const spread = mean(prey.map((p) => dist(p, center)));
    const desc = lastFrame("predator-prey-flocking").description;
    check("predator-prey-flocking: 最終スナップショットから再計算した最寄り距離・広がりが説明と一致し捕まっていない",
      approx(minD, num(desc, /最寄り距離 ([\d.]+)/), 0.01)
      && approx(spread, num(desc, /広がり ([\d.]+)/), 0.01) && minD > 0.8,
      `minD=${minD} spread=${spread}`);
  }
  {
    const snaps = snapshots("quorum-sensing-bee", "B");
    const finalSnap = snaps.at(-1);
    const anchors = [...G.BEE_SITES, { id: "H", x: 5, y: 5 }];
    const counts = { A: 0, B: 0, C: 0, H: 0 };
    finalSnap.forEach((bee) => {
      const nearest = anchors.reduce((best, a) => (dist(bee, a) < dist(bee, best) ? a : best), anchors[0]);
      counts[nearest.id]++;
    });
    const desc = lastFrame("quorum-sensing-bee").description;
    const bestSite = G.BEE_SITES.reduce((a, b) => (b.quality > a.quality ? b : a));
    check("quorum-sensing-bee: 最終位置から数えた支持者数が説明と一致し、最高品質の候補地が定足数に達した",
      counts.A === num(desc, /A=(\d+)/) && counts.B === num(desc, /B=(\d+)/) && counts.C === num(desc, /C=(\d+)/)
      && counts[bestSite.id] >= G.BEE_QUORUM
      && counts.A + counts.B + counts.C + counts.H === G.BEE_COUNT,
      `counts=${JSON.stringify(counts)}`);
  }
  {
    const snaps = snapshots("steering-behaviors", "A");
    const first = snaps[0];
    const last = snaps.at(-1);
    const desc = lastFrame("steering-behaviors").description;
    check("steering-behaviors: arriveは目標近傍で減速停止し、seekは高速のまま近づき、fleeは脅威から離れた",
      dist(last[1], G.SB_TARGET) < 0.2
      && num(desc, /arrive は距離 [\d.]+・速度 ([\d.]+)/) < 0.05
      && dist(last[0], G.SB_TARGET) < 0.5
      && num(desc, /seek は目標まで距離 [\d.]+ まで近づいたが速度 ([\d.]+)/) > 0.2
      && dist(last[2], G.SB_THREAT) > dist(first[2], G.SB_THREAT) + 3,
      `seek=${dist(last[0], G.SB_TARGET)} arrive=${dist(last[1], G.SB_TARGET)} flee=${dist(last[2], G.SB_THREAT)}`);
  }
  {
    const frame = lastFrame("topological-interaction-flocking");
    const snap = snapshots("topological-interaction-flocking", "A").at(-1);
    const focal = snap[0];
    const nearest = snap.map((p, j) => ({ j, d: dist(focal, p) }))
      .filter(({ j }) => j !== 0).sort((a, b) => a.d - b.d).slice(0, G.TOPO_K).map(({ j }) => j).sort((a, b) => a - b);
    const t = snapshots("topological-interaction-flocking", "A").length - 1;
    const linked = frame.segments
      .filter((s) => s.from === `A0t${t}`)
      .map((s) => Number(s.to.match(/^A(\d+)t/)[1])).sort((a, b) => a - b);
    const frames = VIZ["topological-interaction-flocking"]();
    check("topological-interaction-flocking: 線で結ばれた近傍が近い順k羽と一致し、秩序変数が上がった",
      JSON.stringify(linked) === JSON.stringify(nearest)
      && num(frame.description, /→([\d.]+) まで上がり/) > 0.9
      && num(frame.description, /→([\d.]+) まで上がり/) > num(frames[0].description, /秩序変数\)は ([\d.]+)/),
      `linked=${linked} nearest=${nearest}`);
  }
  {
    const snaps = snapshots("vicsek-model", "A");
    const prev = snaps.at(-2);
    const last = snaps.at(-1);
    const headings = last.map((p, i) => {
      let dx = p.x - prev[i].x;
      let dy = p.y - prev[i].y;
      if (dx > G.VICSEK_BOX / 2) dx -= G.VICSEK_BOX;
      if (dx < -G.VICSEK_BOX / 2) dx += G.VICSEK_BOX;
      if (dy > G.VICSEK_BOX / 2) dy -= G.VICSEK_BOX;
      if (dy < -G.VICSEK_BOX / 2) dy += G.VICSEK_BOX;
      return Math.atan2(dy, dx);
    });
    const phi = Math.hypot(mean(headings.map(Math.cos)), mean(headings.map(Math.sin)));
    const frames = VIZ["vicsek-model"]();
    check("vicsek-model: 最終2スナップショットの変位から再計算した秩序変数が高く、初期より上がった",
      phi > 0.85
      && num(frames.at(-1).description, /φ=[\d.]+→([\d.]+)/) > num(frames[0].description, /φ=\|平均の向きベクトル\| は ([\d.]+)/),
      `phiFromDisplacement=${phi}`);
  }
  for (const [id, objective, count] of [
    ["slime-mold-algorithm", G.smaObjective, G.SMA_AGENTS],
    ["whale-optimization-algorithm", G.woaObjective, G.WOA_WHALES],
  ]) {
    const frames = VIZ[id]();
    const bests = frames.map((f) => num(f.description, /最良値は (?:[\d.]+→)?([\d.]+)/));
    const monotonic = bests.every((v, i) => i === 0 || v <= bests[i - 1] + 1e-9);
    const snaps = snapshots(id, "A");
    const initialMin = Math.min(...snaps[0].map(objective));
    const finalMin = Math.min(...snaps.at(-1).map(objective));
    check(`${id}: 最良値が単調に下がり、最終個体群の最小目的関数が初期より小さい(個体数 ${count})`,
      monotonic && finalMin < initialMin && snaps.at(-1).length === count,
      `bests=${bests.map((v) => v.toFixed(3)).join(",")} initialMin=${initialMin} finalMin=${finalMin}`);
  }
  {
    const frames = VIZ["whale-optimization-algorithm"]();
    const mid = frames[Math.floor(frames.length / 2)].description;
    const m = mid.match(/包囲 (\d+)・らせん (\d+)・ランダム探索 (\d+)/);
    check("whale-optimization-algorithm: 行動の内訳の合計がクジラ数と一致",
      m && Number(m[1]) + Number(m[2]) + Number(m[3]) === G.WOA_WHALES, `mid=${mid}`);
  }
}
