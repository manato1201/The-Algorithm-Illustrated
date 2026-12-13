---
name: カッコウ探索(Cuckoo Search)
category: シミュレーション・群知能
subcategory: 群知能最適化
complexity: O(n)(1反復あたり、nは巣の数)
summary: カッコウの托卵行動と、鳥や昆虫の探索軌跡に見られるレヴィ飛行を組み合わせ、局所探索と大域的な飛躍をバランスさせる確率的メタヒューリスティック最適化アルゴリズム。
---

## 概要

カッコウは自分で巣を作らず、他の鳥の巣に卵を産みつけて育てさせる「托卵」という繁殖戦略を取る鳥として知られる。宿主の親鳥がカッコウの卵に気づけば、その卵は巣から捨てられるか、宿主が巣ごと放棄して新しい巣を作り直す。2009年にXin-She YangとSuash Debがこの行動と、多くの動物の探索行動に見られる**レヴィ飛行(Lévy flight)**——「短い移動を繰り返しながら、時折とても長い距離をジャンプする」という重い裾を持つ確率分布に従う移動パターン——を組み合わせて考案したのがカッコウ探索である。各「巣」を最適化問題の候補解とみなし、托卵(悪い解を良い解で置き換える)とレヴィ飛行(局所的な微調整と大域的な飛躍を織り交ぜた解の更新)という2つのアイデアだけで、[粒子群最適化](/algorithms/particle-swarm-optimization)や[蟻コロニー最適化](/algorithms/ant-colony-optimization)と並ぶ有力なメタヒューリスティックとして評価されている。

## 仕組み

1. `n`個の「巣」(候補解)をランダムに初期化する
2. **レヴィ飛行による新しい卵の生成**: ランダムに選んだ巣`i`の解`x_i`から、レヴィ飛行の分布に従うステップ幅でランダムに移動した新しい解`x_new = x_i + α・Lévy(λ)`を生成する。レヴィ飛行は正規分布よりも裾が重く、ほとんどは小さな移動だが稀に非常に大きな飛躍が起きるため、局所探索と大域探索を自然に両立できる
3. **托卵の判定**: 生成した`x_new`を評価し、ランダムに選んだ別の巣`j`の解より良ければ、巣`j`を`x_new`で置き換える(=カッコウの卵が宿主に気づかれず巣を乗っ取る)
4. **発見と巣の放棄**: 一定の確率`p_a`(典型的には0.25程度)で、評価の悪い巣の一部を「宿主に卵を見破られた」とみなし、その巣をランダムな新しい解で置き換える
5. 全ての巣の中から最良の解を記録し、終了条件(反復回数の上限など)を満たすまで2〜4を繰り返す

「良い解ほど生き残りやすい」という淘汰圧(托卵の成功)と、「一定確率で解を強制的にリセットする」という多様性維持の仕組み(発見と巣の放棄)が組み合わさることで、局所最適への収束と探索空間の探検のバランスを取っている。

## 特性・トレードオフ

- **計算量**: 1反復あたり巣の数`n`に比例するO(n)。目的関数の評価コストと反復回数を掛け合わせた総計算量は問題依存で、他の群知能アルゴリズムと同様に厳密解を保証しない
- **レヴィ飛行による探索の効率**: 移動幅がべき乗則に従うレヴィ飛行は、正規分布に基づくランダムウォークよりも探索空間を効率よくカバーすることが理論的に知られており(多くの生物の採餌行動が実際にレヴィ飛行に近い統計的性質を持つことが観測されている)、[粒子群最適化](/algorithms/particle-swarm-optimization)のような速度ベースの更新よりも局所最適から脱出しやすい傾向がある
- **調整すべきパラメータの少なさ**: 巣の数`n`・発見確率`p_a`程度が主要なパラメータであり、粒子群最適化の慣性・加速係数のような複数のパラメータを細かくチューニングする必要が比較的少ない、と提案論文では主張されている
- **[粒子群最適化](/algorithms/particle-swarm-optimization)との違い**: PSOが「自己ベスト・全体ベストへ向かう速度」という決定論的な方向性を持つ更新であるのに対し、カッコウ探索は托卵(淘汰)とレヴィ飛行(確率的なジャンプ)という2段構えの確率的な更新に依っており、探索の多様性を保ちやすい反面、収束の速さは問題やパラメータに依存する
- **使いどころ**: 連続最適化・組み合わせ最適化の両方に適用例があり、エンジニアリング設計の最適化、ニューラルネットワークのハイパーパラメータ探索、スケジューリング問題、多くの局所最適解を持つ非凸な目的関数の大域的探索など

## 実装例

球面関数(`f(x) = Σxᵢ²`、最小値は原点でゼロ)を目的関数として、簡易版のレヴィ飛行(Mantegnaのアルゴリズム)を使ったカッコウ探索を示す。

```python
import math
import random


def sphere(x: list[float]) -> float:
    return sum(xi**2 for xi in x)


def levy_step(dim: int, rng: random.Random, beta: float = 1.5) -> list[float]:
    # Mantegnaのアルゴリズムによるレヴィ分布に従うステップの近似生成
    num = math.gamma(1 + beta) * math.sin(math.pi * beta / 2)
    den = math.gamma((1 + beta) / 2) * beta * (2 ** ((beta - 1) / 2))
    sigma_u = (num / den) ** (1 / beta)
    step = []
    for _ in range(dim):
        u = rng.gauss(0, sigma_u)
        v = rng.gauss(0, 1)
        step.append(u / (abs(v) ** (1 / beta)))
    return step


def cuckoo_search(
    objective,
    dim: int,
    bounds: tuple[float, float],
    n_nests: int = 25,
    iterations: int = 200,
    pa: float = 0.25,
    alpha: float = 0.01,
    seed: int = 0,
) -> tuple[list[float], float]:
    rng = random.Random(seed)
    lo, hi = bounds
    nests = [[rng.uniform(lo, hi) for _ in range(dim)] for _ in range(n_nests)]
    fitness = [objective(x) for x in nests]

    best_idx = min(range(n_nests), key=lambda i: fitness[i])
    best, best_val = list(nests[best_idx]), fitness[best_idx]

    for _ in range(iterations):
        # レヴィ飛行による新しい卵の生成と托卵
        i = rng.randrange(n_nests)
        step = levy_step(dim, rng)
        candidate = [
            max(lo, min(hi, nests[i][d] + alpha * step[d])) for d in range(dim)
        ]
        candidate_val = objective(candidate)
        j = rng.randrange(n_nests)
        if candidate_val < fitness[j]:
            nests[j], fitness[j] = candidate, candidate_val

        # 発見確率paで悪い巣の一部を放棄し、ランダムな新しい解に置き換える
        for k in range(n_nests):
            if rng.random() < pa:
                nests[k] = [rng.uniform(lo, hi) for _ in range(dim)]
                fitness[k] = objective(nests[k])

        gen_best_idx = min(range(n_nests), key=lambda idx: fitness[idx])
        if fitness[gen_best_idx] < best_val:
            best_val = fitness[gen_best_idx]
            best = list(nests[gen_best_idx])

    return best, best_val
```

```typescript
function sphere(x: number[]): number {
  return x.reduce((s, xi) => s + xi * xi, 0);
}

function gaussian(rand: () => number, sigma: number): number {
  // Box-Muller法
  const u1 = Math.max(rand(), 1e-12);
  const u2 = rand();
  return sigma * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function gammaApprox(x: number): number {
  // Stirlingの近似(このアルゴリズムで必要な範囲で十分な精度)
  const g = 7;
  const c = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gammaApprox(1 - x));
  x -= 1;
  let a = c[0];
  const t = x + g + 0.5;
  for (let i = 1; i < g + 2; i++) a += c[i] / (x + i);
  return Math.sqrt(2 * Math.PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * a;
}

function levyStep(dim: number, rand: () => number, beta = 1.5): number[] {
  const num = gammaApprox(1 + beta) * Math.sin((Math.PI * beta) / 2);
  const den = gammaApprox((1 + beta) / 2) * beta * Math.pow(2, (beta - 1) / 2);
  const sigmaU = Math.pow(num / den, 1 / beta);
  const step: number[] = [];
  for (let d = 0; d < dim; d++) {
    const u = gaussian(rand, sigmaU);
    const v = gaussian(rand, 1);
    step.push(u / Math.pow(Math.abs(v), 1 / beta));
  }
  return step;
}

function cuckooSearch(
  objective: (x: number[]) => number,
  dim: number,
  bounds: [number, number],
  nNests = 25,
  iterations = 200,
  pa = 0.25,
  alpha = 0.01,
  rand: () => number = Math.random,
): { best: number[]; val: number } {
  const [lo, hi] = bounds;
  const nests: number[][] = Array.from({ length: nNests }, () =>
    Array.from({ length: dim }, () => lo + rand() * (hi - lo)),
  );
  const fitness = nests.map(objective);

  let bestIdx = 0;
  for (let i = 1; i < nNests; i++)
    if (fitness[i] < fitness[bestIdx]) bestIdx = i;
  let best = [...nests[bestIdx]];
  let bestVal = fitness[bestIdx];

  for (let iter = 0; iter < iterations; iter++) {
    const i = Math.floor(rand() * nNests);
    const step = levyStep(dim, rand);
    const candidate = nests[i].map((v, d) =>
      Math.max(lo, Math.min(hi, v + alpha * step[d])),
    );
    const candidateVal = objective(candidate);
    const j = Math.floor(rand() * nNests);
    if (candidateVal < fitness[j]) {
      nests[j] = candidate;
      fitness[j] = candidateVal;
    }

    for (let k = 0; k < nNests; k++) {
      if (rand() < pa) {
        nests[k] = Array.from({ length: dim }, () => lo + rand() * (hi - lo));
        fitness[k] = objective(nests[k]);
      }
    }

    let genBestIdx = 0;
    for (let i2 = 1; i2 < nNests; i2++)
      if (fitness[i2] < fitness[genBestIdx]) genBestIdx = i2;
    if (fitness[genBestIdx] < bestVal) {
      bestVal = fitness[genBestIdx];
      best = [...nests[genBestIdx]];
    }
  }

  return { best, val: bestVal };
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <functional>
#include <utility>
#include <vector>

const double PI = 3.141592653589793;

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
    double gauss(double sigma) {  // Box-Muller法
        double u1 = std::max(next(), 1e-12);
        double u2 = next();
        return sigma * std::sqrt(-2 * std::log(u1)) * std::cos(2 * PI * u2);
    }
};

double sphere(const std::vector<double>& x) {
    double sum = 0.0;
    for (double xi : x) sum += xi * xi;
    return sum;
}

double gamma_approx(double x) {
    // Lanczos近似(TypeScript版と同じ係数)
    static const double c[] = {
        0.99999999999980993, 676.5203681218851, -1259.1392167224028,
        771.32342877765313, -176.61502916214059, 12.507343278686905,
        -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7};
    if (x < 0.5) return PI / (std::sin(PI * x) * gamma_approx(1 - x));
    x -= 1;
    double a = c[0];
    double t = x + 7.5;
    for (int i = 1; i < 9; i++) a += c[i] / (x + i);
    return std::sqrt(2 * PI) * std::pow(t, x + 0.5) * std::exp(-t) * a;
}

std::vector<double> levy_step(int dim, Rng& rng, double beta = 1.5) {
    // Mantegnaのアルゴリズムによるレヴィ分布に従うステップの近似生成
    double num = gamma_approx(1 + beta) * std::sin(PI * beta / 2);
    double den = gamma_approx((1 + beta) / 2) * beta * std::pow(2.0, (beta - 1) / 2);
    double sigma_u = std::pow(num / den, 1 / beta);
    std::vector<double> step(dim);
    for (int d = 0; d < dim; d++) {
        double u = rng.gauss(sigma_u);
        double v = rng.gauss(1.0);
        step[d] = u / std::pow(std::abs(v), 1 / beta);
    }
    return step;
}

std::pair<std::vector<double>, double> cuckoo_search(
    const std::function<double(const std::vector<double>&)>& objective,
    int dim, std::pair<double, double> bounds, int n_nests = 25,
    int iterations = 200, double pa = 0.25, double alpha = 0.01,
    unsigned long long seed = 0) {
    Rng rng(seed);
    double lo = bounds.first, hi = bounds.second;
    std::vector<std::vector<double>> nests(n_nests, std::vector<double>(dim));
    for (auto& nest : nests)
        for (double& v : nest) v = rng.uniform(lo, hi);
    std::vector<double> fitness(n_nests);
    for (int i = 0; i < n_nests; i++) fitness[i] = objective(nests[i]);

    int best_idx = static_cast<int>(
        std::min_element(fitness.begin(), fitness.end()) - fitness.begin());
    std::vector<double> best = nests[best_idx];
    double best_val = fitness[best_idx];

    for (int iter = 0; iter < iterations; iter++) {
        // レヴィ飛行による新しい卵の生成と托卵
        int i = static_cast<int>(rng.next() * n_nests);
        std::vector<double> step = levy_step(dim, rng);
        std::vector<double> candidate(dim);
        for (int d = 0; d < dim; d++)
            candidate[d] = std::max(lo, std::min(hi, nests[i][d] + alpha * step[d]));
        double candidate_val = objective(candidate);
        int j = static_cast<int>(rng.next() * n_nests);
        if (candidate_val < fitness[j]) {
            nests[j] = candidate;
            fitness[j] = candidate_val;
        }

        // 発見確率paで巣の一部を放棄し、ランダムな新しい解に置き換える
        for (int k = 0; k < n_nests; k++) {
            if (rng.next() < pa) {
                for (int d = 0; d < dim; d++) nests[k][d] = rng.uniform(lo, hi);
                fitness[k] = objective(nests[k]);
            }
        }

        int gen_best_idx = static_cast<int>(
            std::min_element(fitness.begin(), fitness.end()) - fitness.begin());
        if (fitness[gen_best_idx] < best_val) {
            best_val = fitness[gen_best_idx];
            best = nests[gen_best_idx];
        }
    }
    return {best, best_val};
}
```

```rust
use std::f64::consts::PI;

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
    fn gauss(&mut self, sigma: f64) -> f64 {
        // Box-Muller法
        let u1 = self.next().max(1e-12);
        let u2 = self.next();
        sigma * (-2.0 * u1.ln()).sqrt() * (2.0 * PI * u2).cos()
    }
}

fn sphere(x: &[f64]) -> f64 {
    x.iter().map(|xi| xi * xi).sum()
}

fn gamma_approx(x: f64) -> f64 {
    // Lanczos近似(TypeScript版と同じ係数)
    let c = [
        0.99999999999980993, 676.5203681218851, -1259.1392167224028,
        771.32342877765313, -176.61502916214059, 12.507343278686905,
        -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
    ];
    if x < 0.5 {
        return PI / ((PI * x).sin() * gamma_approx(1.0 - x));
    }
    let x = x - 1.0;
    let mut a = c[0];
    let t = x + 7.5;
    for i in 1..9 {
        a += c[i] / (x + i as f64);
    }
    (2.0 * PI).sqrt() * t.powf(x + 0.5) * (-t).exp() * a
}

fn levy_step(dim: usize, rng: &mut Rng, beta: f64) -> Vec<f64> {
    // Mantegnaのアルゴリズムによるレヴィ分布に従うステップの近似生成
    let num = gamma_approx(1.0 + beta) * (PI * beta / 2.0).sin();
    let den = gamma_approx((1.0 + beta) / 2.0) * beta * 2f64.powf((beta - 1.0) / 2.0);
    let sigma_u = (num / den).powf(1.0 / beta);
    (0..dim)
        .map(|_| {
            let u = rng.gauss(sigma_u);
            let v = rng.gauss(1.0);
            u / v.abs().powf(1.0 / beta)
        })
        .collect()
}

#[allow(clippy::too_many_arguments)]
fn cuckoo_search(
    objective: impl Fn(&[f64]) -> f64,
    dim: usize,
    bounds: (f64, f64),
    n_nests: usize,
    iterations: usize,
    pa: f64,
    alpha: f64,
    seed: u64,
) -> (Vec<f64>, f64) {
    let mut rng = Rng::new(seed);
    let (lo, hi) = bounds;
    let mut nests: Vec<Vec<f64>> = (0..n_nests)
        .map(|_| (0..dim).map(|_| rng.uniform(lo, hi)).collect())
        .collect();
    let mut fitness: Vec<f64> = nests.iter().map(|x| objective(x)).collect();

    let best_idx = (0..n_nests).min_by(|&a, &b| fitness[a].partial_cmp(&fitness[b]).unwrap()).unwrap();
    let mut best = nests[best_idx].clone();
    let mut best_val = fitness[best_idx];

    for _ in 0..iterations {
        // レヴィ飛行による新しい卵の生成と托卵
        let i = (rng.next() * n_nests as f64) as usize;
        let step = levy_step(dim, &mut rng, 1.5);
        let candidate: Vec<f64> = (0..dim)
            .map(|d| (nests[i][d] + alpha * step[d]).clamp(lo, hi))
            .collect();
        let candidate_val = objective(&candidate);
        let j = (rng.next() * n_nests as f64) as usize;
        if candidate_val < fitness[j] {
            nests[j] = candidate;
            fitness[j] = candidate_val;
        }

        // 発見確率paで巣の一部を放棄し、ランダムな新しい解に置き換える
        for k in 0..n_nests {
            if rng.next() < pa {
                nests[k] = (0..dim).map(|_| rng.uniform(lo, hi)).collect();
                fitness[k] = objective(&nests[k]);
            }
        }

        let gen_best_idx =
            (0..n_nests).min_by(|&a, &b| fitness[a].partial_cmp(&fitness[b]).unwrap()).unwrap();
        if fitness[gen_best_idx] < best_val {
            best_val = fitness[gen_best_idx];
            best = nests[gen_best_idx].clone();
        }
    }
    (best, best_val)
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
    public double Gauss(double sigma) // Box-Muller法
    {
        double u1 = Math.Max(Next(), 1e-12);
        return sigma * Math.Sqrt(-2 * Math.Log(u1)) * Math.Cos(2 * Math.PI * Next());
    }
}

static double Sphere(double[] x)
{
    double sum = 0;
    foreach (double xi in x) sum += xi * xi;
    return sum;
}

static double GammaApprox(double x)
{
    // Lanczos近似(TypeScript版と同じ係数)
    double[] c = { 0.99999999999980993, 676.5203681218851, -1259.1392167224028,
        771.32342877765313, -176.61502916214059, 12.507343278686905,
        -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7 };
    if (x < 0.5) return Math.PI / (Math.Sin(Math.PI * x) * GammaApprox(1 - x));
    x -= 1;
    double a = c[0];
    double t = x + 7.5;
    for (int i = 1; i < 9; i++) a += c[i] / (x + i);
    return Math.Sqrt(2 * Math.PI) * Math.Pow(t, x + 0.5) * Math.Exp(-t) * a;
}

static double[] LevyStep(int dim, ref Rng rng, double beta = 1.5)
{
    // Mantegnaのアルゴリズムによるレヴィ分布に従うステップの近似生成
    double num = GammaApprox(1 + beta) * Math.Sin(Math.PI * beta / 2);
    double den = GammaApprox((1 + beta) / 2) * beta * Math.Pow(2, (beta - 1) / 2);
    double sigmaU = Math.Pow(num / den, 1 / beta);
    var step = new double[dim];
    for (int d = 0; d < dim; d++)
    {
        double u = rng.Gauss(sigmaU);
        double v = rng.Gauss(1);
        step[d] = u / Math.Pow(Math.Abs(v), 1 / beta);
    }
    return step;
}

static (double[] Best, double Val) CuckooSearch(
    Func<double[], double> objective, int dim, (double Lo, double Hi) bounds,
    int nNests = 25, int iterations = 200, double pa = 0.25, double alpha = 0.01,
    ulong seed = 0)
{
    var rng = new Rng(seed);
    var (lo, hi) = bounds;
    var nests = new double[nNests][];
    var fitness = new double[nNests];
    for (int i = 0; i < nNests; i++)
    {
        nests[i] = new double[dim];
        for (int d = 0; d < dim; d++) nests[i][d] = rng.Uniform(lo, hi);
        fitness[i] = objective(nests[i]);
    }

    int bestIdx = 0;
    for (int i = 1; i < nNests; i++) if (fitness[i] < fitness[bestIdx]) bestIdx = i;
    double[] best = (double[])nests[bestIdx].Clone();
    double bestVal = fitness[bestIdx];

    for (int iter = 0; iter < iterations; iter++)
    {
        // レヴィ飛行による新しい卵の生成と托卵
        int i = (int)(rng.Next() * nNests);
        double[] step = LevyStep(dim, ref rng);
        var candidate = new double[dim];
        for (int d = 0; d < dim; d++)
            candidate[d] = Math.Max(lo, Math.Min(hi, nests[i][d] + alpha * step[d]));
        double candidateVal = objective(candidate);
        int j = (int)(rng.Next() * nNests);
        if (candidateVal < fitness[j])
        {
            nests[j] = candidate;
            fitness[j] = candidateVal;
        }

        // 発見確率paで巣の一部を放棄し、ランダムな新しい解に置き換える
        for (int k = 0; k < nNests; k++)
            if (rng.Next() < pa)
            {
                for (int d = 0; d < dim; d++) nests[k][d] = rng.Uniform(lo, hi);
                fitness[k] = objective(nests[k]);
            }

        int genBestIdx = 0;
        for (int k = 1; k < nNests; k++) if (fitness[k] < fitness[genBestIdx]) genBestIdx = k;
        if (fitness[genBestIdx] < bestVal)
        {
            bestVal = fitness[genBestIdx];
            best = (double[])nests[genBestIdx].Clone();
        }
    }
    return (best, bestVal);
}
```
