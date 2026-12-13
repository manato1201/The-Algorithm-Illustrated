---
name: Gauss-Newton法
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: 1反復 O(np² + p³)(データn点・パラメータp個)
summary: 非線形最小二乗問題で残差を現在のパラメータの周りで線形化し、正規方程式JᵀJδ=−Jᵀrを解いて更新する、残差が小さい問題で高速に収束する当てはめアルゴリズム。
---

## 概要

非線形モデルの当てはめでは、残差二乗和のヘッセ行列を正確に計算するのは面倒だが、残差が小さい問題ではヘッセ行列の主要項がヤコビ行列から作れる JᵀJ でよく近似できる。Gauss-Newton法はこの近似を使い、残差を線形化した[最小二乗法](/algorithms/least-squares)の正規方程式 JᵀJδ = −Jᵀr を毎反復解いてパラメータを更新する。ニュートン法の二次収束に近い速さが得られる一方、歩幅の調整機構が無いため、初期値が悪い場合や残差が大きい場合には発散することがあり、その対策として減衰を入れたLevenberg-Marquardt法がよく使われる。

## 仕組み

1. パラメータ θ の初期値を置き、残差 r_i = モデル(x_i; θ) − y_i とヤコビ行列 J(各残差のパラメータ微分)を計算する
2. 残差を r(θ + δ) ≈ r + Jδ と線形化し、‖r + Jδ‖² を最小化する δ を正規方程式 JᵀJδ = −Jᵀr で求める
3. θ ← θ + δ と更新する。歩幅の調整は行わない
4. 残差二乗和の変化が小さくなるまで繰り返す

## 特性・トレードオフ

- **速い収束**: 解の近くで残差が小さい場合、数反復でほぼ収束する。1反復のコストはヤコビ行列の組み立てと p×p の連立方程式である
- **発散の危険**: 線形化が成り立たない遠い初期値では、更新が行き過ぎて残差が増えることがある。直線探索や減衰(Levenberg-Marquardt法)と組み合わせるのが安全である
- **使いどころ**: 曲線当てはめ、測位、ロボットの姿勢推定など、残差の形で書ける非線形推定全般

## 使うときの注意

- JᵀJ が特異に近い(パラメータが識別できない)場合は解が不安定になる。減衰項や正則化が必要になる
- 外れ値があると二乗和が支配されるため、ロバスト損失への置き換えを検討すること

## 実装例

```python
import math

def fit_exp(xs, ys, initial=(0.5, 0.3), iterations=20):
    # モデル y = a * exp(b * x) を当てはめる
    a, b = initial
    for _ in range(iterations):
        # ヤコビ行列から J^T J と J^T r を組み立てる
        jtj = [[0.0, 0.0], [0.0, 0.0]]
        jtr = [0.0, 0.0]
        for x, y in zip(xs, ys):
            e = math.exp(b * x)
            j = [e, a * x * e]
            r = a * e - y
            for i in range(2):
                jtr[i] += j[i] * r
                for k in range(2):
                    jtj[i][k] += j[i] * j[k]
        # 正規方程式 J^T J delta = -J^T r を解く(歩幅調整なし)
        det = jtj[0][0] * jtj[1][1] - jtj[0][1] * jtj[1][0]
        da = (-jtr[0] * jtj[1][1] + jtr[1] * jtj[0][1]) / det
        db = (-jtj[0][0] * jtr[1] + jtj[1][0] * jtr[0]) / det
        a, b = a + da, b + db
        if abs(da) < 1e-12 and abs(db) < 1e-12:
            break
    return a, b
```

```typescript
function fitExp(
  xs: number[], ys: number[], initial: [number, number] = [0.5, 0.3],
  iterations = 20,
): [number, number] {
  // モデル y = a * exp(b * x) を当てはめる
  let [a, b] = initial;
  for (let it = 0; it < iterations; it++) {
    // ヤコビ行列から J^T J と J^T r を組み立てる
    const jtj = [[0, 0], [0, 0]];
    const jtr = [0, 0];
    xs.forEach((x, idx) => {
      const e = Math.exp(b * x);
      const j = [e, a * x * e];
      const r = a * e - ys[idx];
      for (let i = 0; i < 2; i++) {
        jtr[i] += j[i] * r;
        for (let k = 0; k < 2; k++) jtj[i][k] += j[i] * j[k];
      }
    });
    // 正規方程式 J^T J delta = -J^T r を解く(歩幅調整なし)
    const det = jtj[0][0] * jtj[1][1] - jtj[0][1] * jtj[1][0];
    const da = (-jtr[0] * jtj[1][1] + jtr[1] * jtj[0][1]) / det;
    const db = (-jtj[0][0] * jtr[1] + jtj[1][0] * jtr[0]) / det;
    a += da; b += db;
    if (Math.abs(da) < 1e-12 && Math.abs(db) < 1e-12) break;
  }
  return [a, b];
}
```

```cpp
#include <cmath>
#include <utility>
#include <vector>

std::pair<double, double> fitExp(
    const std::vector<double>& xs, const std::vector<double>& ys,
    std::pair<double, double> initial = {0.5, 0.3}, int iterations = 20) {
    // モデル y = a * exp(b * x) を当てはめる
    double a = initial.first, b = initial.second;
    for (int it = 0; it < iterations; it++) {
        double jtj[2][2] = {{0, 0}, {0, 0}};
        double jtr[2] = {0, 0};
        for (size_t idx = 0; idx < xs.size(); idx++) {
            double e = std::exp(b * xs[idx]);
            double j[2] = {e, a * xs[idx] * e};
            double r = a * e - ys[idx];
            for (int i = 0; i < 2; i++) {
                jtr[i] += j[i] * r;
                for (int k = 0; k < 2; k++) jtj[i][k] += j[i] * j[k];
            }
        }
        // 正規方程式 J^T J delta = -J^T r を解く(歩幅調整なし)
        double det = jtj[0][0] * jtj[1][1] - jtj[0][1] * jtj[1][0];
        double da = (-jtr[0] * jtj[1][1] + jtr[1] * jtj[0][1]) / det;
        double db = (-jtj[0][0] * jtr[1] + jtj[1][0] * jtr[0]) / det;
        a += da; b += db;
        if (std::abs(da) < 1e-12 && std::abs(db) < 1e-12) break;
    }
    return {a, b};
}
```

```rust
fn fit_exp(xs: &[f64], ys: &[f64], initial: (f64, f64), iterations: i32) -> (f64, f64) {
    // モデル y = a * exp(b * x) を当てはめる
    let (mut a, mut b) = initial;
    for _ in 0..iterations {
        let mut jtj = [[0.0; 2]; 2];
        let mut jtr = [0.0; 2];
        for (idx, x) in xs.iter().enumerate() {
            let e = (b * x).exp();
            let j = [e, a * x * e];
            let r = a * e - ys[idx];
            for i in 0..2 {
                jtr[i] += j[i] * r;
                for k in 0..2 { jtj[i][k] += j[i] * j[k]; }
            }
        }
        // 正規方程式 J^T J delta = -J^T r を解く(歩幅調整なし)
        let det = jtj[0][0] * jtj[1][1] - jtj[0][1] * jtj[1][0];
        let da = (-jtr[0] * jtj[1][1] + jtr[1] * jtj[0][1]) / det;
        let db = (-jtj[0][0] * jtr[1] + jtj[1][0] * jtr[0]) / det;
        a += da; b += db;
        if da.abs() < 1e-12 && db.abs() < 1e-12 { break; }
    }
    (a, b)
}
```

```csharp
static (double A, double B) FitExp(
    double[] xs, double[] ys, (double A, double B)? initial = null,
    int iterations = 20)
{
    // モデル y = a * exp(b * x) を当てはめる
    double a = initial?.A ?? 0.5;
    double b = initial?.B ?? 0.3;
    for (int it = 0; it < iterations; it++)
    {
        var jtj = new double[2, 2];
        var jtr = new double[2];
        for (int idx = 0; idx < xs.Length; idx++)
        {
            double e = Math.Exp(b * xs[idx]);
            double[] j = { e, a * xs[idx] * e };
            double r = a * e - ys[idx];
            for (int i = 0; i < 2; i++)
            {
                jtr[i] += j[i] * r;
                for (int k = 0; k < 2; k++) jtj[i, k] += j[i] * j[k];
            }
        }
        // 正規方程式 J^T J delta = -J^T r を解く(歩幅調整なし)
        double det = jtj[0, 0] * jtj[1, 1] - jtj[0, 1] * jtj[1, 0];
        double da = (-jtr[0] * jtj[1, 1] + jtr[1] * jtj[0, 1]) / det;
        double db = (-jtj[0, 0] * jtr[1] + jtj[1, 0] * jtr[0]) / det;
        a += da; b += db;
        if (Math.Abs(da) < 1e-12 && Math.Abs(db) < 1e-12) break;
    }
    return (a, b);
}
```
