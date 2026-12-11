// graph-2 バッチ(24件)の独立検証。
// 入力定数だけを可視化ファイルから共有し、計算はこのファイルで別に書いた
// 参照実装・総当たり・既知の正解値・不変条件で照合する。

import * as G from "../src/lib/more-graph-2-visualizers.ts";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const approx = (a, b, eps = 1e-3) => Math.abs(a - b) <= eps;

/** ダイクストラ法(参照実装)。adj: Map<id, {to,w}[]> */
function dijkstra(adj, start) {
  const dist = new Map([[start, 0]]);
  const done = new Set();
  for (;;) {
    let cur = null;
    let best = Infinity;
    for (const [id, d] of dist) {
      if (!done.has(id) && d < best) {
        best = d;
        cur = id;
      }
    }
    if (cur === null) break;
    done.add(cur);
    for (const e of adj.get(cur) ?? []) {
      const nd = best + e.w;
      if (nd < (dist.get(e.to) ?? Infinity)) dist.set(e.to, nd);
    }
  }
  return dist;
}

function adjOf(dataset, directed) {
  const adj = new Map(dataset.nodes.map((n) => [n.id, []]));
  for (const e of dataset.edges) {
    adj.get(e.from).push({ to: e.to, w: e.weight });
    if (!directed) adj.get(e.to).push({ to: e.from, w: e.weight });
  }
  return adj;
}

/** 最終フレームで tree 状態の辺の重み合計。 */
function treeEdgeCost(dataset, frame) {
  return dataset.edges
    .filter((e) => frame.edgeStates[e.id] === "tree")
    .reduce((s, e) => s + e.weight, 0);
}

export function runMoreGraph2Checks({ check, section, checkWellFormed }) {
  section("more-graph-2: 共通構造(24件)");
  const ids = Object.keys(G.MORE_GRAPH_2_VISUALIZERS);
  check("more-graph-2: 担当24件が全て登録されている", ids.length === 24, `ids=${ids.length}`);
  check(
    "more-graph-2: visualizers と datasets のキー集合が一致",
    same([...ids].sort(), Object.keys(G.MORE_GRAPH_2_DATASETS).sort()),
  );
  for (const id of ids) {
    const frames = G.MORE_GRAPH_2_VISUALIZERS[id]();
    const dataset = G.MORE_GRAPH_2_DATASETS[id];
    checkWellFormed(id, frames);
    check(
      `${id}: フレーム数が5〜120`,
      frames.length >= 5 && frames.length <= 120,
      `frames=${frames.length}`,
    );
    check(
      `${id}: 全フレームが全頂点・全辺の状態を持ち、座標が0〜1、辺idが一意`,
      frames.every(
        (f) =>
          Object.keys(f.nodeStates).length === dataset.nodes.length &&
          Object.keys(f.edgeStates).length === dataset.edges.length &&
          dataset.nodes.every((n) => n.id in f.nodeStates && n.x >= 0 && n.x <= 1 && n.y >= 0 && n.y <= 1),
      ) && new Set(dataset.edges.map((e) => e.id)).size === dataset.edges.length,
    );
    check(`${id}: 2回生成しても同一(決定的)`, same(G.MORE_GRAPH_2_VISUALIZERS[id](), frames));
  }

  const framesOf = (id) => G.MORE_GRAPH_2_VISUALIZERS[id]();
  const lastOf = (id) => framesOf(id).at(-1);

  section("more-graph-2: 個別の独立照合");

  // ---- Dynamo クォーラム ----
  {
    const { replicas, n, w, r, writeAcks, readFrom } = G.G2_DYNAMO;
    const overlap = writeAcks.filter((id) => readFrom.includes(id));
    check(
      "dynamo: W+R>N で重なりが下限 W+R-N 以上",
      w + r > n && overlap.length >= w + r - n,
      `overlap=${overlap}`,
    );
    // 参照シミュレーション: 書き込み ack 後に読み込み集合が最新版を含む
    const version = Object.fromEntries(replicas.map((id) => [id, 1]));
    for (const id of writeAcks) version[id] = 2;
    check(
      "dynamo: 読み込み集合が最新版 v2 を含む",
      Math.max(...readFrom.map((id) => version[id])) === 2,
    );
    const last = lastOf("dynamo-style-quorum-replication");
    check(
      "dynamo: 最終フレームで全レプリカが v2(リードリペア完了)",
      replicas.every((id) => last.distances[id] === 2),
    );
  }

  // ---- 固有ベクトル中心性: べき乗法を独立に回して比較 ----
  {
    const ds = G.MORE_GRAPH_2_DATASETS["eigenvector-centrality"];
    const adj = adjOf(ds, false);
    const nodeIds = ds.nodes.map((n) => n.id);
    let x = Object.fromEntries(nodeIds.map((id) => [id, 1]));
    for (let i = 0; i < 500; i++) {
      const y = {};
      for (const id of nodeIds) y[id] = adj.get(id).reduce((s, e) => s + x[e.to], 0);
      const norm = Math.hypot(...nodeIds.map((id) => y[id]));
      x = Object.fromEntries(nodeIds.map((id) => [id, y[id] / norm]));
    }
    const last = lastOf("eigenvector-centrality");
    check(
      "eigenvector: 最終スコアが独立なべき乗法の主固有ベクトルと一致",
      nodeIds.every((id) => approx(last.distances[id], x[id], 2e-3)),
      nodeIds.map((id) => `${id}:${last.distances[id]} vs ${x[id].toFixed(3)}`).join(" "),
    );
    // 固有方程式 A x = λ x の残差(λ はレイリー商)
    const ax = Object.fromEntries(
      nodeIds.map((id) => [id, adj.get(id).reduce((s, e) => s + x[e.to], 0)]),
    );
    const lambda = nodeIds.reduce((s, id) => s + x[id] * ax[id], 0);
    check(
      "eigenvector: 固有方程式の残差が小さい",
      nodeIds.every((id) => Math.abs(ax[id] - lambda * x[id]) < 1e-6),
      `lambda=${lambda}`,
    );
  }

  // ---- アイゼンバーグ・マクガイア: 相互排他の不変条件と入室順 ----
  {
    const frames = framesOf("eisenberg-mcguire-algorithm");
    const procs = G.G2_EISENBERG.processes;
    check(
      "eisenberg-mcguire: どのフレームでも in-cs(flag=2)は最大1人",
      frames.every((f) => procs.filter((p) => f.distances[p] === 2).length <= 1),
    );
    const entries = [];
    let prev = new Set();
    for (const f of frames) {
      const now = new Set(procs.filter((p) => f.distances[p] === 2));
      for (const p of now) if (!prev.has(p)) entries.push(p);
      prev = now;
    }
    check("eisenberg-mcguire: 入室順が P1→P3", same(entries, ["P1", "P3"]), `entries=${entries}`);
    check(
      "eisenberg-mcguire: 最終フレームで全員 idle",
      procs.every((p) => frames.at(-1).distances[p] === 0),
    );
  }

  // ---- EPaxos ----
  {
    const n = G.G2_EPAXOS.replicas.length;
    const f = Math.floor((n - 1) / 2);
    const fastQuorum = Math.floor(n / 2) + Math.ceil((f + 1) / 2);
    check("epaxos: 高速クォーラムが4台", fastQuorum === 4);
    // 依存の食い違いから高速/低速パスを独立に判定
    const expectedRtt = {};
    for (const cmd of G.G2_EPAXOS.commands) {
      const sets = Object.values(G.G2_EPAXOS.preAcceptDeps[cmd.id]).map((d) =>
        [...d].sort().join(","),
      );
      expectedRtt[cmd.id] = sets.every((s) => s === sets[0]) ? 1 : 2;
    }
    const last = lastOf("epaxos");
    check(
      "epaxos: 往復数が依存の一致/食い違いから決まる値と一致(X=2,Y=2,Z=1)",
      ["X", "Y", "Z"].every((id) => last.distances[id] === expectedRtt[id]),
      JSON.stringify(expectedRtt),
    );
    check(
      "epaxos: X と Y は相互依存(強連結)、Z は独立",
      G.G2_EPAXOS.preAcceptDeps.X.C.includes("Y") &&
        G.G2_EPAXOS.preAcceptDeps.Y.D.includes("X") &&
        Object.values(G.G2_EPAXOS.preAcceptDeps.Z).every((d) => d.length === 0),
    );
  }

  // ---- Plumtree ----
  {
    const { nodes, eager, broken } = G.G2_PLUMTREE;
    const adj = new Map(nodes.map((id) => [id, []]));
    for (const [a, c] of eager) {
      adj.get(a).push({ to: c, w: 1 });
      adj.get(c).push({ to: a, w: 1 });
    }
    const reached = dijkstra(adj, "A");
    check(
      "plumtree: eager リンクが全ノードを結ぶ木(辺数=ノード数-1、連結)",
      eager.length === nodes.length - 1 && reached.size === nodes.length,
    );
    const last = lastOf("epidemic-broadcast-trees");
    check(
      "plumtree: 最終フレームで全ノード受信済み、昇格した E-F が tree、切断辺は tree でない",
      nodes.every((id) => last.nodeStates[id] === "settled") &&
        last.edgeStates["E>F"] === "tree" &&
        last.edgeStates[`${broken[0]}>${broken[1]}`] !== "tree",
    );
  }

  // ---- エポックベース回収: イベント列を独立に再生 ----
  {
    let generation = 0;
    const pinned = new Map(G.G2_EBR.threads.map((t) => [t, null]));
    const retired = new Map();
    const freed = new Set();
    for (const ev of G.G2_EBR.events) {
      const [kind, arg] = ev.split(":");
      if (kind === "pin") pinned.set(arg, generation);
      else if (kind === "exit") pinned.set(arg, null);
      else if (kind === "retire") retired.set(arg, generation);
      else if (kind === "advance") {
        const blocked = G.G2_EBR.threads.some(
          (t) => pinned.get(t) !== null && pinned.get(t) !== generation,
        );
        if (!blocked) {
          generation++;
          for (const [id, gen] of retired) if (gen <= generation - 2) freed.add(id);
        }
      }
    }
    const last = lastOf("epoch-based-reclamation");
    check(
      "epoch: 解放されるのは A・B のみで、C は保持(独立再生と一致)",
      same([...freed].sort(), ["A", "B"]) &&
        last.nodeStates.A === "settled" &&
        last.nodeStates.B === "settled" &&
        last.nodeStates.C === "visited" &&
        last.distances.EP === generation % 3,
      `freed=${[...freed]} generation=${generation}`,
    );
  }

  // ---- Facade ----
  {
    const { input, target, audio, muxOverheadRate } = G.G2_FACADE;
    const audioMB = (audio.sampleRate * audio.channels * (audio.bits / 8) * input.seconds) / 1e6;
    const videoMB = (target.bitrateMbps * input.seconds) / 8;
    const totalMB = (videoMB + audioMB) * (1 + muxOverheadRate);
    const last = lastOf("facade-pattern");
    check(
      "facade: 最終ファイルサイズが独立計算と一致",
      approx(last.distances.MU, Math.round(totalMB * 100) / 100, 0.01) &&
        last.description.includes(totalMB.toFixed(2)),
      `totalMB=${totalMB}`,
    );
    check(
      "facade: フレーム総数が 秒数×fps と一致",
      last.distances.CO === input.seconds * input.fps,
    );
  }

  // ---- Factory Method ----
  {
    const win = G.G2_FACTORY.requests.filter((r) => r === "Windows").length;
    const mac = G.G2_FACTORY.requests.filter((r) => r === "Mac").length;
    const last = lastOf("factory-method-pattern");
    check(
      "factory-method: 生成内訳が要求列の集計と一致",
      last.distances.WB === win && last.distances.MB === mac,
      `win=${win} mac=${mac}`,
    );
  }

  // ---- Felsenstein: 枝刈りを独立実装して対数尤度を比較 ----
  {
    const { sequences, branchLength: t, topologies } = G.G2_FELSENSTEIN;
    const bases = ["A", "C", "G", "T"];
    const pSame = 0.25 + 0.75 * Math.exp((-4 * t) / 3);
    const pDiff = (1 - pSame) / 3;
    // 部分尤度を配列で持つ別実装
    const partial = (node, site, topo) => {
      if (node in sequences) return bases.map((base) => (sequences[node][site] === base ? 1 : 0));
      const children = node === "R" ? ["X", "Y"] : node === "X" ? topo[0] : topo[1];
      const childPartials = children.map((c) => partial(c, site, topo));
      return bases.map((base, bi) =>
        childPartials.reduce((prod, cp) => {
          const sum = cp.reduce((s, v, ci) => s + (ci === bi ? pSame : pDiff) * v, 0);
          return prod * sum;
        }, 1),
      );
    };
    const logL = (topo) => {
      let ll = 0;
      for (let site = 0; site < sequences.A.length; site++) {
        const root = partial("R", site, topo);
        ll += Math.log(root.reduce((s, v) => s + 0.25 * v, 0));
      }
      return ll;
    };
    const lls = topologies.map(logL);
    const last = lastOf("felsenstein-maximum-likelihood-phylogeny");
    check(
      "felsenstein: 最終対数尤度が独立な枝刈り計算の最大値と一致し、((A,B),(C,D)) が勝つ",
      approx(last.distances.R, Math.max(...lls), 1e-3) && lls[0] > lls[1],
      `lls=${lls.map((v) => v.toFixed(3))}`,
    );
  }

  // ---- Field D*: 補間コストの価値反復を独立に回す ----
  {
    const { cols, rows, start, goal, changedCell } = G.G2_FIELD_DSTAR;
    const cost = G.G2_FIELD_DSTAR.cellCost.map((row) => [...row]);
    cost[changedCell.row][changedCell.col] = changedCell.cost;
    const vertexCost = (x, y) => {
      const cells = [];
      for (const cy of [y - 1, y]) {
        for (const cx of [x - 1, x]) {
          if (cx >= 0 && cy >= 0 && cx < cost[0].length && cy < cost.length) cells.push(cost[cy][cx]);
        }
      }
      return cells.reduce((s, c) => s + c, 0) / cells.length;
    };
    const ids = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) ids.push([x, y]);
    const g = new Map(ids.map(([x, y]) => [`${x},${y}`, `v${x}_${y}` === goal ? 0 : Infinity]));
    const interp = (nx, ny, ux, uy, vx, vy) => {
      const c = vertexCost(nx, ny);
      let best = Infinity;
      for (let i = 0; i <= 200; i++) {
        const s = i / 200;
        const px = s * ux + (1 - s) * vx;
        const py = s * uy + (1 - s) * vy;
        const value =
          s * g.get(`${ux},${uy}`) + (1 - s) * g.get(`${vx},${vy}`) +
          Math.hypot(px - nx, py - ny) * c;
        if (value < best) best = value;
      }
      return best;
    };
    for (let sweep = 0; sweep < 80; sweep++) {
      let changed = false;
      for (const [x, y] of ids) {
        if (`v${x}_${y}` === goal) continue;
        const nbs = [];
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && Number.isFinite(g.get(`${nx},${ny}`))) {
              nbs.push([nx, ny]);
            }
          }
        }
        let best = Infinity;
        for (const [ux, uy] of nbs) {
          best = Math.min(
            best,
            g.get(`${ux},${uy}`) + Math.hypot(ux - x, uy - y) * vertexCost(x, y),
          );
          for (const [vx, vy] of nbs) {
            if (Math.abs(ux - vx) + Math.abs(uy - vy) !== 1) continue;
            best = Math.min(best, interp(x, y, ux, uy, vx, vy));
          }
        }
        if (best < g.get(`${x},${y}`) - 1e-9) {
          g.set(`${x},${y}`, best);
          changed = true;
        }
      }
      if (!changed) break;
    }
    const last = lastOf("field-d-star");
    check(
      "field-d-star: コスト変化後の g(S) が独立な補間価値反復と一致し、g(G)=0",
      approx(last.distances[start], g.get("0,2"), 0.02) && last.distances[goal] === 0,
      `g(S)=${g.get("0,2")}`,
    );
  }

  // ---- Fitch: 祖先状態の総当たり ----
  {
    const { leaves } = G.G2_FITCH;
    let bruteTotal = 0;
    for (let site = 0; site < leaves.A.length; site++) {
      let best = Infinity;
      for (const r of ["A", "T"]) {
        for (const x of ["A", "T"]) {
          for (const y of ["A", "T"]) {
            const changes =
              (r !== x) + (r !== y) +
              (x !== leaves.A[site]) + (x !== leaves.B[site]) +
              (y !== leaves.C[site]) + (y !== leaves.D[site]);
            best = Math.min(best, changes);
          }
        }
      }
      bruteTotal += best;
    }
    const last = lastOf("fitch-algorithm");
    check(
      "fitch: 節約スコアが祖先状態総当たりの最小変化回数と一致",
      last.distances.R === bruteTotal,
      `brute=${bruteTotal}`,
    );
  }

  // ---- Flyweight ----
  {
    const { text, intrinsicBytes, extrinsicBytes } = G.G2_FLYWEIGHT;
    const distinct = new Set(text).size;
    const naive = text.length * (intrinsicBytes + extrinsicBytes);
    const shared = distinct * intrinsicBytes + text.length * extrinsicBytes;
    const last = lastOf("flyweight-pattern");
    check(
      "flyweight: キャッシュ種数とメモリ計算が独立集計と一致",
      last.distances.FA === distinct &&
        last.description.includes(`${shared}B`) &&
        last.description.includes(`${naive}B`),
      `distinct=${distinct} shared=${shared} naive=${naive}`,
    );
  }

  // ---- Fork-Join ----
  {
    const { array, threshold } = G.G2_FORK_JOIN;
    const sum = array.reduce((s, v) => s + v, 0);
    const work = (lo, hi) =>
      hi - lo <= threshold ? hi - lo : 1 + work(lo, (lo + hi) / 2) + work((lo + hi) / 2, hi);
    const span = (lo, hi) =>
      hi - lo <= threshold
        ? hi - lo
        : 1 + Math.max(span(lo, (lo + hi) / 2), span((lo + hi) / 2, hi));
    const last = lastOf("fork-join-model");
    check(
      "fork-join: 合計・T1・T∞ が独立計算と一致",
      last.distances.R === sum &&
        last.description.includes(`T1=${work(0, array.length)}`) &&
        last.description.includes(`T∞=${span(0, array.length)}`),
      `sum=${sum} T1=${work(0, array.length)} span=${span(0, array.length)}`,
    );
  }

  // ---- フリンジサーチ / IDA* / HPA*: ダイクストラの最適値と比較 ----
  for (const [id, start, goal, directed] of [
    ["fringe-search", "S", "G", true],
    ["ida-star", "S", "G", true],
    ["hpa-star", "S", "G", false],
  ]) {
    const ds = G.MORE_GRAPH_2_DATASETS[id];
    const optimal = dijkstra(adjOf(ds, directed), start).get(goal);
    const last = lastOf(id);
    check(
      `${id}: 最終コストがダイクストラ法の最適値と一致`,
      approx(last.distances[goal], optimal, 1e-9),
      `optimal=${optimal} got=${last.distances[goal]}`,
    );
    check(
      `${id}: 最終フレームの tree 辺が最適コストの経路を成す`,
      approx(treeEdgeCost(ds, last), optimal, 1e-9),
      `treeCost=${treeEdgeCost(ds, last)}`,
    );
  }
  {
    // IDA* のしきい値は単調非減少で、少なくとも1回上がる
    const thresholds = framesOf("ida-star")
      .map((f) => f.description.match(/しきい値(\d+)/)?.[1])
      .filter((v) => v !== undefined)
      .map(Number);
    check(
      "ida-star: しきい値が単調に上がっていく",
      thresholds.every((v, i) => i === 0 || v >= thresholds[i - 1]) &&
        Math.max(...thresholds) > Math.min(...thresholds),
      `thresholds=${[...new Set(thresholds)]}`,
    );
  }

  // ---- 頂点被覆2近似: 総当たり最適値 ----
  {
    const ds = G.MORE_GRAPH_2_DATASETS["greedy-approximation-vertex-cover"];
    const nodeIds = ds.nodes.map((n) => n.id);
    let optimum = Infinity;
    for (let mask = 0; mask < 1 << nodeIds.length; mask++) {
      const cover = new Set(nodeIds.filter((_, i) => mask & (1 << i)));
      if (ds.edges.every((e) => cover.has(e.from) || cover.has(e.to))) {
        optimum = Math.min(optimum, cover.size);
      }
    }
    const last = lastOf("greedy-approximation-vertex-cover");
    const cover = nodeIds.filter((id) => last.nodeStates[id] === "settled");
    check(
      "vertex-cover: 被覆が全辺を覆い、サイズが最適値の2倍以内",
      ds.edges.every((e) => cover.includes(e.from) || cover.includes(e.to)) &&
        cover.length <= 2 * optimum,
      `cover=${cover.length} optimum=${optimum}`,
    );
  }

  // ---- ハザードポインタ: 解放済みノードを指す宣言が無いこと ----
  {
    const frames = framesOf("hazard-pointers");
    const ds = G.MORE_GRAPH_2_DATASETS["hazard-pointers"];
    const violation = frames.some((f) =>
      ds.edges.some(
        (e) => f.edgeStates[e.id] === "checking" && f.nodeStates[e.to] === "settled" &&
          G.G2_HAZARD.nodes.includes(e.to),
      ),
    );
    const last = frames.at(-1);
    check(
      "hazard-pointers: 解放済みノードを指すハザード宣言が無く、A・B・C が解放済み",
      !violation &&
        ["A", "B", "C"].every((id) => last.nodeStates[id] === "settled") &&
        last.nodeStates.D !== "settled",
    );
  }

  // ---- 階層的クラスタリング: 群平均法を独立に回す ----
  {
    const { points } = G.G2_HIERARCHICAL;
    const distPt = (a, c) => Math.hypot(points[a][0] - points[c][0], points[a][1] - points[c][1]);
    const clusterDist = (a, c) =>
      a.reduce((s, x) => s + c.reduce((t, y) => t + distPt(x, y), 0), 0) / (a.length * c.length);
    let clusters = Object.keys(points).map((id) => [id]);
    const heights = [];
    while (clusters.length > 1) {
      let best = [0, 1, Infinity];
      for (let i = 0; i < clusters.length; i++) {
        for (let j = i + 1; j < clusters.length; j++) {
          const d = clusterDist(clusters[i], clusters[j]);
          if (d < best[2]) best = [i, j, d];
        }
      }
      heights.push(best[2]);
      const merged = [...clusters[best[0]], ...clusters[best[1]]];
      clusters = clusters.filter((_, i) => i !== best[0] && i !== best[1]);
      clusters.push(merged);
    }
    const last = lastOf("hierarchical-clustering");
    check(
      "hierarchical: 併合高さ列が独立な群平均法と一致し、単調非減少",
      heights.every((hgt, i) => approx(last.distances[`M${i + 1}`], hgt, 0.01)) &&
        heights.every((hgt, i) => i === 0 || hgt >= heights[i - 1] - 1e-9),
      `heights=${heights.map((hgt) => hgt.toFixed(2))}`,
    );
  }

  // ---- HTN: 計画の効果を独立にシミュレート ----
  {
    const world = { ...G.G2_HTN.world };
    check(
      "htn: 直接攻撃メソッドの条件が初期状態で不成立",
      !(world.enemyStrength <= 5) && world.hasCover,
    );
    // 計画 [Scout, MoveToFlank, Suppress, Assault] の効果
    world.ammo -= 2;
    world.enemyStrength -= 3;
    const last = lastOf("htn-planning");
    check(
      "htn: 最終状態(敵戦力)が計画の効果シミュレーションと一致し、突撃条件を満たす",
      last.distances.AB === world.enemyStrength && world.enemyStrength <= 5,
      `enemyStrength=${world.enemyStrength} ammo=${world.ammo}`,
    );
  }

  // ---- Interpreter ----
  {
    const expected = G.G2_INTERPRETER.contexts.map((x) => x + 4 * 2);
    const last = lastOf("interpreter-pattern");
    check(
      "interpreter: 評価値が x+4*2 の直接計算と一致(優先順位含む)",
      last.distances.ADD === expected.at(-1) &&
        expected.every((v) => last.description.includes(String(v))),
      `expected=${expected}`,
    );
  }

  // ---- JPS: グリッド上のダイクストラ最適値と比較 ----
  {
    const { width, height, start, goal, obstacles } = G.G2_JPS;
    const blocked = new Set(obstacles.map(([x, y]) => `${x},${y}`));
    const adj = new Map();
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (blocked.has(`${x},${y}`)) continue;
        const list = [];
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= width || ny >= height || blocked.has(`${nx},${ny}`)) continue;
            list.push({ to: `${nx},${ny}`, w: Math.hypot(dx, dy) });
          }
        }
        adj.set(`${x},${y}`, list);
      }
    }
    const optimal = dijkstra(adj, `${start[0]},${start[1]}`).get(`${goal[0]},${goal[1]}`);
    const last = lastOf("jump-point-search");
    check(
      "jps: 経路コストがグリッド全体のダイクストラ最適値と一致",
      approx(last.distances[`c${goal[0]}_${goal[1]}`], optimal, 0.01),
      `optimal=${optimal} got=${last.distances[`c${goal[0]}_${goal[1]}`]}`,
    );
    const settledCells = Object.entries(last.nodeStates)
      .filter(([, s]) => s === "settled")
      .map(([id]) => id);
    check(
      "jps: 最終経路セルが壁を通らず S と G を含む",
      settledCells.includes(`c${start[0]}_${start[1]}`) &&
        settledCells.includes(`c${goal[0]}_${goal[1]}`) &&
        obstacles.every(([x, y]) => !settledCells.includes(`c${x}_${y}`)),
      `cells=${settledCells.length}`,
    );
  }

  // ---- Katz: 連立方程式をガウス消去で解いて比較 ----
  {
    const { alpha, beta, edges } = G.G2_KATZ;
    const ds = G.MORE_GRAPH_2_DATASETS["katz-centrality"];
    const nodeIds = ds.nodes.map((n) => n.id);
    const idx = Object.fromEntries(nodeIds.map((id, i) => [id, i]));
    const n = nodeIds.length;
    // (I - α A^T) x = β·1
    const mat = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n + 1 }, (_, j) => (j === n ? beta : i === j ? 1 : 0)),
    );
    for (const [a, c] of edges) mat[idx[c]][idx[a]] -= alpha;
    for (let col = 0; col < n; col++) {
      let pivot = col;
      for (let row = col + 1; row < n; row++) {
        if (Math.abs(mat[row][col]) > Math.abs(mat[pivot][col])) pivot = row;
      }
      [mat[col], mat[pivot]] = [mat[pivot], mat[col]];
      for (let row = 0; row < n; row++) {
        if (row === col) continue;
        const factor = mat[row][col] / mat[col][col];
        for (let j = col; j <= n; j++) mat[row][j] -= factor * mat[col][j];
      }
    }
    const solution = Object.fromEntries(nodeIds.map((id, i) => [id, mat[i][n] / mat[i][i]]));
    const last = lastOf("katz-centrality");
    check(
      "katz: 最終スコアが連立方程式の厳密解と一致",
      nodeIds.every((id) => approx(last.distances[id], solution[id], 2e-3)),
      nodeIds.map((id) => `${id}:${solution[id].toFixed(3)}`).join(" "),
    );
  }

  // ---- Lamport Fast Mutex ----
  {
    const frames = framesOf("lamport-fast-mutex");
    const procs = G.G2_LAMPORT_FAST.processes;
    check(
      "lamport-fast: どのフレームでも在室者は最大1人",
      frames.every((f) => procs.filter((p) => f.distances[p] === 2).length <= 1),
    );
    const entries = [];
    let prev = new Set();
    for (const f of frames) {
      const now = new Set(procs.filter((p) => f.distances[p] === 2));
      for (const p of now) if (!prev.has(p)) entries.push(p);
      prev = now;
    }
    check(
      "lamport-fast: 入室順が P0→P1→P2 で、最終的に y=-1",
      same(entries, ["P0", "P1", "P2"]) && frames.at(-1).distances.Y === -1,
      `entries=${entries}`,
    );
  }
}
