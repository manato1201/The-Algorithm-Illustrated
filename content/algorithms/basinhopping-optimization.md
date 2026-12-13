---
name: Basin-hopping法
category: 最適化・確率的手法
subcategory: 局所探索
complexity: 局所最小化のコスト×ホップ数(問題依存)
summary: ランダムな摂動で現在の局所解の盆地から飛び出し、局所最小化で新しい盆地の底へ降り、Metropolis判定で受理するかを決めることで、多峰の地形の大域最適を探す最適化手法。
---

## 概要

多峰の目的関数では、局所最小化は出発点の属する盆地の底で止まってしまい、[焼きなまし法](/algorithms/simulated-annealing)のような点単位のランダム探索は高次元で精度が出にくい。Basin-hoppingはこの中間で、「摂動して別の盆地へ移る」「局所最小化でその盆地の底まで降りる」「Metropolis判定で新しい底を受け入れるか決める」を繰り返す。地形を盆地の底同士の遷移として見ることで、局所最小化の精度とランダム探索の跳躍を分担させる。分子構造のエネルギー最小化など、局所解が無数にある問題で使われてきた。

## 仕組み

1. 初期点を局所最小化して現在の局所解とする
2. 現在の局所解にランダムな摂動(各成分に一様乱数や正規乱数を加える)を加える
3. 摂動後の点を局所最小化し、候補の局所解を得る
4. 候補の目的関数が現在以下なら受理し、悪化していれば確率 exp(−Δ/T) で受理する(Metropolis判定。T は温度)
5. 受理した場合は候補を次の出発点とし、最良の局所解を別に記録しながら繰り返す

## 特性・トレードオフ

- **精度と跳躍の分担**: 候補は常に局所解なので精度が高く、摂動の大きさと温度で盆地間の移動を調整できる
- **コスト**: 1ホップごとに局所最小化を丸ごと実行するため、目的関数評価が高い問題ではホップ数が限られる
- **使いどころ**: 分子構造探索、パラメータ当てはめの多峰問題など、局所最小化が安く実行できる連続最適化

## 使うときの注意

- 摂動が小さすぎると同じ盆地に戻り、大きすぎるとランダムな再スタートと変わらなくなる。問題のスケールに合わせた調整が要る
- 温度 T が高すぎると悪化をほぼ常に受け入れて最良解から離れ、低すぎると最初の盆地に閉じ込められる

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

def basinhopping(initial, objective, local_minimize, hops=50,
                 step_size=1.0, temperature=0.5, seed=1):
    rng = make_lcg(seed)
    current = local_minimize(list(initial))
    best = list(current)
    for _ in range(hops):
        # 摂動して別の盆地へ移り、局所最小化で底まで降りる
        perturbed = [x + (rng() * 2 - 1) * step_size for x in current]
        candidate = local_minimize(perturbed)
        delta = objective(candidate) - objective(current)
        # Metropolis判定: 悪化も確率的に受け入れる
        if delta <= 0 or rng() < math.exp(-delta / temperature):
            current = candidate
        if objective(candidate) < objective(best):
            best = list(candidate)
    return best
```

```typescript
function makeLcg(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function basinhopping(
  initial: number[], objective: (x: number[]) => number,
  localMinimize: (x: number[]) => number[],
  hops = 50, stepSize = 1.0, temperature = 0.5, seed = 1,
): number[] {
  const rng = makeLcg(seed);
  let current = localMinimize([...initial]);
  let best = [...current];
  for (let hop = 0; hop < hops; hop++) {
    // 摂動して別の盆地へ移り、局所最小化で底まで降りる
    const perturbed = current.map((x) => x + (rng() * 2 - 1) * stepSize);
    const candidate = localMinimize(perturbed);
    const delta = objective(candidate) - objective(current);
    // Metropolis判定: 悪化も確率的に受け入れる
    if (delta <= 0 || rng() < Math.exp(-delta / temperature)) {
      current = candidate;
    }
    if (objective(candidate) < objective(best)) best = [...candidate];
  }
  return best;
}
```

```cpp
#include <cmath>
#include <cstdint>
#include <functional>
#include <vector>

struct Lcg {
    uint32_t state;
    explicit Lcg(uint32_t seed) : state(seed) {}
    double operator()() {
        state = 1664525u * state + 1013904223u;
        return state / 4294967296.0;
    }
};

std::vector<double> basinhopping(
    std::vector<double> initial,
    std::function<double(const std::vector<double>&)> objective,
    std::function<std::vector<double>(std::vector<double>)> localMinimize,
    int hops = 50, double stepSize = 1.0, double temperature = 0.5,
    uint32_t seed = 1) {
    Lcg rng(seed);
    std::vector<double> current = localMinimize(initial);
    std::vector<double> best = current;
    for (int hop = 0; hop < hops; hop++) {
        // 摂動して別の盆地へ移り、局所最小化で底まで降りる
        std::vector<double> perturbed = current;
        for (double& x : perturbed) x += (rng() * 2 - 1) * stepSize;
        std::vector<double> candidate = localMinimize(perturbed);
        double delta = objective(candidate) - objective(current);
        // Metropolis判定: 悪化も確率的に受け入れる
        if (delta <= 0 || rng() < std::exp(-delta / temperature)) {
            current = candidate;
        }
        if (objective(candidate) < objective(best)) best = candidate;
    }
    return best;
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

fn basinhopping(
    initial: Vec<f64>, objective: impl Fn(&[f64]) -> f64,
    local_minimize: impl Fn(Vec<f64>) -> Vec<f64>,
    hops: i32, step_size: f64, temperature: f64, seed: u32,
) -> Vec<f64> {
    let mut rng = Lcg { state: seed };
    let mut current = local_minimize(initial);
    let mut best = current.clone();
    for _ in 0..hops {
        // 摂動して別の盆地へ移り、局所最小化で底まで降りる
        let perturbed: Vec<f64> = current.iter()
            .map(|x| x + (rng.next() * 2.0 - 1.0) * step_size).collect();
        let candidate = local_minimize(perturbed);
        let delta = objective(&candidate) - objective(&current);
        // Metropolis判定: 悪化も確率的に受け入れる
        if delta <= 0.0 || rng.next() < (-delta / temperature).exp() {
            current = candidate.clone();
        }
        if objective(&candidate) < objective(&best) { best = candidate; }
    }
    best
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

static double[] Basinhopping(
    double[] initial, Func<double[], double> objective,
    Func<double[], double[]> localMinimize,
    int hops = 50, double stepSize = 1.0, double temperature = 0.5, uint seed = 1)
{
    var rng = new Lcg(seed);
    var current = localMinimize((double[])initial.Clone());
    var best = (double[])current.Clone();
    for (int hop = 0; hop < hops; hop++)
    {
        // 摂動して別の盆地へ移り、局所最小化で底まで降りる
        var perturbed = current.Select(x => x + (rng.Next() * 2 - 1) * stepSize).ToArray();
        var candidate = localMinimize(perturbed);
        double delta = objective(candidate) - objective(current);
        // Metropolis判定: 悪化も確率的に受け入れる
        if (delta <= 0 || rng.Next() < Math.Exp(-delta / temperature))
            current = candidate;
        if (objective(candidate) < objective(best)) best = (double[])candidate.Clone();
    }
    return best;
}
```
