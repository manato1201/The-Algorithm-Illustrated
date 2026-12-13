---
name: EXP3(敵対的バンディット)
category: 強化学習
subcategory: モデルベース・探索
complexity: 1回の選択 O(腕の数)、メモリ O(腕の数)
summary: 報酬の出方が敵対的に変わってもよい設定で、選択確率に下限を設け、引いた腕の報酬を確率で割る重要度重み付けで推定して重みを指数更新することで、リグレットの上限を保証するバンディットアルゴリズム。
---

## 概要

通常の多腕バンディットは各腕の報酬分布が固定されている前提だが、相手がこちらの行動を見て報酬を変える敵対的な設定では、平均の推定が意味を持たない。EXP3は、引いた腕の報酬しか観測できない部分情報のもとで、各腕の重みから選択確率を作り、観測した報酬をその腕を選んだ確率で割って「全腕の報酬の推定値」として重みを指数更新する。確率には γ/K の下限を混ぜて探索を保証する。最良の腕を最初から引き続けた場合との差(リグレット)の期待値が、γ を期間 T と腕数 K に合わせて選べば O(√(TK log K)) 程度に収まることが知られている(報酬が0〜1の範囲の場合)。

## 仕組み

1. 各腕の重み w_i を1で初期化する
2. 選択確率 p_i = (1−γ)・w_i / Σw + γ/K を作る。γ/K の下限により、どの腕も最低限の確率で選ばれる
3. 確率 p に従って腕を選び、報酬 r(0〜1)を観測する
4. 重要度重み付けで推定値 r̂ = r / p_選んだ腕 を作る。選ばれにくい腕の報酬は大きく数えることで偏りを消す
5. 選んだ腕の重みを w ← w・exp(γ・r̂ / K) と更新する。他の腕の重みは変えない

## 特性・トレードオフ

- **敵対的設定での保証**: 報酬の列が敵対的に決まっても、γ を適切に選べば期待リグレットの上限が保証される。固定分布では[UCB1](/algorithms/ucb1-bandit)などの方がリグレットは小さい
- **推定の分散**: 重要度重み付けは確率の小さい腕で推定値が跳ね上がるため、分散が大きい。γ の調整が探索と安定性のバランスを決める
- **使いどころ**: 敵対者や環境変化を想定するオンライン意思決定、ゲーム理論的な設定、乗算重み更新の部分情報版として

## 使うときの注意

- 報酬は0〜1の範囲に収まる前提で設計されている。範囲が違う場合はスケーリングが必要である
- γ は期間 T と腕数 K から決めるのが理論的で、期間が不明な場合は徐々に減らす工夫が要る

## 実装例

```python
import math

def make_lcg(seed):
    state = seed & 0xFFFFFFFF
    def rng():
        nonlocal state
        state = (1664525 * state + 1013904223) & 0xFFFFFFFF
        return state / 4294967296.0
    return rng

def exp3(means, pulls=80, gamma=0.1, seed=1):
    # means は各腕の真の平均報酬(0〜1)。報酬はベルヌーイで得る
    rng = make_lcg(seed)
    k = len(means)
    weights = [1.0] * k
    counts = [0] * k
    total = 0.0
    for _ in range(pulls):
        w_sum = sum(weights)
        probs = [(1 - gamma) * w / w_sum + gamma / k for w in weights]
        u = rng()
        arm = 0
        while arm < k - 1 and u > probs[arm]:
            u -= probs[arm]
            arm += 1
        reward = 1.0 if rng() < means[arm] else 0.0
        # 重要度重み付け: 引いた腕の報酬を確率で割って推定する
        estimate = reward / probs[arm]
        weights[arm] *= math.exp(gamma * estimate / k)
        counts[arm] += 1
        total += reward
    w_sum = sum(weights)
    probs = [(1 - gamma) * w / w_sum + gamma / k for w in weights]
    return counts, probs, total
```

```typescript
function makeLcg(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function exp3(
  means: number[], pulls = 80, gamma = 0.1, seed = 1,
): { counts: number[]; probs: number[]; total: number } {
  // means は各腕の真の平均報酬(0〜1)。報酬はベルヌーイで得る
  const rng = makeLcg(seed);
  const k = means.length;
  const weights = new Array(k).fill(1);
  const counts = new Array(k).fill(0);
  let total = 0;
  const probsOf = () => {
    const wSum = weights.reduce((s, w) => s + w, 0);
    return weights.map((w) => (1 - gamma) * (w / wSum) + gamma / k);
  };
  for (let t = 0; t < pulls; t++) {
    const probs = probsOf();
    let u = rng();
    let arm = 0;
    while (arm < k - 1 && u > probs[arm]) {
      u -= probs[arm];
      arm++;
    }
    const reward = rng() < means[arm] ? 1 : 0;
    // 重要度重み付け: 引いた腕の報酬を確率で割って推定する
    const estimate = reward / probs[arm];
    weights[arm] *= Math.exp((gamma * estimate) / k);
    counts[arm]++;
    total += reward;
  }
  return { counts, probs: probsOf(), total };
}
```

```cpp
#include <cmath>
#include <cstdint>
#include <numeric>
#include <tuple>
#include <vector>

struct Lcg {
    uint32_t state;
    explicit Lcg(uint32_t seed) : state(seed) {}
    double operator()() {
        state = 1664525u * state + 1013904223u;
        return state / 4294967296.0;
    }
};

std::tuple<std::vector<int>, std::vector<double>, double> exp3(
    const std::vector<double>& means, int pulls = 80,
    double gamma = 0.1, uint32_t seed = 1) {
    // means は各腕の真の平均報酬(0〜1)。報酬はベルヌーイで得る
    Lcg rng(seed);
    int k = (int)means.size();
    std::vector<double> weights(k, 1.0);
    std::vector<int> counts(k, 0);
    double total = 0;
    auto probsOf = [&]() {
        double wSum = std::accumulate(weights.begin(), weights.end(), 0.0);
        std::vector<double> probs(k);
        for (int i = 0; i < k; i++)
            probs[i] = (1 - gamma) * weights[i] / wSum + gamma / k;
        return probs;
    };
    for (int t = 0; t < pulls; t++) {
        std::vector<double> probs = probsOf();
        double u = rng();
        int arm = 0;
        while (arm < k - 1 && u > probs[arm]) {
            u -= probs[arm];
            arm++;
        }
        double reward = rng() < means[arm] ? 1.0 : 0.0;
        // 重要度重み付け: 引いた腕の報酬を確率で割って推定する
        double estimate = reward / probs[arm];
        weights[arm] *= std::exp(gamma * estimate / k);
        counts[arm]++;
        total += reward;
    }
    return {counts, probsOf(), total};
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

fn exp3(means: &[f64], pulls: i32, gamma: f64, seed: u32) -> (Vec<i32>, Vec<f64>, f64) {
    // means は各腕の真の平均報酬(0〜1)。報酬はベルヌーイで得る
    let mut rng = Lcg { state: seed };
    let k = means.len();
    let mut weights = vec![1.0; k];
    let mut counts = vec![0; k];
    let mut total = 0.0;
    let probs_of = |weights: &[f64]| -> Vec<f64> {
        let w_sum: f64 = weights.iter().sum();
        weights.iter().map(|w| (1.0 - gamma) * w / w_sum + gamma / k as f64).collect()
    };
    for _ in 0..pulls {
        let probs = probs_of(&weights);
        let mut u = rng.next();
        let mut arm = 0;
        while arm < k - 1 && u > probs[arm] {
            u -= probs[arm];
            arm += 1;
        }
        let reward = if rng.next() < means[arm] { 1.0 } else { 0.0 };
        // 重要度重み付け: 引いた腕の報酬を確率で割って推定する
        let estimate = reward / probs[arm];
        weights[arm] *= (gamma * estimate / k as f64).exp();
        counts[arm] += 1;
        total += reward;
    }
    (counts, probs_of(&weights), total)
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

static (int[] Counts, double[] Probs, double Total) Exp3(
    double[] means, int pulls = 80, double gamma = 0.1, uint seed = 1)
{
    // means は各腕の真の平均報酬(0〜1)。報酬はベルヌーイで得る
    var rng = new Lcg(seed);
    int k = means.Length;
    var weights = Enumerable.Repeat(1.0, k).ToArray();
    var counts = new int[k];
    double total = 0;
    double[] ProbsOf()
    {
        double wSum = weights.Sum();
        return weights.Select(w => (1 - gamma) * w / wSum + gamma / k).ToArray();
    }
    for (int t = 0; t < pulls; t++)
    {
        var probs = ProbsOf();
        double u = rng.Next();
        int arm = 0;
        while (arm < k - 1 && u > probs[arm])
        {
            u -= probs[arm];
            arm++;
        }
        double reward = rng.Next() < means[arm] ? 1.0 : 0.0;
        // 重要度重み付け: 引いた腕の報酬を確率で割って推定する
        double estimate = reward / probs[arm];
        weights[arm] *= Math.Exp(gamma * estimate / k);
        counts[arm]++;
        total += reward;
    }
    return (counts, ProbsOf(), total);
}
```
