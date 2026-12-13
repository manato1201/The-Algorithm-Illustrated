---
name: 変数近傍探索法(VNS)
category: 最適化・確率的手法
subcategory: 局所探索
complexity: O(反復回数 × 近傍数 × 局所探索1回のコスト)
summary: ある近傍構造のもとでの局所最適が別の近傍構造では局所最適とは限らないという性質を利用し、局所探索が停留するたびに近傍構造そのものを系統的に切り替えて脱出を試みるメタヒューリスティック。
---

## 概要

[山登り法](/algorithms/hill-climbing)のような局所探索は、あらかじめ決めた1種類の近傍(現在の解から「1手」で移動できる範囲)しか見ないため、その近傍の中で身動きが取れなくなる局所最適に容易にはまり込む。変数近傍探索法(VNS)は、1997年にNenad MladenovićとPierre Hansenが提案したメタヒューリスティックで、「ある近傍構造のもとでの局所最適解が、別の(より広い、あるいは形の異なる)近傍構造のもとでも局所最適であるとは限らない」という単純だが強力な観察に基づいている。局所探索が停留したら、探索のやり方(禁止リストや受理確率)を変えるのではなく、**近傍構造そのものを体系的に切り替える**ことで、今いる谷から別の谷へと視点を移し、脱出の糸口を探す。

## 仕組み

1. 近傍構造の列 `N_1, N_2, ..., N_kmax` をあらかじめ定義する。通常、`N_1` が最も狭い(現在の解に近い)近傍で、`k` が大きくなるほど広い近傍になるように設計する
2. 初期解 `x` を用意し、`k = 1` とする
3. **シェイキング**: 近傍 `N_k(x)` の中からランダムに1点 `x'` を選ぶ(ランダムに選ぶことで、同じ局所探索が同じ場所に引き戻されるのを防ぐ)
4. `x'` を出発点として局所探索(山登り法など)を行い、局所最適解 `x''` を得る
5. `x''` が現在の解 `x` より良ければ、`x ← x''` として `k` を1に戻す(最も狭い近傍から探索をやり直す)。改善しなければ `k ← k + 1` として、次の(より広い)近傍でシェイキングをやり直す
6. `k` が `k_max` を超えたら `k = 1` にリセットし、停止条件(反復回数・時間制限など)に達するまで3〜5を繰り返す

「改善したら近傍を狭く戻し、停滞したら近傍を広げる」という単純な制御則によって、狭い範囲を丁寧に磨き上げる局所探索の精度と、遠くの領域へジャンプする探索の広さを、両立させている。

## 特性・トレードオフ

- **[タブーサーチ](/algorithms/tabu-search)との違い**: タブーサーチは同じ近傍構造の中にとどまりながら、直近の移動履歴を禁止リストで管理することでサイクリングを防ぎ局所最適を脱出しようとする。VNSは移動履歴を一切管理せず、代わりに**近傍構造自体を体系的に切り替える**ことで脱出を図る、発想の異なるアプローチである。両者は排他的ではなく、VNSの各近傍内の局所探索としてタブーサーチを使うようなハイブリッドも成立する
- **チューニングパラメータが少ない**: 焼きなまし法の冷却スケジュールやタブーサーチのタブーテニュアのような繊細な調整パラメータを必要とせず、「近傍構造の列をどう定義するか」というほぼ1点に設計労力が集中する。この単純さがVNSの実装・適用のしやすさにつながっている
- **近傍構造の設計が成否を分ける**: 効果を出すには、問題の構造に応じた「意味のある」複数の近傍(例えば経路最適化なら2-opt・3-optのような操作の種類や範囲)を用意する必要があり、この設計自体が問題ごとのノウハウになる
- **使いどころ**: 巡回セールスマン問題、車両配送計画(VRP)、p-メディアン問題のような施設配置、スケジューリング問題など、複数の異なる「動かし方」が自然に定義できる組合せ最適化問題全般で、単一の近傍構造による局所探索よりも高品質な解を得るために使われる

## 実装例

多峰性(局所最適が複数ある)な1次元関数 `f(x) = 8・sin(x/2) - 0.01・(x-20)^2` を対象に、シェイキングの半径を近傍のレベル `k` に応じて広げていく例で実装する。

```python
import math
import random


def objective(x: float) -> float:
    return 8 * math.sin(x / 2) - 0.01 * (x - 20) ** 2


def local_search(x: float, step: float = 0.1, max_steps: int = 300) -> float:
    current = x
    for _ in range(max_steps):
        improved = False
        for direction in (-1, 1):
            candidate = current + direction * step
            if objective(candidate) > objective(current):
                current = candidate
                improved = True
        if not improved:
            break
    return current


def shake(x: float, k: int, rng: random.Random) -> float:
    radius = k * 3.0  # 近傍レベルkが上がるほど、より広い範囲からランダムに飛ぶ
    return x + rng.uniform(-radius, radius)


def variable_neighborhood_search(
    start_x: float,
    k_max: int = 6,
    max_iterations: int = 200,
    seed: int = 1,
) -> float:
    rng = random.Random(seed)
    best_x = local_search(start_x)
    best_value = objective(best_x)

    for _ in range(max_iterations):
        k = 1
        while k <= k_max:
            shaken_x = shake(best_x, k, rng)
            candidate_x = local_search(shaken_x)
            candidate_value = objective(candidate_x)
            if candidate_value > best_value:
                best_x, best_value = candidate_x, candidate_value
                k = 1  # 改善したので最も狭い近傍に戻る
            else:
                k += 1  # 改善しなければ次の(より広い)近傍を試す

    return best_x
```

```typescript
function objective(x: number): number {
  return 8 * Math.sin(x / 2) - 0.01 * (x - 20) ** 2;
}

function localSearch(x: number, step = 0.1, maxSteps = 300): number {
  let current = x;
  for (let i = 0; i < maxSteps; i++) {
    let improved = false;
    for (const direction of [-1, 1]) {
      const candidate = current + direction * step;
      if (objective(candidate) > objective(current)) {
        current = candidate;
        improved = true;
      }
    }
    if (!improved) break;
  }
  return current;
}

function shake(x: number, k: number, rand: () => number): number {
  const radius = k * 3.0; // 近傍レベルkが上がるほど、より広い範囲からランダムに飛ぶ
  return x + (rand() * 2 - 1) * radius;
}

function variableNeighborhoodSearch(
  startX: number,
  kMax: number = 6,
  maxIterations: number = 200,
  rand: () => number = Math.random,
): number {
  let bestX = localSearch(startX);
  let bestValue = objective(bestX);

  for (let iter = 0; iter < maxIterations; iter++) {
    let k = 1;
    while (k <= kMax) {
      const shakenX = shake(bestX, k, rand);
      const candidateX = localSearch(shakenX);
      const candidateValue = objective(candidateX);
      if (candidateValue > bestValue) {
        bestX = candidateX;
        bestValue = candidateValue;
        k = 1; // 改善したので最も狭い近傍に戻る
      } else {
        k += 1; // 改善しなければ次の(より広い)近傍を試す
      }
    }
  }

  return bestX;
}
```

```cpp
#include <cmath>
#include <initializer_list>

// 固定シードの小さな自前乱数(splitmix64)。[0, 1) を返す
struct Rng {
    unsigned long long state;
    explicit Rng(unsigned long long seed) : state(seed + 0x9e3779b97f4a7c15ULL) {}
    double next() {
        unsigned long long z = (state += 0x9e3779b97f4a7c15ULL);
        z = (z ^ (z >> 30)) * 0xbf58476d1ce4e5b9ULL;
        z = (z ^ (z >> 27)) * 0x94d049bb133111ebULL;
        return ((z ^ (z >> 31)) >> 11) * (1.0 / 9007199254740992.0);
    }
    double uniform(double lo, double hi) { return lo + next() * (hi - lo); }
};

double objective(double x) {
    return 8 * std::sin(x / 2) - 0.01 * (x - 20) * (x - 20);
}

double local_search(double x, double step = 0.1, int max_steps = 300) {
    double current = x;
    for (int i = 0; i < max_steps; i++) {
        bool improved = false;
        for (int direction : {-1, 1}) {
            double candidate = current + direction * step;
            if (objective(candidate) > objective(current)) {
                current = candidate;
                improved = true;
            }
        }
        if (!improved) break;
    }
    return current;
}

double shake(double x, int k, Rng& rng) {
    double radius = k * 3.0;  // 近傍レベルkが上がるほど、より広い範囲からランダムに飛ぶ
    return x + rng.uniform(-radius, radius);
}

double variable_neighborhood_search(double start_x, int k_max = 6,
                                    int max_iterations = 200,
                                    unsigned long long seed = 1) {
    Rng rng(seed);
    double best_x = local_search(start_x);
    double best_value = objective(best_x);

    for (int iter = 0; iter < max_iterations; iter++) {
        int k = 1;
        while (k <= k_max) {
            double shaken_x = shake(best_x, k, rng);
            double candidate_x = local_search(shaken_x);
            double candidate_value = objective(candidate_x);
            if (candidate_value > best_value) {
                best_x = candidate_x;
                best_value = candidate_value;
                k = 1;  // 改善したので最も狭い近傍に戻る
            } else {
                k += 1;  // 改善しなければ次の(より広い)近傍を試す
            }
        }
    }
    return best_x;
}
```

```rust
// 固定シードの小さな自前乱数(splitmix64)。[0, 1) を返す
struct Rng {
    state: u64,
}

impl Rng {
    fn new(seed: u64) -> Self {
        Rng { state: seed.wrapping_add(0x9e3779b97f4a7c15) }
    }
    fn next(&mut self) -> f64 {
        let mut z = self.state.wrapping_add(0x9e3779b97f4a7c15);
        self.state = z;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d049bb133111eb);
        ((z ^ (z >> 31)) >> 11) as f64 * (1.0 / 9007199254740992.0)
    }
    fn uniform(&mut self, lo: f64, hi: f64) -> f64 {
        lo + self.next() * (hi - lo)
    }
}

fn objective(x: f64) -> f64 {
    8.0 * (x / 2.0).sin() - 0.01 * (x - 20.0) * (x - 20.0)
}

fn local_search(x: f64, step: f64, max_steps: usize) -> f64 {
    let mut current = x;
    for _ in 0..max_steps {
        let mut improved = false;
        for direction in [-1.0, 1.0] {
            let candidate = current + direction * step;
            if objective(candidate) > objective(current) {
                current = candidate;
                improved = true;
            }
        }
        if !improved {
            break;
        }
    }
    current
}

fn shake(x: f64, k: usize, rng: &mut Rng) -> f64 {
    let radius = k as f64 * 3.0; // 近傍レベルkが上がるほど、より広い範囲からランダムに飛ぶ
    x + rng.uniform(-radius, radius)
}

fn variable_neighborhood_search(start_x: f64, k_max: usize, max_iterations: usize, seed: u64) -> f64 {
    let mut rng = Rng::new(seed);
    let mut best_x = local_search(start_x, 0.1, 300);
    let mut best_value = objective(best_x);

    for _ in 0..max_iterations {
        let mut k = 1;
        while k <= k_max {
            let shaken_x = shake(best_x, k, &mut rng);
            let candidate_x = local_search(shaken_x, 0.1, 300);
            let candidate_value = objective(candidate_x);
            if candidate_value > best_value {
                best_x = candidate_x;
                best_value = candidate_value;
                k = 1; // 改善したので最も狭い近傍に戻る
            } else {
                k += 1; // 改善しなければ次の(より広い)近傍を試す
            }
        }
    }
    best_x
}
```

```csharp
using System;

// 固定シードの小さな自前乱数(splitmix64)。[0, 1) を返す
struct Rng
{
    private ulong _state;
    public Rng(ulong seed) { _state = seed + 0x9E3779B97F4A7C15UL; }
    public double Next()
    {
        unchecked
        {
            ulong z = (_state += 0x9E3779B97F4A7C15UL);
            z = (z ^ (z >> 30)) * 0xBF58476D1CE4E5B9UL;
            z = (z ^ (z >> 27)) * 0x94D049BB133111EBUL;
            return ((z ^ (z >> 31)) >> 11) * (1.0 / 9007199254740992.0);
        }
    }
    public double Uniform(double lo, double hi) => lo + Next() * (hi - lo);
}

static double Objective(double x)
{
    return 8 * Math.Sin(x / 2) - 0.01 * (x - 20) * (x - 20);
}

static double LocalSearch(double x, double step = 0.1, int maxSteps = 300)
{
    double current = x;
    for (int i = 0; i < maxSteps; i++)
    {
        bool improved = false;
        foreach (int direction in new[] { -1, 1 })
        {
            double candidate = current + direction * step;
            if (Objective(candidate) > Objective(current))
            {
                current = candidate;
                improved = true;
            }
        }
        if (!improved) break;
    }
    return current;
}

static double Shake(double x, int k, ref Rng rng)
{
    double radius = k * 3.0; // 近傍レベルkが上がるほど、より広い範囲からランダムに飛ぶ
    return x + rng.Uniform(-radius, radius);
}

static double VariableNeighborhoodSearch(double startX, int kMax = 6,
                                         int maxIterations = 200, ulong seed = 1)
{
    var rng = new Rng(seed);
    double bestX = LocalSearch(startX);
    double bestValue = Objective(bestX);

    for (int iter = 0; iter < maxIterations; iter++)
    {
        int k = 1;
        while (k <= kMax)
        {
            double shakenX = Shake(bestX, k, ref rng);
            double candidateX = LocalSearch(shakenX);
            double candidateValue = Objective(candidateX);
            if (candidateValue > bestValue)
            {
                bestX = candidateX;
                bestValue = candidateValue;
                k = 1; // 改善したので最も狭い近傍に戻る
            }
            else
            {
                k += 1; // 改善しなければ次の(より広い)近傍を試す
            }
        }
    }
    return bestX;
}
```
