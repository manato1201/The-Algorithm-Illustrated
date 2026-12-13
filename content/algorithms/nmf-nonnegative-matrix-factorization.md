---
name: 非負値行列因子分解(NMF)
category: 機械学習
subcategory: 教師なし学習
complexity: 1反復 O(m・n・r)(行列 m×n、ランク r。行列積で計算した場合。実装例は再構成を都度計算するため O(m・n・r²))
summary: 非負の行列を非負の2行列の積で近似する分解。引き算が使えないため、部品の足し算として解釈できるトピックや部分構造が得られる。
---

## 概要

語×文書の出現回数や、画像の画素値のように、もともと負の値を取らないデータは多い。主成分分析のような分解では負の成分が現れ、「この部品を引く」という解釈のしにくい表現になりがちである。

非負値行列因子分解(Nonnegative Matrix Factorization, NMF)は、**分解後の2行列にも非負の制約を課す**。すると各成分は「部品をどれだけ足すか」で表され、文書はトピックの混合、顔画像は目や口といった部分の組み合わせとして読めるようになる。

## 仕組み

非負行列 `V`(m×n)を、ランク r の非負行列 `W`(m×r)と `H`(r×n)の積で近似し、`||V - WH||²` を小さくする。

- **乗法更新**: `H` と `W` を交互に、現在の再構成との比を掛ける形で更新する。非負の初期値から始めれば、更新後も非負が保たれる
- 語×文書行列なら、`W` の列がトピック(語の重み)、`H` の行が各文書のトピック混合の重みになる(混合比として読むには `W` の列を正規化し、その分を `H` へ移す)
- 目的関数は `W` と `H` を同時には凸でないため、初期値によって到達点が変わる

実装例は初期の `W`, `H` を受け取り、指定回数の乗法更新後の組を返す。

## 特性・トレードオフ

- **解釈しやすさ**: 部品の足し算という形のため、トピックや部分構造として読みやすい
- **スパースになりやすい**: 非負制約の効果で成分が0に近づくことが多く、部品が分かれやすい傾向がある(保証される性質ではなく、明示的なスパース正則化とは別)
- **一意でない**: スケールの付け替えや初期値依存があり、同じ誤差でも分解は複数ありうる
- **ランクの選択**: r の決め方は交差検証や再構成誤差の推移で判断する
- **使いどころ**: トピックモデル、推薦システム、音源分離、画像の部分表現

## 使うときの注意

- 初期値に0がある成分は乗法更新では0のまま動かない。初期値は正の値で与える
- 再構成誤差だけを追うと過学習する。保持データでの誤差や、得られた部品の解釈可能性も合わせて見る

## 実装例

```python
def nmf(v: list[list[float]], w: list[list[float]], h: list[list[float]],
        iterations: int):
    # 乗法更新で V ~= W H を近似する。(W, H) を返す
    w = [row[:] for row in w]
    h = [row[:] for row in h]
    m, n, rank = len(v), len(v[0]), len(w[0])

    def recon(i: int, j: int) -> float:
        return sum(w[i][k] * h[k][j] for k in range(rank))

    for _ in range(iterations):
        for k in range(rank):
            for j in range(n):
                num = sum(w[i][k] * v[i][j] for i in range(m))
                den = sum(w[i][k] * recon(i, j) for i in range(m))
                h[k][j] *= num / max(den, 1e-12)
        for i in range(m):
            for k in range(rank):
                num = sum(h[k][j] * v[i][j] for j in range(n))
                den = sum(h[k][j] * recon(i, j) for j in range(n))
                w[i][k] *= num / max(den, 1e-12)
    return w, h
```

```typescript
function nmf(
  v: number[][], w: number[][], h: number[][], iterations: number,
): [number[][], number[][]] {
  // 乗法更新で V ~= W H を近似する。(W, H) を返す
  w = w.map((row) => [...row]);
  h = h.map((row) => [...row]);
  const m = v.length;
  const n = v[0].length;
  const rank = w[0].length;
  const recon = (i: number, j: number): number =>
    w[i].reduce((s, wik, k) => s + wik * h[k][j], 0);
  for (let iter = 0; iter < iterations; iter++) {
    for (let k = 0; k < rank; k++) {
      for (let j = 0; j < n; j++) {
        let num = 0;
        let den = 0;
        for (let i = 0; i < m; i++) {
          num += w[i][k] * v[i][j];
          den += w[i][k] * recon(i, j);
        }
        h[k][j] *= num / Math.max(den, 1e-12);
      }
    }
    for (let i = 0; i < m; i++) {
      for (let k = 0; k < rank; k++) {
        let num = 0;
        let den = 0;
        for (let j = 0; j < n; j++) {
          num += h[k][j] * v[i][j];
          den += h[k][j] * recon(i, j);
        }
        w[i][k] *= num / Math.max(den, 1e-12);
      }
    }
  }
  return [w, h];
}
```

```cpp
#include <algorithm>
#include <utility>
#include <vector>
using namespace std;

pair<vector<vector<double>>, vector<vector<double>>> nmf(
    const vector<vector<double>>& v, vector<vector<double>> w,
    vector<vector<double>> h, int iterations) {
    // 乗法更新で V ~= W H を近似する。(W, H) を返す
    int m = (int)v.size(), n = (int)v[0].size(), rank = (int)w[0].size();
    auto recon = [&](int i, int j) {
        double acc = 0.0;
        for (int k = 0; k < rank; k++) acc += w[i][k] * h[k][j];
        return acc;
    };
    for (int iter = 0; iter < iterations; iter++) {
        for (int k = 0; k < rank; k++)
            for (int j = 0; j < n; j++) {
                double num = 0.0, den = 0.0;
                for (int i = 0; i < m; i++) {
                    num += w[i][k] * v[i][j];
                    den += w[i][k] * recon(i, j);
                }
                h[k][j] *= num / max(den, 1e-12);
            }
        for (int i = 0; i < m; i++)
            for (int k = 0; k < rank; k++) {
                double num = 0.0, den = 0.0;
                for (int j = 0; j < n; j++) {
                    num += h[k][j] * v[i][j];
                    den += h[k][j] * recon(i, j);
                }
                w[i][k] *= num / max(den, 1e-12);
            }
    }
    return {w, h};
}
```

```rust
fn nmf(
    v: &[Vec<f64>],
    w: &[Vec<f64>],
    h: &[Vec<f64>],
    iterations: usize,
) -> (Vec<Vec<f64>>, Vec<Vec<f64>>) {
    // 乗法更新で V ~= W H を近似する。(W, H) を返す
    let mut w = w.to_vec();
    let mut h = h.to_vec();
    let (m, n, rank) = (v.len(), v[0].len(), w[0].len());
    let recon = |w: &[Vec<f64>], h: &[Vec<f64>], i: usize, j: usize| -> f64 {
        (0..rank).map(|k| w[i][k] * h[k][j]).sum()
    };
    for _ in 0..iterations {
        for k in 0..rank {
            for j in 0..n {
                let num: f64 = (0..m).map(|i| w[i][k] * v[i][j]).sum();
                let den: f64 = (0..m).map(|i| w[i][k] * recon(&w, &h, i, j)).sum();
                h[k][j] *= num / den.max(1e-12);
            }
        }
        for i in 0..m {
            for k in 0..rank {
                let num: f64 = (0..n).map(|j| h[k][j] * v[i][j]).sum();
                let den: f64 = (0..n).map(|j| h[k][j] * recon(&w, &h, i, j)).sum();
                w[i][k] *= num / den.max(1e-12);
            }
        }
    }
    (w, h)
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static (List<List<double>>, List<List<double>>) Nmf(
    List<List<double>> v, List<List<double>> w, List<List<double>> h,
    int iterations)
{
    // 乗法更新で V ~= W H を近似する。(W, H) を返す
    w = w.Select(row => new List<double>(row)).ToList();
    h = h.Select(row => new List<double>(row)).ToList();
    int m = v.Count, n = v[0].Count, rank = w[0].Count;
    double Recon(int i, int j) =>
        Enumerable.Range(0, rank).Sum(k => w[i][k] * h[k][j]);
    for (int iter = 0; iter < iterations; iter++)
    {
        for (int k = 0; k < rank; k++)
            for (int j = 0; j < n; j++)
            {
                double num = Enumerable.Range(0, m).Sum(i => w[i][k] * v[i][j]);
                double den = Enumerable.Range(0, m)
                    .Sum(i => w[i][k] * Recon(i, j));
                h[k][j] *= num / Math.Max(den, 1e-12);
            }
        for (int i = 0; i < m; i++)
            for (int k = 0; k < rank; k++)
            {
                double num = Enumerable.Range(0, n).Sum(j => h[k][j] * v[i][j]);
                double den = Enumerable.Range(0, n)
                    .Sum(j => h[k][j] * Recon(i, j));
                w[i][k] *= num / Math.Max(den, 1e-12);
            }
    }
    return (w, h);
}
```
