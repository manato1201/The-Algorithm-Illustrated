// graph-4 バッチ(23件)の独立照合。
// 入力定数(MORE_GRAPH_4_INPUTS)だけを共有し、計算はここで別に実装して
// フレーム最終状態(distances / description の数値)と突き合わせる。
import {
  MORE_GRAPH_4_VISUALIZERS,
  MORE_GRAPH_4_DATASETS,
  MORE_GRAPH_4_INPUTS as IN,
} from "../src/lib/more-graph-4-visualizers.ts";

const approx = (a, b, eps = 0.0015) => Math.abs(a - b) <= eps;

export function runMoreGraph4Checks({ check, section, checkWellFormed }) {
  section("graph-4: 構造・決定性(全23件)");
  const ids = Object.keys(MORE_GRAPH_4_VISUALIZERS);
  check("graph-4: 担当23件が揃っている", ids.length === 23, `ids=${ids.length}`);
  for (const id of ids) {
    const frames = MORE_GRAPH_4_VISUALIZERS[id]();
    checkWellFormed(id, frames);
    const ds = MORE_GRAPH_4_DATASETS[id];
    const structOk =
      ds &&
      ds.nodes.every((n) => n.x >= 0 && n.x <= 1 && n.y >= 0 && n.y <= 1) &&
      new Set(ds.edges.map((e) => e.id)).size === ds.edges.length &&
      frames.length >= 5 && frames.length <= 120 &&
      frames.every(
        (f) =>
          Object.keys(f.nodeStates).length === ds.nodes.length &&
          Object.keys(f.edgeStates).length === ds.edges.length &&
          ds.nodes.every((n) => n.id in f.nodeStates) &&
          ds.edges.every((e) => e.id in f.edgeStates),
      );
    check(`${id}: dataset構造(座標0〜1/辺id一意/全id分の状態/5〜120フレーム)`, structOk,
      `frames=${frames.length}`);
    const again = MORE_GRAPH_4_VISUALIZERS[id]();
    check(`${id}: 決定性(2回生成して一致)`, JSON.stringify(frames) === JSON.stringify(again));
  }
  const last = (id) => {
    const f = MORE_GRAPH_4_VISUALIZERS[id]();
    return f[f.length - 1];
  };

  section("graph-4: 独立照合");

  // RCU: 公開後は新値だけが見え、旧版はグレースピリオド後に解放される
  {
    const f = last("read-copy-update");
    check("read-copy-update: 最終的にptr先の値は新値で旧版は解放済み",
      f.distances.V2 === IN.rcu.newValue && f.distances.V1 === null &&
      f.description.includes(`値${IN.rcu.newValue}`));
  }

  // 再入可能ロック: 取得depth回・解放depth回で初めて所有権が移る
  {
    let owner = null; let hold = 0; const seq = [];
    for (let i = 0; i < IN.reentrant.nestedDepth; i++) {
      if (owner === null) { owner = "T1"; hold = 1; } else if (owner === "T1") hold++;
      seq.push(hold);
    }
    for (let i = 0; i < IN.reentrant.nestedDepth; i++) { hold--; if (hold === 0) owner = null; }
    const f = last("reentrant-lock");
    check("reentrant-lock: hold_countは1→2→3→…→0を経てT2へ移る",
      seq.join(",") === "1,2,3" && owner === null &&
      f.distances.LOCK === 1 && f.description.includes("owner=T2"));
  }

  // Rendezvous: ハッシュ仕様を独立に再実装して担当と移動集合を照合
  {
    const score = (key, server) => {
      let h = IN.rendezvous.seed >>> 0;
      for (const ch of `${key}#${server}`) {
        h ^= ch.charCodeAt(0);
        h = Math.imul(h, 0x01000193) >>> 0;
        h ^= h >>> 13;
      }
      return h % 1000;
    };
    const assign = (pool) => Object.fromEntries(IN.rendezvous.keys.map((k) => [
      k, pool.reduce((best, s) => (score(k, s) > score(k, best) ? s : best), pool[0]),
    ]));
    const before = assign(IN.rendezvous.servers);
    const after = assign([...IN.rendezvous.servers, IN.rendezvous.addedServer]);
    const moved = IN.rendezvous.keys.filter((k) => before[k] !== after[k]);
    const f = last("rendezvous-hashing");
    check("rendezvous-hashing: 担当が独立計算と一致し、移動は新ノードが最大になったキーだけ",
      IN.rendezvous.keys.every((k) => f.description.includes(`${k}→${after[k]}`)) &&
      moved.every((k) => after[k] === IN.rendezvous.addedServer) &&
      f.description.includes(`${moved.length}/${IN.rendezvous.keys.length}キー`),
      `moved=${moved}`);
  }

  // Saga: 残高不足で失敗し、補償で在庫・残高が初期状態へ戻る
  {
    const f = last("saga-pattern-distributed-transactions");
    check("saga-pattern-distributed-transactions: 補償後に在庫・残高が初期値へ復帰",
      IN.saga.balance < IN.saga.price &&
      f.distances.STOCK === IN.saga.initialStock && f.distances.PAY === IN.saga.balance);
  }

  // SALSA: 定常分布は入次数/辺数の閉じた式に一致
  {
    const total = IN.salsa.edges.length;
    const f = last("salsa-algorithm");
    const ok = IN.salsa.authorities.every((a) => {
      const indeg = IN.salsa.edges.filter(([, t]) => t === a).length;
      return approx(f.distances[a], indeg / total);
    });
    check("salsa-algorithm: authority定常分布=入次数/辺数", ok,
      JSON.stringify(f.distances));
  }

  // スキャッター・ギャザー: 部分和の合計=逐次合計、分割が入力を覆う
  {
    const total = IN.scatter.data.reduce((a, x) => a + x, 0);
    const f = last("scatter-gather-pattern");
    check("scatter-gather-pattern: ギャザー合計が逐次合計と一致",
      f.distances.COORD === total && f.description.includes(`合計=${total}`));
  }

  // シーケンスロック: 採用値は不変条件y=2xを満たし、ちぎれた値は満たさない
  {
    const [ix, iy] = IN.seqlock.initial;
    const [ux, uy] = IN.seqlock.updated;
    const f = last("seqlock");
    check("seqlock: 初期・更新後ともy=2x、途中経過(ux,iy)は破棄され更新後が採用される",
      iy === 2 * ix && uy === 2 * ux && iy !== 2 * ux &&
      f.distances.OUT === ux && f.description.includes(`(${ux},${uy})`));
  }

  // SimRank: 定義式を独立に同じ回数反復して照合
  {
    const { nodes, edges, decay, iterations } = IN.simrank;
    const inn = Object.fromEntries(nodes.map((n) => [n, edges.filter(([, t]) => t === n).map(([s]) => s)]));
    let sim = Object.fromEntries(nodes.map((a) => [a, Object.fromEntries(nodes.map((c) => [c, a === c ? 1 : 0]))]));
    for (let it = 0; it < iterations; it++) {
      const next = {};
      for (const a of nodes) {
        next[a] = {};
        for (const c of nodes) {
          if (a === c) next[a][c] = 1;
          else if (!inn[a].length || !inn[c].length) next[a][c] = 0;
          else {
            let s = 0;
            for (const i of inn[a]) for (const j of inn[c]) s += sim[i][j];
            next[a][c] = (decay / (inn[a].length * inn[c].length)) * s;
          }
        }
      }
      sim = next;
    }
    const f = last("simrank");
    check("simrank: sim(A,B)>sim(A,C)で独立反復と一致",
      approx(f.distances.B, sim.A.B) && approx(f.distances.C, sim.A.C) && sim.A.B > sim.A.C,
      `B=${sim.A.B} C=${sim.A.C}`);
  }

  // Singleton: 生成1回・共有カウンタ=呼び出し回数
  {
    const f = last("singleton-pattern");
    check("singleton-pattern: 生成は1回でカウンタは呼び出し回数分進む",
      f.distances.INST === IN.singleton.clients.length &&
      f.description.includes("生成は1回"));
  }

  // ロックフリースキップリスト: 最終L0は挿入・削除を反映した整列済み集合
  {
    const expected = [...IN.skiplist.keys, IN.skiplist.insertKey]
      .filter((k) => k !== IN.skiplist.deleteKey)
      .sort((a, b) => a - b);
    const f = last("skip-list-lock-free");
    check("skip-list-lock-free: 最終L0が期待集合と一致",
      f.description.includes(`L0=[${expected.join(",")}]`), expected.join(","));
  }

  // STM: 競合ロールバック後の再実行で合計は引出分だけ減る
  {
    const expectedX = IN.stm.x - IN.stm.concurrentWithdraw - IN.stm.transfer;
    const expectedY = IN.stm.y + IN.stm.transfer;
    const f = last("software-transactional-memory");
    check("software-transactional-memory: 最終X/Yと合計が独立計算と一致",
      f.distances.X === expectedX && f.distances.Y === expectedY &&
      expectedX + expectedY === IN.stm.x + IN.stm.y - IN.stm.concurrentWithdraw);
  }

  // SSS*: 総当たりminimaxと一致し、葉の評価数は全数以下
  {
    const minimax = Math.max(...Object.values(IN.sss.leaves).map(([p, q]) => Math.min(p, q)));
    const f = last("sss-star");
    const m = f.description.match(/評価した葉は(\d+)\/6枚/);
    check("sss-star: 根の値が総当たりminimaxと一致し葉評価は6枚以下",
      f.distances.ROOT === minimax && m !== null && Number(m[1]) <= 6,
      `minimax=${minimax}`);
  }

  // Strategy: 全戦略が整列結果に一致、Bubble比較回数はn(n-1)/2
  {
    const sorted = [...IN.strategy.data].sort((a, b) => a - b);
    const n = IN.strategy.data.length;
    const f = last("strategy-pattern");
    check("strategy-pattern: 結果が整列済み配列と一致しBubble比較=n(n-1)/2",
      f.description.includes(`[${sorted.join(",")}]`) &&
      f.description.includes(`Bubble:比較${(n * (n - 1)) / 2}回`));
  }

  // SWIM: 故障1台を除外し、検出通信量は全対全より大幅に少ない
  {
    const n = IN.swim.nodes.length;
    const expectedMessages = 2 + 1 + 2 * IN.swim.indirectK + 2;
    const f = last("swim-protocol");
    check("swim-protocol: 生存n-1台で確定し通信量が全対全(n(n-1))未満",
      f.description.includes(`生存${n - 1}台`) &&
      f.distances.N1 === expectedMessages && expectedMessages < n * (n - 1));
  }

  // Template Method: 順序固定・合計が独立計算と一致
  {
    const csvSum = IN.template.csv.reduce((a, x) => a + x, 0);
    const jsonSum = IN.template.json.reduce((a, x) => a + x, 0);
    const f = last("template-method-pattern");
    check("template-method-pattern: 骨格順序と両実装の合計が一致",
      f.description.includes(IN.template.steps.join("→")) &&
      f.description.includes(`CSV実装=合計${csvSum}`) &&
      f.description.includes(`JSON実装=合計${jsonSum}`));
  }

  // Theta*: 見通し判定を標本点サンプリングで独立確認し、近傍Dijkstraより短い
  {
    const { points, obstacle, neighborRadius, start, goal } = IN.theta;
    const losSampled = (a, b) => {
      for (let i = 1; i < 200; i++) {
        const t = i / 200;
        const x = points[a][0] + (points[b][0] - points[a][0]) * t;
        const y = points[a][1] + (points[b][1] - points[a][1]) * t;
        if (x > obstacle.x1 && x < obstacle.x2 && y > obstacle.y1 && y < obstacle.y2) return false;
      }
      return true;
    };
    const dist = (a, b) => Math.hypot(points[a][0] - points[b][0], points[a][1] - points[b][1]);
    const ids = Object.keys(points);
    const d = Object.fromEntries(ids.map((id) => [id, Infinity]));
    d[start] = 0;
    const done = new Set();
    while (done.size < ids.length) {
      const cur = ids.filter((id) => !done.has(id)).sort((p, q) => d[p] - d[q])[0];
      done.add(cur);
      for (const nb of ids) {
        if (nb !== cur && dist(cur, nb) <= neighborRadius && losSampled(cur, nb)) {
          d[nb] = Math.min(d[nb], d[cur] + dist(cur, nb));
        }
      }
    }
    const thetaCost = dist("S", "E") + dist("E", "G");
    const f = last("theta-star");
    check("theta-star: S-Gは遮断・S-E-Gは見通せ、長さが近傍のみの最短路より短い",
      !losSampled("S", "G") && losSampled("S", "E") && losSampled("E", "G") &&
      approx(f.distances.G, thetaCost) && thetaCost < d[goal],
      `theta=${thetaCost.toFixed(2)} neighborDijkstra=${d[goal].toFixed(2)}`);
  }

  // 3相コミット: メッセージ総数=4相×参加者数、全員コミット済で一致
  {
    const p = IN.threePhase.participants.length;
    const f = last("three-phase-commit");
    check("three-phase-commit: 全参加者がコミット済でメッセージ総数が4p",
      f.distances.COORD === 4 * p &&
      IN.threePhase.participants.every((id) => f.nodeStates[id] === "settled"));
  }

  // チケットロック: 入場順=発券順(FIFO)
  {
    const f = last("ticket-lock");
    check("ticket-lock: 入場順が発券順と一致しnow_servingが人数まで進む",
      f.description.includes(IN.ticket.threads.join("→")) &&
      f.distances.LOCK === IN.ticket.threads.length);
  }

  // 個人化PageRank系の独立反復(トピック指向/TrustRank共通の参照実装)
  const referenceRank = (nodes, edges, damping, teleport, iterations) => {
    let rank = { ...teleport };
    for (let it = 0; it < iterations; it++) {
      const next = Object.fromEntries(nodes.map((n) => [n, (1 - damping) * (teleport[n] ?? 0)]));
      for (const n of nodes) {
        const outs = edges.filter(([s]) => s === n).map(([, t]) => t);
        if (outs.length === 0) {
          for (const m of nodes) next[m] += (damping * rank[n]) / nodes.length;
        } else {
          for (const m of outs) next[m] += (damping * rank[n]) / outs.length;
        }
      }
      rank = next;
    }
    return rank;
  };

  {
    const { nodes, edges, damping, iterations, topicSeeds, queryWeights } = IN.topicPagerank;
    const combined = Object.fromEntries(nodes.map((n) => [n, 0]));
    for (const topic of Object.keys(topicSeeds)) {
      const teleport = Object.fromEntries(nodes.map((n) => [
        n, topicSeeds[topic].includes(n) ? 1 / topicSeeds[topic].length : 0,
      ]));
      const rank = referenceRank(nodes, edges, damping, teleport, iterations);
      for (const n of nodes) combined[n] += queryWeights[topic] * rank[n];
    }
    const f = last("topic-sensitive-pagerank");
    const sum = Object.values(combined).reduce((a, x) => a + x, 0);
    check("topic-sensitive-pagerank: 線形結合スコアが独立計算と一致し合計1",
      nodes.every((n) => approx(f.distances[n], combined[n])) && approx(sum, 1, 1e-9));
  }

  {
    const { nodes, edges, seeds, damping, iterations, spamThreshold } = IN.trustrank;
    const teleport = Object.fromEntries(nodes.map((n) => [
      n, seeds.includes(n) ? 1 / seeds.length : 0,
    ]));
    const rank = referenceRank(nodes, edges, damping, teleport, iterations);
    const f = last("trustrank");
    check("trustrank: スパムS1/S2は閾値未満で、スコアが独立計算と一致",
      rank.S1 < spamThreshold && rank.S2 < spamThreshold &&
      nodes.every((n) => approx(f.distances[n], rank[n])) &&
      seeds.every((s) => rank[s] > rank.S1));
  }

  // Viewstamped Replication: 過半数・新プライマリ規則・生存台の一致
  {
    const n = IN.viewstamped.replicas.length;
    const quorum = Math.floor(n / 2) + 1;
    const f = last("viewstamped-replication");
    const settled = IN.viewstamped.replicas.filter((r) => f.nodeStates[r] === "settled").length;
    check("viewstamped-replication: 過半数で確定しビュー1の生存台が一致",
      quorum === 3 && settled === n - 1 &&
      f.description.includes("(0,1)→(1,2)"));
  }

  // 重み付きA*: Dijkstra最適との比がw以内、hが許容的
  {
    const { nodes, edges, heuristic, weight, start, goal } = IN.weightedAStar;
    const dijkstra = (src, reverse) => {
      const d = Object.fromEntries(nodes.map((n) => [n, Infinity]));
      d[src] = 0;
      const done = new Set();
      while (done.size < nodes.length) {
        const cur = nodes.filter((n) => !done.has(n)).sort((p, q) => d[p] - d[q])[0];
        done.add(cur);
        for (const [s, t, c] of edges) {
          const [from, to] = reverse ? [t, s] : [s, t];
          if (from === cur) d[to] = Math.min(d[to], d[cur] + c);
        }
      }
      return d;
    };
    const optimal = dijkstra(start, false)[goal];
    const toGoal = dijkstra(goal, true);
    const admissible = nodes.every((n) => heuristic[n] <= toGoal[n]);
    const f = last("weighted-a-star");
    check("weighted-a-star: h許容的で解コスト比がw以内(かつ最適より大きい実演)",
      admissible && f.distances.G > optimal &&
      f.distances.G / optimal <= weight,
      `cost=${f.distances.G} optimal=${optimal}`);
  }

  // ZAB: コミット済みログはzxid昇順、未コミット(1,3)は含まれない
  {
    const f = last("zab-protocol");
    const m = f.description.match(/ログは\[([^\]]+)\]/);
    const entries = m ? [...m[1].matchAll(/\((\d+),(\d+)\)/g)].map((x) => [Number(x[1]), Number(x[2])]) : [];
    const sorted = [...entries].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    check("zab-protocol: 生存台ログがzxid昇順で未コミット(1,3)を含まない",
      entries.length === 3 &&
      JSON.stringify(entries) === JSON.stringify(sorted) &&
      !entries.some(([e, s]) => e === 1 && s === 3));
  }
}
