---
name: Levenberg-Marquardt法
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: 1反復 O(np² + p³)(データn点・パラメータp個)
summary: 非線形最小二乗問題で、減衰パラメータλによりGauss-Newton法の大きい歩幅と勾配降下寄りの小さい歩幅を切り替え、悪化したらλを上げてやり直すことで安定に当てはめるアルゴリズム。
---

## 概要

曲線当てはめのような非線形[最小二乗法](/algorithms/least-squares)では、残差を線形化して解くGauss-Newton法が速いが、初期値が悪いと歩幅が大きすぎて発散することがある。Levenberg-Marquardt法は正規方程式に減衰項 λI を足して (JᵀJ + λI)δ = −Jᵀr とし、λ の大きさで歩幅の性質を変える。λ が小さいとGauss-Newton法に近く大きく進み、λ が大きいと勾配降下に近い小さい歩幅になる。試行が悪化したら λ を上げて解き直し、改善したら λ を下げて加速する、という適応により、初期値への感度を下げながら速い収束も狙える。

## 仕組み

1. パラメータ θ、減衰 λ(初期値は例えば0.001〜1)を用意し、残差 r_i = モデル(x_i; θ) − y_i とヤコビ行列 J(残差のパラメータ微分)を計算する
2. 正規方程式 (JᵀJ + λI)δ = −Jᵀr を解いて候補 θ + δ を作る。対角成分に λ の代わりに λ・diag(JᵀJ) を使う形も一般的である
3. 候補で残差二乗和が下がれば受理し、λ を下げる(例えば1/3)。下がらなければ棄却し、λ を上げて(例えば5倍)同じ反復を解き直す
4. 残差二乗和の減少が十分小さくなるか、反復上限に達するまで繰り返す

## 特性・トレードオフ

- **安定性と速度の両立**: 遠い初期値からは勾配降下寄りに慎重に進み、解の近くではGauss-Newton寄りに速く収束する
- **最小二乗専用**: 残差の二乗和という形の問題に限られる。一般の目的関数には使えない
- **使いどころ**: 指数・ガウス関数などの曲線当てはめ、カメラ校正、バンドル調整など、非線形最小二乗の定番である

## 使うときの注意

- λ の上げ下げの倍率や初期値の選び方で挙動が変わる。パラメータのスケールが大きく異なる場合は diag(JᵀJ) によるスケーリングが重要になる
- 局所解に陥る可能性は残るため、初期値の良し悪しが結果を左右する

## 実装例

```python
import math

def fit_exp(xs, ys, initial=(0.5, 0.3), iterations=50, lam=0.5):
    # モデル y = a * exp(b * x) を当てはめる
    a, b = initial
    def cost(a, b):
        return sum((a * math.exp(b * x) - y) ** 2 for x, y in zip(xs, ys))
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
        while True:
            m00, m01 = jtj[0][0] + lam, jtj[0][1]
            m10, m11 = jtj[1][0], jtj[1][1] + lam
            det = m00 * m11 - m01 * m10
            da = (-jtr[0] * m11 + jtr[1] * m01) / det
            db = (-m00 * jtr[1] + m10 * jtr[0]) / det
            if cost(a + da, b + db) < cost(a, b):
                a, b = a + da, b + db
                lam = max(lam / 3, 1e-12)  # 改善したら減衰を弱める
                break
            lam *= 5  # 悪化したら減衰を強めて解き直す
            if lam > 1e12:
                return a, b
    return a, b
```

```typescript
function fitExp(
  xs: number[], ys: number[], initial: [number, number] = [0.5, 0.3],
  iterations = 50, lam = 0.5,
): [number, number] {
  // モデル y = a * exp(b * x) を当てはめる
  let [a, b] = initial;
  const cost = (aa: number, bb: number) =>
    xs.reduce((s, x, i) => s + (aa * Math.exp(bb * x) - ys[i]) ** 2, 0);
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
    for (;;) {
      const m00 = jtj[0][0] + lam, m01 = jtj[0][1];
      const m10 = jtj[1][0], m11 = jtj[1][1] + lam;
      const det = m00 * m11 - m01 * m10;
      const da = (-jtr[0] * m11 + jtr[1] * m01) / det;
      const db = (-m00 * jtr[1] + m10 * jtr[0]) / det;
      if (cost(a + da, b + db) < cost(a, b)) {
        a += da; b += db;
        lam = Math.max(lam / 3, 1e-12); // 改善したら減衰を弱める
        break;
      }
      lam *= 5; // 悪化したら減衰を強めて解き直す
      if (lam > 1e12) return [a, b];
    }
  }
  return [a, b];
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <utility>
#include <vector>

std::pair<double, double> fitExp(
    const std::vector<double>& xs, const std::vector<double>& ys,
    std::pair<double, double> initial = {0.5, 0.3},
    int iterations = 50, double lam = 0.5) {
    // モデル y = a * exp(b * x) を当てはめる
    double a = initial.first, b = initial.second;
    auto cost = [&](double aa, double bb) {
        double s = 0;
        for (size_t i = 0; i < xs.size(); i++) {
            double r = aa * std::exp(bb * xs[i]) - ys[i];
            s += r * r;
        }
        return s;
    };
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
        while (true) {
            double m00 = jtj[0][0] + lam, m01 = jtj[0][1];
            double m10 = jtj[1][0], m11 = jtj[1][1] + lam;
            double det = m00 * m11 - m01 * m10;
            double da = (-jtr[0] * m11 + jtr[1] * m01) / det;
            double db = (-m00 * jtr[1] + m10 * jtr[0]) / det;
            if (cost(a + da, b + db) < cost(a, b)) {
                a += da; b += db;
                lam = std::max(lam / 3, 1e-12);  // 改善したら減衰を弱める
                break;
            }
            lam *= 5;  // 悪化したら減衰を強めて解き直す
            if (lam > 1e12) return {a, b};
        }
    }
    return {a, b};
}
```

```rust
fn fit_exp(
    xs: &[f64], ys: &[f64], initial: (f64, f64), iterations: i32, mut lam: f64,
) -> (f64, f64) {
    // モデル y = a * exp(b * x) を当てはめる
    let (mut a, mut b) = initial;
    let cost = |aa: f64, bb: f64| -> f64 {
        xs.iter().zip(ys).map(|(x, y)| (aa * (bb * x).exp() - y).powi(2)).sum()
    };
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
        loop {
            let (m00, m01) = (jtj[0][0] + lam, jtj[0][1]);
            let (m10, m11) = (jtj[1][0], jtj[1][1] + lam);
            let det = m00 * m11 - m01 * m10;
            let da = (-jtr[0] * m11 + jtr[1] * m01) / det;
            let db = (-m00 * jtr[1] + m10 * jtr[0]) / det;
            if cost(a + da, b + db) < cost(a, b) {
                a += da; b += db;
                lam = (lam / 3.0).max(1e-12); // 改善したら減衰を弱める
                break;
            }
            lam *= 5.0; // 悪化したら減衰を強めて解き直す
            if lam > 1e12 { return (a, b); }
        }
    }
    (a, b)
}
```

```csharp
static (double A, double B) FitExp(
    double[] xs, double[] ys, (double A, double B)? initial = null,
    int iterations = 50, double lam = 0.5)
{
    // モデル y = a * exp(b * x) を当てはめる
    double a = initial?.A ?? 0.5;
    double b = initial?.B ?? 0.3;
    double Cost(double aa, double bb) =>
        xs.Select((x, i) => Math.Pow(aa * Math.Exp(bb * x) - ys[i], 2)).Sum();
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
        while (true)
        {
            double m00 = jtj[0, 0] + lam, m01 = jtj[0, 1];
            double m10 = jtj[1, 0], m11 = jtj[1, 1] + lam;
            double det = m00 * m11 - m01 * m10;
            double da = (-jtr[0] * m11 + jtr[1] * m01) / det;
            double db = (-m00 * jtr[1] + m10 * jtr[0]) / det;
            if (Cost(a + da, b + db) < Cost(a, b))
            {
                a += da; b += db;
                lam = Math.Max(lam / 3, 1e-12); // 改善したら減衰を弱める
                break;
            }
            lam *= 5; // 悪化したら減衰を強めて解き直す
            if (lam > 1e12) return (a, b);
        }
    }
    return (a, b);
}
```
