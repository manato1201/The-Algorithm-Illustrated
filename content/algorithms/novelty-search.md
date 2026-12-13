---
name: Novelty Search(新奇性探索)
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: 1世代 O(P(P+A) log(P+A))(個体P・アーカイブA。距離計算と近傍選択のソートを含む)
summary: 適応度を使わず、行動記述子の空間で過去に見た行動からどれだけ離れているかという新奇性だけを選択基準にすることで、欺瞞的な局所最適を迂回して多様な行動を集める進化的探索。
---

## 概要

迷路の探索のように、目的への近さ(適応度)を直接追うと行き止まりに引き寄せられる「欺瞞的」な問題がある。Novelty Searchは適応度を一切使わず、個体の行動記述子が、現在の集団と過去のアーカイブの中でどれだけ珍しいか(近傍の個体への平均距離)だけを選択基準にする。珍しい行動を追い続けることで行動空間を広く覆い、結果として目的に到達する個体が見つかることがある、という発想である。品質と多様性の両方を扱うMAP-Elitesとは対照的に、こちらは多様性だけを追う。

## 仕組み

1. 個体の集団と、過去に珍しかった行動を保存するアーカイブを用意する
2. 各個体の新奇性を、集団内の他個体とアーカイブの中で近い k 個(典型的に15個)への平均距離として計算する
3. 新奇性の高い個体を親として選択し、突然変異や交叉で次世代を作る
4. 新奇性が閾値を超えた個体をアーカイブに追加し、同じ行動が再び珍しいと判定されないようにする
5. 目的に到達した個体が現れたら停止する。適応度は停止判定にだけ使う

## 特性・トレードオフ

- **欺瞞の回避**: 適応度の勾配に引き寄せられないため、局所最適の罠を迂回できる場合がある
- **目的への保証なし**: 珍しさだけを追うため、行動空間が広い問題では目的から遠ざかり続けることもある。適応度と組み合わせる変種も多い
- **使いどころ**: ロボットの行動探索、迷路・ゲームAIの探索、行動記述子が定義できる進化的計算全般

## 使うときの注意

- 行動記述子の設計が成否を決める。記述子が目的と無関係だと、珍しいだけの行動を集めて終わる
- アーカイブが大きくなると距離計算が重くなるため、間引きや近似が必要になることがある

## 実装例

集団が小さい簡易版のため、近傍は k=3、アーカイブ追加は各世代で最も新しい個体だけを対象とする。

```python
def make_lcg(seed):
    state = seed & 0xFFFFFFFF
    def rng():
        nonlocal state
        state = (1664525 * state + 1013904223) & 0xFFFFFFFF
        return state / 4294967296.0
    return rng

def novelty_search(pop_size=12, generations=50, seed=1, threshold=0.8):
    # 個体は区間 [0, 10] の実数、行動記述子は個体そのものとする
    rng = make_lcg(seed)
    pop = [rng() * 10 for _ in range(pop_size)]
    archive = []
    for _ in range(generations):
        scores = []
        for i, x in enumerate(pop):
            others = [p for j, p in enumerate(pop) if j != i] + archive
            dists = sorted(abs(o - x) for o in others)
            k = min(3, len(dists))
            scores.append(sum(dists[:k]) / k)  # 近傍k点への平均距離
        best = max(range(pop_size), key=lambda i: scores[i])
        if scores[best] > threshold:
            archive.append(pop[best])
        # 新奇性の高い上位半分を親にして突然変異させる
        parents = [pop[i] for i in sorted(range(pop_size),
                   key=lambda i: -scores[i])[:pop_size // 2]]
        pop = [min(max(parents[i % len(parents)] + (rng() * 2 - 1) * 0.9, 0.0), 10.0)
               for i in range(pop_size)]
    return archive
```

```typescript
function makeLcg(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function noveltySearch(
  popSize = 12, generations = 50, seed = 1, threshold = 0.8,
): number[] {
  // 個体は区間 [0, 10] の実数、行動記述子は個体そのものとする
  const rng = makeLcg(seed);
  let pop = Array.from({ length: popSize }, () => rng() * 10);
  const archive: number[] = [];
  for (let gen = 0; gen < generations; gen++) {
    const scores = pop.map((x, i) => {
      const others = [...pop.filter((_, j) => j !== i), ...archive];
      const dists = others.map((o) => Math.abs(o - x)).sort((a, b) => a - b);
      const k = Math.min(3, dists.length);
      return dists.slice(0, k).reduce((s, d) => s + d, 0) / k; // 近傍k点への平均距離
    });
    const best = scores.indexOf(Math.max(...scores));
    if (scores[best] > threshold) archive.push(pop[best]);
    // 新奇性の高い上位半分を親にして突然変異させる
    const parents = pop
      .map((x, i) => ({ x, s: scores[i] }))
      .sort((a, b) => b.s - a.s)
      .slice(0, popSize / 2)
      .map((e) => e.x);
    pop = Array.from({ length: popSize }, (_, i) =>
      Math.min(Math.max(parents[i % parents.length] + (rng() * 2 - 1) * 0.9, 0), 10));
  }
  return archive;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <numeric>
#include <vector>

struct Lcg {
    uint32_t state;
    explicit Lcg(uint32_t seed) : state(seed) {}
    double operator()() {
        state = 1664525u * state + 1013904223u;
        return state / 4294967296.0;
    }
};

std::vector<double> noveltySearch(
    int popSize = 12, int generations = 50, uint32_t seed = 1,
    double threshold = 0.8) {
    // 個体は区間 [0, 10] の実数、行動記述子は個体そのものとする
    Lcg rng(seed);
    std::vector<double> pop(popSize), archive;
    for (double& x : pop) x = rng() * 10;
    for (int gen = 0; gen < generations; gen++) {
        std::vector<double> scores(popSize);
        for (int i = 0; i < popSize; i++) {
            std::vector<double> dists;
            for (int j = 0; j < popSize; j++)
                if (j != i) dists.push_back(std::abs(pop[j] - pop[i]));
            for (double a : archive) dists.push_back(std::abs(a - pop[i]));
            std::sort(dists.begin(), dists.end());
            int k = std::min(3, (int)dists.size());
            scores[i] = std::accumulate(dists.begin(), dists.begin() + k, 0.0) / k;
        }
        int best = (int)(std::max_element(scores.begin(), scores.end()) - scores.begin());
        if (scores[best] > threshold) archive.push_back(pop[best]);
        // 新奇性の高い上位半分を親にして突然変異させる
        std::vector<int> order(popSize);
        std::iota(order.begin(), order.end(), 0);
        std::sort(order.begin(), order.end(),
                  [&](int a, int b) { return scores[a] > scores[b]; });
        std::vector<double> parents;
        for (int i = 0; i < popSize / 2; i++) parents.push_back(pop[order[i]]);
        for (int i = 0; i < popSize; i++) {
            double x = parents[i % (int)parents.size()] + (rng() * 2 - 1) * 0.9;
            pop[i] = std::min(std::max(x, 0.0), 10.0);
        }
    }
    return archive;
}
```

```rust
struct Lcg { state: u32 }
impl Lcg {
    fn next(&mut self) -> f64 {
        self.state = self.state.wrapping_mul(1664525).wrapping_add(1013904223);
        self.state as f64 / 4294967296.0
    }
}

fn novelty_search(pop_size: usize, generations: i32, seed: u32, threshold: f64) -> Vec<f64> {
    // 個体は区間 [0, 10] の実数、行動記述子は個体そのものとする
    let mut rng = Lcg { state: seed };
    let mut pop: Vec<f64> = (0..pop_size).map(|_| rng.next() * 10.0).collect();
    let mut archive: Vec<f64> = Vec::new();
    for _ in 0..generations {
        let scores: Vec<f64> = pop.iter().enumerate().map(|(i, x)| {
            let mut dists: Vec<f64> = pop.iter().enumerate()
                .filter(|(j, _)| *j != i).map(|(_, p)| (p - x).abs())
                .chain(archive.iter().map(|a| (a - x).abs())).collect();
            dists.sort_by(|a, b| a.partial_cmp(b).unwrap());
            let k = dists.len().min(3);
            dists[..k].iter().sum::<f64>() / k as f64 // 近傍k点への平均距離
        }).collect();
        // 同点では他言語と揃えて最初の個体を選ぶ
        let mut best = 0;
        for i in 1..pop_size {
            if scores[i] > scores[best] { best = i; }
        }
        if scores[best] > threshold { archive.push(pop[best]); }
        // 新奇性の高い上位半分を親にして突然変異させる
        let mut order: Vec<usize> = (0..pop_size).collect();
        order.sort_by(|&a, &b| scores[b].partial_cmp(&scores[a]).unwrap());
        let parents: Vec<f64> = order[..pop_size / 2].iter().map(|&i| pop[i]).collect();
        pop = (0..pop_size).map(|i| {
            (parents[i % parents.len()] + (rng.next() * 2.0 - 1.0) * 0.9).clamp(0.0, 10.0)
        }).collect();
    }
    archive
}
```

```csharp
sealed class Lcg
{
    private uint state;
    public Lcg(uint seed) => state = seed;
    public double Next()
    {
        state = unchecked(1664525u * state + 1013904223u);
        return state / 4294967296.0;
    }
}

static List<double> NoveltySearch(
    int popSize = 12, int generations = 50, uint seed = 1, double threshold = 0.8)
{
    // 個体は区間 [0, 10] の実数、行動記述子は個体そのものとする
    var rng = new Lcg(seed);
    var pop = Enumerable.Range(0, popSize).Select(_ => rng.Next() * 10).ToList();
    var archive = new List<double>();
    for (int gen = 0; gen < generations; gen++)
    {
        var scores = pop.Select((x, i) =>
        {
            var dists = pop.Where((_, j) => j != i)
                .Concat(archive).Select(o => Math.Abs(o - x))
                .OrderBy(d => d).ToList();
            int k = Math.Min(3, dists.Count);
            return dists.Take(k).Sum() / k; // 近傍k点への平均距離
        }).ToList();
        int best = scores.IndexOf(scores.Max());
        if (scores[best] > threshold) archive.Add(pop[best]);
        // 新奇性の高い上位半分を親にして突然変異させる
        var parents = pop.Select((x, i) => (x, s: scores[i]))
            .OrderByDescending(e => e.s).Take(popSize / 2).Select(e => e.x).ToList();
        pop = Enumerable.Range(0, popSize)
            .Select(i => Math.Min(Math.Max(
                parents[i % parents.Count] + (rng.Next() * 2 - 1) * 0.9, 0.0), 10.0))
            .ToList();
    }
    return archive;
}
```
