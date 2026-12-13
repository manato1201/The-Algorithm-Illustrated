---
name: バットアルゴリズム(Bat Algorithm)
category: シミュレーション・群知能
subcategory: 群知能最適化
complexity: O(n)(1反復あたり、nはコウモリの個体数)
summary: コウモリのエコーロケーション(反響定位)行動を模し、個体ごとに周波数・パルス率・音量を動的調整しながら探索と活用を切り替える群知能最適化アルゴリズム。
---

## 概要

コウモリは暗闇の中で超音波(エコーロケーション)を発し、その反響(エコー)が獲物や障害物から返ってくるまでの時間と強さから、周囲の環境や獲物までの距離を把握する。獲物に近づくにつれてコウモリは発するパルスの周波数を上げ、パルスを発する頻度(パルス率)を高め、逆に音量を下げていく——これは「大まかに探っている段階では低頻度・大音量のパルスで広く探り、獲物に狙いを定めた段階では高頻度・小音量のパルスで精密に距離を測る」という、探索(exploration)から活用(exploitation)へと自然に移行する行動パターンである。2010年にXin-She Yangがこの生態を模して考案したのがバットアルゴリズムであり、各「コウモリ」を候補解とみなし、周波数・パルス率・音量という3つのパラメータを個体ごとに動的に変化させながら探索空間を飛び回らせることで、[粒子群最適化](/algorithms/particle-swarm-optimization)に似た速度ベースの更新に、確率的な局所探索の要素を組み合わせた最適化を行う。

## 仕組み

1. `n`匹のコウモリの位置(候補解)`x_i`と速度`v_i`をランダムに初期化する。各コウモリはパルス率`r_i`(高いほど頻繁にパルスを発する)と音量`A_i`(大きいほど探索的)を持ち、初期値はそれぞれ小さい値・大きい値付近に設定する
2. 各コウモリについて、周波数`f_i`を範囲`[f_min, f_max]`からランダムに選び、速度と位置を次式で更新する(現在の全体最良解`x_*`へ向かう力を含む点は[粒子群最適化](/algorithms/particle-swarm-optimization)に近い):
   `v_i ← v_i + (x_i - x_*)・f_i`
   `x_i ← x_i + v_i`
3. **局所探索への切り替え**: 確率`r_i`より大きい乱数が出た場合(=そのコウモリのパルス率が高く、獲物に近づいている段階を意味する)、全体最良解`x_*`の近傍でランダムに小さく揺らした新しい解を生成し、`x_i`を置き換える候補とする
4. **受理判定**: 生成した新しい解を評価し、それが改善していて、かつ乱数が音量`A_i`より小さければ(=このコウモリの音量がまだ十分大きく探索を許容する段階であれば)新しい解を受理する
5. 解を受理した場合、パルス率`r_i`を徐々に増加させ、音量`A_i`を徐々減少させる(獲物に近づくほど頻繁かつ静かにパルスを発するようになるという生態を反映)。典型的には`r_i ← r_i^0・(1 - e^(-γt))`、`A_i ← α・A_i`のような式で更新する
6. 全体最良解`x_*`を更新し、終了条件(反復回数の上限など)を満たすまで2〜5を繰り返す

## 特性・トレードオフ

- **計算量**: 1反復あたりコウモリの数`n`に比例するO(n)。目的関数の評価コストと反復回数を掛け合わせた総計算量は問題依存で、他の群知能アルゴリズムと同様に厳密解は保証しない
- **周波数による探索範囲の自動調整**: 周波数`f_i`をランダムに変化させることで、コウモリごとに全体最良解へ向かう「歩幅」が自然にばらつき、[粒子群最適化](/algorithms/particle-swarm-optimization)よりも多様なステップサイズでの探索が起こりやすい
- **パルス率・音量による探索から活用への遷移**: 反復が進むにつれてパルス率が上がり音量が下がっていくよう設計されているため、探索初期は広い範囲を探り、後期には最良解周辺を集中的に磨き込むという、局所探索への自然な移行が個体ごとに(かつ確率的に)起こる。この切り替えを外部スケジュールではなく各個体の状態変数として持つ点が特徴的
- **[粒子群最適化](/algorithms/particle-swarm-optimization)との違い**: PSOは自己ベストと全体ベストの2つの引力で更新するのに対し、バットアルゴリズムは全体最良解のみを参照しつつ、パルス率・音量という追加の確率的制御変数で探索と活用のバランスを個体単位で調整する。パラメータが増える分チューニングの余地も増えるが、収束後期の局所探索能力は強化されやすい
- **使いどころ**: 連続最適化問題(工学設計のパラメータ最適化、ニューラルネットワークのハイパーパラメータ探索)、スケジューリングなどの組み合わせ最適化への離散化拡張、多峰性(局所最適解が多数存在する)の目的関数に対する大域的探索

## 実装例

球面関数(`f(x) = Σxᵢ²`、最小値は原点でゼロ)を目的関数として、簡易版のバットアルゴリズムを示す。

```python
import random


def sphere(x: list[float]) -> float:
    return sum(xi**2 for xi in x)


def bat_algorithm(
    objective,
    dim: int,
    bounds: tuple[float, float],
    n_bats: int = 25,
    iterations: int = 200,
    f_min: float = 0.0,
    f_max: float = 2.0,
    alpha: float = 0.9,
    gamma: float = 0.9,
    seed: int = 0,
) -> tuple[list[float], float]:
    rng = random.Random(seed)
    lo, hi = bounds
    positions = [[rng.uniform(lo, hi) for _ in range(dim)] for _ in range(n_bats)]
    velocities = [[0.0] * dim for _ in range(n_bats)]
    fitness = [objective(x) for x in positions]
    pulse_rate = [0.5] * n_bats
    loudness = [1.0] * n_bats

    best_idx = min(range(n_bats), key=lambda i: fitness[i])
    best, best_val = list(positions[best_idx]), fitness[best_idx]

    for t in range(iterations):
        for i in range(n_bats):
            freq = f_min + (f_max - f_min) * rng.random()
            for d in range(dim):
                velocities[i][d] += (positions[i][d] - best[d]) * freq
            candidate = [
                max(lo, min(hi, positions[i][d] + velocities[i][d]))
                for d in range(dim)
            ]

            # パルス率が高いほど、全体最良解の近傍を探る局所探索に切り替わる
            if rng.random() > pulse_rate[i]:
                eps = rng.uniform(-1, 1)
                avg_loudness = sum(loudness) / n_bats
                candidate = [
                    max(lo, min(hi, best[d] + eps * avg_loudness)) for d in range(dim)
                ]

            candidate_val = objective(candidate)
            # 改善していて、かつ音量の閾値を満たせば新しい解を受理する
            if candidate_val <= fitness[i] and rng.random() < loudness[i]:
                positions[i], fitness[i] = candidate, candidate_val
                loudness[i] *= alpha
                pulse_rate[i] = 0.5 * (1 - pow(2.718281828, -gamma * t))

            if fitness[i] < best_val:
                best_val, best = fitness[i], list(positions[i])

    return best, best_val
```

```typescript
function sphere(x: number[]): number {
  return x.reduce((s, xi) => s + xi * xi, 0);
}

function batAlgorithm(
  objective: (x: number[]) => number,
  dim: number,
  bounds: [number, number],
  nBats = 25,
  iterations = 200,
  fMin = 0.0,
  fMax = 2.0,
  alpha = 0.9,
  gamma = 0.9,
  rand: () => number = Math.random,
): { best: number[]; val: number } {
  const [lo, hi] = bounds;
  const positions = Array.from({ length: nBats }, () =>
    Array.from({ length: dim }, () => lo + rand() * (hi - lo)),
  );
  const velocities = Array.from({ length: nBats }, () =>
    new Array(dim).fill(0),
  );
  const fitness = positions.map(objective);
  const pulseRate = new Array(nBats).fill(0.5);
  const loudness = new Array(nBats).fill(1.0);

  let bestIdx = 0;
  for (let i = 1; i < nBats; i++)
    if (fitness[i] < fitness[bestIdx]) bestIdx = i;
  let best = [...positions[bestIdx]];
  let bestVal = fitness[bestIdx];

  for (let t = 0; t < iterations; t++) {
    for (let i = 0; i < nBats; i++) {
      const freq = fMin + (fMax - fMin) * rand();
      for (let d = 0; d < dim; d++) {
        velocities[i][d] += (positions[i][d] - best[d]) * freq;
      }
      let candidate = positions[i].map((v, d) =>
        Math.max(lo, Math.min(hi, v + velocities[i][d])),
      );

      // パルス率が高いほど、全体最良解の近傍を探る局所探索に切り替わる
      if (rand() > pulseRate[i]) {
        const eps = rand() * 2 - 1;
        const avgLoudness = loudness.reduce((s, a) => s + a, 0) / nBats;
        candidate = best.map((b) =>
          Math.max(lo, Math.min(hi, b + eps * avgLoudness)),
        );
      }

      const candidateVal = objective(candidate);
      // 改善していて、かつ音量の閾値を満たせば新しい解を受理する
      if (candidateVal <= fitness[i] && rand() < loudness[i]) {
        positions[i] = candidate;
        fitness[i] = candidateVal;
        loudness[i] *= alpha;
        pulseRate[i] = 0.5 * (1 - Math.exp(-gamma * t));
      }

      if (fitness[i] < bestVal) {
        bestVal = fitness[i];
        best = [...positions[i]];
      }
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

double sphere(const std::vector<double>& x) {
    double sum = 0.0;
    for (double xi : x) sum += xi * xi;
    return sum;
}

std::pair<std::vector<double>, double> bat_algorithm(
    const std::function<double(const std::vector<double>&)>& objective,
    int dim, std::pair<double, double> bounds, int n_bats = 25,
    int iterations = 200, double f_min = 0.0, double f_max = 2.0,
    double alpha = 0.9, double gamma = 0.9, unsigned long long seed = 0) {
    Rng rng(seed);
    double lo = bounds.first, hi = bounds.second;
    std::vector<std::vector<double>> positions(n_bats, std::vector<double>(dim));
    for (auto& p : positions)
        for (double& v : p) v = rng.uniform(lo, hi);
    std::vector<std::vector<double>> velocities(n_bats, std::vector<double>(dim, 0.0));
    std::vector<double> fitness(n_bats), pulse_rate(n_bats, 0.5), loudness(n_bats, 1.0);
    for (int i = 0; i < n_bats; i++) fitness[i] = objective(positions[i]);

    int best_idx = static_cast<int>(
        std::min_element(fitness.begin(), fitness.end()) - fitness.begin());
    std::vector<double> best = positions[best_idx];
    double best_val = fitness[best_idx];

    for (int t = 0; t < iterations; t++) {
        for (int i = 0; i < n_bats; i++) {
            double freq = f_min + (f_max - f_min) * rng.next();
            for (int d = 0; d < dim; d++)
                velocities[i][d] += (positions[i][d] - best[d]) * freq;
            std::vector<double> candidate(dim);
            for (int d = 0; d < dim; d++)
                candidate[d] = std::max(lo, std::min(hi, positions[i][d] + velocities[i][d]));

            // 乱数がパルス率を超えたら、全体最良解の近傍を探る局所探索に切り替わる
            if (rng.next() > pulse_rate[i]) {
                double eps = rng.uniform(-1, 1);
                double avg_loudness = 0.0;
                for (double a : loudness) avg_loudness += a;
                avg_loudness /= n_bats;
                for (int d = 0; d < dim; d++)
                    candidate[d] = std::max(lo, std::min(hi, best[d] + eps * avg_loudness));
            }

            double candidate_val = objective(candidate);
            // 改善していて、かつ音量の閾値を満たせば新しい解を受理する
            if (candidate_val <= fitness[i] && rng.next() < loudness[i]) {
                positions[i] = candidate;
                fitness[i] = candidate_val;
                loudness[i] *= alpha;
                pulse_rate[i] = 0.5 * (1 - std::exp(-gamma * t));
            }
            if (fitness[i] < best_val) {
                best_val = fitness[i];
                best = positions[i];
            }
        }
    }
    return {best, best_val};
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

fn sphere(x: &[f64]) -> f64 {
    x.iter().map(|xi| xi * xi).sum()
}

#[allow(clippy::too_many_arguments)]
fn bat_algorithm(
    objective: impl Fn(&[f64]) -> f64,
    dim: usize,
    bounds: (f64, f64),
    n_bats: usize,
    iterations: usize,
    f_min: f64,
    f_max: f64,
    alpha: f64,
    gamma: f64,
    seed: u64,
) -> (Vec<f64>, f64) {
    let mut rng = Rng::new(seed);
    let (lo, hi) = bounds;
    let mut positions: Vec<Vec<f64>> = (0..n_bats)
        .map(|_| (0..dim).map(|_| rng.uniform(lo, hi)).collect())
        .collect();
    let mut velocities = vec![vec![0.0; dim]; n_bats];
    let mut fitness: Vec<f64> = positions.iter().map(|x| objective(x)).collect();
    let mut pulse_rate = vec![0.5; n_bats];
    let mut loudness = vec![1.0; n_bats];

    let best_idx = (0..n_bats).min_by(|&a, &b| fitness[a].partial_cmp(&fitness[b]).unwrap()).unwrap();
    let mut best = positions[best_idx].clone();
    let mut best_val = fitness[best_idx];

    for t in 0..iterations {
        for i in 0..n_bats {
            let freq = f_min + (f_max - f_min) * rng.next();
            for d in 0..dim {
                velocities[i][d] += (positions[i][d] - best[d]) * freq;
            }
            let mut candidate: Vec<f64> = (0..dim)
                .map(|d| (positions[i][d] + velocities[i][d]).clamp(lo, hi))
                .collect();

            // 乱数がパルス率を超えたら、全体最良解の近傍を探る局所探索に切り替わる
            if rng.next() > pulse_rate[i] {
                let eps = rng.uniform(-1.0, 1.0);
                let avg_loudness: f64 = loudness.iter().sum::<f64>() / n_bats as f64;
                candidate = (0..dim).map(|d| (best[d] + eps * avg_loudness).clamp(lo, hi)).collect();
            }

            let candidate_val = objective(&candidate);
            // 改善していて、かつ音量の閾値を満たせば新しい解を受理する
            if candidate_val <= fitness[i] && rng.next() < loudness[i] {
                positions[i] = candidate;
                fitness[i] = candidate_val;
                loudness[i] *= alpha;
                pulse_rate[i] = 0.5 * (1.0 - (-gamma * t as f64).exp());
            }
            if fitness[i] < best_val {
                best_val = fitness[i];
                best = positions[i].clone();
            }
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
}

static double Sphere(double[] x)
{
    double sum = 0;
    foreach (double xi in x) sum += xi * xi;
    return sum;
}

static (double[] Best, double Val) BatAlgorithm(
    Func<double[], double> objective, int dim, (double Lo, double Hi) bounds,
    int nBats = 25, int iterations = 200, double fMin = 0.0, double fMax = 2.0,
    double alpha = 0.9, double gamma = 0.9, ulong seed = 0)
{
    var rng = new Rng(seed);
    var (lo, hi) = bounds;
    var positions = new double[nBats][];
    var velocities = new double[nBats][];
    var fitness = new double[nBats];
    var pulseRate = new double[nBats];
    var loudness = new double[nBats];
    for (int i = 0; i < nBats; i++)
    {
        positions[i] = new double[dim];
        velocities[i] = new double[dim];
        for (int d = 0; d < dim; d++) positions[i][d] = rng.Uniform(lo, hi);
        fitness[i] = objective(positions[i]);
        pulseRate[i] = 0.5;
        loudness[i] = 1.0;
    }

    int bestIdx = 0;
    for (int i = 1; i < nBats; i++)
        if (fitness[i] < fitness[bestIdx]) bestIdx = i;
    double[] best = (double[])positions[bestIdx].Clone();
    double bestVal = fitness[bestIdx];

    for (int t = 0; t < iterations; t++)
    {
        for (int i = 0; i < nBats; i++)
        {
            double freq = fMin + (fMax - fMin) * rng.Next();
            var candidate = new double[dim];
            for (int d = 0; d < dim; d++)
            {
                velocities[i][d] += (positions[i][d] - best[d]) * freq;
                candidate[d] = Math.Max(lo, Math.Min(hi, positions[i][d] + velocities[i][d]));
            }

            // 乱数がパルス率を超えたら、全体最良解の近傍を探る局所探索に切り替わる
            if (rng.Next() > pulseRate[i])
            {
                double eps = rng.Uniform(-1, 1);
                double avgLoudness = 0;
                foreach (double a in loudness) avgLoudness += a;
                avgLoudness /= nBats;
                for (int d = 0; d < dim; d++)
                    candidate[d] = Math.Max(lo, Math.Min(hi, best[d] + eps * avgLoudness));
            }

            double candidateVal = objective(candidate);
            // 改善していて、かつ音量の閾値を満たせば新しい解を受理する
            if (candidateVal <= fitness[i] && rng.Next() < loudness[i])
            {
                positions[i] = candidate;
                fitness[i] = candidateVal;
                loudness[i] *= alpha;
                pulseRate[i] = 0.5 * (1 - Math.Exp(-gamma * t));
            }
            if (fitness[i] < bestVal)
            {
                bestVal = fitness[i];
                best = (double[])positions[i].Clone();
            }
        }
    }
    return (best, bestVal);
}
```
