---
name: CMA-ES(共分散行列適応進化戦略)
category: 最適化・確率的手法
subcategory: 進化的・確率的手法
complexity: O(λ・n²)(1世代あたり、λは個体数、nは次元数)
summary: 探索分布を単なる等方的な正規分布から任意の向きに伸縮する多変量正規分布へ拡張し、共分散行列そのものを世代ごとに学習することでパラメータ間の相関構造・地形の歪みに追従する、[進化戦略](/algorithms/evolution-strategies)の具体的な発展形であり勾配不要な連続最適化の代表格。
---

## 概要

[進化戦略](/algorithms/evolution-strategies)の基本形は、探索の中心`m`の周りに標準偏差`σ`だけを持つ**等方的な**(全方向に同じ広がりの)正規分布からサンプリングする。しかし現実の目的関数の等高線は、多くの場合パラメータ間に強い相関を持つ細長い谷のような形をしており、等方的な分布では谷に沿った効率的な探索ができず収束が遅くなる。CMA-ES(Covariance Matrix Adaptation Evolution Strategy)は、この探索分布を`σ`というスカラー1つではなく**共分散行列`C`**(パラメータ間の相関と各方向の広がりを表すn×nの行列)に置き換え、世代を重ねるごとに「実際にうまくいった移動方向」の情報を`C`にフィードバックして分布そのものの形・向きを地形に合わせて回転・伸縮させる。1996年にニコラウス・ハンセンらが提案し、パラメータ数が数十〜数百程度のブラックボックス最適化において、勾配法に頼れない場面での事実上の標準アルゴリズムとされている。

## 仕組み

CMA-ESは[進化戦略](/algorithms/evolution-strategies)の「サンプリング→評価→選択→分布更新」というループの骨格をそのまま引き継ぎ、分布更新の部分を大きく強化する。

1. 平均`m`、全体のステップサイズ`σ`、共分散行列`C`(初期値は単位行列、つまり等方的)を初期化する
2. 多変量正規分布`N(m, σ²C)`から`λ`個の候補解をサンプリングする。`C`が単位行列でなければ、サンプルは楕円状に(相関を持って)広がる
3. 候補解を評価し、成績上位`μ`個を選び、その**重み付き平均**を新しい`m`とする(進化戦略と同様)
4. **進化パス(evolution path)** と呼ばれる、過去数世代分の平均の移動方向を指数移動平均で蓄積したベクトルを更新する。これは単発のノイズではなく「一貫して同じ方向に進んでいる」という傾向を捉えるための仕掛けである
5. 進化パスの情報を使って共分散行列`C`を更新する。具体的には、成功した移動方向`m_new - m_old`の外積(その方向への広がりを表す行列)を`C`に加算する形で更新する(ランクμ更新・ランク1更新)。これにより、繰り返し成功してきた方向には分布が伸び、失敗してきた方向には分布が縮む
6. 進化パスの長さ(ランダムウォークとして期待される長さと比較した実際の長さ)を使って、全体のステップサイズ`σ`も別途調整する(**累積ステップサイズ適応、CSA**)。移動が直線的すぎれば`σ`を増やして歩幅を大きくし、ジグザグしていれば`σ`を減らす
7. 2〜6を、目的関数値が収束するか一定世代数に達するまで繰り返す

## 特性・トレードオフ

- **[進化戦略](/algorithms/evolution-strategies)との違いはただ1点、共分散行列の適応**: 基本の進化戦略が`σ`という1スカラーで探索範囲の「大きさ」だけを調整するのに対し、CMA-ESは`C`というn×n行列で探索範囲の「形と向き」まで学習する。これにより、パラメータ間に強い相関がある(例えば2つの変数を同時に増減させないと改善しない)目的関数でも、進化戦略よりはるかに少ない世代数で収束できる
- **準ニュートン法に匹敵する収束特性**: CMA-ESが学習する共分散行列`C`は、局所的には目的関数のヘッセ行列の逆行列に近づいていくことが理論的にも実験的にも知られており、勾配・ヘッセ行列を一切計算しないにもかかわらず、2次収束的な振る舞い(準ニュートン法に近い効率)を示す場合がある
- **計算コストは次元の2乗**: 共分散行列`C`の保持・固有値分解に`O(n²)`〜`O(n³)`のコストがかかるため、パラメータ数が数千を超える深層学習のネットワーク全体のような超高次元では実用的でなくなる。対角共分散のみを扱う簡略版(sep-CMA-ES)や、共分散行列を陽に持たない自然進化戦略(NES)系の手法で緩和されることが多い
- **ハイパーパラメータがほぼ不要**: 学習率や個体数`λ`などの主要パラメータは、次元数`n`から理論的に導出されるデフォルト値が用意されており、他の多くの最適化手法と異なりユーザーが細かくチューニングする必要がほとんどない点が実務上重宝される
- **使いどころ**: ロボット制御・強化学習における方策パラメータの直接探索(OpenAIの研究で深層強化学習の代替として比較対象にされた)、ハイパーパラメータ最適化、工学設計の空力最適化のように目的関数の評価にシミュレーションを要し勾配が得られない問題、[進化戦略](/algorithms/evolution-strategies)では収束が遅い、変数間の相関が強い連続最適化問題

## 実装例

共分散行列の固有値分解を用いた、簡略化した`(μ/μ_W, λ)`-CMA-ESを示す(進化パスによるステップサイズ適応は省略し、共分散行列の適応に絞って実装する)。

```python
import numpy as np


def cma_es(
    objective_fn,
    dim: int,
    initial_mean: np.ndarray | None = None,
    sigma: float = 1.0,
    lam: int = 20,
    generations: int = 100,
) -> np.ndarray:
    mean = initial_mean if initial_mean is not None else np.zeros(dim)
    cov = np.eye(dim)  # 共分散行列(初期値は等方的)
    mu = lam // 2
    weights = np.log(mu + 0.5) - np.log(np.arange(1, mu + 1))
    weights /= weights.sum()  # 上位個体ほど大きい重みを持つ

    for _ in range(generations):
        eigvals, eigvecs = np.linalg.eigh(cov)
        eigvals = np.clip(eigvals, 1e-20, None)
        b_d = eigvecs @ np.diag(np.sqrt(eigvals))  # C^(1/2) に相当

        z = np.random.randn(lam, dim)  # 等方的な標準正規分布のサンプル
        candidates = mean + sigma * (z @ b_d.T)  # C^(1/2) で回転・伸縮させる

        scores = np.array([objective_fn(c) for c in candidates])
        order = np.argsort(scores)  # 最小化を仮定
        elites = candidates[order[:mu]]

        new_mean = weights @ elites  # 重み付き平均で次世代の中心を決める

        # 「成功した移動方向」に沿って共分散行列を伸ばす(簡略化したランクμ更新)
        diffs = (elites - mean) / sigma
        cov = 0.8 * cov + 0.2 * (diffs.T * weights) @ diffs

        mean = new_mean

    return mean
```

```typescript
type Matrix = number[][];

function eyeMatrix(n: number): Matrix {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  );
}

// 対称行列の固有値分解(ヤコビ法)。固有ベクトルは列に持つ
function jacobiEigh(input: Matrix): { values: number[]; vectors: Matrix } {
  const n = input.length;
  const a = input.map((row) => [...row]);
  const v = eyeMatrix(n);
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) off += a[i][j] ** 2;
    if (off < 1e-24) break;
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p][q]) < 1e-15) continue;
        const phi = 0.5 * Math.atan2(2 * a[p][q], a[p][p] - a[q][q]);
        const c = Math.cos(phi);
        const s = Math.sin(phi);
        for (const m of [a, v]) {
          for (const row of m) [row[p], row[q]] = [c * row[p] + s * row[q], -s * row[p] + c * row[q]]; // A <- A * J、V <- V * J
        }
        for (let j = 0; j < n; j++) {
          [a[p][j], a[q][j]] = [c * a[p][j] + s * a[q][j], -s * a[p][j] + c * a[q][j]]; // A <- J^T * A
        }
      }
    }
  }
  return { values: a.map((row, i) => row[i]), vectors: v };
}

function gaussianRandom(rand: () => number = Math.random): number {
  const u1 = 1 - rand(), // 0を避ける
    u2 = rand();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function cmaEs(
  objectiveFn: (x: number[]) => number,
  dim: number,
  initialMean: number[] | null = null,
  sigma = 1.0,
  lam = 20,
  generations = 100,
): number[] {
  let mean: number[] = initialMean ?? new Array(dim).fill(0);
  let cov = eyeMatrix(dim); // 共分散行列(初期値は等方的)
  const mu = Math.floor(lam / 2);
  const rawWeights = Array.from(
    { length: mu },
    (_, i) => Math.log(mu + 0.5) - Math.log(i + 1),
  );
  const weightSum = rawWeights.reduce((a, b) => a + b, 0);
  const weights = rawWeights.map((w) => w / weightSum);

  for (let gen = 0; gen < generations; gen++) {
    const { values, vectors } = jacobiEigh(cov);
    const scale = values.map((x) => Math.sqrt(Math.max(x, 1e-20)));
    const candidates: number[][] = [];
    for (let i = 0; i < lam; i++) {
      const z = scale.map((s) => s * gaussianRandom());
      // C^(1/2) で回転・伸縮させる
      candidates.push(mean.map((m, d) => m + sigma * z.reduce((s, x, k) => s + vectors[d][k] * x, 0)));
    }

    candidates.sort((a, b) => objectiveFn(a) - objectiveFn(b));
    const elites = candidates.slice(0, mu);

    const newMean = mean.map((_, d) =>
      elites.reduce((s, e, i) => s + weights[i] * e[d], 0),
    );

    // 「成功した移動方向」に沿って共分散行列を伸ばす(簡略化したランクμ更新)
    const diffs = elites.map((e) => e.map((x, d) => (x - mean[d]) / sigma));
    cov = cov.map((row, i) =>
      row.map((c, j) => 0.8 * c + 0.2 * diffs.reduce((s, y, e) => s + weights[e] * y[i] * y[j], 0)),
    );

    mean = newMean;
  }

  return mean;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <functional>
#include <numeric>
#include <vector>
#include <numbers>

// 固定シードの小さな乱数(線形合同法+Box-Muller法)
struct Rng {
    uint32_t state;
    explicit Rng(uint32_t seed) : state(seed) {}
    double next() {
        state = state * 1664525u + 1013904223u;
        return state / 4294967296.0;
    }
    double gaussian() {
        double u1 = 1.0 - next();  // 0を避ける
        double u2 = next();
        return std::sqrt(-2.0 * std::log(u1)) * std::cos(2.0 * std::numbers::pi * u2);
    }
};

// 対称行列の固有値分解(ヤコビ法)。戻り値は(固有値, 固有ベクトルを列に持つ行列)
static std::pair<std::vector<double>, std::vector<std::vector<double>>> jacobi_eigh(
    std::vector<std::vector<double>> a) {
    int n = (int)a.size();
    std::vector<std::vector<double>> v(n, std::vector<double>(n, 0.0));
    for (int i = 0; i < n; i++) v[i][i] = 1.0;
    for (int sweep = 0; sweep < 100; sweep++) {
        double off = 0.0;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                if (i != j) off += a[i][j] * a[i][j];
        if (off < 1e-24) break;
        for (int p = 0; p < n; p++) {
            for (int q = p + 1; q < n; q++) {
                if (std::abs(a[p][q]) < 1e-15) continue;
                double phi = 0.5 * std::atan2(2.0 * a[p][q], a[p][p] - a[q][q]);
                double c = std::cos(phi), s = std::sin(phi);
                for (int i = 0; i < n; i++) {  // A <- A * J、V <- V * J
                    double ap = a[i][p], aq = a[i][q];
                    a[i][p] = c * ap + s * aq;
                    a[i][q] = -s * ap + c * aq;
                    double vp = v[i][p], vq = v[i][q];
                    v[i][p] = c * vp + s * vq;
                    v[i][q] = -s * vp + c * vq;
                }
                for (int j = 0; j < n; j++) {  // A <- J^T * A
                    double ap = a[p][j], aq = a[q][j];
                    a[p][j] = c * ap + s * aq;
                    a[q][j] = -s * ap + c * aq;
                }
            }
        }
    }
    std::vector<double> eigvals(n);
    for (int i = 0; i < n; i++) eigvals[i] = a[i][i];
    return {eigvals, v};
}

std::vector<double> cma_es(
    const std::function<double(const std::vector<double>&)>& objective_fn,
    int dim, std::vector<double> initial_mean = {}, double sigma = 1.0,
    int lam = 20, int generations = 100, uint32_t seed = 1) {
    Rng rng(seed);
    std::vector<double> mean = initial_mean.empty()
        ? std::vector<double>(dim, 0.0) : initial_mean;
    std::vector<std::vector<double>> cov(dim, std::vector<double>(dim, 0.0));
    for (int i = 0; i < dim; i++) cov[i][i] = 1.0;  // 共分散行列(初期値は等方的)
    int mu = lam / 2;
    std::vector<double> weights(mu);
    double weight_sum = 0.0;
    for (int i = 0; i < mu; i++) {
        weights[i] = std::log(mu + 0.5) - std::log(i + 1.0);
        weight_sum += weights[i];
    }
    for (double& w : weights) w /= weight_sum;  // 上位個体ほど大きい重みを持つ

    for (int gen = 0; gen < generations; gen++) {
        auto [eigvals, eigvecs] = jacobi_eigh(cov);
        // B_D = 固有ベクトル * sqrt(固有値) で、C^(1/2)に相当する
        std::vector<std::vector<double>> candidates;
        for (int i = 0; i < lam; i++) {
            std::vector<double> z(dim), cand = mean;
            for (int k = 0; k < dim; k++) z[k] = rng.gaussian();
            for (int d = 0; d < dim; d++)
                for (int k = 0; k < dim; k++)
                    cand[d] += sigma * z[k] * eigvecs[d][k] *
                               std::sqrt(std::max(eigvals[k], 1e-20));
            candidates.push_back(cand);  // C^(1/2)で回転・伸縮させる
        }
        std::vector<double> scores(lam);
        for (int i = 0; i < lam; i++) scores[i] = objective_fn(candidates[i]);
        std::vector<int> order(lam);
        std::iota(order.begin(), order.end(), 0);
        std::sort(order.begin(), order.end(),
                  [&](int a, int b) { return scores[a] < scores[b]; });  // 最小化を仮定

        std::vector<double> new_mean(dim, 0.0);
        for (int i = 0; i < mu; i++)
            for (int d = 0; d < dim; d++)
                new_mean[d] += weights[i] * candidates[order[i]][d];
        // 「成功した移動方向」に沿って共分散行列を伸ばす(簡略化したランクμ更新)
        for (int i = 0; i < dim; i++) {
            for (int j = 0; j < dim; j++) {
                double spread = 0.0;
                for (int e = 0; e < mu; e++) {
                    double di = (candidates[order[e]][i] - mean[i]) / sigma;
                    double dj = (candidates[order[e]][j] - mean[j]) / sigma;
                    spread += weights[e] * di * dj;
                }
                cov[i][j] = 0.8 * cov[i][j] + 0.2 * spread;
            }
        }
        mean = new_mean;  // 重み付き平均で次世代の中心を決める
    }
    return mean;
}
```

```rust
// 固定シードの小さな乱数(線形合同法+Box-Muller法)
struct Rng {
    state: u32,
}

impl Rng {
    fn new(seed: u32) -> Self { Rng { state: seed } }
    fn next(&mut self) -> f64 {
        self.state = self.state.wrapping_mul(1664525).wrapping_add(1013904223);
        self.state as f64 / 4294967296.0
    }
    fn gaussian(&mut self) -> f64 {
        let u1 = 1.0 - self.next(); // 0を避ける
        let u2 = self.next();
        (-2.0 * u1.ln()).sqrt() * (2.0 * std::f64::consts::PI * u2).cos()
    }
}

// 対称行列の固有値分解(ヤコビ法)。戻り値は(固有値, 固有ベクトルを列に持つ行列)
fn jacobi_eigh(mut a: Vec<Vec<f64>>) -> (Vec<f64>, Vec<Vec<f64>>) {
    let n = a.len();
    let mut v = vec![vec![0.0; n]; n];
    for i in 0..n { v[i][i] = 1.0; }
    for _ in 0..100 {
        let mut off = 0.0;
        for i in 0..n {
            for j in 0..n {
                if i != j { off += a[i][j] * a[i][j]; }
            }
        }
        if off < 1e-24 { break; }
        for p in 0..n {
            for q in (p + 1)..n {
                if a[p][q].abs() < 1e-15 { continue; }
                let phi = 0.5 * (2.0 * a[p][q]).atan2(a[p][p] - a[q][q]);
                let (c, s) = (phi.cos(), phi.sin());
                for i in 0..n {
                    // A <- A * J、V <- V * J
                    let (ap, aq) = (a[i][p], a[i][q]);
                    a[i][p] = c * ap + s * aq;
                    a[i][q] = -s * ap + c * aq;
                    let (vp, vq) = (v[i][p], v[i][q]);
                    v[i][p] = c * vp + s * vq;
                    v[i][q] = -s * vp + c * vq;
                }
                for j in 0..n {
                    // A <- J^T * A
                    let (ap, aq) = (a[p][j], a[q][j]);
                    a[p][j] = c * ap + s * aq;
                    a[q][j] = -s * ap + c * aq;
                }
            }
        }
    }
    ((0..n).map(|i| a[i][i]).collect(), v)
}

fn cma_es<F: Fn(&[f64]) -> f64>(
    objective_fn: F,
    dim: usize,
    initial_mean: Option<Vec<f64>>,
    sigma: f64,
    lam: usize,
    generations: usize,
    seed: u32,
) -> Vec<f64> {
    let mut rng = Rng::new(seed);
    let mut mean = initial_mean.unwrap_or_else(|| vec![0.0; dim]);
    let mut cov = vec![vec![0.0; dim]; dim];
    for i in 0..dim { cov[i][i] = 1.0; } // 共分散行列(初期値は等方的)
    let mu = lam / 2;
    let mut weights: Vec<f64> = (0..mu)
        .map(|i| (mu as f64 + 0.5).ln() - (i as f64 + 1.0).ln())
        .collect();
    let weight_sum: f64 = weights.iter().sum();
    for w in &mut weights { *w /= weight_sum; } // 上位個体ほど大きい重みを持つ

    for _ in 0..generations {
        let (eigvals, eigvecs) = jacobi_eigh(cov.clone());
        // 固有ベクトル * sqrt(固有値) で、C^(1/2)に相当する変換を行う
        let mut candidates: Vec<Vec<f64>> = Vec::new();
        for _ in 0..lam {
            let z: Vec<f64> = (0..dim).map(|_| rng.gaussian()).collect();
            let mut cand = mean.clone();
            for d in 0..dim {
                for k in 0..dim {
                    cand[d] += sigma * z[k] * eigvecs[d][k] * eigvals[k].max(1e-20).sqrt();
                }
            }
            candidates.push(cand); // C^(1/2)で回転・伸縮させる
        }
        let scores: Vec<f64> = candidates.iter().map(|c| objective_fn(c)).collect();
        let mut order: Vec<usize> = (0..lam).collect();
        order.sort_by(|&a, &b| scores[a].partial_cmp(&scores[b]).unwrap()); // 最小化を仮定

        let mut new_mean = vec![0.0; dim];
        for i in 0..mu {
            for d in 0..dim {
                new_mean[d] += weights[i] * candidates[order[i]][d];
            }
        }
        // 「成功した移動方向」に沿って共分散行列を伸ばす(簡略化したランクμ更新)
        for i in 0..dim {
            for j in 0..dim {
                let mut spread = 0.0;
                for e in 0..mu {
                    let di = (candidates[order[e]][i] - mean[i]) / sigma;
                    let dj = (candidates[order[e]][j] - mean[j]) / sigma;
                    spread += weights[e] * di * dj;
                }
                cov[i][j] = 0.8 * cov[i][j] + 0.2 * spread;
            }
        }
        mean = new_mean; // 重み付き平均で次世代の中心を決める
    }
    mean
}
```

```csharp
using System;
using System.Collections.Generic;
// 固定シードの小さな乱数(線形合同法+Box-Muller法)
class Rng
{
    private uint _state;
    public Rng(uint seed) { _state = seed; }
    public double Next()
    {
        _state = _state * 1664525u + 1013904223u;
        return _state / 4294967296.0;
    }
    public double Gaussian()
    {
        double u1 = 1.0 - Next();  // 0を避ける
        double u2 = Next();
        return Math.Sqrt(-2.0 * Math.Log(u1)) * Math.Cos(2.0 * Math.PI * u2);
    }
}
static class CmaEsExample
{
    // 対称行列の固有値分解(ヤコビ法)。固有ベクトルは列に持つ
    static (double[], double[,]) JacobiEigh(double[,] input)
    {
        int n = input.GetLength(0);
        var a = (double[,])input.Clone();
        var v = new double[n, n];
        for (int i = 0; i < n; i++) v[i, i] = 1.0;
        for (int sweep = 0; sweep < 100; sweep++)
        {
            double off = 0.0;
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++)
                    if (i != j) off += a[i, j] * a[i, j];
            if (off < 1e-24) break;
            for (int p = 0; p < n; p++)
                for (int q = p + 1; q < n; q++)
                {
                    if (Math.Abs(a[p, q]) < 1e-15) continue;
                    double phi = 0.5 * Math.Atan2(2.0 * a[p, q], a[p, p] - a[q, q]);
                    double c = Math.Cos(phi), s = Math.Sin(phi);
                    for (int i = 0; i < n; i++)  // A <- A * J、V <- V * J
                    {
                        double ap = a[i, p], aq = a[i, q];
                        a[i, p] = c * ap + s * aq;
                        a[i, q] = -s * ap + c * aq;
                        double vp = v[i, p], vq = v[i, q];
                        v[i, p] = c * vp + s * vq;
                        v[i, q] = -s * vp + c * vq;
                    }
                    for (int j = 0; j < n; j++)  // A <- J^T * A
                    {
                        double ap = a[p, j], aq = a[q, j];
                        a[p, j] = c * ap + s * aq;
                        a[q, j] = -s * ap + c * aq;
                    }
                }
        }
        var eigvals = new double[n];
        for (int i = 0; i < n; i++) eigvals[i] = a[i, i];
        return (eigvals, v);
    }
    public static double[] CmaEs(
        Func<double[], double> objectiveFn, int dim, double[]? initialMean = null,
        double sigma = 1.0, int lam = 20, int generations = 100, uint seed = 1)
    {
        var rng = new Rng(seed);
        var mean = initialMean ?? new double[dim];
        var cov = new double[dim, dim];
        for (int i = 0; i < dim; i++) cov[i, i] = 1.0;  // 共分散行列(初期値は等方的)
        int mu = lam / 2;
        var weights = new double[mu];
        double weightSum = 0.0;
        for (int i = 0; i < mu; i++)
            weightSum += weights[i] = Math.Log(mu + 0.5) - Math.Log(i + 1.0);
        for (int i = 0; i < mu; i++) weights[i] /= weightSum;  // 上位ほど大きい重み
        for (int gen = 0; gen < generations; gen++)
        {
            var (eigvals, eigvecs) = JacobiEigh(cov);
            // 固有ベクトル * sqrt(固有値) で、C^(1/2)に相当する変換を行う
            var candidates = new List<double[]>();
            for (int i = 0; i < lam; i++)
            {
                var z = new double[dim];
                for (int k = 0; k < dim; k++) z[k] = rng.Gaussian();
                var cand = (double[])mean.Clone();
                for (int d = 0; d < dim; d++)
                    for (int k = 0; k < dim; k++)
                        cand[d] += sigma * z[k] * eigvecs[d, k] *
                                   Math.Sqrt(Math.Max(eigvals[k], 1e-20));
                candidates.Add(cand);  // C^(1/2)で回転・伸縮させる
            }
            var scores = new double[lam];
            var order = new List<int>();
            for (int i = 0; i < lam; i++) { scores[i] = objectiveFn(candidates[i]); order.Add(i); }
            order.Sort((a, b) => scores[a].CompareTo(scores[b]));  // 最小化を仮定

            var newMean = new double[dim];
            for (int i = 0; i < mu; i++)
                for (int d = 0; d < dim; d++)
                    newMean[d] += weights[i] * candidates[order[i]][d];
            // 「成功した移動方向」に沿って共分散行列を伸ばす(簡略化したランクμ更新)
            for (int i = 0; i < dim; i++)
                for (int j = 0; j < dim; j++)
                {
                    double spread = 0.0;
                    for (int e = 0; e < mu; e++)
                    {
                        double di = (candidates[order[e]][i] - mean[i]) / sigma;
                        double dj = (candidates[order[e]][j] - mean[j]) / sigma;
                        spread += weights[e] * di * dj;
                    }
                    cov[i, j] = 0.8 * cov[i, j] + 0.2 * spread;
                }
            mean = newMean;  // 重み付き平均で次世代の中心を決める
        }
        return mean;
    }
}
```
