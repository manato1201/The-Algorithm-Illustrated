// graph-1バッチ(24件)の独立照合。
// 入力定数(MORE_GRAPH_1_INPUTS / データセット)は可視化側と共有するが、
// 計算はここで別に書き直す: 全点対最短路(Floyd–Warshall)・総当たり列挙・
// 既知の公式・不変条件(同時入場数・単調性など)との突き合わせ。
import {
  MORE_GRAPH_1_DATASETS,
  MORE_GRAPH_1_INPUTS,
  MORE_GRAPH_1_VISUALIZERS,
} from "../src/lib/more-graph-1-visualizers.ts";

const IN = MORE_GRAPH_1_INPUTS;
const DS = MORE_GRAPH_1_DATASETS;
const VIZ = MORE_GRAPH_1_VISUALIZERS;
const last = (frames) => frames[frames.length - 1];
const approx = (a, b) => Math.abs(a - b) < 0.011;

/** Floyd–Warshallで全点対最短距離を求める(可視化側のダイクストラとは別実装)。 */
function floyd(ds, edges = ds.edges) {
  const ids = ds.nodes.map((n) => n.id);
  const d = new Map(ids.map((i) => [i, new Map(ids.map((j) => [j, i === j ? 0 : Infinity]))]));
  for (const e of edges) {
    if (e.weight < d.get(e.from).get(e.to)) d.get(e.from).set(e.to, e.weight);
    if (!ds.directed && e.weight < d.get(e.to).get(e.from)) d.get(e.to).set(e.from, e.weight);
  }
  for (const k of ids)
    for (const i of ids)
      for (const j of ids) {
        const via = d.get(i).get(k) + d.get(k).get(j);
        if (via < d.get(i).get(j)) d.get(i).set(j, via);
      }
  return d;
}

function bfsDistCount(ds, s) {
  const adj = new Map(ds.nodes.map((n) => [n.id, []]));
  for (const e of ds.edges) {
    adj.get(e.from).push(e.to);
    if (!ds.directed) adj.get(e.to).push(e.from);
  }
  const dist = new Map(ds.nodes.map((n) => [n.id, -1]));
  const sigma = new Map(ds.nodes.map((n) => [n.id, 0]));
  dist.set(s, 0);
  sigma.set(s, 1);
  const q = [s];
  while (q.length) {
    const v = q.shift();
    for (const to of adj.get(v)) {
      if (dist.get(to) < 0) {
        dist.set(to, dist.get(v) + 1);
        q.push(to);
      }
      if (dist.get(to) === dist.get(v) + 1) sigma.set(to, sigma.get(to) + sigma.get(v));
    }
  }
  return { dist, sigma };
}

export function runMoreGraph1Checks({ check, section, checkWellFormed }) {
  section("GRAPH-1 (24件): 独立計算・総当たり・不変条件との照合");

  // 全id共通の構造チェック(座標範囲・辺id一意・全状態保持・フレーム数)
  for (const [id, fn] of Object.entries(VIZ)) {
    const frames = fn();
    checkWellFormed(id, frames);
    const ds = DS[id];
    const edgeIds = new Set(ds.edges.map((e) => e.id));
    const nodeIds = new Set(ds.nodes.map((n) => n.id));
    const ok =
      ds.nodes.every((n) => n.x >= 0 && n.x <= 1 && n.y >= 0 && n.y <= 1) &&
      edgeIds.size === ds.edges.length &&
      ds.edges.every((e) => nodeIds.has(e.from) && nodeIds.has(e.to)) &&
      frames.length >= 5 &&
      frames.length <= 120 &&
      frames.every(
        (f) =>
          Object.keys(f.nodeStates).length === ds.nodes.length &&
          Object.keys(f.edgeStates).length === ds.edges.length,
      );
    check(`${id}: データセットとフレーム構造が正常`, ok, `frames=${frames.length}`);
  }

  // 1. Abstract Factory: 全組み合わせを列挙して混在数を数える
  {
    const { families, products } = IN.abstractFactory;
    let mixed = 0;
    let total = 0;
    const rec = (i, chosen) => {
      if (i === products.length) {
        total++;
        if (new Set(chosen).size > 1) mixed++;
        return;
      }
      for (const f of families) rec(i + 1, [...chosen, f]);
    };
    rec(0, []);
    const frames = VIZ["abstract-factory-pattern"]();
    check(
      "abstract-factory-pattern: 混在組み合わせ数が総当たりと一致",
      last(frames).description.includes(`${total}通り中${mixed}通りが混在`),
      last(frames).description,
    );
  }

  // 2. Adapter: 呼び出し列から期待される委譲先を数える
  {
    const frames = VIZ["adapter-pattern"]();
    const mp4 = IN.adapterCalls.filter(([k]) => k === "mp4").length;
    const vlc = IN.adapterCalls.length - mp4;
    const settled = last(frames).nodeStates;
    check(
      "adapter-pattern: 全呼び出しが対応アダプティへ委譲される",
      mp4 === 2 && vlc === 1 &&
        settled.LegacyMp4 === "settled" && settled.LegacyVlc === "settled" &&
        last(frames).description.includes(`${IN.adapterCalls.length}件すべて`),
      last(frames).description,
    );
  }

  // 3. ALT: Floyd–Warshallの最適値と、hの許容性(全頂点で真の距離以下)
  {
    const ds = DS["alt-algorithm"];
    const d = floyd(ds);
    const { start, goal, landmarks } = IN.alt;
    const h = (v) => Math.max(...landmarks.map((lm) => Math.abs(d.get(v).get(lm) - d.get(goal).get(lm))));
    const admissible = ds.nodes.every((n) => h(n.id) <= d.get(n.id).get(goal));
    const frames = VIZ["alt-algorithm"]();
    check(
      "alt-algorithm: 最適コストとhの許容性",
      admissible && last(frames).description.includes(`コスト${d.get(start).get(goal)}`),
      last(frames).description,
    );
  }

  // 4. ARA*: 各εの解が ε×最適 以下で、最終解が最適と一致
  {
    const d = floyd(DS["ara-star"]);
    const opt = d.get(IN.ara.start).get(IN.ara.goal);
    const frames = VIZ["ara-star"]();
    let ok = last(frames).description.includes(`コスト${opt} に収束`);
    for (const eps of IN.ara.epsilons) {
      const frame = frames.find((f) => f.description.startsWith(`ε=${eps} の解`));
      const cost = frame ? Number(frame.description.match(/コスト(\d+)/)[1]) : NaN;
      ok = ok && cost >= opt && cost <= eps * opt;
    }
    check("ara-star: 各εの準最適性保証と最終最適性", ok, `opt=${opt}`);
  }

  // 5. バリア同期: 解放時刻=最大到達、待ち合計を独立に計算
  {
    let wait = 0;
    for (const times of IN.barrier.arrivals) {
      const release = Math.max(...times);
      wait += times.reduce((a, t) => a + (release - t), 0);
    }
    const frames = VIZ["barrier-synchronization"]();
    const releases = frames.filter((f) => f.description.includes("全員を解放")).length;
    check(
      "barrier-synchronization: 待ち時間合計と解放回数",
      last(frames).description.includes(`待ち時間の合計は${wait}単位`) &&
        releases === IN.barrier.arrivals.length,
      last(frames).description,
    );
  }

  // 6. ビームサーチ: 全81列を総当たりし、ビーム解が最適以下(ここでは一致)か
  {
    const { width, length, start, trans } = IN.beam;
    const vocab = Object.keys(start);
    let best = { score: -Infinity, seq: "" };
    const rec = (seq, score) => {
      if (seq.length === length) {
        if (score > best.score) best = { score, seq };
        return;
      }
      for (const t of vocab) rec(seq + t, score + (seq === "" ? start[t] : trans[seq[seq.length - 1]][t]));
    };
    rec("", 0);
    const frames = VIZ["beam-search"]();
    const generated = vocab.length + (length - 1) * width * vocab.length;
    check(
      "beam-search: 総当たり最適列との比較と生成候補数",
      last(frames).description.includes(`"${best.seq}"`) &&
        approx(last(frames).distances.END, best.score) &&
        last(frames).description.includes(`計${generated}件`),
      `opt=${best.seq}:${best.score}`,
    );
  }

  // 7. 媒介中心性: 全ペアの最短経路本数から定義どおりに数える(Brandesとは別)
  {
    const ds = DS["betweenness-centrality"];
    const ids = ds.nodes.map((n) => n.id);
    const bc = Object.fromEntries(ids.map((id) => [id, 0]));
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const s = ids[i];
        const t = ids[j];
        const fromS = bfsDistCount(ds, s);
        const fromT = bfsDistCount(ds, t);
        const totalPaths = fromS.sigma.get(t);
        for (const v of ids) {
          if (v === s || v === t) continue;
          if (fromS.dist.get(v) + fromT.dist.get(v) === fromS.dist.get(t)) {
            bc[v] += (fromS.sigma.get(v) * fromT.sigma.get(v)) / totalPaths;
          }
        }
      }
    }
    const frames = VIZ["betweenness-centrality"]();
    const got = last(frames).distances;
    check(
      "betweenness-centrality: 定義どおりの数え上げと一致",
      ids.every((id) => approx(got[id], bc[id])),
      `expected=${JSON.stringify(bc)} got=${JSON.stringify(got)}`,
    );
  }

  // 8. ブートストラップ: シード付き再抽出+UPGMAを独立に再実装して支持率を照合
  {
    const { taxa, alignment, trials, seed } = IN.bootstrap;
    const rng = (() => {
      let s = seed >>> 0;
      return () => {
        s = (s + 0x6d2b79f5) >>> 0;
        let t = Math.imul(s ^ (s >>> 15), s | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    })();
    const cladesOf = (aln) => {
      const L = aln[0].length;
      const pd = (i, j) => [...aln[i]].filter((c, k) => c !== aln[j][k]).length / L;
      let clusters = taxa.map((_, i) => [i]);
      const out = [];
      while (clusters.length > 1) {
        let bi = 0;
        let bj = 1;
        let bestD = Infinity;
        for (let i = 0; i < clusters.length; i++)
          for (let j = i + 1; j < clusters.length; j++) {
            let sum = 0;
            for (const a of clusters[i]) for (const c of clusters[j]) sum += pd(a, c);
            const avg = sum / (clusters[i].length * clusters[j].length);
            if (avg < bestD) {
              bestD = avg;
              bi = i;
              bj = j;
            }
          }
        const merged = [...clusters[bi], ...clusters[bj]].sort((a, c) => a - c);
        out.push(merged.map((i) => taxa[i]).join(""));
        clusters = clusters.filter((_, k) => k !== bi && k !== bj).concat([merged]);
      }
      return out;
    };
    const original = cladesOf(alignment).filter((c) => c.length < taxa.length);
    const counts = Object.fromEntries(original.map((c) => [c, 0]));
    for (let t = 0; t < trials; t++) {
      const cols = Array.from({ length: alignment[0].length }, () => Math.floor(rng() * alignment[0].length));
      const pseudo = alignment.map((seq) => cols.map((c) => seq[c]).join(""));
      const clades = new Set(cladesOf(pseudo));
      for (const c of original) if (clades.has(c)) counts[c]++;
    }
    const frames = VIZ["bootstrap-phylogeny"]();
    const labels = last(frames).edgeLabels ?? {};
    const edgeOf = { AB: "abcd-ab", CD: "abcd-cd", ABCD: "root-abcd" };
    check(
      "bootstrap-phylogeny: 支持率が独立再実装と一致",
      original.every((c) => labels[edgeOf[c]] === `${Math.round((counts[c] / trials) * 100)}%`),
      `counts=${JSON.stringify(counts)} labels=${JSON.stringify(labels)}`,
    );
  }

  // 9. Bridge: N×M と N+M のクラス数
  {
    const { shapes, renderers } = IN.bridge;
    const frames = VIZ["bridge-pattern"]();
    check(
      "bridge-pattern: クラス数の削減",
      last(frames).description.includes(
        `${shapes.length * renderers.length}クラスが${shapes.length + renderers.length}クラス`,
      ),
      last(frames).description,
    );
  }

  // 10. Builder: 部品費用の合計
  {
    const total = IN.builderParts.reduce((a, [, , cost]) => a + cost, 0);
    const frames = VIZ["builder-pattern"]();
    check(
      "builder-pattern: 総費用が部品合計と一致",
      last(frames).distances.House === total &&
        IN.builderParts.every(([id]) => last(frames).nodeStates[id] === "settled"),
      `total=${total}`,
    );
  }

  // 11. BSP: 全ノードが合計に収束し、既知合計は単調非減少
  {
    const total = IN.bspValues.reduce((a, c) => a + c, 0);
    const frames = VIZ["bulk-synchronous-parallel"]();
    let monotone = true;
    const prev = {};
    for (const f of frames) {
      for (const [id, v] of Object.entries(f.distances)) {
        if (prev[id] !== undefined && v < prev[id]) monotone = false;
        prev[id] = v;
      }
    }
    check(
      "bulk-synchronous-parallel: 合計への収束と単調性",
      monotone &&
        IN.bspValues.every((_, i) => last(frames).distances[`N${i}`] === total) &&
        last(frames).description.includes(`${IN.bspValues.length - 1}スーパーステップ`),
      last(frames).description,
    );
  }

  // 12. Chase-Lev: 操作列を独立にシミュレートし取得順を照合
  {
    const buf = [];
    let top = 0;
    const taken = [];
    for (const op of IN.chaseLevOps) {
      if (op.startsWith("push")) buf.push(op.split(" ")[1]);
      else if (op === "pop") taken.push(buf.pop());
      else if (op === "steal") taken.push(buf[top++]);
      else if (op === "steal-race") taken.push(buf[top++]); // 最後の1個はstealが勝つ
    }
    const frames = VIZ["chase-lev-deque"]();
    check(
      "chase-lev-deque: 取得順と過不足なし",
      last(frames).description.includes(taken.join(" → ")) &&
        [...taken].sort().join() === ["T1", "T2", "T3", "T4", "T5"].join(),
      taken.join(","),
    );
  }

  // 13. Chord: successorの定義と指表を総当たりで照合
  {
    const { m, nodes, from, key } = IN.chord;
    const ring = 1 << m;
    const succ = (k) => {
      for (let d = 0; d < ring; d++) if (nodes.includes((k + d) % ring)) return (k + d) % ring;
      return -1;
    };
    const expectedOwner = succ(key);
    const expectedFingers = Array.from({ length: m }, (_, i) => succ(from + (1 << i)));
    const frames = VIZ["chord-dht"]();
    const hops = Number(last(frames).description.match(/(\d+)ホップで到達/)[1]);
    check(
      "chord-dht: 担当ノード・指表・ホップ数",
      last(frames).nodeStates[`n${expectedOwner}`] === "settled" &&
        frames[1].description.includes(`[${expectedFingers.join(", ")}]`) &&
        hops <= Math.ceil(Math.log2(nodes.length)) + 1,
      `owner=${expectedOwner} fingers=${expectedFingers} hops=${hops}`,
    );
  }

  // 14. CLH: FIFO順と、臨界区間に同時に入るのは1つだけ
  {
    const frames = VIZ["clh-lock"]();
    const exclusive = frames.every((f) => {
      if (f.nodeStates.CS !== "settled") return true;
      return IN.clhThreads.filter((t) => f.nodeStates[t] === "settled").length === 1;
    });
    check(
      "clh-lock: FIFO入場と相互排他",
      exclusive && last(frames).description.includes(IN.clhThreads.join(" → ")),
      last(frames).description,
    );
  }

  // 15. 近接中心性: Floyd–Warshallの距離合計から再計算
  {
    const ds = DS["closeness-centrality"];
    const d = floyd(ds);
    const ids = ds.nodes.map((n) => n.id);
    const frames = VIZ["closeness-centrality"]();
    const got = last(frames).distances;
    check(
      "closeness-centrality: (n-1)/距離合計と一致",
      ids.every((id) => {
        const sum = ids.filter((o) => o !== id).reduce((a, o) => a + d.get(id).get(o), 0);
        return approx(got[id], (ids.length - 1) / sum);
      }),
      JSON.stringify(got),
    );
  }

  // 16. Composite: 葉の合計と部分木合計
  {
    const total = IN.compositeFiles.reduce((a, [, , size]) => a + size, 0);
    const byParent = {};
    for (const [, parent, size] of IN.compositeFiles) byParent[parent] = (byParent[parent] ?? 0) + size;
    const frames = VIZ["composite-pattern"]();
    const got = last(frames).distances;
    check(
      "composite-pattern: 再帰合計が葉の合計と一致",
      got.root === total && got.docs === byParent.docs && got.src === byParent.src,
      `total=${total} got=${JSON.stringify(got)}`,
    );
  }

  // 17. 縮約階層法: ショートカット追加後も全点対距離が不変で、クエリが最適
  {
    const ds = DS["contraction-hierarchies"];
    const originalEdges = ds.edges.filter((e) => !e.id.startsWith("sc-"));
    const dOrig = floyd(ds, originalEdges);
    const dAug = floyd(ds);
    const ids = ds.nodes.map((n) => n.id);
    const preserved = ids.every((i) => ids.every((j) => dOrig.get(i).get(j) === dAug.get(i).get(j)));
    const [qs, qt] = IN.contraction.query;
    const frames = VIZ["contraction-hierarchies"]();
    check(
      "contraction-hierarchies: 距離保存とクエリ最適性",
      preserved && last(frames).description.includes(`最短距離は${dOrig.get(qs).get(qt)}`),
      last(frames).description,
    );
  }

  // 18. LWW: 勝者は (ts, 書き手ID) の最大
  {
    const winner = [...IN.lwwWrites].sort((a, c) => a[2] - c[2] || a[0].localeCompare(c[0])).at(-1);
    const frames = VIZ["crdt-lww-register"]();
    check(
      "crdt-lww-register: 全レプリカが勝者に収束",
      last(frames).description.includes(`"${winner[1]}"(ts=${winner[2]})`) &&
        ["R1", "R2", "R3"].every((id) => last(frames).distances[id] === winner[2]),
      `winner=${winner}`,
    );
  }

  // 19. OR-Set: タグ集合の和集合から見える集合を独立に導く
  {
    // 操作列の意味論: x@a1は観測済み削除、x@a2は並行追加で生存、y@c1生存、z@c2は観測済み削除
    const added = new Set(["x@a1", "x@a2", "y@c1", "z@c2"]);
    const removed = new Set(["x@a1", "z@c2"]);
    const expected = [...new Set([...added].filter((t) => !removed.has(t)).map((t) => t[0]))].sort();
    const frames = VIZ["crdt-or-set"]();
    check(
      "crdt-or-set: add-winsで {x,y} に収束",
      last(frames).description.includes(`{${expected.join(",")}}`) &&
        ["A", "B", "C"].every((id) => last(frames).distances[id] === expected.length) &&
        last(frames).nodeStates.z !== "settled",
      last(frames).description,
    );
  }

  // 20. D* Lite: 初回・再計画後ともFloyd–Warshallの最適値と一致
  {
    const ds = DS["d-star-lite"];
    const dOrig = floyd(ds);
    const updatedEdges = ds.edges.map((e) =>
      [e.from, e.to].sort().join() === [...IN.dStar.blockedEdge].sort().join()
        ? { ...e, weight: IN.dStar.newCost }
        : e,
    );
    const dNew = floyd(ds, updatedEdges);
    const frames = VIZ["d-star-lite"]();
    check(
      "d-star-lite: 初回経路と再計画経路がともに最適",
      last(frames).description.includes(
        `初回${dOrig.get(IN.dStar.start).get(IN.dStar.goal)} → 障害検知後の残り${dNew.get("A").get(IN.dStar.goal)}`,
      ),
      last(frames).description,
    );
  }

  // 21. Decorator: 基本+トッピングに税率を掛けた値
  {
    const subtotal = IN.decorator.base + IN.decorator.toppings.reduce((a, [, p]) => a + p, 0);
    const expected = Math.round(subtotal * (1 + IN.decorator.taxRate));
    const frames = VIZ["decorator-pattern"]();
    check(
      "decorator-pattern: 最終価格の計算",
      last(frames).distances.Client === expected,
      `expected=${expected}`,
    );
  }

  // 22. デッカー: どのフレームでも両プロセスが同時に臨界区間にいない
  {
    const frames = VIZ["dekkers-algorithm"]();
    const exclusive = frames.every(
      (f) => !(f.nodeStates.P0 === "settled" && f.nodeStates.P1 === "settled"),
    );
    check(
      "dekkers-algorithm: 相互排他と初期状態への復帰",
      exclusive &&
        last(frames).description.includes("入場は2回") &&
        last(frames).distances.flag0 === 0 &&
        last(frames).distances.flag1 === 0,
      last(frames).description,
    );
  }

  // 23. 深さ制限探索: ゴールの深さをBFSで求め、制限との関係を照合
  {
    const ds = DS["depth-limited-search"];
    const { dist } = bfsDistCount(ds, "S");
    const goalDepth = dist.get(IN.depthLimited.goal);
    const frames = VIZ["depth-limited-search"]();
    check(
      "depth-limited-search: l<深さでcutoff、l=深さで発見",
      IN.depthLimited.limits[0] < goalDepth &&
        IN.depthLimited.limits[1] === goalDepth &&
        frames.some((f) => f.description.includes(`[l=${IN.depthLimited.limits[0]}] 結果は cutoff`)) &&
        last(frames).nodeStates[IN.depthLimited.goal] === "settled",
      `goalDepth=${goalDepth}`,
    );
  }

  // 24. Ricart-Agrawala: メッセージ数 2入場×2(n-1) と優先順位順の入場
  {
    const n = IN.ricart.processes.length;
    const order = [...IN.ricart.requests].sort((a, c) => a[1] - c[1]).map(([p]) => p);
    const frames = VIZ["distributed-mutex-ricart-agrawala"]();
    const exclusive = frames.every(
      (f) => !(f.nodeStates[order[0]] === "settled" && f.nodeStates[order[1]] === "settled" && f.nodeStates.CS === "settled"),
    );
    check(
      "distributed-mutex-ricart-agrawala: メッセージ数と入場順",
      exclusive &&
        last(frames).description.includes(`計${2 * 2 * (n - 1)}通`) &&
        frames.some((f) => f.description.includes(`入場順はタイムスタンプ順 ${order[0]} → ${order[1]}`)),
      last(frames).description,
    );
  }
}
