---
name: 勾配ブースティング(Gradient Boosting)
category: 機械学習
subcategory: 教師あり学習
complexity: O(T・n・d・log n)(Tは弱学習器の数、nはサンプル数、dは特徴数。決定木を弱学習器とする場合)
summary: 各段階で「これまでの予測の誤差(残差)」を新しい弱学習器で近似するように順に追加していく、勾配降下法の枠組みで損失関数を直接最小化するアンサンブル学習手法。
---

## 概要

[AdaBoost](/algorithms/adaboost)は「直前の弱学習器が間違えたサンプルの重みを上げる」という仕組みで逐次的にモデルを改善するブースティング手法だが、この考え方をより一般的な最適化の枠組みに拡張したのが勾配ブースティングである。1999年頃にジェローム・フリードマンによって定式化されたこの手法は、「モデルの予測を改善する」という問題を「損失関数の勾配を下る」という[勾配降下法](/algorithms/gradient-descent)の言葉で捉え直す——ただしパラメータ空間ではなく**関数空間**で勾配降下を行う。各段階で、現在のモデル全体の予測が正解からどれだけ、どの方向にずれているか(=損失関数の負の勾配、二乗誤差の場合は単純に「残差」)を計算し、その「ずれ」を予測するよう新しい弱学習器(多くの場合、浅い決定木)を学習して、既存のモデルに足し合わせる。この操作を繰り返すことで、モデル全体が損失関数を最小化する方向に段階的に近づいていく。XGBoost・LightGBM・CatBoostといった、実務の表形式データコンペで圧倒的な強さを誇る手法群はすべてこの勾配ブースティングの発展形である。

## 仕組み

1. 初期モデル`F_0(x)`を、単純な定数(例えば全訓練データの目的変数の平均)で初期化する
2. 各段階`m = 1, ..., M`について以下を繰り返す:
   a. 現在のモデル`F_{m-1}`の予測に対する損失関数`L`の**負の勾配**(疑似残差)`r_i = -∂L(y_i, F_{m-1}(x_i)) / ∂F_{m-1}(x_i)`を各サンプル`i`について計算する(二乗誤差損失`L = (1/2)(y-F)²`の場合、これは単純に`r_i = y_i - F_{m-1}(x_i)`、つまり「これまでの予測の残差」そのものになる)
   b. この疑似残差`r_i`を目的変数とみなし、新しい弱学習器(通常は深さの浅い決定木)`h_m(x)`を学習して残差のパターンを近似させる
   c. `h_m`を最適な係数(ステップサイズ)`γ_m`とともにモデルに追加する: `F_m(x) = F_{m-1}(x) + γ_m・h_m(x)`(`γ_m`は損失をさらに減らすよう1次元の最適化で求める)
3. `M`個の弱学習器を追加し終えたら、最終モデルは`F_M(x) = F_0(x) + Σ_{m=1}^{M} γ_m・h_m(x)`となる
4. 過学習を防ぐため、各弱学習器の寄与を割り引く学習率`η`(`F_m = F_{m-1} + η・γ_m・h_m`、`η < 1`)を導入するのが一般的(shrinkage)

## 特性・トレードオフ

- **計算量**: 決定木を弱学習器とする場合、1本の木の学習に`O(n・d・log n)`程度かかり、これを`T`回繰り返すため全体で`O(T・n・d・log n)`。[AdaBoost](/algorithms/adaboost)より1段階あたりの計算コストは高くなりがちだが、実装(XGBoost等)ではヒストグラムベースの高速な分割探索などで大幅に最適化されている
- **[AdaBoost](/algorithms/adaboost)との違い**: AdaBoostは「サンプルの重みを更新し、誤分類されたサンプルを次の弱学習器に重点的に学習させる」という手続き的な仕組みで改善を進めるのに対し、勾配ブースティングは「任意の微分可能な損失関数の負の勾配(残差)を直接フィットする」という最適化理論に基づく一般的な枠組みを持つ。この一般性により、回帰・分類・ランキングなど損失関数を差し替えるだけで多様なタスクに適用できる——AdaBoostは指数損失を使う勾配ブースティングの特殊ケースと見なすこともできる
- **過学習への感受性**: 弱学習器を追加し続けるほど訓練誤差は下がり続けるため、木の数`T`が多すぎる・学習率`η`が大きすぎる・個々の木が深すぎると訓練データに過剰適合しやすい。学習率を小さくして木の本数を増やす、木の深さを制限する、検証データでの性能が悪化し始めたら学習を打ち切る(early stopping)といった正則化が重要になる
- **[ランダムフォレスト](/algorithms/random-forest)との対比**: ランダムフォレストは独立に学習した木を並列に平均するバギング手法で、個々の木は深く育てて分散を下げるのに対し、勾配ブースティングは浅い木を逐次的に追加してバイアスを下げていく——並列化のしやすさではランダムフォレストが有利だが、慎重にチューニングされた勾配ブースティングはしばしばより高い予測精度を達成する
- **使いどころ**: Kaggleなどのデータ分析コンペでの表形式データに対する第一選択肢、与信スコアリング・需要予測・ランキング学習など実務の予測タスク全般、XGBoost・LightGBM・CatBoostという高度に最適化された実装群の理論的基盤

## 実装例

二乗誤差損失(残差=疑似残差)のもとで、非常に浅い回帰木(深さ1の決定株に近い単純な分割器)を弱学習器として使う勾配ブースティングを実装する。

```python
def _best_split(X: list[list[float]], residuals: list[float]) -> tuple[int, float, float, float]:
    """1特徴・1閾値で残差を最もよく分割する決定株を、二乗誤差最小化で探す。"""
    n, d = len(X), len(X[0])
    best = None  # (sse, feature, threshold, left_value, right_value)
    for f in range(d):
        thresholds = sorted(set(row[f] for row in X))
        for threshold in thresholds:
            left = [residuals[i] for i in range(n) if X[i][f] <= threshold]
            right = [residuals[i] for i in range(n) if X[i][f] > threshold]
            if not left or not right:
                continue
            left_val = sum(left) / len(left)
            right_val = sum(right) / len(right)
            sse = sum((v - left_val) ** 2 for v in left) + sum((v - right_val) ** 2 for v in right)
            if best is None or sse < best[0]:
                best = (sse, f, threshold, left_val, right_val)
    return best[1], best[2], best[3], best[4]


def _stump_predict(stump: tuple[int, float, float, float], x: list[float]) -> float:
    feature, threshold, left_val, right_val = stump
    return left_val if x[feature] <= threshold else right_val


def gradient_boosting_train(
    X: list[list[float]], y: list[float], n_estimators: int = 50, learning_rate: float = 0.1,
) -> tuple[float, list[tuple[int, float, float, float]]]:
    n = len(X)
    f0 = sum(y) / n  # 初期モデルは目的変数の平均
    predictions = [f0] * n
    stumps = []
    for _ in range(n_estimators):
        residuals = [y[i] - predictions[i] for i in range(n)]  # 二乗誤差損失の負の勾配=残差
        stump = _best_split(X, residuals)
        stumps.append(stump)
        for i in range(n):
            predictions[i] += learning_rate * _stump_predict(stump, X[i])
    return f0, stumps


def gradient_boosting_predict(
    f0: float, stumps: list[tuple[int, float, float, float]], x: list[float], learning_rate: float = 0.1,
) -> float:
    return f0 + sum(learning_rate * _stump_predict(stump, x) for stump in stumps)
```

```typescript
type Stump = { feature: number; threshold: number; leftVal: number; rightVal: number };

// 1特徴・1閾値で残差を最もよく分割する決定株を、二乗誤差最小化で探す
function bestSplit(X: number[][], residuals: number[]): Stump {
  const n = X.length;
  const d = X[0].length;
  let best: { sse: number; stump: Stump } | null = null;

  for (let f = 0; f < d; f++) {
    const thresholds = Array.from(new Set(X.map((row) => row[f]))).sort((a, b) => a - b);
    for (const threshold of thresholds) {
      const left: number[] = [];
      const right: number[] = [];
      for (let i = 0; i < n; i++) {
        (X[i][f] <= threshold ? left : right).push(residuals[i]);
      }
      if (left.length === 0 || right.length === 0) continue;
      const leftVal = left.reduce((a, b) => a + b, 0) / left.length;
      const rightVal = right.reduce((a, b) => a + b, 0) / right.length;
      const sse =
        left.reduce((s, v) => s + (v - leftVal) ** 2, 0) +
        right.reduce((s, v) => s + (v - rightVal) ** 2, 0);
      if (best === null || sse < best.sse) {
        best = { sse, stump: { feature: f, threshold, leftVal, rightVal } };
      }
    }
  }
  return best!.stump;
}

function stumpPredict(stump: Stump, x: number[]): number {
  return x[stump.feature] <= stump.threshold ? stump.leftVal : stump.rightVal;
}

function gradientBoostingTrain(
  X: number[][],
  y: number[],
  nEstimators = 50,
  learningRate = 0.1,
): { f0: number; stumps: Stump[] } {
  const n = X.length;
  const f0 = y.reduce((a, b) => a + b, 0) / n; // 初期モデルは目的変数の平均
  const predictions = new Array(n).fill(f0);
  const stumps: Stump[] = [];
  for (let t = 0; t < nEstimators; t++) {
    const residuals = y.map((yi, i) => yi - predictions[i]); // 二乗誤差損失の負の勾配=残差
    const stump = bestSplit(X, residuals);
    stumps.push(stump);
    for (let i = 0; i < n; i++) {
      predictions[i] += learningRate * stumpPredict(stump, X[i]);
    }
  }
  return { f0, stumps };
}

function gradientBoostingPredict(
  f0: number,
  stumps: Stump[],
  x: number[],
  learningRate = 0.1,
): number {
  return f0 + stumps.reduce((sum, stump) => sum + learningRate * stumpPredict(stump, x), 0);
}
```

```cpp
#include <algorithm>
#include <limits>
#include <utility>
#include <vector>

struct Stump {
    int feature;
    double threshold, leftValue, rightValue;
};

// 1特徴・1閾値で残差を最もよく分割する決定株を、二乗誤差最小化で探す
Stump bestSplit(const std::vector<std::vector<double>>& X,
                const std::vector<double>& residuals) {
    int n = (int)X.size(), d = (int)X[0].size();
    double bestSse = std::numeric_limits<double>::infinity();
    Stump best{0, 0.0, 0.0, 0.0};
    for (int f = 0; f < d; f++) {
        std::vector<double> thresholds;
        for (auto& row : X) thresholds.push_back(row[f]);
        std::sort(thresholds.begin(), thresholds.end());
        thresholds.erase(std::unique(thresholds.begin(), thresholds.end()), thresholds.end());
        for (double threshold : thresholds) {
            double leftSum = 0, rightSum = 0;
            int leftCount = 0, rightCount = 0;
            for (int i = 0; i < n; i++)
                if (X[i][f] <= threshold) { leftSum += residuals[i]; leftCount++; }
                else { rightSum += residuals[i]; rightCount++; }
            if (leftCount == 0 || rightCount == 0) continue;
            double leftVal = leftSum / leftCount, rightVal = rightSum / rightCount, sse = 0;
            for (int i = 0; i < n; i++) {
                double diff = residuals[i] - (X[i][f] <= threshold ? leftVal : rightVal);
                sse += diff * diff;
            }
            if (sse < bestSse) { bestSse = sse; best = {f, threshold, leftVal, rightVal}; }
        }
    }
    return best;
}

double stumpPredict(const Stump& stump, const std::vector<double>& x) {
    return x[stump.feature] <= stump.threshold ? stump.leftValue : stump.rightValue;
}

std::pair<double, std::vector<Stump>> gradientBoostingTrain(
    const std::vector<std::vector<double>>& X, const std::vector<double>& y,
    int nEstimators = 50, double learningRate = 0.1) {
    int n = (int)X.size();
    double f0 = 0;
    for (double v : y) f0 += v;
    f0 /= n;  // 初期モデルは目的変数の平均
    std::vector<double> predictions(n, f0);
    std::vector<Stump> stumps;
    for (int t = 0; t < nEstimators; t++) {
        std::vector<double> residuals(n);
        for (int i = 0; i < n; i++) residuals[i] = y[i] - predictions[i];  // 残差
        Stump stump = bestSplit(X, residuals);
        stumps.push_back(stump);
        for (int i = 0; i < n; i++) predictions[i] += learningRate * stumpPredict(stump, X[i]);
    }
    return {f0, stumps};
}

double gradientBoostingPredict(double f0, const std::vector<Stump>& stumps,
                               const std::vector<double>& x, double learningRate = 0.1) {
    double sum = f0;
    for (auto& stump : stumps) sum += learningRate * stumpPredict(stump, x);
    return sum;
}
```

```rust
#[derive(Clone, Copy)]
struct Stump {
    feature: usize,
    threshold: f64,
    left_value: f64,
    right_value: f64,
}

// 1特徴・1閾値で残差を最もよく分割する決定株を、二乗誤差最小化で探す
fn best_split(x: &[Vec<f64>], residuals: &[f64]) -> Stump {
    let (n, d) = (x.len(), x[0].len());
    let mut best_sse = f64::INFINITY;
    let mut best = Stump { feature: 0, threshold: 0.0, left_value: 0.0, right_value: 0.0 };
    for f in 0..d {
        let mut thresholds: Vec<f64> = x.iter().map(|row| row[f]).collect();
        thresholds.sort_by(|a, b| a.partial_cmp(b).unwrap());
        thresholds.dedup();
        for threshold in thresholds {
            let (mut left_sum, mut right_sum) = (0.0, 0.0);
            let (mut left_count, mut right_count) = (0usize, 0usize);
            for i in 0..n {
                if x[i][f] <= threshold { left_sum += residuals[i]; left_count += 1; }
                else { right_sum += residuals[i]; right_count += 1; }
            }
            if left_count == 0 || right_count == 0 { continue; }
            let left_val = left_sum / left_count as f64;
            let right_val = right_sum / right_count as f64;
            let mut sse = 0.0;
            for i in 0..n {
                let diff = residuals[i] - if x[i][f] <= threshold { left_val } else { right_val };
                sse += diff * diff;
            }
            if sse < best_sse {
                best_sse = sse;
                best = Stump { feature: f, threshold, left_value: left_val, right_value: right_val };
            }
        }
    }
    best
}

fn stump_predict(stump: &Stump, x: &[f64]) -> f64 {
    if x[stump.feature] <= stump.threshold { stump.left_value } else { stump.right_value }
}

fn gradient_boosting_train(
    x: &[Vec<f64>], y: &[f64], n_estimators: usize, learning_rate: f64,
) -> (f64, Vec<Stump>) {
    let n = x.len();
    let f0 = y.iter().sum::<f64>() / n as f64; // 初期モデルは目的変数の平均
    let mut predictions = vec![f0; n];
    let mut stumps = Vec::new();
    for _ in 0..n_estimators {
        // 二乗誤差損失の負の勾配=残差
        let residuals: Vec<f64> = (0..n).map(|i| y[i] - predictions[i]).collect();
        let stump = best_split(x, &residuals);
        stumps.push(stump);
        for i in 0..n { predictions[i] += learning_rate * stump_predict(&stump, &x[i]); }
    }
    (f0, stumps)
}

fn gradient_boosting_predict(f0: f64, stumps: &[Stump], x: &[f64], learning_rate: f64) -> f64 {
    f0 + stumps.iter().map(|s| learning_rate * stump_predict(s, x)).sum::<f64>()
}
```

```csharp
using System.Collections.Generic;

static class GradientBoosting
{
    public struct Stump
    {
        public int Feature;
        public double Threshold, LeftValue, RightValue;
    }

    // 1特徴・1閾値で残差を最もよく分割する決定株を、二乗誤差最小化で探す
    static Stump BestSplit(List<List<double>> X, List<double> residuals)
    {
        int n = X.Count, d = X[0].Count;
        double bestSse = double.PositiveInfinity;
        var best = new Stump();
        for (int f = 0; f < d; f++)
        {
            var thresholds = new SortedSet<double>();
            foreach (var row in X) thresholds.Add(row[f]);
            foreach (double threshold in thresholds)
            {
                double leftSum = 0, rightSum = 0;
                int leftCount = 0, rightCount = 0;
                for (int i = 0; i < n; i++)
                    if (X[i][f] <= threshold) { leftSum += residuals[i]; leftCount++; }
                    else { rightSum += residuals[i]; rightCount++; }
                if (leftCount == 0 || rightCount == 0) continue;
                double leftVal = leftSum / leftCount, rightVal = rightSum / rightCount, sse = 0;
                for (int i = 0; i < n; i++)
                {
                    double diff = residuals[i] - (X[i][f] <= threshold ? leftVal : rightVal);
                    sse += diff * diff;
                }
                if (sse < bestSse)
                {
                    bestSse = sse;
                    best = new Stump { Feature = f, Threshold = threshold, LeftValue = leftVal, RightValue = rightVal };
                }
            }
        }
        return best;
    }

    static double StumpPredict(Stump stump, List<double> x) =>
        x[stump.Feature] <= stump.Threshold ? stump.LeftValue : stump.RightValue;

    public static (double, List<Stump>) Train(
        List<List<double>> X, List<double> y, int nEstimators = 50, double learningRate = 0.1)
    {
        int n = X.Count;
        double f0 = 0;
        foreach (double v in y) f0 += v;
        f0 /= n; // 初期モデルは目的変数の平均
        var predictions = new double[n];
        for (int i = 0; i < n; i++) predictions[i] = f0;
        var stumps = new List<Stump>();
        for (int t = 0; t < nEstimators; t++)
        {
            var residuals = new List<double>();
            for (int i = 0; i < n; i++) residuals.Add(y[i] - predictions[i]); // 残差
            var stump = BestSplit(X, residuals);
            stumps.Add(stump);
            for (int i = 0; i < n; i++) predictions[i] += learningRate * StumpPredict(stump, X[i]);
        }
        return (f0, stumps);
    }

    public static double Predict(
        double f0, List<Stump> stumps, List<double> x, double learningRate = 0.1)
    {
        double sum = f0;
        foreach (var stump in stumps) sum += learningRate * StumpPredict(stump, x);
        return sum;
    }
}
```
