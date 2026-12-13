---
name: BFGS法(準ニュートン法)
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: 1反復 O(n²)(勾配の評価 + 行列の更新)、メモリ O(n²)
summary: ヘッセ行列(2階微分)を計算せず、勾配の変化から逆ヘッセ行列の近似を更新しながらニュートン法に似た方向へ進む、連続最適化の定番手法。
---

## 概要

滑らかな関数を最小化するとき、[最急降下法](/algorithms/gradient-descent)は勾配だけで進むため、谷が細長いと左右にジグザグして遅い。[ニュートン法](/algorithms/multivariate-newton-method)はヘッセ行列(2階微分)を使って谷の形を考慮した方向に進むので速く収束するが、n 変数ならヘッセ行列が n×n で、その計算と逆行列(または連立方程式の求解 O(n³))が高価で、そもそも2階微分が手に入らない問題も多い。

準ニュートン法は、「**2階微分を直接求めず、勾配が反復の間でどう変わったかから曲率を推定する**」という方針で、この中間を取る。BFGS法は、Broyden、Fletcher、Goldfarb、Shannoが1970年にそれぞれ独立に発表した更新式で、準ニュートン法のなかで最も広く使われる。勾配の計算コストだけで、超1次収束(最急降下より速く、ニュートン法に近い収束)が得られる。

## 仕組み

目的関数 `f(x)`、勾配 `g(x)`、逆ヘッセ行列の近似 `H`(初期値は単位行列)を持つ。

1. 探索方向を `p = −H·g` とする(`H` が単位行列なら最急降下と同じ)
2. **直線探索**: `x + α·p` に沿って、十分な減少(Armijo条件)と曲率の条件(Wolfe条件)を満たす刻み幅 `α` を探す。`α = 1` から始めて、減少が足りなければ縮める(バックトラッキング)
3. 新しい点 `x' = x + α·p` と勾配 `g'` を求め、`s = x' − x`、`y = g' − g` とする
4. 逆ヘッセ行列の近似を更新する(`ρ = 1 / (yᵀs)`)。
   `H' = (I − ρ·s·yᵀ) · H · (I − ρ·y·sᵀ) + ρ·s·sᵀ`
   この式は、`H'·y = s`(割線条件。勾配の変化が、移動に対応するという条件)を満たし、`H` が正定値なら `yᵀs > 0` のとき正定値性が保たれる
5. 勾配が十分小さくなるまで繰り返す

## 特性・トレードオフ

- **2階微分が不要**: 勾配だけ(自動微分や解析式)で動く。勾配すら使えなければ、[ネルダー・ミード法](/algorithms/nelder-mead-simplex-method)などの微分不要法に切り替える
- **超1次収束**: 最適解の近くでは、最急降下法よりずっと少ない反復で収束する。ただし1反復のコストは O(n²)
- **メモリが n²**: 変数が数万を超えると、行列を持てない。そこで直近 m 組の `(s, y)` だけを保持して行列を陽に持たない**L-BFGS**が使われる(メモリ O(mn)で、大規模な連続最適化の標準)
- **直線探索の質が重要**: 曲率条件を満たす刻み幅を選ばないと、`yᵀs ≤ 0` になって更新が壊れる。実装では、条件を満たさない更新を飛ばす、あるいは Wolfe 条件を満たすまで探索を続ける
- **非凸では局所解**: 見つかるのは局所最小。滑らかでない関数(絶対値など)には向かない
- **使いどころ**: 機械学習の古典的なモデル(ロジスティック回帰、CRF)の学習、物理・化学の構造最適化、科学計算ライブラリの `minimize` の標準手法

## 実装例

```python
def rosenbrock(x):
    return (1 - x[0]) ** 2 + 100 * (x[1] - x[0] ** 2) ** 2


def grad(x):
    return [-2 * (1 - x[0]) - 400 * x[0] * (x[1] - x[0] ** 2), 200 * (x[1] - x[0] ** 2)]


def mat_vec(m, v):
    return [sum(m[i][j] * v[j] for j in range(len(v))) for i in range(len(m))]


def bfgs(f, g, x0, tol=1e-8, max_iter=200):
    n = len(x0)
    x = list(x0)
    h = [[1.0 if i == j else 0.0 for j in range(n)] for i in range(n)]
    gx = g(x)
    for k in range(max_iter):
        if sum(v * v for v in gx) ** 0.5 < tol:
            return x, k
        p = [-v for v in mat_vec(h, gx)]
        slope = sum(a * b for a, b in zip(gx, p))
        alpha = 1.0
        while f([xi + alpha * pi for xi, pi in zip(x, p)]) > f(x) + 1e-4 * alpha * slope:
            alpha *= 0.5                      # バックトラッキング(Armijo条件)
        x_new = [xi + alpha * pi for xi, pi in zip(x, p)]
        g_new = g(x_new)
        s = [a - b for a, b in zip(x_new, x)]
        y = [a - b for a, b in zip(g_new, gx)]
        sy = sum(a * b for a, b in zip(s, y))
        if sy > 1e-12:                        # 曲率条件を満たすときだけ更新する
            rho = 1.0 / sy
            hy = mat_vec(h, y)
            yhy = sum(a * b for a, b in zip(y, hy))
            for i in range(n):
                for j in range(n):
                    h[i][j] += (1 + rho * yhy) * rho * s[i] * s[j] - rho * (hy[i] * s[j] + s[i] * hy[j])
        x, gx = x_new, g_new
    return x, max_iter


x, iterations = bfgs(rosenbrock, grad, [-1.2, 1.0])
print([round(v, 4) for v in x], iterations)  # 約 [1.0, 1.0]
```

```typescript
const rosenbrock = (x: number[]): number =>
  (1 - x[0]) ** 2 + 100 * (x[1] - x[0] ** 2) ** 2;
const grad = (x: number[]): number[] => [
  -2 * (1 - x[0]) - 400 * x[0] * (x[1] - x[0] ** 2),
  200 * (x[1] - x[0] ** 2),
];

const dot = (a: number[], b: number[]): number =>
  a.reduce((s, v, i) => s + v * b[i], 0);
const matVec = (m: number[][], v: number[]): number[] =>
  m.map((row) => dot(row, v));

function bfgs(
  f: (x: number[]) => number,
  g: (x: number[]) => number[],
  x0: number[],
  tol = 1e-8,
  maxIter = 200,
) {
  const n = x0.length;
  let x = [...x0];
  const h = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  );
  let gx = g(x);
  for (let k = 0; k < maxIter; k++) {
    if (Math.sqrt(dot(gx, gx)) < tol) return { x, iterations: k };
    const p = matVec(h, gx).map((v) => -v);
    const slope = dot(gx, p);
    let alpha = 1;
    while (f(x.map((xi, i) => xi + alpha * p[i])) > f(x) + 1e-4 * alpha * slope)
      alpha *= 0.5;
    const xNew = x.map((xi, i) => xi + alpha * p[i]);
    const gNew = g(xNew);
    const s = xNew.map((v, i) => v - x[i]);
    const y = gNew.map((v, i) => v - gx[i]);
    const sy = dot(s, y);
    if (sy > 1e-12) {
      const rho = 1 / sy;
      const hy = matVec(h, y);
      const yhy = dot(y, hy);
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          h[i][j] +=
            (1 + rho * yhy) * rho * s[i] * s[j] -
            rho * (hy[i] * s[j] + s[i] * hy[j]);
        }
      }
    }
    x = xNew;
    gx = gNew;
  }
  return { x, iterations: maxIter };
}

const result = bfgs(rosenbrock, grad, [-1.2, 1.0]);
console.log(
  result.x.map((v) => Number(v.toFixed(4))),
  result.iterations,
);
```

```cpp
#include <cmath>
#include <functional>
#include <utility>
#include <vector>

double rosenbrock(const std::vector<double>& x) {
    double a = 1 - x[0], b = x[1] - x[0] * x[0];
    return a * a + 100 * b * b;
}

std::vector<double> grad(const std::vector<double>& x) {
    double b = x[1] - x[0] * x[0];
    return {-2 * (1 - x[0]) - 400 * x[0] * b, 200 * b};
}

static double dot(const std::vector<double>& a, const std::vector<double>& b) {
    double s = 0;
    for (size_t i = 0; i < a.size(); i++) s += a[i] * b[i];
    return s;
}

std::vector<double> matVec(const std::vector<std::vector<double>>& m,
                           const std::vector<double>& v) {
    std::vector<double> result(m.size());
    for (size_t i = 0; i < m.size(); i++) result[i] = dot(m[i], v);
    return result;
}

std::pair<std::vector<double>, int> bfgs(
    const std::function<double(const std::vector<double>&)>& f,
    const std::function<std::vector<double>(const std::vector<double>&)>& g,
    std::vector<double> x0, double tol = 1e-8, int maxIter = 200) {
    int n = static_cast<int>(x0.size());
    std::vector<double> x = x0;
    // 逆ヘッセ行列の近似。初期値は単位行列
    std::vector<std::vector<double>> h(n, std::vector<double>(n, 0.0));
    for (int i = 0; i < n; i++) h[i][i] = 1.0;
    std::vector<double> gx = g(x);

    for (int k = 0; k < maxIter; k++) {
        if (std::sqrt(dot(gx, gx)) < tol) return {x, k};
        std::vector<double> p = matVec(h, gx);
        for (auto& v : p) v = -v;
        double slope = dot(gx, p);
        double alpha = 1.0;
        auto shifted = [&](double a) {
            std::vector<double> y(n);
            for (int i = 0; i < n; i++) y[i] = x[i] + a * p[i];
            return y;
        };
        while (f(shifted(alpha)) > f(x) + 1e-4 * alpha * slope)
            alpha *= 0.5;  // バックトラッキング(Armijo条件)
        std::vector<double> xNew = shifted(alpha);
        std::vector<double> gNew = g(xNew);
        std::vector<double> s(n), y(n);
        for (int i = 0; i < n; i++) {
            s[i] = xNew[i] - x[i];
            y[i] = gNew[i] - gx[i];
        }
        double sy = dot(s, y);
        if (sy > 1e-12) {  // 曲率条件を満たすときだけ更新する
            double rho = 1.0 / sy;
            std::vector<double> hy = matVec(h, y);
            double yhy = dot(y, hy);
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++)
                    h[i][j] += (1 + rho * yhy) * rho * s[i] * s[j] -
                               rho * (hy[i] * s[j] + s[i] * hy[j]);
        }
        x = xNew;
        gx = gNew;
    }
    return {x, maxIter};
}
```

```rust
fn rosenbrock(x: &[f64]) -> f64 {
    let (a, b) = (1.0 - x[0], x[1] - x[0] * x[0]);
    a * a + 100.0 * b * b
}

fn grad(x: &[f64]) -> Vec<f64> {
    let b = x[1] - x[0] * x[0];
    vec![-2.0 * (1.0 - x[0]) - 400.0 * x[0] * b, 200.0 * b]
}

fn dot(a: &[f64], b: &[f64]) -> f64 {
    a.iter().zip(b).map(|(x, y)| x * y).sum()
}

fn mat_vec(m: &[Vec<f64>], v: &[f64]) -> Vec<f64> {
    m.iter().map(|row| dot(row, v)).collect()
}

fn bfgs(
    f: impl Fn(&[f64]) -> f64,
    g: impl Fn(&[f64]) -> Vec<f64>,
    x0: &[f64],
    tol: f64,
    max_iter: usize,
) -> (Vec<f64>, usize) {
    let n = x0.len();
    let mut x = x0.to_vec();
    // 逆ヘッセ行列の近似。初期値は単位行列
    let mut h: Vec<Vec<f64>> = (0..n)
        .map(|i| (0..n).map(|j| if i == j { 1.0 } else { 0.0 }).collect())
        .collect();
    let mut gx = g(&x);

    for k in 0..max_iter {
        if dot(&gx, &gx).sqrt() < tol {
            return (x, k);
        }
        let p: Vec<f64> = mat_vec(&h, &gx).iter().map(|v| -v).collect();
        let slope = dot(&gx, &p);
        let shifted = |a: f64| -> Vec<f64> {
            x.iter().zip(&p).map(|(xi, pi)| xi + a * pi).collect()
        };
        let mut alpha = 1.0;
        while f(&shifted(alpha)) > f(&x) + 1e-4 * alpha * slope {
            alpha *= 0.5; // バックトラッキング(Armijo条件)
        }
        let x_new = shifted(alpha);
        let g_new = g(&x_new);
        let s: Vec<f64> = x_new.iter().zip(&x).map(|(a, b)| a - b).collect();
        let y: Vec<f64> = g_new.iter().zip(&gx).map(|(a, b)| a - b).collect();
        let sy = dot(&s, &y);
        if sy > 1e-12 {
            // 曲率条件を満たすときだけ更新する
            let rho = 1.0 / sy;
            let hy = mat_vec(&h, &y);
            let yhy = dot(&y, &hy);
            for i in 0..n {
                for j in 0..n {
                    h[i][j] += (1.0 + rho * yhy) * rho * s[i] * s[j]
                        - rho * (hy[i] * s[j] + s[i] * hy[j]);
                }
            }
        }
        x = x_new;
        gx = g_new;
    }
    (x, max_iter)
}
```

```csharp
using System;
using System.Linq;

static class QuasiNewton
{
    public static double Rosenbrock(double[] x)
    {
        double a = 1 - x[0], b = x[1] - x[0] * x[0];
        return a * a + 100 * b * b;
    }

    public static double[] Grad(double[] x)
    {
        double b = x[1] - x[0] * x[0];
        return new[] { -2 * (1 - x[0]) - 400 * x[0] * b, 200 * b };
    }

    private static double Dot(double[] a, double[] b) =>
        a.Zip(b, (x, y) => x * y).Sum();

    public static double[] MatVec(double[][] m, double[] v) =>
        m.Select(row => Dot(row, v)).ToArray();

    public static (double[] X, int Iterations) Bfgs(
        Func<double[], double> f, Func<double[], double[]> g,
        double[] x0, double tol = 1e-8, int maxIter = 200)
    {
        int n = x0.Length;
        var x = (double[])x0.Clone();
        // 逆ヘッセ行列の近似。初期値は単位行列
        var h = Enumerable.Range(0, n)
            .Select(i => Enumerable.Range(0, n)
                .Select(j => i == j ? 1.0 : 0.0).ToArray()).ToArray();
        var gx = g(x);

        for (int k = 0; k < maxIter; k++)
        {
            if (Math.Sqrt(Dot(gx, gx)) < tol) return (x, k);
            var p = MatVec(h, gx).Select(v => -v).ToArray();
            double slope = Dot(gx, p);
            double[] Shifted(double a) =>
                x.Zip(p, (xi, pi) => xi + a * pi).ToArray();
            double alpha = 1.0;
            while (f(Shifted(alpha)) > f(x) + 1e-4 * alpha * slope)
                alpha *= 0.5; // バックトラッキング(Armijo条件)
            var xNew = Shifted(alpha);
            var gNew = g(xNew);
            var s = xNew.Zip(x, (a, b) => a - b).ToArray();
            var y = gNew.Zip(gx, (a, b) => a - b).ToArray();
            double sy = Dot(s, y);
            if (sy > 1e-12) // 曲率条件を満たすときだけ更新する
            {
                double rho = 1.0 / sy;
                var hy = MatVec(h, y);
                double yhy = Dot(y, hy);
                for (int i = 0; i < n; i++)
                    for (int j = 0; j < n; j++)
                        h[i][j] += (1 + rho * yhy) * rho * s[i] * s[j]
                            - rho * (hy[i] * s[j] + s[i] * hy[j]);
            }
            x = xNew;
            gx = gNew;
        }
        return (x, maxIter);
    }
}
```
