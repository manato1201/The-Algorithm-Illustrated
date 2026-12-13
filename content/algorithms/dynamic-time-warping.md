---
name: 動的時間伸縮法(DTW)
category: 動的計画法
subcategory: 数列・部分列
complexity: 時間・メモリとも O(nm)(長さ n と m の系列)
summary: 長さや速度の違う2つの系列を、時間軸の伸縮を許して対応付け、その総コストで似ているかを測る方法。音声認識やジェスチャ照合の古典。
---

## 概要

同じ言葉を話しても、発話の速さや間の取り方は毎回違う。長さの違う系列をそのまま位置ごとに比べると、同じ形でも大きくずれて見えてしまう。動的時間伸縮法(Dynamic Time Warping, DTW)は、**一方の系列の1点を他方の複数点に対応させる「伸縮」を許しながら、対応付けの総コストが最小になる並び方**を探すことで、この問題を解く。

音声認識の分野で広く使われ、その後、ジェスチャ認識、株価やセンサ系列の類似検索、バイオインフォマティクスなど、速度のばらつきがある系列全般に応用されている。

## 仕組み

系列 `A`(長さ n)と `B`(長さ m)について、局所コスト `|A[i] - B[j]|` の行列を作り、左上から累積コスト `D` を埋める。

`D[i][j] = |A[i] - B[j]| + min(D[i-1][j], D[i][j-1], D[i-1][j-1])`

- **斜め移動**: 両系列を1点ずつ進める通常の対応
- **縦・横移動**: 一方だけを進める。同じ点が相手の複数点に対応する「伸縮」にあたる
- 右下 `D[n-1][m-1]` がDTW距離。右下から最小の前任者をたどれば最適な対応経路も復元できる

経路は単調(後戻りしない)で、両端同士が必ず対応する、という制約のもとでの最適解が動的計画法で得られる。

## 特性・トレードオフ

- **速度差に強い**: 同じ形で速さだけ違う系列を近く測れる。ユークリッド距離では長さが違うだけで比較できない
- **計算量**: 表全体で O(nm)。長い系列同士では重く、経路を対角線付近に制限する窓(バンド)や、近似手法(FastDTWなど)で削るのが定石
- **距離の公理を満たさない**: 三角不等式が成り立つとは限らないため、距離を前提とする索引構造がそのまま使えない場合がある
- **伸縮しすぎる**: 制約が緩いと、無関係な区間を1点に押し込めるような不自然な対応も許してしまう。窓制約や傾斜重みで抑える
- **使いどころ**: 音声・手書き・ジェスチャの照合、時系列の類似検索やクラスタリングの距離として

## 使うときの注意

- 振幅のスケールやオフセットが違う系列同士では、事前に正規化しないと形ではなく大きさの差が支配的になる
- 外れ値1点が経路全体を引っ張ることがある。局所コストに二乗を使うか絶対値を使うかでも性質が変わる

## 実装例

```python
def dtw(a: list[float], b: list[float]) -> float:
    # 累積コストの表。左・上・左上の最小に局所コストを足す
    d = [[0.0] * len(b) for _ in a]
    for i, x in enumerate(a):
        for j, y in enumerate(b):
            cost = abs(x - y)
            if i == 0 and j == 0:
                d[i][j] = cost
            elif i == 0:
                d[i][j] = cost + d[i][j - 1]
            elif j == 0:
                d[i][j] = cost + d[i - 1][j]
            else:
                d[i][j] = cost + min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1])
    return d[-1][-1]
```

```typescript
function dtw(a: number[], b: number[]): number {
  // 累積コストの表。左・上・左上の最小に局所コストを足す
  const d: number[][] = a.map(() => new Array<number>(b.length).fill(0));
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      const cost = Math.abs(a[i] - b[j]);
      if (i === 0 && j === 0) d[i][j] = cost;
      else if (i === 0) d[i][j] = cost + d[i][j - 1];
      else if (j === 0) d[i][j] = cost + d[i - 1][j];
      else d[i][j] = cost + Math.min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1]);
    }
  }
  return d[a.length - 1][b.length - 1];
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>
using namespace std;

double dtw(const vector<double>& a, const vector<double>& b) {
    // 累積コストの表。左・上・左上の最小に局所コストを足す
    vector<vector<double>> d(a.size(), vector<double>(b.size(), 0.0));
    for (size_t i = 0; i < a.size(); i++) {
        for (size_t j = 0; j < b.size(); j++) {
            double cost = fabs(a[i] - b[j]);
            if (i == 0 && j == 0) d[i][j] = cost;
            else if (i == 0) d[i][j] = cost + d[i][j - 1];
            else if (j == 0) d[i][j] = cost + d[i - 1][j];
            else d[i][j] = cost + min({d[i - 1][j], d[i][j - 1], d[i - 1][j - 1]});
        }
    }
    return d.back().back();
}
```

```rust
fn dtw(a: &[f64], b: &[f64]) -> f64 {
    // 累積コストの表。左・上・左上の最小に局所コストを足す
    let mut d = vec![vec![0.0; b.len()]; a.len()];
    for i in 0..a.len() {
        for j in 0..b.len() {
            let cost = (a[i] - b[j]).abs();
            d[i][j] = if i == 0 && j == 0 {
                cost
            } else if i == 0 {
                cost + d[i][j - 1]
            } else if j == 0 {
                cost + d[i - 1][j]
            } else {
                cost + d[i - 1][j].min(d[i][j - 1]).min(d[i - 1][j - 1])
            };
        }
    }
    d[a.len() - 1][b.len() - 1]
}
```

```csharp
using System;

static double Dtw(double[] a, double[] b)
{
    // 累積コストの表。左・上・左上の最小に局所コストを足す
    var d = new double[a.Length, b.Length];
    for (int i = 0; i < a.Length; i++)
    {
        for (int j = 0; j < b.Length; j++)
        {
            double cost = Math.Abs(a[i] - b[j]);
            if (i == 0 && j == 0) d[i, j] = cost;
            else if (i == 0) d[i, j] = cost + d[i, j - 1];
            else if (j == 0) d[i, j] = cost + d[i - 1, j];
            else d[i, j] = cost + Math.Min(d[i - 1, j],
                Math.Min(d[i, j - 1], d[i - 1, j - 1]));
        }
    }
    return d[a.Length - 1, b.Length - 1];
}
```
