// graph-3 バッチ(24件)の独立照合。
// 入力定数は可視化ファイルから共有するが、計算はここで別に書き直して突き合わせる。
import {
  MORE_GRAPH_3_VISUALIZERS,
  MORE_GRAPH_3_DATASETS,
  G3_INPUTS,
} from "../src/lib/more-graph-3-visualizers.ts";

export function runMoreGraph3Checks({ check, section, checkWellFormed }) {
  section("more-graph-3: 構造チェック(全24件)");
  const framesOf = {};
  for (const [id, fn] of Object.entries(MORE_GRAPH_3_VISUALIZERS)) {
    const frames = fn();
    framesOf[id] = frames;
    checkWellFormed(id, frames);
    const ds = MORE_GRAPH_3_DATASETS[id];
    const nodeIds = new Set(ds.nodes.map((n) => n.id));
    const edgeIds = ds.edges.map((e) => e.id);
    const structureOk =
      frames.length >= 5 &&
      frames.length <= 120 &&
      ds.nodes.every((n) => n.x >= 0 && n.x <= 1 && n.y >= 0 && n.y <= 1) &&
      new Set(edgeIds).size === edgeIds.length &&
      ds.edges.every((e) => nodeIds.has(e.from) && nodeIds.has(e.to)) &&
      frames.every(
        (f) =>
          Object.keys(f.nodeStates).length === ds.nodes.length &&
          Object.keys(f.edgeStates).length === ds.edges.length &&
          ds.nodes.every((n) => n.id in f.nodeStates) &&
          ds.edges.every((e) => e.id in f.edgeStates) &&
          typeof f.description === "string" &&
          f.description.length > 0,
      );
    check(`${id}: フレーム数・座標・辺id一意・全id分の状態`, structureOk, `frames=${frames.length}`);
    const again = fn();
    check(`${id}: 決定性(2回生成して一致)`, JSON.stringify(frames) === JSON.stringify(again));
  }
  check("more-graph-3: 担当24件すべて登録", Object.keys(MORE_GRAPH_3_VISUALIZERS).length === 24);
  check(
    "more-graph-3: datasetも24件でidが一致",
    JSON.stringify(Object.keys(MORE_GRAPH_3_DATASETS).sort()) ===
      JSON.stringify(Object.keys(MORE_GRAPH_3_VISUALIZERS).sort()),
  );

  const last = (id) => framesOf[id][framesOf[id].length - 1];
  const num = (desc, re) => {
    const m = desc.match(re);
    return m ? Number(m[1]) : NaN;
  };
  const approx = (a, b, tol = 0.011) => Math.abs(a - b) <= tol;

  section("more-graph-3: 独立照合");

  // 1. Lazy Theta*: 経路の各区間が障害物を避け、長さの合計が表示と一致。格子経路以下。
  {
    const desc = last("lazy-theta-star").description;
    const path = desc.match(/経路 (c\d+r\d+(?: → c\d+r\d+)*)/)[1].split(" → ");
    const pos = (id) => [Number(id[1]), Number(id[3])];
    const [ox, oy] = G3_INPUTS.lazyTheta.obstacle;
    let len = 0;
    let clear = true;
    for (let i = 0; i + 1 < path.length; i++) {
      const [x1, y1] = pos(path[i]);
      const [x2, y2] = pos(path[i + 1]);
      len += Math.hypot(x2 - x1, y2 - y1);
      for (let t = 0.01; t < 1; t += 0.01) {
        const x = x1 + (x2 - x1) * t;
        const y = y1 + (y2 - y1) * t;
        if (x > ox - 0.5 && x < ox + 0.5 && y > oy - 0.5 && y < oy + 0.5) clear = false;
      }
    }
    // 格子(キング移動)最短路をダイクストラで独立計算
    const cells = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) if (!(c === ox && r === oy)) cells.push([c, r]);
    const dist = new Map(cells.map(([c, r]) => [`${c},${r}`, Infinity]));
    dist.set("0,1", 0);
    const done = new Set();
    while (done.size < cells.length) {
      let cur = null;
      let best = Infinity;
      for (const [k, v] of dist) if (!done.has(k) && v < best) { best = v; cur = k; }
      done.add(cur);
      const [c, r] = cur.split(",").map(Number);
      for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) {
        const k = `${c + dc},${r + dr}`;
        if (dist.has(k)) dist.set(k, Math.min(dist.get(k), best + Math.hypot(dc, dr)));
      }
    }
    const shown = num(desc, /経路長=([\d.]+)/);
    check("lazy-theta-star: 経路が障害物を避け長さが一致し格子最短以下",
      clear && approx(len, shown) && shown <= dist.get("4,1") + 0.011 && shown >= 4,
      `len=${len} shown=${shown} grid=${dist.get("4,1")}`);
    check("lazy-theta-star: 視線判定がTheta*方式より少ない",
      num(desc, /視線判定は(\d+)回/) < num(desc, /判定して(\d+)回/));
  }

  // 2. リース: 期限の算術とトークン単調性
  {
    const desc = last("lease-based-distributed-lock").description;
    check("lease: 最終保持者B・トークン2・期限=失効16+TTL",
      desc.includes("最終保持者=B") && num(desc, /トークン=(\d+)/) === 2 &&
      num(desc, /期限t=(\d+)/) === 16 + G3_INPUTS.lease.ttl);
    check("lease: 古いトークンの書き込みが拒否された",
      framesOf["lease-based-distributed-lock"].some((f) => f.description.includes("受理=false")));
  }

  // 3. Harris: 最終リストがソート済みで削除済みを含まない
  {
    const desc = last("lock-free-linked-list-harris").description;
    const list = desc.match(/最終リスト=\[([\d, ]+)\]/)[1].split(",").map((s) => Number(s.trim()));
    check("harris: 最終リスト=[10,25,30,35]で昇順・削除済み20,40なし",
      JSON.stringify(list) === JSON.stringify([10, 25, 30, 35]));
  }

  // 4. 最大節約法: Fitch法を別実装して3トポロジーを総当たり
  {
    const seqs = G3_INPUTS.parsimonySeqs;
    const fitch = (tree, site) => {
      if (typeof tree === "string") return { set: new Set([seqs[tree][site]]), cost: 0 };
      const l = fitch(tree[0], site);
      const r = fitch(tree[1], site);
      const inter = [...l.set].filter((c) => r.set.has(c));
      return inter.length
        ? { set: new Set(inter), cost: l.cost + r.cost }
        : { set: new Set([...l.set, ...r.set]), cost: l.cost + r.cost + 1 };
    };
    const topos = [
      ["((A,B),(C,D))", [["A", "B"], ["C", "D"]]],
      ["((A,C),(B,D))", [["A", "C"], ["B", "D"]]],
      ["((A,D),(B,C))", [["A", "D"], ["B", "C"]]],
    ];
    const scores = topos.map(([name, tree]) => [
      name,
      [...seqs.A].reduce((acc, _, s) => acc + fitch(tree, s).cost, 0),
    ]);
    const best = scores.reduce((a, b) => (b[1] < a[1] ? b : a));
    const desc = last("maximum-parsimony").description;
    check("maximum-parsimony: 総当たり最小スコアと樹が一致",
      desc.includes(`最大節約樹=${best[0]}`) && num(desc, /最小置換数=(\d+)/) === best[1],
      `scores=${JSON.stringify(scores)}`);
  }

  // 5. MCS: FIFO順
  {
    const desc = last("mcs-lock").description;
    check("mcs-lock: 取得順が到着順T1→T2→T3→T4", desc.includes("取得順=T1 → T2 → T3 → T4"));
  }

  // 6. モニタ: 保存則と容量不変条件
  {
    const desc = last("monitor-pattern").description;
    const produced = num(desc, /生産=(\d+)/);
    const consumed = num(desc, /消費=(\d+)/);
    const buffer = num(desc, /最終バッファ=(\d+)/);
    const withinCap = framesOf["monitor-pattern"].every((f) => {
      const m = f.description.match(/バッファ=(\d+)\/2/);
      return !m || Number(m[1]) <= G3_INPUTS.monitorCap;
    });
    check("monitor: 生産=消費+バッファ、容量超過なし",
      produced === consumed + buffer && produced === 4 && withinCap);
  }

  // 7. PVS: 素朴なミニマックスと一致、葉評価が全葉以下
  {
    const leaves = G3_INPUTS.pvsLeaves;
    const minimax = (i, depth) => {
      if (depth === 3) return leaves[i - 7];
      const l = minimax(2 * i + 1, depth + 1);
      const r = minimax(2 * i + 2, depth + 1);
      return depth % 2 === 0 ? Math.max(l, r) : Math.min(l, r);
    };
    const desc = last("negascout-pvs").description;
    check("negascout-pvs: 根の値がミニマックスと一致し葉評価<=全葉",
      num(desc, /根の値=(-?\d+)/) === minimax(0, 0) && num(desc, /葉評価=(\d+)回/) <= leaves.length,
      `minimax=${minimax(0, 0)}`);
  }

  // 8. ヌルムーブ: 下限がbeta以上かつ真の値以下、訪問が全探索未満
  {
    const { beta, moves, passReplies } = G3_INPUTS.nullMove;
    const trueVal = Math.max(...Object.values(moves).map((r) => Math.min(...r)));
    const bound = Math.min(...passReplies);
    const desc = last("null-move-pruning").description;
    check("null-move: 下限がbeta以上・真値以下で枝刈りが妥当",
      num(desc, /下限(\d+)/) === bound && bound >= beta && bound <= trueVal &&
      num(desc, /真の値は(\d+)/) === trueVal && num(desc, /葉評価=(\d+)回/) < 6);
  }

  // 9. Null Object: 入力から回数を数え直す
  {
    const calls = G3_INPUTS.nullObjectCalls;
    const real = calls.filter((c) => c.configured).length;
    const desc = last("null-object-pattern").description;
    check("null-object: 実書き込み+Null呼び出し=全呼び出し",
      num(desc, /実書き込み=(\d+)回/) === real &&
      num(desc, /Null呼び出し=(\d+)回/) === calls.length - real);
  }

  // 10. Object Pool: イベント列を別シミュレーション
  {
    const { max, events } = G3_INPUTS.pool;
    let freeCount = 0;
    let allocations = 0;
    let reuses = 0;
    let inUse = 0;
    let peak = 0;
    for (const [, op] of events) {
      if (op === "acquire") {
        if (freeCount > 0) { freeCount--; reuses++; }
        else if (allocations < max) allocations++;
        inUse++;
        peak = Math.max(peak, inUse);
      } else {
        inUse--;
        freeCount++;
      }
    }
    const desc = last("object-pool-pattern").description;
    check("object-pool: 生成=同時使用ピーク、生成+再利用=要求",
      num(desc, /新規生成=(\d+)回/) === allocations && allocations === peak &&
      num(desc, /再利用=(\d+)回/) === reuses &&
      allocations + reuses === num(desc, /要求=(\d+)回/));
  }

  // 11. OCC: バージョン規則から期待値を導く
  {
    const desc = last("optimistic-concurrency-control").description;
    // T1: X 10->11(v2) / T2はv1読みで競合アボート、再試行で11->12(v3) / T3: Y 100->101(v2)
    check("occ: X=12(v3), Y=101(v2), コミット3, アボート1",
      desc.includes("X=12(v3)") && desc.includes("Y=101(v2)") &&
      num(desc, /コミット=(\d+)回/) === 3 && num(desc, /アボート=(\d+)回/) === 1);
  }

  // 12. OLC: コンティグが元のゲノムと一致し、隣接オーバーラップが閾値以上
  {
    const { genome, reads, minOverlap } = G3_INPUTS.olc;
    const desc = last("overlap-layout-consensus").description;
    const contig = desc.match(/復元コンティグ=「([A-Z]+)」/)[1];
    const order = desc.match(/並び=\[([R\d →]+)\]/)[1].split(" → ").map((s) => Number(s[1]) - 1);
    const overlap = (a, b) => {
      for (let k = Math.min(a.length, b.length - 1); k >= 1; k--) {
        if (a.endsWith(b.slice(0, k))) return k;
      }
      return 0;
    };
    const overlapsOk = order.every(
      (idx, i) => i === 0 || overlap(reads[order[i - 1]], reads[idx]) >= minOverlap,
    );
    check("olc: コンティグ=元ゲノム、並びのオーバーラップが全て閾値以上",
      contig === genome && overlapsOk && new Set(order).size === reads.length);
  }

  // 13. 並列リデュース: 合計・仕事量・スパン
  {
    const values = G3_INPUTS.reduceValues;
    const desc = last("parallel-reduce").description;
    check("parallel-reduce: 合計・加算回数・段数が一致",
      num(desc, /合計=(\d+)/) === values.reduce((a, b) => a + b, 0) &&
      num(desc, /仕事量\)=(\d+)回/) === values.length - 1 &&
      num(desc, /スパン\)=(\d+)ステップ/) === Math.log2(values.length));
  }

  // 14. パラノイド: 両方式を総当たり
  {
    const leaves = G3_INPUTS.paranoidLeaves;
    const paranoid = (i, depth) => {
      if (depth === 3) return leaves[i - 7][0];
      const l = paranoid(2 * i + 1, depth + 1);
      const r = paranoid(2 * i + 2, depth + 1);
      return depth === 0 ? Math.max(l, r) : Math.min(l, r);
    };
    const maxn = (i, depth) => {
      if (depth === 3) return leaves[i - 7];
      const l = maxn(2 * i + 1, depth + 1);
      const r = maxn(2 * i + 2, depth + 1);
      return l[depth] >= r[depth] ? l : r;
    };
    const desc = last("paranoid-search").description;
    check("paranoid: 保証値とmax^n左枝P1が総当たりと一致",
      num(desc, /保証値=(-?\d+)/) === paranoid(0, 0) &&
      num(desc, /max\^nならP1=(-?\d+)/) === maxn(1, 1)[0] &&
      paranoid(0, 0) > paranoid(1, 1));
  }

  // 15. PBFT: クォーラム算術とメッセージ数
  {
    const { n, f } = G3_INPUTS.pbft;
    const quorum = 2 * f + 1;
    const expectedMessages = 1 + (n - 1) + (n - 1) * (n - 1) + n * (n - 1) + (n - 1);
    const desc = last("pbft").description;
    check("pbft: n>=3f+1、クォーラム交わり>f、メッセージ数一致",
      n >= 3 * f + 1 && 2 * quorum - n > f &&
      num(desc, /総メッセージ=(\d+)通/) === expectedMessages);
  }

  // 16. パーソナライズドPageRank: 長く回した冪乗法と比較
  {
    const { nodes, edges, seed, alpha } = G3_INPUTS.ppr;
    const outDeg = Object.fromEntries(nodes.map((n) => [n, 0]));
    for (const [a] of edges) outDeg[a]++;
    let rank = Object.fromEntries(nodes.map((n) => [n, n === seed ? 1 : 0]));
    for (let it = 0; it < 500; it++) {
      const next = Object.fromEntries(nodes.map((n) => [n, n === seed ? 1 - alpha : 0]));
      for (const [a, b] of edges) next[b] += (alpha * rank[a]) / outDeg[a];
      rank = next;
    }
    const dist = last("personalized-pagerank").distances;
    const close = nodes.every((n) => Math.abs(dist[n] - rank[n]) < 0.002);
    const sum = nodes.reduce((acc, n) => acc + dist[n], 0);
    check("personalized-pagerank: 冪乗法500反復と一致、合計1、E=0",
      close && Math.abs(sum - 1) < 0.002 && dist.E === 0);
  }

  // 17. φ: 数値積分で上側確率を計算し直す
  {
    const { intervals, threshold } = G3_INPUTS.phi;
    const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const std = Math.max(
      Math.sqrt(intervals.reduce((a, b) => a + (b - mean) ** 2, 0) / intervals.length),
      100,
    );
    const phiAt = (elapsed) => {
      const z = (elapsed - mean) / std;
      // Simpson法で z..z+10 の密度を積分
      const N = 2000;
      const h = 10 / N;
      let s = 0;
      for (let i = 0; i <= N; i++) {
        const x = z + i * h;
        const w = i === 0 || i === N ? 1 : i % 2 ? 4 : 2;
        s += (w * Math.exp(-(x * x) / 2)) / Math.sqrt(2 * Math.PI);
      }
      return -Math.log10((s * h) / 3);
    };
    const desc = last("phi-accrual-failure-detector").description;
    const suspectAt = num(desc, /経過(\d+)ms/);
    check("phi-accrual: 判定時刻でφ>=閾値、その100ms前は未満",
      phiAt(suspectAt) >= threshold && phiAt(suspectAt - 100) < threshold,
      `phi(${suspectAt})=${phiAt(suspectAt)} phi(${suspectAt - 100})=${phiAt(suspectAt - 100)}`);
  }

  // 18. 優先順位付き掃引: 解析解 V(Si)=γ^(4-i)
  {
    const { gamma } = G3_INPUTS.prioritizedSweeping;
    const dist = last("prioritized-sweeping").distances;
    const ok = [0, 1, 2, 3, 4].every((i) => approx(dist[`S${i}`], gamma ** (4 - i), 0.002));
    const desc = last("prioritized-sweeping").description;
    check("prioritized-sweeping: Vが解析解と一致、バックアップ5回",
      ok && num(desc, /バックアップ(\d+)回/) === 5);
  }

  // 19. クエスト生成: 実行順が依存関係を守り、XP合計が一致
  {
    const desc = last("procedural-quest-generation").description;
    const order = desc.match(/実行順=\[([A-Z →]+)\]/)[1].split(" → ");
    const deps = [["NPC", "T"], ["T", "COL"], ["COL", "RET"], ["RET", "REW"]];
    if (order.includes("D")) deps.push(["T", "D"], ["D", "COL"]);
    const topoOk = deps.every(([a, b]) => order.indexOf(a) < order.indexOf(b));
    const parts = desc.match(/総XP=\d+\(([^)]+)\)/)[1].split("+")
      .map((p) => Number(p.split("=")[1]));
    check("quest-generation: 実行順が依存を守りXP合計が一致、循環なし",
      topoOk && parts.reduce((a, b) => a + b, 0) === num(desc, /総XP=(\d+)/) &&
      desc.includes("循環なし=true"));
  }

  // 20. 証明数探索: AND/OR木の真理値を評価し直す
  {
    const truth = G3_INPUTS.proofLeafTruth;
    const evalTree = (i, depth) => {
      if (depth === 3) return truth[i - 7];
      const l = evalTree(2 * i + 1, depth + 1);
      const r = evalTree(2 * i + 2, depth + 1);
      return depth % 2 === 0 ? l || r : l && r;
    };
    const desc = last("proof-number-search").description;
    check("proof-number: 根の真理値とpn=0が一致、葉評価は全葉未満",
      evalTree(0, 0) === true && desc.includes("pn=0") &&
      num(desc, /葉評価(\d+)回/) < truth.length);
  }

  // 21. Prototype: 独立性と最終状態
  {
    const frames = framesOf["prototype-pattern"];
    const desc = last("prototype-pattern").description;
    check("prototype: クローン変更後もPrototype不変",
      frames.some((f) => f.description.includes("独立性=true")) &&
      desc.includes("円Prototype=赤/半径10") && desc.includes("クローン1=緑/半径99"));
  }

  // 22. Proxy: 要求列から回数を数え直す
  {
    const reqs = G3_INPUTS.proxyRequests;
    const denied = reqs.filter((r) => r.user !== "admin").length;
    const distinctArgs = new Set(reqs.filter((r) => r.user === "admin").map((r) => r.arg)).size;
    const hits = reqs.filter((r) => r.user === "admin").length - distinctArgs;
    const desc = last("proxy-pattern").description;
    check("proxy: 拒否・実呼び出し・ヒット・生成回数が一致",
      num(desc, /拒否=(\d+)回/) === denied &&
      num(desc, /実呼び出し=(\d+)回/) === distinctArgs &&
      num(desc, /キャッシュヒット=(\d+)回/) === hits &&
      num(desc, /実生成=(\d+)回/) === 1);
  }

  // 23. 静止探索: stand-pat付き再帰を別実装
  {
    const nodes = G3_INPUTS.quiescenceNodes;
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const solve = (id, depth) => {
      const node = byId.get(id);
      const childVals = node.children.map((c) => solve(c, depth + 1));
      return depth % 2 === 0
        ? Math.max(node.standPat, ...childVals)
        : Math.min(node.standPat, ...childVals);
    };
    const desc = last("quiescence-search").description;
    check("quiescence: 根の値と最善手が再計算と一致",
      num(desc, /根の値=(-?\d+)/) === solve("R", 0) &&
      desc.includes(`最善手=${solve("A", 1) > solve("B", 1) ? "QxP" : "NxP"}`));
  }

  // 24. R-max: 解析解と方策
  {
    const { gamma, m } = G3_INPUTS.rmax;
    const desc = last("r-max-algorithm").description;
    const dist = last("r-max-algorithm").distances;
    check("r-max: V(B)=1, V(A)=γ、方策right/right、全対既知化",
      approx(dist.B, 1) && approx(dist.A, gamma) &&
      desc.includes("A→right") && desc.includes("B→right") &&
      num(desc, /既知化=(\d+)個/) === 4 && num(desc, /(\d+)ステップ/) >= 4 * m);
  }
}
