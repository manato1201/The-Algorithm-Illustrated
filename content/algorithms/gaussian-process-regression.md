---
name: ガウス過程回帰
category: 機械学習
subcategory: 教師あり学習
complexity: 学習 O(n³)、予測は1点あたり O(n²)(分散まで求める場合)
summary: 関数そのものにガウス過程の事前分布を置き、観測で条件付けた事後分布として予測平均と不確かさσ(x)を場所ごとに返す、ベイズ最適化の土台にもなる回帰手法。
---

## 概要

通常の回帰は予測値を1つ返すだけだが、観測が少ない領域ではその予測がどれだけ当てになるかも知りたい。ガウス過程回帰は、未知関数 f の任意の有限個の値が多変量正規分布に従うという事前分布を置き、カーネル関数で「近い入力では関数の値も近い」という滑らかさを表す。観測データで条件付けると、任意の入力 x における事後分布が正規分布として得られ、平均 μ(x) が予測値、標準偏差 σ(x) が不確かさになる。この不確かさが使えるため、[ベイズ最適化](/algorithms/bayesian-optimization)のサロゲートモデルとして広く使われている。

## 仕組み

1. カーネル(例えばRBFカーネル k(x,x') = exp(−(x−x')²/(2l²)))と観測ノイズの大きさを決める
2. 訓練入力同士のカーネル行列 K にノイズ分散を対角に加え、連立方程式 (K + σ_n²I)α = y を解く
3. テスト入力 x について、事後平均 μ(x) = k(x, X)ᵀα を計算する
4. 事後分散 σ²(x) = k(x,x) − k(x,X)ᵀ(K + σ_n²I)⁻¹k(x,X) を計算する。観測点の近くでは小さく、離れると事前の大きさに戻る
5. カーネルの長さスケールなどのハイパーパラメータは、周辺尤度の最大化などで調整する

## 特性・トレードオフ

- **不確かさの定量化**: 予測値と一緒に σ(x) が得られるため、探索と活用の判断や、予測区間の提示ができる
- **計算コスト**: 訓練データ n 点に対して O(n³) の行列演算が要り、n が数万を超えると近似手法が必要になる
- **使いどころ**: 評価コストの高い関数の最適化、少量データでの回帰、時系列の補間など

## 使うときの注意

- カーネルの選び方とハイパーパラメータで結果が大きく変わる。長さスケールが小さすぎると観測点の間が事前に戻り、大きすぎると滑らかすぎる予測になる
- 入力の次元が高い場合、距離の意味が薄れて性能が落ちやすい

## 実装例

事前平均は0とする。実装例はテスト点ごとに連立方程式を解き直す直接法で、分散の計算は1点あたり O(n³) かかる。計算量欄の O(n²) は、学習時に行列分解を済ませて再利用する場合の値である。

```python
import math

def solve_linear(a, b):
    n = len(b)
    m = [row[:] + [b[i]] for i, row in enumerate(a)]
    for col in range(n):
        piv = max(range(col, n), key=lambda r: abs(m[r][col]))
        m[col], m[piv] = m[piv], m[col]
        for r in range(col + 1, n):
            factor = m[r][col] / m[col][col]
            for c in range(col, n + 1):
                m[r][c] -= factor * m[col][c]
    x = [0.0] * n
    for r in range(n - 1, -1, -1):
        x[r] = (m[r][n] - sum(m[r][c] * x[c] for c in range(r + 1, n))) / m[r][r]
    return x

def gp_predict(train_x, train_y, test_x, length=1.0, noise=0.05):
    # RBFカーネルのガウス過程回帰。事後平均と標準偏差を返す
    def kernel(a, b):
        return math.exp(-((a - b) ** 2) / (2 * length ** 2))
    n = len(train_x)
    k_mat = [[kernel(train_x[i], train_x[j]) + (noise ** 2 if i == j else 0.0)
              for j in range(n)] for i in range(n)]
    alpha = solve_linear(k_mat, list(train_y))
    mu, sigma = [], []
    for x in test_x:
        k_star = [kernel(x, xi) for xi in train_x]
        mu.append(sum(k * a for k, a in zip(k_star, alpha)))
        solved = solve_linear(k_mat, k_star)
        variance = 1.0 - sum(k * s for k, s in zip(k_star, solved))
        sigma.append(math.sqrt(max(variance, 0.0)))
    return mu, sigma
```

```typescript
function solveLinear(a: number[][], b: number[]): number[] {
  const n = b.length;
  const m = a.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(m[r][col]) > Math.abs(m[piv][col])) piv = r;
    [m[col], m[piv]] = [m[piv], m[col]];
    for (let r = col + 1; r < n; r++) {
      const factor = m[r][col] / m[col][col];
      for (let c = col; c <= n; c++) m[r][c] -= factor * m[col][c];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = m[r][n];
    for (let c = r + 1; c < n; c++) s -= m[r][c] * x[c];
    x[r] = s / m[r][r];
  }
  return x;
}

function gpPredict(
  trainX: number[], trainY: number[], testX: number[],
  length = 1.0, noise = 0.05,
): { mu: number[]; sigma: number[] } {
  // RBFカーネルのガウス過程回帰。事後平均と標準偏差を返す
  const kernel = (a: number, b: number) =>
    Math.exp(-((a - b) ** 2) / (2 * length ** 2));
  const n = trainX.length;
  const kMat = trainX.map((xi, i) =>
    trainX.map((xj, j) => kernel(xi, xj) + (i === j ? noise ** 2 : 0)));
  const alpha = solveLinear(kMat, [...trainY]);
  const mu: number[] = [], sigma: number[] = [];
  for (const x of testX) {
    const kStar = trainX.map((xi) => kernel(x, xi));
    mu.push(kStar.reduce((s, k, i) => s + k * alpha[i], 0));
    const solved = solveLinear(kMat, kStar);
    const variance = 1 - kStar.reduce((s, k, i) => s + k * solved[i], 0);
    sigma.push(Math.sqrt(Math.max(variance, 0)));
  }
  return { mu, sigma };
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <utility>
#include <vector>

static std::vector<double> solveLinear(
    std::vector<std::vector<double>> m, std::vector<double> b) {
    int n = (int)b.size();
    for (int i = 0; i < n; i++) m[i].push_back(b[i]);
    for (int col = 0; col < n; col++) {
        int piv = col;
        for (int r = col + 1; r < n; r++)
            if (std::abs(m[r][col]) > std::abs(m[piv][col])) piv = r;
        std::swap(m[col], m[piv]);
        for (int r = col + 1; r < n; r++) {
            double factor = m[r][col] / m[col][col];
            for (int c = col; c <= n; c++) m[r][c] -= factor * m[col][c];
        }
    }
    std::vector<double> x(n, 0.0);
    for (int r = n - 1; r >= 0; r--) {
        double s = m[r][n];
        for (int c = r + 1; c < n; c++) s -= m[r][c] * x[c];
        x[r] = s / m[r][r];
    }
    return x;
}

std::pair<std::vector<double>, std::vector<double>> gpPredict(
    const std::vector<double>& trainX, const std::vector<double>& trainY,
    const std::vector<double>& testX, double length = 1.0, double noise = 0.05) {
    // RBFカーネルのガウス過程回帰。事後平均と標準偏差を返す
    auto kernel = [&](double a, double b) {
        return std::exp(-(a - b) * (a - b) / (2 * length * length));
    };
    int n = (int)trainX.size();
    std::vector<std::vector<double>> kMat(n, std::vector<double>(n));
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            kMat[i][j] = kernel(trainX[i], trainX[j]) + (i == j ? noise * noise : 0.0);
    std::vector<double> alpha = solveLinear(kMat, trainY);
    std::vector<double> mu, sigma;
    for (double x : testX) {
        std::vector<double> kStar(n);
        for (int i = 0; i < n; i++) kStar[i] = kernel(x, trainX[i]);
        double mean = 0;
        for (int i = 0; i < n; i++) mean += kStar[i] * alpha[i];
        mu.push_back(mean);
        std::vector<double> solved = solveLinear(kMat, kStar);
        double variance = 1.0;
        for (int i = 0; i < n; i++) variance -= kStar[i] * solved[i];
        sigma.push_back(std::sqrt(std::max(variance, 0.0)));
    }
    return {mu, sigma};
}
```

```rust
fn solve_linear(a: &[Vec<f64>], b: &[f64]) -> Vec<f64> {
    let n = b.len();
    let mut m: Vec<Vec<f64>> = a.iter().zip(b)
        .map(|(row, bi)| { let mut r = row.clone(); r.push(*bi); r }).collect();
    for col in 0..n {
        let piv = (col..n).max_by(|&r1, &r2| {
            m[r1][col].abs().partial_cmp(&m[r2][col].abs()).unwrap()
        }).unwrap();
        m.swap(col, piv);
        for r in col + 1..n {
            let factor = m[r][col] / m[col][col];
            for c in col..=n { m[r][c] -= factor * m[col][c]; }
        }
    }
    let mut x = vec![0.0; n];
    for r in (0..n).rev() {
        let mut s = m[r][n];
        for c in r + 1..n { s -= m[r][c] * x[c]; }
        x[r] = s / m[r][r];
    }
    x
}

fn gp_predict(
    train_x: &[f64], train_y: &[f64], test_x: &[f64],
    length: f64, noise: f64,
) -> (Vec<f64>, Vec<f64>) {
    // RBFカーネルのガウス過程回帰。事後平均と標準偏差を返す
    let kernel = |a: f64, b: f64| (-(a - b).powi(2) / (2.0 * length * length)).exp();
    let n = train_x.len();
    let k_mat: Vec<Vec<f64>> = (0..n).map(|i| {
        (0..n).map(|j| kernel(train_x[i], train_x[j])
            + if i == j { noise * noise } else { 0.0 }).collect()
    }).collect();
    let alpha = solve_linear(&k_mat, train_y);
    let mut mu = Vec::new();
    let mut sigma = Vec::new();
    for &x in test_x {
        let k_star: Vec<f64> = train_x.iter().map(|&xi| kernel(x, xi)).collect();
        mu.push(k_star.iter().zip(&alpha).map(|(k, a)| k * a).sum());
        let solved = solve_linear(&k_mat, &k_star);
        let variance = 1.0 - k_star.iter().zip(&solved).map(|(k, s)| k * s).sum::<f64>();
        sigma.push(variance.max(0.0).sqrt());
    }
    (mu, sigma)
}
```

```csharp
static double[] SolveLinear(double[,] a, double[] b)
{
    int n = b.Length;
    var m = new double[n, n + 1];
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < n; j++) m[i, j] = a[i, j];
        m[i, n] = b[i];
    }
    for (int col = 0; col < n; col++)
    {
        int piv = col;
        for (int r = col + 1; r < n; r++)
            if (Math.Abs(m[r, col]) > Math.Abs(m[piv, col])) piv = r;
        for (int c = 0; c <= n; c++) (m[col, c], m[piv, c]) = (m[piv, c], m[col, c]);
        for (int r = col + 1; r < n; r++)
        {
            double factor = m[r, col] / m[col, col];
            for (int c = col; c <= n; c++) m[r, c] -= factor * m[col, c];
        }
    }
    var x = new double[n];
    for (int r = n - 1; r >= 0; r--)
    {
        double s = m[r, n];
        for (int c = r + 1; c < n; c++) s -= m[r, c] * x[c];
        x[r] = s / m[r, r];
    }
    return x;
}

static (double[] Mu, double[] Sigma) GpPredict(
    double[] trainX, double[] trainY, double[] testX,
    double length = 1.0, double noise = 0.05)
{
    // RBFカーネルのガウス過程回帰。事後平均と標準偏差を返す
    double Kernel(double a, double b) =>
        Math.Exp(-Math.Pow(a - b, 2) / (2 * length * length));
    int n = trainX.Length;
    var kMat = new double[n, n];
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            kMat[i, j] = Kernel(trainX[i], trainX[j]) + (i == j ? noise * noise : 0.0);
    var alpha = SolveLinear(kMat, trainY);
    var mu = new List<double>();
    var sigma = new List<double>();
    foreach (double x in testX)
    {
        var kStar = trainX.Select(xi => Kernel(x, xi)).ToArray();
        mu.Add(kStar.Zip(alpha, (k, a) => k * a).Sum());
        var solved = SolveLinear(kMat, kStar);
        double variance = 1.0 - kStar.Zip(solved, (k, s) => k * s).Sum();
        sigma.Add(Math.Sqrt(Math.Max(variance, 0.0)));
    }
    return (mu.ToArray(), sigma.ToArray());
}
```
