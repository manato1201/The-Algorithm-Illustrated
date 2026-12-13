---
name: ε-greedy探索
category: 強化学習
subcategory: モデルベース・探索
complexity: 1回の選択 O(腕の数)、メモリ O(腕の数)
summary: 確率εでランダムに探索し、それ以外は推定値が最大の行動を選ぶことで、活用と探索を最も単純な形で両立させるバンディット・強化学習の探索戦略。
---

## 概要

未知の選択肢から報酬を得る多腕バンディットでは、知っている中で最良の腕を引き続ける「活用」と、もっと良い腕を探す「探索」のバランスが問題になる。推定値が最大の腕だけを引き続けると、初期の偶然で最良腕の推定が低くなった場合に二度と試さなくなる。ε-greedyは確率 ε で一様ランダムに腕を選び、それ以外は推定最大の腕を選ぶという最も単純な解決策で、[UCB1](/algorithms/ucb1-bandit)や[トンプソンサンプリング](/algorithms/thompson-sampling)のような洗練された手法と比べると理論的には劣るが、実装が簡単で、強化学習の行動選択でも広く使われている。

## 仕組み

1. 各腕の推定値(平均報酬など)と引いた回数を保持する。最初は各腕を1回ずつ引くなどして初期推定を作る
2. 各ステップで、確率 ε なら腕を一様ランダムに選び(探索)、確率 1−ε なら推定値が最大の腕を選ぶ(活用)
3. 選んだ腕の報酬を観測し、その腕の推定値を標本平均などで更新する
4. ε は固定でも、時間とともに減衰させてもよい。減衰させると後半は活用に寄る

## 特性・トレードオフ

- **単純さ**: 実装が数行で済み、推定値の持ち方(Q学習のQ値など)ともそのまま組み合わせられる
- **探索の非効率**: 探索は腕の有望さによらず一様に行われるため、明らかに悪い腕も同じ確率で引き続ける。ε を固定すると一定割合の損が永遠に残る
- **使いどころ**: 強化学習の行動選択、A/Bテストの初期段階など、単純さが優先される場面

## 使うときの注意

- ε の値は問題の規模と期間で調整が必要で、短い期間では小さい ε、長い期間では探索を増やす方が有利になりやすい
- 報酬の分布が時間とともに変わる非定常な問題では、ε を0に減衰させると変化に追従できなくなる

## 実装例

```python
def make_lcg(seed):
    state = seed & 0xFFFFFFFF
    def rng():
        nonlocal state
        state = (1664525 * state + 1013904223) & 0xFFFFFFFF
        return state / 4294967296.0
    return rng

def epsilon_greedy(means, pulls=80, epsilon=0.1, seed=1):
    # means は各腕の真の平均報酬(0〜1)。報酬はベルヌーイで得る
    rng = make_lcg(seed)
    counts = [0] * len(means)
    sums = [0.0] * len(means)
    total = 0.0
    for t in range(pulls):
        estimates = [sums[i] / counts[i] if counts[i] else 0.0
                     for i in range(len(means))]
        greedy = max(range(len(means)), key=lambda i: estimates[i])
        if t < len(means):
            arm = t  # 最初は各腕を1回ずつ引く
        elif rng() < epsilon:
            arm = int(rng() * len(means))  # 探索
        else:
            arm = greedy  # 活用
        reward = 1.0 if rng() < means[arm] else 0.0
        counts[arm] += 1
        sums[arm] += reward
        total += reward
    estimates = [sums[i] / counts[i] if counts[i] else 0.0
                 for i in range(len(means))]
    return counts, estimates, total
```

```typescript
function makeLcg(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function epsilonGreedy(
  means: number[], pulls = 80, epsilon = 0.1, seed = 1,
): { counts: number[]; estimates: number[]; total: number } {
  // means は各腕の真の平均報酬(0〜1)。報酬はベルヌーイで得る
  const rng = makeLcg(seed);
  const counts = new Array(means.length).fill(0);
  const sums = new Array(means.length).fill(0);
  let total = 0;
  for (let t = 0; t < pulls; t++) {
    const estimates = means.map((_, i) => (counts[i] ? sums[i] / counts[i] : 0));
    const greedy = estimates.indexOf(Math.max(...estimates));
    let arm: number;
    if (t < means.length) arm = t; // 最初は各腕を1回ずつ引く
    else if (rng() < epsilon) arm = Math.floor(rng() * means.length); // 探索
    else arm = greedy; // 活用
    const reward = rng() < means[arm] ? 1 : 0;
    counts[arm]++;
    sums[arm] += reward;
    total += reward;
  }
  const estimates = means.map((_, i) => (counts[i] ? sums[i] / counts[i] : 0));
  return { counts, estimates, total };
}
```

```cpp
#include <algorithm>
#include <cstdint>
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

std::tuple<std::vector<int>, std::vector<double>, double> epsilonGreedy(
    const std::vector<double>& means, int pulls = 80,
    double epsilon = 0.1, uint32_t seed = 1) {
    // means は各腕の真の平均報酬(0〜1)。報酬はベルヌーイで得る
    Lcg rng(seed);
    int k = (int)means.size();
    std::vector<int> counts(k, 0);
    std::vector<double> sums(k, 0.0);
    double total = 0;
    for (int t = 0; t < pulls; t++) {
        int greedy = 0;
        for (int i = 1; i < k; i++) {
            double est = counts[i] ? sums[i] / counts[i] : 0;
            double best = counts[greedy] ? sums[greedy] / counts[greedy] : 0;
            if (est > best) greedy = i;
        }
        int arm;
        if (t < k) arm = t;  // 最初は各腕を1回ずつ引く
        else if (rng() < epsilon) arm = (int)(rng() * k);  // 探索
        else arm = greedy;  // 活用
        double reward = rng() < means[arm] ? 1.0 : 0.0;
        counts[arm]++;
        sums[arm] += reward;
        total += reward;
    }
    std::vector<double> estimates(k);
    for (int i = 0; i < k; i++)
        estimates[i] = counts[i] ? sums[i] / counts[i] : 0;
    return {counts, estimates, total};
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

fn epsilon_greedy(
    means: &[f64], pulls: i32, epsilon: f64, seed: u32,
) -> (Vec<i32>, Vec<f64>, f64) {
    // means は各腕の真の平均報酬(0〜1)。報酬はベルヌーイで得る
    let mut rng = Lcg { state: seed };
    let k = means.len();
    let mut counts = vec![0; k];
    let mut sums = vec![0.0; k];
    let mut total = 0.0;
    for t in 0..pulls {
        let estimates: Vec<f64> = (0..k)
            .map(|i| if counts[i] > 0 { sums[i] / counts[i] as f64 } else { 0.0 })
            .collect();
        // 同点では他言語と揃えて最初の腕を選ぶ
        let mut greedy = 0;
        for i in 1..k {
            if estimates[i] > estimates[greedy] { greedy = i; }
        }
        let arm = if (t as usize) < k {
            t as usize // 最初は各腕を1回ずつ引く
        } else if rng.next() < epsilon {
            (rng.next() * k as f64) as usize // 探索
        } else {
            greedy // 活用
        };
        let reward = if rng.next() < means[arm] { 1.0 } else { 0.0 };
        counts[arm] += 1;
        sums[arm] += reward;
        total += reward;
    }
    let estimates: Vec<f64> = (0..k)
        .map(|i| if counts[i] > 0 { sums[i] / counts[i] as f64 } else { 0.0 })
        .collect();
    (counts, estimates, total)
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

static (int[] Counts, double[] Estimates, double Total) EpsilonGreedy(
    double[] means, int pulls = 80, double epsilon = 0.1, uint seed = 1)
{
    // means は各腕の真の平均報酬(0〜1)。報酬はベルヌーイで得る
    var rng = new Lcg(seed);
    int k = means.Length;
    var counts = new int[k];
    var sums = new double[k];
    double total = 0;
    for (int t = 0; t < pulls; t++)
    {
        var estimates = Enumerable.Range(0, k)
            .Select(i => counts[i] > 0 ? sums[i] / counts[i] : 0.0).ToArray();
        int greedy = Array.IndexOf(estimates, estimates.Max());
        int arm;
        if (t < k) arm = t; // 最初は各腕を1回ずつ引く
        else if (rng.Next() < epsilon) arm = (int)(rng.Next() * k); // 探索
        else arm = greedy; // 活用
        double reward = rng.Next() < means[arm] ? 1.0 : 0.0;
        counts[arm]++;
        sums[arm] += reward;
        total += reward;
    }
    var finalEstimates = Enumerable.Range(0, k)
        .Select(i => counts[i] > 0 ? sums[i] / counts[i] : 0.0).ToArray();
    return (counts, finalEstimates, total);
}
```
