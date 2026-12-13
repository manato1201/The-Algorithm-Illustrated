---
name: 信頼領域法(dogleg)
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: 1反復は連立方程式の解法が支配的(密行列なら O(n³)、反復法なら問題依存)
summary: 二次モデルを信頼できる半径Δの円の中でだけ最小化し、Cauchy点からニュートン点への折れ線(dogleg)で近似解を作ることで、モデルの予測が外れたら半径を縮めて歩幅を自動調整する最適化手法。
---

## 概要

直線探索は「方向を決めてから歩幅を探す」のに対し、信頼領域法は「二次モデルが信用できる半径 Δ の中ではどこまで進んでよいか」を先に決め、その円の中でモデルを最小化する。モデルの予測と実際の減少の比 ρ が良ければ半径を広げて大きく進み、悪ければステップを却下して半径を縮めるため、ヘッセ行列が不定でも歩幅が暴走しない。円の中での厳密な最小化は高くつくので、dogleg法では最急降下方向のCauchy点からニュートン点へ向かう折れ線が円と交わる点を近似解として使う。

## 仕組み

1. 現在の点で勾配 g とヘッセ行列(またはその近似)B を用意し、二次モデル m(p) = f + gᵀp + ½pᵀBp を作る
2. Cauchy点 p_c を求める。最急降下方向 −g に沿ってモデルを最小化する点で、長さが Δ を超える場合は境界まで縮める
3. B が正定値ならニュートン点 p_n = −B⁻¹g を求める。‖p_n‖ ≤ Δ ならそれが解、Cauchy点が境界上ならそれが解になる
4. どちらでもない場合は、Cauchy点からニュートン点への線分が半径 Δ の境界と交わる点をステップとする(折れ線が犬の後ろ脚に似ることからdoglegと呼ばれる)
5. 比 ρ =(実際の減少)/(モデルの予測減少)を計算し、ρ が小さければ却下して Δ を縮小、ρ が大きく境界まで進んでいれば Δ を拡大する

## 特性・トレードオフ

- **頑健さ**: モデルが外れる局面では自動的に歩幅が縮むため、初期値が悪い場合や不定なヘッセ行列でも破綻しにくい
- **近似の安さ**: doglegは連立方程式1回と内積だけで近似解が得られる。厳密解法や反復法より安いが、近似の質はやや落ちる
- **使いどころ**: 非線形方程式・最小化ソルバの内部、Levenberg-Marquardt法も信頼領域の考え方と深く関係する

## 使うときの注意

- B が正定値でない場合はニュートン点が意味を持たないため、Cauchy点側の処理や負の曲率方向への対処が必要になる
- Δ の初期値と拡大・縮小の倍率は問題のスケールに合わせて選ぶ必要がある

## 実装例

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

def is_positive_definite(a):
    # コレスキー分解が最後まで進めば正定値
    n = len(a)
    l = [[0.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(i + 1):
            v = a[i][j] - sum(l[i][k] * l[j][k] for k in range(j))
            if i == j:
                if v <= 0:
                    return False
                l[i][j] = math.sqrt(v)
            else:
                l[i][j] = v / l[j][j]
    return True

def dogleg_step(g, hess, delta):
    # Cauchy点: 最急降下方向で二次モデルを最小化する点
    gn = math.sqrt(sum(v * v for v in g))
    bg = [sum(hess[i][j] * g[j] for j in range(len(g))) for i in range(len(g))]
    gbg = sum(g[i] * bg[i] for i in range(len(g)))
    tau = 1.0 if gbg <= 0 else min(1.0, gn ** 3 / (delta * gbg))
    pc = [-tau * delta * v / gn for v in g]
    if math.sqrt(sum(v * v for v in pc)) >= delta - 1e-12:
        return pc
    if not is_positive_definite(hess):
        return pc  # 不定な場合はニュートン点を使わずCauchy点で止める
    # ニュートン点が信頼領域内ならそれを使う
    pn = solve_linear(hess, [-v for v in g])
    if math.sqrt(sum(v * v for v in pn)) <= delta:
        return pn
    # 折れ線 pc -> pn が境界と交わる点を求める
    d = [pn[i] - pc[i] for i in range(len(g))]
    aa = sum(v * v for v in d)
    bb = 2 * sum(pc[i] * d[i] for i in range(len(g)))
    cc = sum(v * v for v in pc) - delta ** 2
    t = (-bb + math.sqrt(bb * bb - 4 * aa * cc)) / (2 * aa)
    return [pc[i] + t * d[i] for i in range(len(g))]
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

function isPositiveDefinite(a: number[][]): boolean {
  // コレスキー分解が最後まで進めば正定値
  const n = a.length;
  const l = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let v = a[i][j];
      for (let k = 0; k < j; k++) v -= l[i][k] * l[j][k];
      if (i === j) {
        if (v <= 0) return false;
        l[i][j] = Math.sqrt(v);
      } else l[i][j] = v / l[j][j];
    }
  }
  return true;
}

function doglegStep(g: number[], hess: number[][], delta: number): number[] {
  const norm = (v: number[]) => Math.sqrt(v.reduce((s, x) => s + x * x, 0));
  // Cauchy点: 最急降下方向で二次モデルを最小化する点
  const gn = norm(g);
  const bg = hess.map((row) => row.reduce((s, v, j) => s + v * g[j], 0));
  const gbg = g.reduce((s, v, i) => s + v * bg[i], 0);
  const tau = gbg <= 0 ? 1 : Math.min(1, gn ** 3 / (delta * gbg));
  const pc = g.map((v) => (-tau * delta * v) / gn);
  if (norm(pc) >= delta - 1e-12) return pc;
  if (!isPositiveDefinite(hess)) return pc; // 不定な場合はCauchy点で止める
  // ニュートン点が信頼領域内ならそれを使う
  const pn = solveLinear(hess, g.map((v) => -v));
  if (norm(pn) <= delta) return pn;
  // 折れ線 pc -> pn が境界と交わる点を求める
  const d = pn.map((v, i) => v - pc[i]);
  const aa = d.reduce((s, v) => s + v * v, 0);
  const bb = 2 * pc.reduce((s, v, i) => s + v * d[i], 0);
  const cc = pc.reduce((s, v) => s + v * v, 0) - delta ** 2;
  const t = (-bb + Math.sqrt(bb * bb - 4 * aa * cc)) / (2 * aa);
  return pc.map((v, i) => v + t * d[i]);
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numeric>
#include <vector>

using Vec = std::vector<double>;
static double norm(const Vec& v) {
    return std::sqrt(std::inner_product(v.begin(), v.end(), v.begin(), 0.0));
}
static Vec solveLinear(std::vector<Vec> m, Vec b) {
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
    Vec x(n, 0.0);
    for (int r = n - 1; r >= 0; r--) {
        double s = m[r][n];
        for (int c = r + 1; c < n; c++) s -= m[r][c] * x[c];
        x[r] = s / m[r][r];
    }
    return x;
}

static bool isPositiveDefinite(const std::vector<Vec>& a) {
    // コレスキー分解が最後まで進めば正定値
    int n = (int)a.size();
    std::vector<Vec> l(n, Vec(n, 0.0));
    for (int i = 0; i < n; i++) {
        for (int j = 0; j <= i; j++) {
            double v = a[i][j];
            for (int k = 0; k < j; k++) v -= l[i][k] * l[j][k];
            if (i == j) {
                if (v <= 0) return false;
                l[i][j] = std::sqrt(v);
            } else l[i][j] = v / l[j][j];
        }
    }
    return true;
}

Vec doglegStep(const Vec& g, const std::vector<Vec>& hess, double delta) {
    int n = (int)g.size();
    double gn = norm(g);
    Vec bg(n, 0.0);
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) bg[i] += hess[i][j] * g[j];
    double gbg = std::inner_product(g.begin(), g.end(), bg.begin(), 0.0);
    double tau = gbg <= 0 ? 1.0 : std::min(1.0, gn * gn * gn / (delta * gbg));
    Vec pc(n);
    for (int i = 0; i < n; i++) pc[i] = -tau * delta * g[i] / gn;
    if (norm(pc) >= delta - 1e-12) return pc;
    if (!isPositiveDefinite(hess)) return pc;  // 不定な場合はCauchy点で止める
    Vec negG = g;
    for (double& v : negG) v = -v;
    Vec pn = solveLinear(hess, negG);
    if (norm(pn) <= delta) return pn;
    Vec d(n);
    for (int i = 0; i < n; i++) d[i] = pn[i] - pc[i];
    double aa = std::inner_product(d.begin(), d.end(), d.begin(), 0.0);
    double bb = 2 * std::inner_product(pc.begin(), pc.end(), d.begin(), 0.0);
    double cc = std::inner_product(pc.begin(), pc.end(), pc.begin(), 0.0) - delta * delta;
    double t = (-bb + std::sqrt(bb * bb - 4 * aa * cc)) / (2 * aa);
    Vec step(n);
    for (int i = 0; i < n; i++) step[i] = pc[i] + t * d[i];
    return step;
}
```

```rust
fn norm(v: &[f64]) -> f64 {
    v.iter().map(|x| x * x).sum::<f64>().sqrt()
}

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

fn is_positive_definite(a: &[Vec<f64>]) -> bool {
    // コレスキー分解が最後まで進めば正定値
    let n = a.len();
    let mut l = vec![vec![0.0; n]; n];
    for i in 0..n {
        for j in 0..=i {
            let mut v = a[i][j];
            for k in 0..j { v -= l[i][k] * l[j][k]; }
            if i == j {
                if v <= 0.0 { return false; }
                l[i][j] = v.sqrt();
            } else { l[i][j] = v / l[j][j]; }
        }
    }
    true
}

fn dogleg_step(g: &[f64], hess: &[Vec<f64>], delta: f64) -> Vec<f64> {
    // Cauchy点: 最急降下方向で二次モデルを最小化する点
    let gn = norm(g);
    let bg: Vec<f64> = hess.iter()
        .map(|row| row.iter().zip(g).map(|(v, gj)| v * gj).sum()).collect();
    let gbg: f64 = g.iter().zip(&bg).map(|(v, b)| v * b).sum();
    let tau = if gbg <= 0.0 { 1.0 } else { (gn.powi(3) / (delta * gbg)).min(1.0) };
    let pc: Vec<f64> = g.iter().map(|v| -tau * delta * v / gn).collect();
    if norm(&pc) >= delta - 1e-12 { return pc; }
    if !is_positive_definite(hess) { return pc; } // 不定な場合はCauchy点で止める
    // ニュートン点が信頼領域内ならそれを使う
    let pn = solve_linear(hess, &g.iter().map(|v| -v).collect::<Vec<_>>());
    if norm(&pn) <= delta { return pn; }
    // 折れ線 pc -> pn が境界と交わる点を求める
    let d: Vec<f64> = pn.iter().zip(&pc).map(|(v, p)| v - p).collect();
    let aa: f64 = d.iter().map(|v| v * v).sum();
    let bb: f64 = 2.0 * pc.iter().zip(&d).map(|(p, di)| p * di).sum::<f64>();
    let cc: f64 = pc.iter().map(|v| v * v).sum::<f64>() - delta * delta;
    let t = (-bb + (bb * bb - 4.0 * aa * cc).sqrt()) / (2.0 * aa);
    pc.iter().zip(&d).map(|(p, di)| p + t * di).collect()
}
```

```csharp
static double Norm(double[] v) => Math.Sqrt(v.Sum(x => x * x));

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

static bool IsPositiveDefinite(double[,] a)
{
    // コレスキー分解が最後まで進めば正定値
    int n = a.GetLength(0);
    var l = new double[n, n];
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j <= i; j++)
        {
            double v = a[i, j];
            for (int k = 0; k < j; k++) v -= l[i, k] * l[j, k];
            if (i == j)
            {
                if (v <= 0) return false;
                l[i, j] = Math.Sqrt(v);
            }
            else l[i, j] = v / l[j, j];
        }
    }
    return true;
}

static double[] DoglegStep(double[] g, double[,] hess, double delta)
{
    int n = g.Length;
    // Cauchy点: 最急降下方向で二次モデルを最小化する点
    double gn = Norm(g);
    var bg = new double[n];
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) bg[i] += hess[i, j] * g[j];
    double gbg = g.Zip(bg, (v, b) => v * b).Sum();
    double tau = gbg <= 0 ? 1.0 : Math.Min(1.0, Math.Pow(gn, 3) / (delta * gbg));
    var pc = g.Select(v => -tau * delta * v / gn).ToArray();
    if (Norm(pc) >= delta - 1e-12) return pc;
    if (!IsPositiveDefinite(hess)) return pc; // 不定な場合はCauchy点で止める
    // ニュートン点が信頼領域内ならそれを使う
    var pn = SolveLinear(hess, g.Select(v => -v).ToArray());
    if (Norm(pn) <= delta) return pn;
    // 折れ線 pc -> pn が境界と交わる点を求める
    var d = pn.Zip(pc, (v, p) => v - p).ToArray();
    double aa = d.Sum(v => v * v);
    double bb = 2 * pc.Zip(d, (p, di) => p * di).Sum();
    double cc = pc.Sum(v => v * v) - delta * delta;
    double t = (-bb + Math.Sqrt(bb * bb - 4 * aa * cc)) / (2 * aa);
    return pc.Zip(d, (p, di) => p + t * di).ToArray();
}
```
