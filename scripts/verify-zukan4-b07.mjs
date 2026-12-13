// zukan4 バッチ b07(geometry型、20件)の独立照合。
// 入力定数だけを可視化ファイルから共有し、計算はここで別に書いた参照実装・
// 総当たり・不変条件で確かめる(可視化コードの結果をそのまま信じない)。
import {
  ZUKAN4_B07_VISUALIZERS as VIZ,
  ZUKAN4_B07_DATASETS as DATA,
  ZUKAN4_B07_META as META,
  B07_HAM_A,
  B07_HAM_B,
  B07_TUKEY_POINTS,
  B07_TUKEY_CANDIDATES,
  B07_CHEB_POLYGON,
  B07_RITTER_POINTS,
  B07_OBB_POINTS,
  B07_BVH_POINTS,
  B07_SAP_BOXES,
  B07_HASH_POINTS,
  B07_HASH_QUERY,
  B07_HASH_RADIUS,
  B07_CHAOS_VERTICES,
  B07_CHAOS_COUNT,
  B07_MS_ISO,
  B07_MS_BLOBS,
  B07_MS_BASE,
  B07_BO_SEGMENTS,
  B07_WIND_POLYGON,
  B07_WIND_QUERIES,
  B07_MEDIAL_GRID,
  B07_LLOYD_SITES,
  B07_LLOYD_ITERATIONS,
  B07_QEM_HEIGHTS,
  B07_QEM_COLLAPSES,
} from "../src/lib/zukan4-b07-visualizers.ts";

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const approx = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;
const idsWithState = (frame, state) =>
  Object.entries(frame.pointStates)
    .filter(([, s]) => s === state)
    .map(([id]) => id);
const shownCount = (frame) =>
  Object.values(frame.pointStates).filter((s) => s !== "idle").length;
function pointMap(id) {
  return new Map(DATA[id].points.map((p) => [p.id, [p.x, p.y]]));
}

export function runZukan4B07Checks({ check, section, checkWellFormed }) {
  section("zukan4-b07: 共通構造(20件)");
  const ids = Object.keys(VIZ);
  check("zukan4-b07: 担当20件すべて登録", ids.length === 20, `got=${ids.length}`);
  for (const id of ids) {
    const frames = VIZ[id]();
    checkWellFormed(id, frames);
    check(`${id}: 決定性(2回生成して一致)`,
      JSON.stringify(frames) === JSON.stringify(VIZ[id]()));
    const points = DATA[id].points;
    const idSet = new Set(points.map((p) => p.id));
    check(`${id}: dataset/meta が揃い点idが一意`,
      points.length === idSet.size && (META[id]?.chips?.length ?? 0) > 0);
    check(`${id}: フレーム数5〜120`, frames.length >= 5 && frames.length <= 120,
      `frames=${frames.length}`);
    let structureOk = true;
    let spreadOk = false;
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    spreadOk =
      Math.max(...xs) - Math.min(...xs) >= 6 &&
      Math.max(...ys) - Math.min(...ys) >= 6;
    for (const frame of frames) {
      if (Object.keys(frame.pointStates).length !== points.length) structureOk = false;
      for (const s of frame.segments)
        if (!idSet.has(s.from) || !idSet.has(s.to)) structureOk = false;
      if (!/[0-9]/.test(frame.description)) structureOk = false;
    }
    check(`${id}: pointStates全点・segments実在id・descriptionに数値`, structureOk);
    check(`${id}: 点が画面いっぱいに広がる(幅・高さとも6以上)`, spreadOk,
      `w=${(Math.max(...xs) - Math.min(...xs)).toFixed(2)} h=${(Math.max(...ys) - Math.min(...ys)).toFixed(2)}`);
  }

  section("zukan4-b07: ハムサンドイッチ / Tukey深さ / Chebyshev中心");
  {
    const frames = VIZ["ham-sandwich-cut"]();
    const line = frames.at(-1).overlays.find((o) => o.kind === "line");
    const side = (p) =>
      (line.x2 - line.x1) * (p[1] - line.y1) - (line.y2 - line.y1) * (p[0] - line.x1);
    const aLeft = B07_HAM_A.filter((p) => side(p) > 0).length;
    const bLeft = B07_HAM_B.filter((p) => side(p) > 0).length;
    check("ham-sandwich-cut: 最終直線がA・Bとも4/4に二等分",
      aLeft === 4 && bLeft === 4, `A=${aLeft} B=${bLeft}`);
  }
  {
    // 深さを720方向の総当たりで独立計算
    const bruteDepth = (q) => {
      let best = Infinity;
      for (let k = 0; k < 1440; k++) {
        const t = (k / 1440) * Math.PI * 2;
        const u = [Math.cos(t), Math.sin(t)];
        const c = B07_TUKEY_POINTS.filter(
          (p) => (p[0] - q[0]) * u[0] + (p[1] - q[1]) * u[1] >= -1e-9).length;
        best = Math.min(best, c);
      }
      return best;
    };
    const depths = B07_TUKEY_CANDIDATES.map(bruteDepth);
    const bestIdx = depths.indexOf(Math.max(...depths));
    const frames = VIZ["tukey-depth"]();
    check("tukey-depth: 最終フレームの最深候補が総当たりと一致",
      idsWithState(frames.at(-1), "hull").includes(`C${bestIdx}`),
      `expected=C${bestIdx} depths=[${depths}]`);
    check("tukey-depth: 最終descriptionの深さが総当たりと一致",
      frames.at(-1).description.includes(`深さ ${depths[bestIdx]}`));
  }
  {
    const frames = VIZ["chebyshev-center"]();
    const circle = frames.at(-1).overlays.find((o) => o.kind === "arc");
    const center = [circle.cx, circle.cy];
    const edgeDist = B07_CHEB_POLYGON.map((a, i) => {
      const b = B07_CHEB_POLYGON[(i + 1) % B07_CHEB_POLYGON.length];
      const cross = (b[0] - a[0]) * (center[1] - a[1]) - (b[1] - a[1]) * (center[0] - a[0]);
      return cross / dist(a, b);
    });
    check("chebyshev-center: 円が多角形内に収まる(全辺までの距離≧r)",
      Math.min(...edgeDist) >= circle.r - 1e-6,
      `minEdge=${Math.min(...edgeDist)} r=${circle.r}`);
    // 格子探索で「もっと大きい円が置ける場所がない」ことを確認
    let gridBest = 0;
    for (let x = 0; x <= 10; x += 0.05)
      for (let y = 0; y <= 10; y += 0.05) {
        const d = Math.min(...B07_CHEB_POLYGON.map((a, i) => {
          const b = B07_CHEB_POLYGON[(i + 1) % B07_CHEB_POLYGON.length];
          return ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / dist(a, b);
        }));
        gridBest = Math.max(gridBest, d);
      }
    check("chebyshev-center: 半径が格子探索の最良値とほぼ一致(最適)",
      circle.r >= gridBest - 0.01 && circle.r <= gridBest + 0.08,
      `r=${circle.r} grid=${gridBest}`);
  }

  section("zukan4-b07: Ritter / OBB / BVH");
  {
    const frames = VIZ["ritter-bounding-sphere"]();
    const circle = frames.at(-1).overlays.find((o) => o.kind === "arc");
    const maxD = Math.max(...B07_RITTER_POINTS.map((p) => dist(p, [circle.cx, circle.cy])));
    check("ritter-bounding-sphere: 全点が円内", maxD <= circle.r + 1e-9,
      `maxD=${maxD} r=${circle.r}`);
    let diameter = 0;
    for (const a of B07_RITTER_POINTS)
      for (const b of B07_RITTER_POINTS) diameter = Math.max(diameter, dist(a, b));
    check("ritter-bounding-sphere: 半径が下限(直径/2)以上で近似として妥当",
      circle.r >= diameter / 2 - 1e-9 && circle.r <= diameter * 0.75,
      `r=${circle.r} diameter=${diameter}`);
  }
  {
    const frames = VIZ["oriented-bounding-box"]();
    const lines = frames.at(-1).overlays.filter((o) => o.kind === "line");
    const corners = lines.map((o) => [o.x1, o.y1]);
    let area2 = 0;
    corners.forEach((c, i) => {
      const n = corners[(i + 1) % 4];
      area2 += c[0] * n[1] - n[0] * c[1];
    });
    const area = Math.abs(area2) / 2;
    // 全方向を0.25°刻みで総当たりした最小面積と比較
    let brute = Infinity;
    for (let deg = 0; deg < 180; deg += 0.25) {
      const t = (deg * Math.PI) / 180;
      const u = [Math.cos(t), Math.sin(t)];
      const v = [-u[1], u[0]];
      const us = B07_OBB_POINTS.map((p) => p[0] * u[0] + p[1] * u[1]);
      const vs = B07_OBB_POINTS.map((p) => p[0] * v[0] + p[1] * v[1]);
      brute = Math.min(brute,
        (Math.max(...us) - Math.min(...us)) * (Math.max(...vs) - Math.min(...vs)));
    }
    check("oriented-bounding-box: 面積が全方向総当たりの最小と一致",
      approx(area, brute, 0.05), `area=${area} brute=${brute}`);
    const inside = B07_OBB_POINTS.every((p) => {
      const signs = corners.map((c, i) => {
        const n = corners[(i + 1) % 4];
        return (n[0] - c[0]) * (p[1] - c[1]) - (n[1] - c[1]) * (p[0] - c[0]);
      });
      return signs.every((s) => s >= -1e-9) || signs.every((s) => s <= 1e-9);
    });
    check("oriented-bounding-box: 全点が箱内", inside);
  }
  {
    const frames = VIZ["bvh-construction-sah"]();
    const leafMatch = frames.at(-1).description.match(/葉(\d+)個/);
    const rects = frames.at(-1).overlays.filter((o) => o.kind === "rect");
    check("bvh-construction-sah: 葉の数が最終フレームの箱の数と一致",
      leafMatch && Number(leafMatch[1]) === rects.length && rects.length >= 4,
      `leaves=${leafMatch?.[1]} rects=${rects.length}`);
    const covered = B07_BVH_POINTS.every((p) =>
      rects.some((r) => p[0] >= r.x1 && p[0] <= r.x2 && p[1] >= r.y1 && p[1] <= r.y2));
    check("bvh-construction-sah: 全物体がどれかの葉に含まれる", covered);
    const cost = rects.reduce((s, r) => {
      const n = B07_BVH_POINTS.filter(
        (p) => p[0] >= r.x1 && p[0] <= r.x2 && p[1] >= r.y1 && p[1] <= r.y2).length;
      return s + 2 * (r.x2 - r.x1 + r.y2 - r.y1) * n;
    }, 0);
    const descCost = Number(frames.at(-1).description.match(/和\)は ([\d.]+)/)?.[1]);
    check("bvh-construction-sah: 葉コスト合計がdescriptionと一致",
      approx(cost, descCost, 0.02), `cost=${cost} desc=${descCost}`);
  }

  section("zukan4-b07: Sweep and Prune / 空間ハッシュ");
  {
    const brute = [];
    B07_SAP_BOXES.forEach((a, i) =>
      B07_SAP_BOXES.forEach((b, j) => {
        if (i < j && a.min[0] < b.max[0] && b.min[0] < a.max[0] &&
            a.min[1] < b.max[1] && b.min[1] < a.max[1]) brute.push(`B${i}|B${j}`);
      }));
    const frames = VIZ["sweep-and-prune-collision"]();
    const got = frames.at(-1).segments.map((s) => [s.from, s.to].sort().join("|"));
    check("sweep-and-prune-collision: 候補組が総当たりと一致",
      JSON.stringify([...got].sort()) === JSON.stringify([...brute].sort()),
      `got=[${got}] brute=[${brute}]`);
  }
  {
    const brute = B07_HASH_POINTS
      .map((p, i) => [dist(p, B07_HASH_QUERY), i])
      .filter(([d]) => d <= B07_HASH_RADIUS)
      .map(([, i]) => `P${i}`);
    const frames = VIZ["spatial-hashing"]();
    const got = idsWithState(frames.at(-1), "hull");
    check("spatial-hashing: 半径内の点が総当たりと一致",
      JSON.stringify([...got].sort()) === JSON.stringify([...brute].sort()),
      `got=[${got}] brute=[${brute}]`);
  }

  section("zukan4-b07: Hilbert / Morton / ドラゴン");
  {
    const frames = VIZ["hilbert-curve"]();
    const map = pointMap("hilbert-curve");
    const segs = frames.at(-1).segments;
    const cells = new Set([...map.values()].map(([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`));
    const adjacent = segs.every((s) => {
      const a = map.get(s.from);
      const b = map.get(s.to);
      const step = 8.8 / 7;
      return approx(Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]), step, 1e-6);
    });
    check("hilbert-curve: 64セルを重複なく隣接移動だけで辿る",
      cells.size === 64 && segs.length === 63 && adjacent);
  }
  {
    const frames = VIZ["morton-order-z-curve"]();
    const map = pointMap("morton-order-z-curve");
    const encode = (x, y) => {
      let code = 0;
      for (let i = 0; i < 3; i++) {
        code |= ((x >> i) & 1) << (2 * i);
        code |= ((y >> i) & 1) << (2 * i + 1);
      }
      return code;
    };
    const codes = frames.at(-1).segments.map((s) => {
      const [x, y] = map.get(s.from);
      return encode(Math.round((x - 0.6) / 8.8 * 7), Math.round((y - 0.6) / 8.8 * 7));
    });
    const last = map.get(frames.at(-1).segments.at(-1).to);
    codes.push(encode(Math.round((last[0] - 0.6) / 8.8 * 7),
      Math.round((last[1] - 0.6) / 8.8 * 7)));
    check("morton-order-z-curve: 符号が0..63の昇順に並ぶ",
      codes.every((c, i) => c === i), `codes=[${codes.slice(0, 8)}...]`);
  }
  {
    const frames = VIZ["dragon-curve"]();
    const map = pointMap("dragon-curve");
    const segs = frames.at(-1).segments;
    const lengths = segs.map((s) => dist(map.get(s.from), map.get(s.to)));
    check("dragon-curve: 256区間すべて同じ長さ",
      segs.length === 256 && lengths.every((l) => approx(l, lengths[0], 1e-6)));
    // 折れ目の左右列を独立生成して符号列と照合
    let turns = [];
    for (let i = 0; i < 8; i++) turns = [...turns, 1, ...[...turns].reverse().map((t) => -t)];
    const signs = [];
    for (let i = 0; i + 1 < segs.length; i++) {
      const a = map.get(segs[i].from);
      const b = map.get(segs[i].to);
      const c = map.get(segs[i + 1].to);
      signs.push(Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])));
    }
    check("dragon-curve: 折れ目の左右列が再帰生成と一致",
      JSON.stringify(signs) === JSON.stringify(turns));
  }

  section("zukan4-b07: シダ / カオスゲーム / ペンローズ");
  {
    const frames = VIZ["barnsley-fern-ifs"]();
    const pts = DATA["barnsley-fern-ifs"].points;
    check("barnsley-fern-ifs: 最終フレームで700点すべて表示",
      shownCount(frames.at(-1)) === 700);
    check("barnsley-fern-ifs: 点が表示範囲内に収まる",
      pts.every((p) => p.x >= -0.5 && p.x <= 10.5 && p.y >= -0.5 && p.y <= 10.5));
  }
  {
    const frames = VIZ["chaos-game"]();
    const [a, b, c] = B07_CHAOS_VERTICES;
    const bary = (p) => {
      const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
      const u = ((b[1] - c[1]) * (p[0] - c[0]) + (c[0] - b[0]) * (p[1] - c[1])) / d;
      const v = ((c[1] - a[1]) * (p[0] - c[0]) + (a[0] - c[0]) * (p[1] - c[1])) / d;
      return [u, v, 1 - u - v];
    };
    const pts = DATA["chaos-game"].points.filter((p) => p.id.startsWith("C"));
    check("chaos-game: 全点が三角形内(重心座標がすべて0以上)",
      pts.length === B07_CHAOS_COUNT &&
        pts.every((p) => bary([p.x, p.y]).every((w) => w >= -1e-9)));
    // 中央の逆三角形(重心座標がすべて1/2未満の領域)に点が入らない
    check("chaos-game: 中央の穴に点が入らない",
      pts.every((p) => bary([p.x, p.y]).some((w) => w >= 0.5 - 1e-9)));
    check("chaos-game: 最終フレームで全点表示",
      shownCount(frames.at(-1)) === B07_CHAOS_COUNT + 3);
  }
  {
    // 細分化を独立に再実装して三角形数と面積保存を照合
    const phi = (1 + Math.sqrt(5)) / 2;
    let tris = [];
    for (let i = 0; i < 10; i++) {
      let b = [Math.cos(i * Math.PI / 5), Math.sin(i * Math.PI / 5)];
      let c = [Math.cos((i + 1) * Math.PI / 5), Math.sin((i + 1) * Math.PI / 5)];
      if (i % 2 === 0) [b, c] = [c, b];
      tris.push([0, [0, 0], b, c]);
    }
    const area = (list) => list.reduce((s, [, a, b, c]) =>
      s + Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2, 0);
    const initialArea = area(tris);
    for (let iter = 0; iter < 4; iter++) {
      const out = [];
      for (const [color, a, b, c] of tris) {
        if (color === 0) {
          const p = [a[0] + (b[0] - a[0]) / phi, a[1] + (b[1] - a[1]) / phi];
          out.push([0, c, p, b], [1, p, c, a]);
        } else {
          const q = [b[0] + (a[0] - b[0]) / phi, b[1] + (a[1] - b[1]) / phi];
          const r = [b[0] + (c[0] - b[0]) / phi, b[1] + (c[1] - b[1]) / phi];
          out.push([1, r, c, a], [1, q, r, b], [0, r, q, a]);
        }
      }
      tris = out;
    }
    const frames = VIZ["penrose-tiling"]();
    check("penrose-tiling: 三角形数が独立細分化と一致し面積が保存される",
      frames.at(-1).description.includes(`三角形は ${tris.length}個`) &&
        approx(area(tris), initialArea, 1e-9),
      `tris=${tris.length} area=${area(tris)} initial=${initialArea}`);
  }

  section("zukan4-b07: マーチングスクエア / Bentley–Ottmann / 巻き数");
  {
    const field = (p) => {
      let v = B07_MS_BASE;
      for (const blob of B07_MS_BLOBS) {
        const d = dist(p, blob.center);
        v += blob.amp * Math.exp(-(d * d) / (2 * blob.sigma * blob.sigma));
      }
      return v;
    };
    const frames = VIZ["marching-squares"]();
    const map = pointMap("marching-squares");
    const endpoints = frames.at(-1).segments.flatMap((s) => [s.from, s.to]);
    check("marching-squares: 交点の場の値が等値に近い(補間位置)",
      endpoints.length > 10 &&
        endpoints.every((id) => Math.abs(field(map.get(id)) - B07_MS_ISO) < 0.03),
      `segments=${frames.at(-1).segments.length}`);
  }
  {
    const intersect = (s, t) => {
      const d1 = [s[1][0] - s[0][0], s[1][1] - s[0][1]];
      const d2 = [t[1][0] - t[0][0], t[1][1] - t[0][1]];
      const denom = d1[0] * d2[1] - d1[1] * d2[0];
      if (Math.abs(denom) < 1e-12) return null;
      const w = [t[0][0] - s[0][0], t[0][1] - s[0][1]];
      const u = (w[0] * d2[1] - w[1] * d2[0]) / denom;
      const v = (w[0] * d1[1] - w[1] * d1[0]) / denom;
      return u > 0 && u < 1 && v > 0 && v < 1
        ? [s[0][0] + d1[0] * u, s[0][1] + d1[1] * u]
        : null;
    };
    const brute = [];
    B07_BO_SEGMENTS.forEach((s, i) =>
      B07_BO_SEGMENTS.forEach((t, j) => {
        if (i < j) {
          const p = intersect(s, t);
          if (p) brute.push(p);
        }
      }));
    const frames = VIZ["bentley-ottmann-segment-intersection"]();
    const foundIds = idsWithState(frames.at(-1), "hull");
    const map = pointMap("bentley-ottmann-segment-intersection");
    const matched = brute.every((p) =>
      foundIds.some((id) => dist(map.get(id), p) < 1e-6));
    check("bentley-ottmann: 交点の個数と位置が総当たりと一致",
      foundIds.length === brute.length && matched,
      `found=${foundIds.length} brute=${brute.length}`);
  }
  {
    // 角度の合計による巻き数の独立計算
    const angleWinding = (q) => {
      let sum = 0;
      B07_WIND_POLYGON.forEach((a, i) => {
        const b = B07_WIND_POLYGON[(i + 1) % B07_WIND_POLYGON.length];
        const va = [a[0] - q[0], a[1] - q[1]];
        const vb = [b[0] - q[0], b[1] - q[1]];
        sum += Math.atan2(
          va[0] * vb[1] - va[1] * vb[0],
          va[0] * vb[0] + va[1] * vb[1]);
      });
      return Math.round(sum / (2 * Math.PI));
    };
    const expected = B07_WIND_QUERIES.map(angleWinding);
    const frames = VIZ["winding-number-point-in-polygon"]();
    const desc = frames.at(-1).description;
    check("winding-number: 巻き数が角度和の独立計算と一致",
      expected.every((w, i) => desc.includes(`Q${i}=${w}`)),
      `expected=[${expected}]`);
    check("winding-number: 中心の巻き数は2(五芒星の二重巻き)",
      expected[0] === 2, `center=${expected[0]}`);
  }

  section("zukan4-b07: 中心軸 / Lloyd緩和 / QEM");
  {
    const frames = VIZ["medial-axis-transform"]();
    const skeleton = idsWithState(frames.at(-1), "hull");
    const map = pointMap("medial-axis-transform");
    const inShape = skeleton.every((id) => {
      const [x, y] = map.get(id);
      const col = Math.round(x / 0.5);
      const row = 20 - Math.round(y / 0.5);
      return B07_MEDIAL_GRID[row]?.[col] === "#";
    });
    check("medial-axis-transform: 骨格が図形の内部にあり十分な長さを持つ",
      inShape && skeleton.length >= 10, `skeleton=${skeleton.length}`);
    const xs = skeleton.map((id) => map.get(id)[0]);
    check("medial-axis-transform: 骨格が図形の左右にまたがる",
      Math.max(...xs) - Math.min(...xs) >= 5,
      `span=${Math.max(...xs) - Math.min(...xs)}`);
  }
  {
    // Lloyd反復を独立に回して最終サイト位置と照合
    const gridPts = [];
    for (let j = 0; j <= 10; j++)
      for (let i = 0; i <= 10; i++) gridPts.push([i, j]);
    let sites = B07_LLOYD_SITES.map((p) => [...p]);
    const energies = [];
    for (let iter = 0; iter <= B07_LLOYD_ITERATIONS; iter++) {
      let energy = 0;
      const sums = sites.map(() => [0, 0]);
      const counts = sites.map(() => 0);
      for (const g of gridPts) {
        let best = 0;
        let bestD = Infinity;
        sites.forEach((s, i) => {
          const d = dist(g, s) ** 2;
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        });
        energy += bestD;
        sums[best] = [sums[best][0] + g[0], sums[best][1] + g[1]];
        counts[best]++;
      }
      energies.push(energy / gridPts.length);
      if (iter < B07_LLOYD_ITERATIONS) {
        sites = sites.map((s, i) =>
          counts[i] ? [sums[i][0] / counts[i], sums[i][1] / counts[i]] : s);
      }
    }
    check("lloyd-relaxation: エネルギーが単調に減る",
      energies.every((e, i) => i === 0 || e <= energies[i - 1] + 1e-12),
      `energies=[${energies.map((e) => e.toFixed(3))}]`);
    const frames = VIZ["lloyd-relaxation-centroidal-voronoi"]();
    const map = pointMap("lloyd-relaxation-centroidal-voronoi");
    const finalSites = idsWithState(frames.at(-1), "hull").map((id) => map.get(id));
    const matched = sites.every((s) =>
      finalSites.some((p) => dist(p, s) < 1e-9));
    check("lloyd-relaxation: 最終サイト位置が独立反復と一致",
      finalSites.length === 6 && matched);
  }
  {
    const frames = VIZ["quadric-error-mesh-simplification"]();
    const alive = idsWithState(frames.at(-1), "hull");
    check("quadric-error: 縮約後の頂点数が 20−縮約回数 と一致",
      alive.length === 20 - B07_QEM_COLLAPSES, `alive=${alive.length}`);
    const costs = frames.slice(1, -1).map((f) =>
      Number(f.description.match(/コスト ([\d.]+)/)?.[1]));
    check("quadric-error: 各縮約のコストが非負の数値",
      costs.length === B07_QEM_COLLAPSES && costs.every((c) => c >= 0),
      `costs=[${costs}]`);
    // 初回縮約コストを独立計算(平面の二次形式を組み直す)
    const cols = 5;
    const rows = 4;
    const verts = [];
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++)
        verts.push([i * 2.2, j * 2.2, B07_QEM_HEIGHTS[j * cols + i]]);
    const faces = [];
    for (let j = 0; j < rows - 1; j++)
      for (let i = 0; i < cols - 1; i++) {
        const a = j * cols + i;
        faces.push([a, a + 1, a + cols], [a + 1, a + cols + 1, a + cols]);
      }
    const planes = verts.map(() => []);
    for (const [a, b, c] of faces) {
      const u = verts[b].map((v, k) => v - verts[a][k]);
      const v = verts[c].map((w, k) => w - verts[a][k]);
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const len = Math.hypot(...n);
      n = n.map((w) => w / len);
      const d = -(n[0] * verts[a][0] + n[1] * verts[a][1] + n[2] * verts[a][2]);
      for (const idx of [a, b, c]) planes[idx].push([n, d]);
    }
    const edgeSet = new Set();
    let minCost = Infinity;
    for (const f of faces)
      for (let e = 0; e < 3; e++) {
        const a = Math.min(f[e], f[(e + 1) % 3]);
        const b = Math.max(f[e], f[(e + 1) % 3]);
        const key = `${a}|${b}`;
        if (edgeSet.has(key)) continue;
        edgeSet.add(key);
        const mid = verts[a].map((w, k) => (w + verts[b][k]) / 2);
        let cost = 0;
        for (const idx of [a, b])
          for (const [n, d] of planes[idx]) {
            const signed = n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] + d;
            cost += signed * signed;
          }
        minCost = Math.min(minCost, cost);
      }
    check("quadric-error: 初回縮約コストが独立計算の最小値と一致",
      approx(costs[0], minCost, 0.001), `cost=${costs[0]} min=${minCost}`);
  }
}

// 単体実行用ランナー: node scripts/verify-zukan4-b07.mjs
if (import.meta.url === `file://${process.argv[1]}`) {
  let pass = 0;
  let fail = 0;
  const check = (name, ok, detail = "") => {
    if (ok) pass++;
    else {
      fail++;
      console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`);
    }
  };
  const section = (title) => console.log(`\n=== ${title} ===`);
  const checkWellFormed = (name, frames) => {
    check(`${name}: 構造が正常`,
      Array.isArray(frames) && frames.length > 0 &&
        typeof frames.at(-1)?.description === "string" &&
        frames.at(-1).description.length > 0);
  };
  runZukan4B07Checks({ check, section, checkWellFormed });
  console.log(`\nzukan4-b07 verify: ${pass} passed, ${fail} failed`);
  if (fail > 0) process.exitCode = 1;
}
