---
name: ベイズ最適化(Bayesian Optimization)
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: O(反復ごとにガウス過程の更新でO(k^3)、kは評価済み点数)
summary: 目的関数をガウス過程等の確率的サロゲートモデルで近似し、獲得関数が最大になる点を次に評価することで評価コストの高い関数を少ない試行回数で最適化する手法。
---

## 概要

機械学習モデルのハイパーパラメータ探索や、シミュレーション・実験を伴う工学設計のように、目的関数`f(x)`の**1回の評価に長い時間やコストがかかる**問題では、[焼きなまし法](/algorithms/simulated-annealing)や[遺伝的アルゴリズム](/algorithms/genetic-algorithm)のように何千回も関数を評価する手法は現実的ではない。ベイズ最適化は、これまでに評価した(少数の)点とその結果から、目的関数の形を**ガウス過程**などの確率モデルで近似(サロゲートモデル)し、「次にどこを評価すれば最も情報が得られるか」を**獲得関数**という指標で判断しながら、少ない評価回数で最適解に近づいていく手法である。関数の評価自体は1回ごとに高コストでも、サロゲートモデルの更新と獲得関数の最大化は比較的安価に行えるという非対称性を利用している。深層学習のハイパーパラメータ探索(学習率・バッチサイズ・ネットワーク構造など)ツールの中核アルゴリズムとして広く実用化されている。

## 仕組み

1. 目的関数`f`をいくつかの点でランダムまたは計画的に評価し、初期データ`(x_1, f(x_1)), ..., (x_k, f(x_k))`を得る
2. この観測データをもとに、**ガウス過程**(あるいは他の確率的回帰モデル)で目的関数`f`の**サロゲートモデル**を構築する。ガウス過程は、任意の点`x`について「予測される平均値」と「その予測の不確実性(分散)」の両方を返す点が特徴である
3. サロゲートモデルの予測(平均と不確実性)をもとに、**獲得関数**(acquisition function)を計算する。獲得関数は「その点を次に評価する価値」を表す指標で、**期待改善量(Expected Improvement)**や**上側信頼限界(Upper Confidence Bound)**などがよく使われ、いずれも「予測平均が良い(活用)」と「不確実性が大きい(探索)」の両方を評価に組み込む
4. 獲得関数を最大化する点`x_next`を求める(この最大化自体は`f`の直接評価より遥かに安価なので、勾配法やグリッド探索など通常の最適化手法で解ける)
5. `x_next`で実際に目的関数`f`を評価し、観測データに`(x_next, f(x_next))`を追加する
6. サロゲートモデルを更新し、評価回数の上限に達するか十分収束するまで2〜5を繰り返す
7. これまでに観測した中で最良の`x`(あるいはサロゲートモデル上の予測最良点)を最終解として返す

「不確実性が高い(まだよく分かっていない)領域」と「予測が良い(有望そうな)領域」のバランスを獲得関数が数理的に取りながら、次にどこを試すべきかを毎回選び直す点が、ランダムサーチやグリッドサーチとの本質的な違いである。

## 特性・トレードオフ

- **評価コストの高い関数に強い**: サロゲートモデルの構築・更新コストを支払ってでも、目的関数自体の評価回数を減らせるなら得をする、という状況(ハイパーパラメータ探索、材料設計、実機実験を伴う制御パラメータ調整など)に特化した手法である
- **次元数と評価点数のスケーラビリティに限界がある**: ガウス過程の更新は評価済み点数`k`に対して`O(k^3)`のコストがかかるため、数百回を超える評価や、次元数が数十を超える問題では性能が劣化しやすい。この場合はランダムフォレストベースのサロゲート(SMAC)や、[進化戦略](/algorithms/evolution-strategies)・[CMA-ES](/algorithms/cma-es)のような別のアプローチが選ばれることもある
- **探索と活用のトレードオフが獲得関数の設計に集約される**: 期待改善量やUCBのパラメータ調整によって、序盤に広く探索するか早期に有望領域を活用するかの挙動が変わる。この点は[焼きなまし法](/algorithms/simulated-annealing)の冷却スケジュール設計に通じる課題である
- **[交差エントロピー法](/algorithms/cross-entropy-method)との違い**: 交差エントロピー法がサンプル集団の分布を逐次更新して有望領域に絞り込んでいくのに対し、ベイズ最適化は目的関数の形状そのものを確率モデルとして明示的に保持し、不確実性を定量化して次の評価点を選ぶ点が異なる
- **使いどころ**: 機械学習・深層学習のハイパーパラメータ探索(学習率、正則化係数、ネットワーク構造など)、化学・材料science実験の条件最適化、シミュレーションベースの工学設計、A/Bテストの設計における逐次的な条件選定

## 実装例

1次元の目的関数を対象に、簡易的なガウス過程(RBFカーネル)と期待改善量を用いたベイズ最適化の実装。線形代数ライブラリを使わず小規模な行列演算を手書きすることで仕組みを明示する。

```python
import math
import random


def rbf_kernel(x1: float, x2: float, length_scale: float = 1.0) -> float:
    return math.exp(-((x1 - x2) ** 2) / (2 * length_scale ** 2))


def gp_predict(x: float, xs: list[float], ys: list[float], noise: float = 1e-6) -> tuple[float, float]:
    """観測点(xs, ys)をもとに、点xでのガウス過程の事後平均・分散を計算する(小規模なのでガウス消去法で解く)。"""
    n = len(xs)
    k = [[rbf_kernel(xs[i], xs[j]) + (noise if i == j else 0.0) for j in range(n)] for i in range(n)]
    k_star = [rbf_kernel(x, xs[i]) for i in range(n)]

    # K * alpha = ys をガウス消去法で解く
    aug = [row[:] + [ys[i]] for i, row in enumerate(k)]
    for col in range(n):
        pivot_row = max(range(col, n), key=lambda r: abs(aug[r][col]))
        aug[col], aug[pivot_row] = aug[pivot_row], aug[col]
        pivot = aug[col][col]
        aug[col] = [v / pivot for v in aug[col]]
        for r in range(n):
            if r != col and aug[r][col] != 0:
                factor = aug[r][col]
                aug[r] = [aug[r][c] - factor * aug[col][c] for c in range(n + 1)]
    alpha = [aug[i][n] for i in range(n)]

    mean = sum(k_star[i] * alpha[i] for i in range(n))
    variance = max(1e-9, rbf_kernel(x, x) - sum(k_star[i] * k_star[i] for i in range(n)) / max(1, n))
    return mean, variance


def normal_cdf(z: float) -> float:
    return 0.5 * (1 + math.erf(z / math.sqrt(2)))


def normal_pdf(z: float) -> float:
    return math.exp(-z * z / 2) / math.sqrt(2 * math.pi)


def expected_improvement(x: float, xs: list[float], ys: list[float], best_y: float, xi: float = 0.01) -> float:
    mean, variance = gp_predict(x, xs, ys)
    std = math.sqrt(variance)
    if std < 1e-9:
        return 0.0
    z = (best_y - mean - xi) / std  # 最小化問題なので改善は「小さいほど良い」
    return (best_y - mean - xi) * normal_cdf(z) + std * normal_pdf(z)


def bayesian_optimization(f, bounds: tuple[float, float], n_init: int = 3, n_iter: int = 15) -> tuple[float, float]:
    lo, hi = bounds
    xs = [random.uniform(lo, hi) for _ in range(n_init)]
    ys = [f(x) for x in xs]

    for _ in range(n_iter):
        best_y = min(ys)
        # 獲得関数(期待改善量)を候補点上で最大化する(簡易的にランダムサンプルで探索)
        candidates = [random.uniform(lo, hi) for _ in range(200)]
        x_next = max(candidates, key=lambda x: expected_improvement(x, xs, ys, best_y))
        xs.append(x_next)
        ys.append(f(x_next))

    best_idx = min(range(len(ys)), key=lambda i: ys[i])
    return xs[best_idx], ys[best_idx]
```

```typescript
function rbfKernel(x1: number, x2: number, lengthScale = 1.0): number {
  return Math.exp(-((x1 - x2) ** 2) / (2 * lengthScale ** 2));
}

function gpPredict(x: number, xs: number[], ys: number[], noise = 1e-6): [number, number] {
  // 観測点(xs, ys)をもとに、点xでのガウス過程の事後平均・分散を計算する(小規模なのでガウス消去法で解く)
  const n = xs.length;
  const k = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => rbfKernel(xs[i], xs[j]) + (i === j ? noise : 0)),
  );
  const kStar = xs.map((xi) => rbfKernel(x, xi));

  const aug = k.map((row, i) => [...row, ys[i]]);
  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(aug[r][col]) > Math.abs(aug[pivotRow][col])) pivotRow = r;
    [aug[col], aug[pivotRow]] = [aug[pivotRow], aug[col]];
    const pivot = aug[col][col];
    aug[col] = aug[col].map((v) => v / pivot);
    for (let r = 0; r < n; r++) {
      if (r !== col && aug[r][col] !== 0) {
        const factor = aug[r][col];
        aug[r] = aug[r].map((v, c) => v - factor * aug[col][c]);
      }
    }
  }
  const alpha = aug.map((row) => row[n]);

  const mean = kStar.reduce((s, k_i, i) => s + k_i * alpha[i], 0);
  const variance = Math.max(1e-9, rbfKernel(x, x) - kStar.reduce((s, k_i) => s + k_i * k_i, 0) / Math.max(1, n));
  return [mean, variance];
}

function normalCdf(z: number): number {
  return 0.5 * (1 + erf(z / Math.sqrt(2)));
}

function erf(x: number): number {
  // Abramowitz-Stegun近似
  const a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741;
  const a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911;
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + p * ax);
  const y = 1 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-ax * ax);
  return sign * y;
}

function normalPdf(z: number): number {
  return Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
}

function expectedImprovement(x: number, xs: number[], ys: number[], bestY: number, xi = 0.01): number {
  const [mean, variance] = gpPredict(x, xs, ys);
  const std = Math.sqrt(variance);
  if (std < 1e-9) return 0;
  const z = (bestY - mean - xi) / std; // 最小化問題なので改善は「小さいほど良い」
  return (bestY - mean - xi) * normalCdf(z) + std * normalPdf(z);
}

function bayesianOptimization(
  f: (x: number) => number,
  bounds: [number, number],
  nInit = 3,
  nIter = 15,
): [number, number] {
  const [lo, hi] = bounds;
  const xs: number[] = Array.from({ length: nInit }, () => lo + Math.random() * (hi - lo));
  const ys: number[] = xs.map(f);

  for (let iter = 0; iter < nIter; iter++) {
    const bestY = Math.min(...ys);
    // 獲得関数(期待改善量)を候補点上で最大化する(簡易的にランダムサンプルで探索)
    const candidates = Array.from({ length: 200 }, () => lo + Math.random() * (hi - lo));
    let xNext = candidates[0];
    let bestEi = -Infinity;
    for (const c of candidates) {
      const ei = expectedImprovement(c, xs, ys, bestY);
      if (ei > bestEi) {
        bestEi = ei;
        xNext = c;
      }
    }
    xs.push(xNext);
    ys.push(f(xNext));
  }

  let bestIdx = 0;
  for (let i = 1; i < ys.length; i++) if (ys[i] < ys[bestIdx]) bestIdx = i;
  return [xs[bestIdx], ys[bestIdx]];
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <functional>
#include <utility>
#include <vector>

// 固定シードの小さな乱数(線形合同法)。再現できるようにする
struct Rng {
    uint32_t state;
    explicit Rng(uint32_t seed) : state(seed) {}
    double next() {
        state = state * 1664525u + 1013904223u;
        return state / 4294967296.0;
    }
    double uniform(double lo, double hi) { return lo + next() * (hi - lo); }
};

double rbfKernel(double x1, double x2, double lengthScale = 1.0) {
    double d = x1 - x2;
    return std::exp(-(d * d) / (2 * lengthScale * lengthScale));
}

// 観測点(xs, ys)をもとに、点xでのガウス過程の事後平均・分散を計算する
// (小規模なのでガウス消去法で解く)
std::pair<double, double> gpPredict(double x, const std::vector<double>& xs,
                                    const std::vector<double>& ys, double noise = 1e-6) {
    int n = static_cast<int>(xs.size());
    std::vector<std::vector<double>> aug(n, std::vector<double>(n + 1));
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++)
            aug[i][j] = rbfKernel(xs[i], xs[j]) + (i == j ? noise : 0.0);
        aug[i][n] = ys[i];
    }
    std::vector<double> kStar(n);
    for (int i = 0; i < n; i++) kStar[i] = rbfKernel(x, xs[i]);

    // K * alpha = ys をガウス消去法で解く
    for (int col = 0; col < n; col++) {
        int pivotRow = col;
        for (int r = col + 1; r < n; r++)
            if (std::abs(aug[r][col]) > std::abs(aug[pivotRow][col])) pivotRow = r;
        std::swap(aug[col], aug[pivotRow]);
        double pivot = aug[col][col];
        for (auto& v : aug[col]) v /= pivot;
        for (int r = 0; r < n; r++) {
            if (r != col && aug[r][col] != 0) {
                double factor = aug[r][col];
                for (int c = 0; c < n + 1; c++) aug[r][c] -= factor * aug[col][c];
            }
        }
    }
    double mean = 0, kStarSq = 0;
    for (int i = 0; i < n; i++) {
        mean += kStar[i] * aug[i][n];  // alpha[i] は aug[i][n]
        kStarSq += kStar[i] * kStar[i];
    }
    double variance = std::max(1e-9, rbfKernel(x, x) - kStarSq / std::max(1, n));
    return {mean, variance};
}

double normalCdf(double z) {
    return 0.5 * (1 + std::erf(z / std::sqrt(2.0)));
}

double normalPdf(double z) {
    const double pi = std::acos(-1.0);
    return std::exp(-z * z / 2) / std::sqrt(2 * pi);
}

double expectedImprovement(double x, const std::vector<double>& xs,
                           const std::vector<double>& ys, double bestY, double xi = 0.01) {
    auto [mean, variance] = gpPredict(x, xs, ys);
    double stdDev = std::sqrt(variance);
    if (stdDev < 1e-9) return 0.0;
    double z = (bestY - mean - xi) / stdDev;  // 最小化問題なので改善は「小さいほど良い」
    return (bestY - mean - xi) * normalCdf(z) + stdDev * normalPdf(z);
}

std::pair<double, double> bayesianOptimization(
    const std::function<double(double)>& f, std::pair<double, double> bounds,
    int nInit = 3, int nIter = 15, uint32_t seed = 1) {
    auto [lo, hi] = bounds;
    Rng rng(seed);
    std::vector<double> xs, ys;
    for (int i = 0; i < nInit; i++) {
        xs.push_back(rng.uniform(lo, hi));
        ys.push_back(f(xs.back()));
    }
    for (int iter = 0; iter < nIter; iter++) {
        double bestY = *std::min_element(ys.begin(), ys.end());
        // 獲得関数(期待改善量)を候補点上で最大化する(簡易的にランダムサンプルで探索)
        double xNext = lo, bestEi = -1e100;
        for (int i = 0; i < 200; i++) {
            double c = rng.uniform(lo, hi);
            double ei = expectedImprovement(c, xs, ys, bestY);
            if (ei > bestEi) { bestEi = ei; xNext = c; }
        }
        xs.push_back(xNext);
        ys.push_back(f(xNext));
    }
    int bestIdx = static_cast<int>(std::min_element(ys.begin(), ys.end()) - ys.begin());
    return {xs[bestIdx], ys[bestIdx]};
}
```

```rust
// 固定シードの小さな乱数(線形合同法)。再現できるようにする
struct Rng { state: u32 }

impl Rng {
    fn new(seed: u32) -> Self { Rng { state: seed } }
    fn next(&mut self) -> f64 {
        self.state = self.state.wrapping_mul(1664525).wrapping_add(1013904223);
        self.state as f64 / 4294967296.0
    }
    fn uniform(&mut self, lo: f64, hi: f64) -> f64 { lo + self.next() * (hi - lo) }
}

fn rbf_kernel(x1: f64, x2: f64, length_scale: f64) -> f64 {
    let d = x1 - x2;
    (-(d * d) / (2.0 * length_scale * length_scale)).exp()
}

// 観測点(xs, ys)をもとに、点xでのガウス過程の事後平均・分散を計算する
// (小規模なのでガウス消去法で解く)
fn gp_predict(x: f64, xs: &[f64], ys: &[f64], noise: f64) -> (f64, f64) {
    let n = xs.len();
    let mut aug: Vec<Vec<f64>> = (0..n)
        .map(|i| {
            let mut row: Vec<f64> = (0..n)
                .map(|j| rbf_kernel(xs[i], xs[j], 1.0) + if i == j { noise } else { 0.0 })
                .collect();
            row.push(ys[i]);
            row
        })
        .collect();
    let k_star: Vec<f64> = xs.iter().map(|&xi| rbf_kernel(x, xi, 1.0)).collect();

    // K * alpha = ys をガウス消去法で解く
    for col in 0..n {
        let pivot_row = (col..n)
            .max_by(|&a, &b| aug[a][col].abs().partial_cmp(&aug[b][col].abs()).unwrap())
            .unwrap();
        aug.swap(col, pivot_row);
        let pivot = aug[col][col];
        for v in &mut aug[col] {
            *v /= pivot;
        }
        for r in 0..n {
            if r != col && aug[r][col] != 0.0 {
                let factor = aug[r][col];
                for c in 0..=n {
                    let sub = factor * aug[col][c];
                    aug[r][c] -= sub;
                }
            }
        }
    }
    let mean: f64 = (0..n).map(|i| k_star[i] * aug[i][n]).sum(); // alpha[i] は aug[i][n]
    let k_star_sq: f64 = k_star.iter().map(|k| k * k).sum();
    let variance = (rbf_kernel(x, x, 1.0) - k_star_sq / n.max(1) as f64).max(1e-9);
    (mean, variance)
}

fn normal_pdf(z: f64) -> f64 {
    (-z * z / 2.0).exp() / (2.0 * std::f64::consts::PI).sqrt()
}

fn normal_cdf(z: f64) -> f64 {
    // 標準ライブラリに erf が無いため、密度関数の数値積分(シンプソン法)で求める
    if z < -8.0 { return 0.0; }
    if z > 8.0 { return 1.0; }
    let n = 1000usize;
    let h = z / n as f64;
    let mut sum = normal_pdf(0.0) + normal_pdf(z);
    for i in 1..n {
        let w = if i % 2 == 1 { 4.0 } else { 2.0 };
        sum += w * normal_pdf(i as f64 * h);
    }
    0.5 + sum * h / 3.0
}

fn expected_improvement(x: f64, xs: &[f64], ys: &[f64], best_y: f64, xi: f64) -> f64 {
    let (mean, variance) = gp_predict(x, xs, ys, 1e-6);
    let std_dev = variance.sqrt();
    if std_dev < 1e-9 { return 0.0; }
    let z = (best_y - mean - xi) / std_dev; // 最小化問題なので改善は「小さいほど良い」
    (best_y - mean - xi) * normal_cdf(z) + std_dev * normal_pdf(z)
}

fn bayesian_optimization(
    f: impl Fn(f64) -> f64,
    bounds: (f64, f64),
    n_init: usize,
    n_iter: usize,
    seed: u32,
) -> (f64, f64) {
    let (lo, hi) = bounds;
    let mut rng = Rng::new(seed);
    let mut xs: Vec<f64> = (0..n_init).map(|_| rng.uniform(lo, hi)).collect();
    let mut ys: Vec<f64> = xs.iter().map(|&x| f(x)).collect();

    for _ in 0..n_iter {
        let best_y = ys.iter().cloned().fold(f64::INFINITY, f64::min);
        // 獲得関数(期待改善量)を候補点上で最大化する(簡易的にランダムサンプルで探索)
        let (mut x_next, mut best_ei) = (lo, f64::NEG_INFINITY);
        for _ in 0..200 {
            let c = rng.uniform(lo, hi);
            let ei = expected_improvement(c, &xs, &ys, best_y, 0.01);
            if ei > best_ei {
                best_ei = ei;
                x_next = c;
            }
        }
        xs.push(x_next);
        ys.push(f(x_next));
    }
    let best_idx = (0..ys.len())
        .min_by(|&a, &b| ys[a].partial_cmp(&ys[b]).unwrap())
        .unwrap();
    (xs[best_idx], ys[best_idx])
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

// 固定シードの小さな乱数(線形合同法)。再現できるようにする
class Rng
{
    private uint _state;
    public Rng(uint seed) { _state = seed; }
    public double Next()
    {
        _state = _state * 1664525u + 1013904223u;
        return _state / 4294967296.0;
    }
    public double Uniform(double lo, double hi) => lo + Next() * (hi - lo);
}

static class BayesianOptimization
{
    public static double RbfKernel(double x1, double x2, double lengthScale = 1.0)
    {
        double d = x1 - x2;
        return Math.Exp(-(d * d) / (2 * lengthScale * lengthScale));
    }

    // 観測点(xs, ys)をもとに、点xでのガウス過程の事後平均・分散を計算する
    // (小規模なのでガウス消去法で解く)
    public static (double Mean, double Variance) GpPredict(
        double x, List<double> xs, List<double> ys, double noise = 1e-6)
    {
        int n = xs.Count;
        var aug = new double[n][];
        for (int i = 0; i < n; i++)
        {
            aug[i] = new double[n + 1];
            for (int j = 0; j < n; j++)
                aug[i][j] = RbfKernel(xs[i], xs[j]) + (i == j ? noise : 0.0);
            aug[i][n] = ys[i];
        }
        var kStar = xs.Select(xi => RbfKernel(x, xi)).ToArray();

        // K * alpha = ys をガウス消去法で解く
        for (int col = 0; col < n; col++)
        {
            int pivotRow = col;
            for (int r = col + 1; r < n; r++)
                if (Math.Abs(aug[r][col]) > Math.Abs(aug[pivotRow][col])) pivotRow = r;
            (aug[col], aug[pivotRow]) = (aug[pivotRow], aug[col]);
            double pivot = aug[col][col];
            for (int c = 0; c <= n; c++) aug[col][c] /= pivot;
            for (int r = 0; r < n; r++)
            {
                if (r != col && aug[r][col] != 0)
                {
                    double factor = aug[r][col];
                    for (int c = 0; c <= n; c++) aug[r][c] -= factor * aug[col][c];
                }
            }
        }
        double mean = kStar.Select((k, i) => k * aug[i][n]).Sum(); // alpha[i] は aug[i][n]
        double variance = Math.Max(1e-9,
            RbfKernel(x, x) - kStar.Sum(k => k * k) / Math.Max(1, n));
        return (mean, variance);
    }

    public static double NormalPdf(double z) =>
        Math.Exp(-z * z / 2) / Math.Sqrt(2 * Math.PI);

    public static double NormalCdf(double z)
    {
        // 標準ライブラリに erf が無いため、密度関数の数値積分(シンプソン法)で求める
        if (z < -8) return 0.0;
        if (z > 8) return 1.0;
        const int n = 1000;
        double h = z / n;
        double sum = NormalPdf(0) + NormalPdf(z);
        for (int i = 1; i < n; i++)
            sum += (i % 2 == 1 ? 4.0 : 2.0) * NormalPdf(i * h);
        return 0.5 + sum * h / 3;
    }

    public static double ExpectedImprovement(
        double x, List<double> xs, List<double> ys, double bestY, double xi = 0.01)
    {
        var (mean, variance) = GpPredict(x, xs, ys);
        double std = Math.Sqrt(variance);
        if (std < 1e-9) return 0.0;
        double z = (bestY - mean - xi) / std; // 最小化問題なので改善は「小さいほど良い」
        return (bestY - mean - xi) * NormalCdf(z) + std * NormalPdf(z);
    }

    public static (double X, double Y) Optimize(
        Func<double, double> f, (double Lo, double Hi) bounds,
        int nInit = 3, int nIter = 15, uint seed = 1)
    {
        var (lo, hi) = bounds;
        var rng = new Rng(seed);
        var xs = Enumerable.Range(0, nInit).Select(_ => rng.Uniform(lo, hi)).ToList();
        var ys = xs.Select(f).ToList();

        for (int iter = 0; iter < nIter; iter++)
        {
            double bestY = ys.Min();
            // 獲得関数(期待改善量)を候補点上で最大化する(簡易的にランダムサンプルで探索)
            double xNext = lo, bestEi = double.NegativeInfinity;
            for (int i = 0; i < 200; i++)
            {
                double c = rng.Uniform(lo, hi);
                double ei = ExpectedImprovement(c, xs, ys, bestY);
                if (ei > bestEi) { bestEi = ei; xNext = c; }
            }
            xs.Add(xNext);
            ys.Add(f(xNext));
        }
        int bestIdx = ys.IndexOf(ys.Min());
        return (xs[bestIdx], ys[bestIdx]);
    }
}
```
