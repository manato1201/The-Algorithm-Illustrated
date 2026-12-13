---
name: スペクトラルクラスタリング
category: 機械学習
subcategory: 教師なし学習
complexity: べき乗法1反復 O(n²)(点数 n)。固有値分解を直接行う場合は O(n³)
summary: 類似度グラフのラプラシアンの固有ベクトルで点を埋め込み、グラフのつながりが弱い場所で切るクラスタリング。非凸な形の集まりにも使える。
---

## 概要

k-meansのような中心ベースのクラスタリングは、球状の集まりを前提にしている。三日月形や渦巻き形のように、中心からの距離では分けられない集まりではうまくいかない。

スペクトラルクラスタリングは、点を類似度グラフの頂点とみなし、**グラフのつながりが弱い場所で切る**という観点で分割する。類似度行列から作るラプラシアンの固有ベクトルへ点を埋め込むと、つながりの強い点同士が近くに集まり、単純な方法で分けられるようになる。

## 仕組み

2分割の場合の手順は次のとおりである。

1. 類似度行列 `W`(近い点ほど大きい値、対角は0)を作る
2. 次数 `d_i = Σ_j W[i][j]` で正規化した行列 `D^(-1/2) W D^(-1/2)` の、**2番目に大きい固有値に対応する固有ベクトル**を求める。最大の固有ベクトルは √次数 に比例する自明なものなので、それに直交化しながらべき乗法を回すと2番目が得られる。ただし固有値は -1〜1 の範囲にあり、負の固有値の絶対値が2番目より大きいと素のべき乗法は振動するため、実装例では (I+S)/2 を掛けて固有値を 0〜1 に移している(固有ベクトルは変わらない)
3. 固有ベクトルの符号で2分割する(多クラスの場合は上位の固有ベクトルで埋め込んでk-means)

この固有ベクトルは、正規化カット(切断の重みを集まりの大きさで割ったもの)の緩和解になっている。

## 特性・トレードオフ

- **形を選ばない**: 非凸・細長い集まりでも、つながりの強さで分けられる
- **類似度の設計が要る**: カーネルの幅 σ などの選び方で結果が大きく変わる
- **計算量**: 類似度行列が n×n になるため、大規模データでは近傍だけを残す疎化や近似が要る
- **使いどころ**: 画像セグメンテーション、コミュニティ検出、非凸な分布のクラスタリング

## 使うときの注意

- 固有ベクトルの符号は反転しても同じ分割を表す。ラベル番号自体に意味はない
- べき乗法の初期ベクトルが目的の固有ベクトルと直交していると収束しない。実装例は決定的な疑似乱数(sin)の初期値を使っている。交互符号のような規則的な初期値は、集まりが連続して並ぶ入力で目的の固有ベクトルと直交してしまうことがある
- 類似度行列は対称・非負で、次数が0の孤立点がないことを前提とする(孤立点があると正規化で0除算になる)。符号での分割は閾値0のヒューリスティックで、正規化カットを最小にする閾値とは限らない

## 実装例

```python
import math


def spectral_clustering(similarity: list[list[float]],
                        iterations: int) -> list[int]:
    # 正規化類似度行列の2番目の固有ベクトルの符号で2分割する
    n = len(similarity)
    degree = [sum(row) for row in similarity]
    top = [math.sqrt(d) for d in degree]
    norm = math.sqrt(sum(v * v for v in top))
    top = [v / norm for v in top]
    # 決定的な疑似乱数初期値(交互符号だと目的の固有ベクトルと直交しうる)
    vec = [math.sin((i + 1) * 12.9898) for i in range(n)]
    for _ in range(iterations):
        # (I+S)/2 を掛ける。負の固有値の絶対値が大きい場合の振動を防ぐ
        nxt = [(vec[i] + sum(similarity[i][j] / math.sqrt(degree[i] * degree[j]) * vec[j]
                   for j in range(n))) / 2 for i in range(n)]
        dot = sum(nxt[i] * top[i] for i in range(n))
        nxt = [nxt[i] - dot * top[i] for i in range(n)]
        norm = math.sqrt(sum(v * v for v in nxt))
        if norm == 0:
            break
        vec = [v / norm for v in nxt]
    return [0 if v >= 0 else 1 for v in vec]
```

```typescript
function spectralClustering(
  similarity: number[][], iterations: number,
): number[] {
  // 正規化類似度行列の2番目の固有ベクトルの符号で2分割する
  const n = similarity.length;
  const degree = similarity.map((row) => row.reduce((s, v) => s + v, 0));
  let top = degree.map((d) => Math.sqrt(d));
  const topNorm = Math.sqrt(top.reduce((s, v) => s + v * v, 0));
  top = top.map((v) => v / topNorm);
  // 決定的な疑似乱数初期値(交互符号だと目的の固有ベクトルと直交しうる)
  let vec = similarity.map((_, i) => Math.sin((i + 1) * 12.9898));
  for (let iter = 0; iter < iterations; iter++) {
    // (I+S)/2 を掛ける。負の固有値の絶対値が大きい場合の振動を防ぐ
    let next = similarity.map((row, i) =>
      (vec[i] +
        row.reduce(
          (s, w, j) => s + (w / Math.sqrt(degree[i] * degree[j])) * vec[j],
          0,
        )) /
      2,
    );
    const dot = next.reduce((s, v, i) => s + v * top[i], 0);
    next = next.map((v, i) => v - dot * top[i]);
    const norm = Math.sqrt(next.reduce((s, v) => s + v * v, 0));
    if (norm === 0) break;
    vec = next.map((v) => v / norm);
  }
  return vec.map((v) => (v >= 0 ? 0 : 1));
}
```

```cpp
#include <cmath>
#include <numeric>
#include <vector>
using namespace std;

vector<int> spectralClustering(const vector<vector<double>>& similarity,
                               int iterations) {
    // 正規化類似度行列の2番目の固有ベクトルの符号で2分割する
    int n = (int)similarity.size();
    vector<double> degree(n, 0.0), top(n), vec(n);
    for (int i = 0; i < n; i++) {
        degree[i] = accumulate(similarity[i].begin(), similarity[i].end(), 0.0);
        top[i] = sqrt(degree[i]);
        vec[i] = sin((i + 1) * 12.9898);  // 決定的な疑似乱数初期値
    }
    double topNorm = sqrt(inner_product(top.begin(), top.end(), top.begin(), 0.0));
    for (double& v : top) v /= topNorm;
    for (int iter = 0; iter < iterations; iter++) {
        vector<double> next(n, 0.0);
        for (int i = 0; i < n; i++) {
            // (I+S)/2 を掛ける。負の固有値の絶対値が大きい場合の振動を防ぐ
            double acc = vec[i];
            for (int j = 0; j < n; j++)
                acc += similarity[i][j] / sqrt(degree[i] * degree[j]) * vec[j];
            next[i] = acc / 2;
        }
        double dot = inner_product(next.begin(), next.end(), top.begin(), 0.0);
        double norm = 0.0;
        for (int i = 0; i < n; i++) {
            next[i] -= dot * top[i];
            norm += next[i] * next[i];
        }
        norm = sqrt(norm);
        if (norm == 0) break;
        for (int i = 0; i < n; i++) vec[i] = next[i] / norm;
    }
    vector<int> labels(n);
    for (int i = 0; i < n; i++) labels[i] = vec[i] >= 0 ? 0 : 1;
    return labels;
}
```

```rust
fn spectral_clustering(similarity: &[Vec<f64>], iterations: usize) -> Vec<i64> {
    // 正規化類似度行列の2番目の固有ベクトルの符号で2分割する
    let n = similarity.len();
    let degree: Vec<f64> = similarity.iter().map(|row| row.iter().sum()).collect();
    let mut top: Vec<f64> = degree.iter().map(|d| d.sqrt()).collect();
    let top_norm = top.iter().map(|v| v * v).sum::<f64>().sqrt();
    for v in top.iter_mut() {
        *v /= top_norm;
    }
    // 決定的な疑似乱数初期値(交互符号だと目的の固有ベクトルと直交しうる)
    let mut vec: Vec<f64> = (0..n)
        .map(|i| ((i + 1) as f64 * 12.9898).sin())
        .collect();
    for _ in 0..iterations {
        // (I+S)/2 を掛ける。負の固有値の絶対値が大きい場合の振動を防ぐ
        let mut next: Vec<f64> = (0..n)
            .map(|i| {
                (vec[i]
                    + (0..n)
                        .map(|j| {
                            similarity[i][j] / (degree[i] * degree[j]).sqrt() * vec[j]
                        })
                        .sum::<f64>())
                    / 2.0
            })
            .collect();
        let dot: f64 = next.iter().zip(&top).map(|(v, t)| v * t).sum();
        for i in 0..n {
            next[i] -= dot * top[i];
        }
        let norm = next.iter().map(|v| v * v).sum::<f64>().sqrt();
        if norm == 0.0 {
            break;
        }
        vec = next.iter().map(|v| v / norm).collect();
    }
    vec.iter().map(|&v| if v >= 0.0 { 0 } else { 1 }).collect()
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static List<int> SpectralClustering(List<List<double>> similarity,
                                    int iterations)
{
    // 正規化類似度行列の2番目の固有ベクトルの符号で2分割する
    int n = similarity.Count;
    var degree = similarity.Select(row => row.Sum()).ToList();
    var top = degree.Select(d => Math.Sqrt(d)).ToList();
    double topNorm = Math.Sqrt(top.Sum(v => v * v));
    top = top.Select(v => v / topNorm).ToList();
    // 決定的な疑似乱数初期値(交互符号だと目的の固有ベクトルと直交しうる)
    var vec = Enumerable.Range(0, n)
        .Select(i => Math.Sin((i + 1) * 12.9898)).ToList();
    for (int iter = 0; iter < iterations; iter++)
    {
        // (I+S)/2 を掛ける。負の固有値の絶対値が大きい場合の振動を防ぐ
        var next = Enumerable.Range(0, n).Select(i =>
            (vec[i] + Enumerable.Range(0, n).Sum(j =>
                similarity[i][j] / Math.Sqrt(degree[i] * degree[j]) * vec[j])) / 2)
            .ToList();
        double dot = next.Select((v, i) => v * top[i]).Sum();
        next = next.Select((v, i) => v - dot * top[i]).ToList();
        double norm = Math.Sqrt(next.Sum(v => v * v));
        if (norm == 0) break;
        vec = next.Select(v => v / norm).ToList();
    }
    return vec.Select(v => v >= 0 ? 0 : 1).ToList();
}
```
