---
name: L-BFGS法(メモリ制限付き準ニュートン法)
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: 1反復 O(mn)(履歴m組・変数n個)、メモリ O(mn)
summary: BFGS法の逆ヘッセ行列近似を陽に持たず、直近m組の移動と勾配変化だけからtwo-loop recursionで探索方向を再構成し、変数が多い問題でも準ニュートン法を使えるようにした最適化アルゴリズム。
---

## 概要

[BFGS法](/algorithms/bfgs-quasi-newton)はヘッセ行列を計算せずにニュートン法に近い方向へ進めるが、逆ヘッセ行列の近似を n×n 行列として保持するため、変数 n が数万を超えるとメモリも1反復の計算も重くなる。L-BFGS(Limited-memory BFGS)は、行列そのものではなく直近 m 組(典型的に5〜20組)の「移動 s」と「勾配の変化 y」だけを保存し、必要なときに逆ヘッセ近似と勾配の積を再構成する。機械学習のパラメータ推定や大規模な連続最適化で、勾配降下より速く、ニュートン法より安い中間解として広く使われている。

## 仕組み

1. 現在の点 x、勾配 g と、履歴の列 (s₁,y₁),…,(s_m,y_m)(s は移動、y は勾配の変化)を保持する
2. two-loop recursionの前半: q = g から始め、履歴を新しい順にたどって q ← q − α_i・y_i(α_i = s_iᵀq / y_iᵀs_i)と更新する
3. 初期近似として H₀ = γI(γ = sᵀy / yᵀy、直近の組から)を使い r = γq とする
4. 後半: 履歴を古い順にたどって r ← r + s_i・(α_i − β_i)(β_i = y_iᵀr / y_iᵀs_i)と更新すると、r が逆ヘッセ近似と勾配の積になる
5. 探索方向 d = −r に対して直線探索(Armijo条件など)で歩幅を決め、x を更新して新しい (s,y) を履歴に加え、古い組を捨てる

## 特性・トレードオフ

- **メモリと計算**: 行列を持たないため O(mn) で済み、変数が数百万でも使える。m を増やすと近似は良くなるが1反復は重くなる
- **収束**: 滑らかな問題では勾配降下よりはるかに速く、BFGSに近い反復数で収束することが多い。ただし直線探索の質に性能が左右される
- **使いどころ**: ロジスティック回帰や条件付き確率場の学習、物理シミュレーションのエネルギー最小化など、勾配は計算できるがヘッセ行列は持てない大規模問題

## 使うときの注意

- sᵀy が正でない組(曲率条件を満たさない組)は履歴に入れると近似が壊れるため、捨てるか減衰させる必要がある
- 確率的勾配(ミニバッチ)では勾配のノイズで履歴が汚れるため、通常は決定的な全バッチ勾配と組み合わせる

## 実装例

```python
def optimize(initial, objective, grad_fn, memory=5, steps=100):
    x = list(initial)
    g = grad_fn(x)
    s_hist, y_hist = [], []
    for _ in range(steps):
        # two-loop recursionで逆ヘッセ近似と勾配の積を求める
        q = list(g)
        alphas = [0.0] * len(s_hist)
        for i in range(len(s_hist) - 1, -1, -1):
            rho = 1.0 / sum(y * s for y, s in zip(y_hist[i], s_hist[i]))
            alphas[i] = rho * sum(s * qi for s, qi in zip(s_hist[i], q))
            q = [qi - alphas[i] * y for qi, y in zip(q, y_hist[i])]
        if s_hist:
            gamma = (sum(s * y for s, y in zip(s_hist[-1], y_hist[-1]))
                     / sum(y * y for y in y_hist[-1]))
        else:
            gamma = 0.001
        r = [gamma * qi for qi in q]
        for i in range(len(s_hist)):
            rho = 1.0 / sum(y * s for y, s in zip(y_hist[i], s_hist[i]))
            beta = rho * sum(y * ri for y, ri in zip(y_hist[i], r))
            r = [ri + s * (alphas[i] - beta) for ri, s in zip(r, s_hist[i])]
        d = [-ri for ri in r]
        # Armijo条件のバックトラッキングで歩幅を決める
        step, f0 = 1.0, objective(x)
        slope = sum(gi * di for gi, di in zip(g, d))
        while objective([xi + step * di for xi, di in zip(x, d)]) > f0 + 1e-4 * step * slope:
            step *= 0.5
            if step < 1e-12:
                break
        new_x = [xi + step * di for xi, di in zip(x, d)]
        new_g = grad_fn(new_x)
        s = [nx - xi for nx, xi in zip(new_x, x)]
        y = [ng - gi for ng, gi in zip(new_g, g)]
        if sum(si * yi for si, yi in zip(s, y)) > 1e-12:  # 曲率条件
            s_hist.append(s); y_hist.append(y)
            if len(s_hist) > memory:
                s_hist.pop(0); y_hist.pop(0)
        x, g = new_x, new_g
    return x
```

```typescript
function optimize(
  initial: number[], objective: (x: number[]) => number,
  gradFn: (x: number[]) => number[], memory = 5, steps = 100,
): number[] {
  const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);
  let x = [...initial];
  let g = gradFn(x);
  const sHist: number[][] = [], yHist: number[][] = [];
  for (let it = 0; it < steps; it++) {
    // two-loop recursionで逆ヘッセ近似と勾配の積を求める
    let q = [...g];
    const alphas = new Array(sHist.length).fill(0);
    for (let i = sHist.length - 1; i >= 0; i--) {
      const rho = 1 / dot(yHist[i], sHist[i]);
      alphas[i] = rho * dot(sHist[i], q);
      q = q.map((qi, j) => qi - alphas[i] * yHist[i][j]);
    }
    const gamma = sHist.length > 0
      ? dot(sHist[sHist.length - 1], yHist[yHist.length - 1]) /
        dot(yHist[yHist.length - 1], yHist[yHist.length - 1])
      : 0.001;
    let r = q.map((qi) => gamma * qi);
    for (let i = 0; i < sHist.length; i++) {
      const rho = 1 / dot(yHist[i], sHist[i]);
      const beta = rho * dot(yHist[i], r);
      r = r.map((ri, j) => ri + sHist[i][j] * (alphas[i] - beta));
    }
    const d = r.map((ri) => -ri);
    // Armijo条件のバックトラッキングで歩幅を決める
    let step = 1;
    const f0 = objective(x), slope = dot(g, d);
    while (objective(x.map((xi, j) => xi + step * d[j])) > f0 + 1e-4 * step * slope) {
      step *= 0.5;
      if (step < 1e-12) break;
    }
    const newX = x.map((xi, j) => xi + step * d[j]);
    const newG = gradFn(newX);
    const s = newX.map((nx, j) => nx - x[j]);
    const y = newG.map((ng, j) => ng - g[j]);
    if (dot(s, y) > 1e-12) { // 曲率条件
      sHist.push(s); yHist.push(y);
      if (sHist.length > memory) { sHist.shift(); yHist.shift(); }
    }
    x = newX; g = newG;
  }
  return x;
}
```

```cpp
#include <functional>
#include <numeric>
#include <vector>

using Vec = std::vector<double>;
static double dot(const Vec& a, const Vec& b) {
    return std::inner_product(a.begin(), a.end(), b.begin(), 0.0);
}

Vec optimize(Vec x, std::function<double(const Vec&)> objective,
             std::function<Vec(const Vec&)> gradFn, int memory = 5, int steps = 100) {
    Vec g = gradFn(x);
    std::vector<Vec> sHist, yHist;
    for (int it = 0; it < steps; it++) {
        // two-loop recursionで逆ヘッセ近似と勾配の積を求める
        Vec q = g;
        std::vector<double> alphas(sHist.size(), 0.0);
        for (int i = (int)sHist.size() - 1; i >= 0; i--) {
            double rho = 1.0 / dot(yHist[i], sHist[i]);
            alphas[i] = rho * dot(sHist[i], q);
            for (size_t j = 0; j < q.size(); j++) q[j] -= alphas[i] * yHist[i][j];
        }
        double gamma = sHist.empty() ? 0.001
            : dot(sHist.back(), yHist.back()) / dot(yHist.back(), yHist.back());
        Vec r = q;
        for (double& v : r) v *= gamma;
        for (size_t i = 0; i < sHist.size(); i++) {
            double rho = 1.0 / dot(yHist[i], sHist[i]);
            double beta = rho * dot(yHist[i], r);
            for (size_t j = 0; j < r.size(); j++) r[j] += sHist[i][j] * (alphas[i] - beta);
        }
        Vec d = r;
        for (double& v : d) v = -v;
        // Armijo条件のバックトラッキングで歩幅を決める
        double step = 1.0, f0 = objective(x), slope = dot(g, d);
        auto trial = [&]() {
            Vec t = x;
            for (size_t j = 0; j < t.size(); j++) t[j] += step * d[j];
            return t;
        };
        while (objective(trial()) > f0 + 1e-4 * step * slope) {
            step *= 0.5;
            if (step < 1e-12) break;
        }
        Vec newX = trial(), newG = gradFn(newX);
        Vec s = newX, y = newG;
        for (size_t j = 0; j < s.size(); j++) { s[j] -= x[j]; y[j] -= g[j]; }
        if (dot(s, y) > 1e-12) {  // 曲率条件
            sHist.push_back(s); yHist.push_back(y);
            if ((int)sHist.size() > memory) {
                sHist.erase(sHist.begin()); yHist.erase(yHist.begin());
            }
        }
        x = newX; g = newG;
    }
    return x;
}
```

```rust
fn dot(a: &[f64], b: &[f64]) -> f64 {
    a.iter().zip(b).map(|(x, y)| x * y).sum()
}

fn optimize(
    initial: Vec<f64>, objective: impl Fn(&[f64]) -> f64,
    grad_fn: impl Fn(&[f64]) -> Vec<f64>, memory: usize, steps: i32,
) -> Vec<f64> {
    let mut x = initial;
    let mut g = grad_fn(&x);
    let mut s_hist: Vec<Vec<f64>> = Vec::new();
    let mut y_hist: Vec<Vec<f64>> = Vec::new();
    for _ in 0..steps {
        // two-loop recursionで逆ヘッセ近似と勾配の積を求める
        let mut q = g.clone();
        let mut alphas = vec![0.0; s_hist.len()];
        for i in (0..s_hist.len()).rev() {
            let rho = 1.0 / dot(&y_hist[i], &s_hist[i]);
            alphas[i] = rho * dot(&s_hist[i], &q);
            for j in 0..q.len() { q[j] -= alphas[i] * y_hist[i][j]; }
        }
        let gamma = if s_hist.is_empty() { 0.001 } else {
            dot(s_hist.last().unwrap(), y_hist.last().unwrap())
                / dot(y_hist.last().unwrap(), y_hist.last().unwrap())
        };
        let mut r: Vec<f64> = q.iter().map(|qi| gamma * qi).collect();
        for i in 0..s_hist.len() {
            let rho = 1.0 / dot(&y_hist[i], &s_hist[i]);
            let beta = rho * dot(&y_hist[i], &r);
            for j in 0..r.len() { r[j] += s_hist[i][j] * (alphas[i] - beta); }
        }
        let d: Vec<f64> = r.iter().map(|ri| -ri).collect();
        // Armijo条件のバックトラッキングで歩幅を決める
        let mut step = 1.0;
        let f0 = objective(&x);
        let slope = dot(&g, &d);
        while objective(&x.iter().zip(&d).map(|(xi, di)| xi + step * di).collect::<Vec<_>>())
            > f0 + 1e-4 * step * slope
        {
            step *= 0.5;
            if step < 1e-12 { break; }
        }
        let new_x: Vec<f64> = x.iter().zip(&d).map(|(xi, di)| xi + step * di).collect();
        let new_g = grad_fn(&new_x);
        let s: Vec<f64> = new_x.iter().zip(&x).map(|(nx, xi)| nx - xi).collect();
        let y: Vec<f64> = new_g.iter().zip(&g).map(|(ng, gi)| ng - gi).collect();
        if dot(&s, &y) > 1e-12 { // 曲率条件
            s_hist.push(s); y_hist.push(y);
            if s_hist.len() > memory { s_hist.remove(0); y_hist.remove(0); }
        }
        x = new_x; g = new_g;
    }
    x
}
```

```csharp
static double Dot(double[] a, double[] b)
{
    double s = 0;
    for (int i = 0; i < a.Length; i++) s += a[i] * b[i];
    return s;
}

static double[] Optimize(
    double[] initial, Func<double[], double> objective,
    Func<double[], double[]> gradFn, int memory = 5, int steps = 100)
{
    var x = (double[])initial.Clone();
    var g = gradFn(x);
    var sHist = new List<double[]>();
    var yHist = new List<double[]>();
    for (int it = 0; it < steps; it++)
    {
        // two-loop recursionで逆ヘッセ近似と勾配の積を求める
        var q = (double[])g.Clone();
        var alphas = new double[sHist.Count];
        for (int i = sHist.Count - 1; i >= 0; i--)
        {
            double rho = 1.0 / Dot(yHist[i], sHist[i]);
            alphas[i] = rho * Dot(sHist[i], q);
            for (int j = 0; j < q.Length; j++) q[j] -= alphas[i] * yHist[i][j];
        }
        double gamma = sHist.Count == 0 ? 0.001
            : Dot(sHist[^1], yHist[^1]) / Dot(yHist[^1], yHist[^1]);
        var r = q.Select(qi => gamma * qi).ToArray();
        for (int i = 0; i < sHist.Count; i++)
        {
            double rho = 1.0 / Dot(yHist[i], sHist[i]);
            double beta = rho * Dot(yHist[i], r);
            for (int j = 0; j < r.Length; j++) r[j] += sHist[i][j] * (alphas[i] - beta);
        }
        var d = r.Select(ri => -ri).ToArray();
        // Armijo条件のバックトラッキングで歩幅を決める
        double step = 1.0, f0 = objective(x), slope = Dot(g, d);
        while (objective(x.Select((xi, j) => xi + step * d[j]).ToArray())
               > f0 + 1e-4 * step * slope)
        {
            step *= 0.5;
            if (step < 1e-12) break;
        }
        var newX = x.Select((xi, j) => xi + step * d[j]).ToArray();
        var newG = gradFn(newX);
        var s = newX.Select((nx, j) => nx - x[j]).ToArray();
        var y = newG.Select((ng, j) => ng - g[j]).ToArray();
        if (Dot(s, y) > 1e-12) // 曲率条件
        {
            sHist.Add(s); yHist.Add(y);
            if (sHist.Count > memory) { sHist.RemoveAt(0); yHist.RemoveAt(0); }
        }
        x = newX; g = newG;
    }
    return x;
}
```
