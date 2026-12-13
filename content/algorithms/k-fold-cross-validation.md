---
name: k分割交差検証
category: 機械学習
subcategory: 教師あり学習
complexity: 学習を k 回行う。実装例(1-NN)は全体で O(n²)
summary: データをk個に分け、1つをテスト・残りを学習に回す役割交代を全フォールドで行い、学習に使っていないデータでの性能を平均して見積もる評価方法。
---

## 概要

モデルを学習したデータそのもので評価すると、暗記による見かけの良さ(過学習)を測ってしまう。かといって、評価用にデータを大きく切り分けると、学習データが減って性能自体が下がり、見積もりも切り分け方に左右される。

k分割交差検証は、**データをk個のフォールドに分け、各フォールドを1回ずつテスト側に回す**ことで、全データを評価に使いながら、どの評価も学習に使っていないデータで行う。限られたデータから汎化性能を見積もる標準的な方法である。

## 仕組み

1. データをシャッフルし、ほぼ等しいk個のフォールドに分ける(クラス比を保つ層化分割がよく使われる)
2. フォールド i をテスト、残り k-1 個を学習としてモデルを学習し、テスト側で評価する
3. 全フォールド分繰り返し、評価値の平均(とばらつき)を報告する

実装例は分類器として最近傍法(1-NN)を使い、全件を通した正解率(フォールドごとの正解率の平均ではない)を返す。シャッフルや層化は行わず、入力順のまま連続区間に分けるため、事前にシャッフルしたデータを渡す前提である。また 2≦k≦n を想定する。ハイパーパラメータ選択に使う場合は、評価自体が楽観的にならないよう入れ子の交差検証が要る。

## 特性・トレードオフ

- **データの有効活用**: 全件が1回ずつテスト側に入るため、単一の分割より見積もりのばらつきが小さい
- **計算コスト**: 学習をk回行う。大きなモデルではk=5程度に抑えることが多い
- **kの選び方**: kが大きいほど学習データは全データに近づくが、フォールド間の相関が強まり、計算も増える。5〜10が定番
- **使いどころ**: モデル選択、ハイパーパラメータ調整、データ量が限られた場面の性能見積もり

## 使うときの注意

- 時系列データや同一人物の複数レコードなど、独立でないデータではランダム分割が情報漏れを起こす。時間やグループで分ける分割を使う
- 前処理(標準化や特徴選択)を全データで先に行うと漏れになる。前処理もフォールド内の学習データだけで行う

## 実装例

```python
import math


def k_fold_accuracy(points: list[tuple[float, float]], labels: list[int],
                    k: int) -> float:
    # 1-NN分類器のk分割交差検証の正解率を返す
    n = len(points)
    # ほぼ等しい大きさに分ける(切り上げ分割だと空のフォールドができる)
    fold_of = [i * k // n for i in range(n)]
    correct = 0
    for i in range(n):
        best, best_dist = -1, math.inf
        for j in range(n):
            if fold_of[j] == fold_of[i]:
                continue  # テスト側フォールドは学習に使わない
            d = math.hypot(points[i][0] - points[j][0],
                           points[i][1] - points[j][1])
            if d < best_dist:
                best, best_dist = j, d
        if labels[best] == labels[i]:
            correct += 1
    return correct / n
```

```typescript
function kFoldAccuracy(
  points: [number, number][], labels: number[], k: number,
): number {
  // 1-NN分類器のk分割交差検証の正解率を返す
  const n = points.length;
  // ほぼ等しい大きさに分ける(切り上げ分割だと空のフォールドができる)
  const foldOf = points.map((_, i) => Math.floor((i * k) / n));
  let correct = 0;
  for (let i = 0; i < n; i++) {
    let best = -1;
    let bestDist = Infinity;
    for (let j = 0; j < n; j++) {
      if (foldOf[j] === foldOf[i]) continue; // テスト側は学習に使わない
      const d = Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]);
      if (d < bestDist) {
        best = j;
        bestDist = d;
      }
    }
    if (labels[best] === labels[i]) correct++;
  }
  return correct / n;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <limits>
#include <utility>
#include <vector>
using namespace std;

double kFoldAccuracy(const vector<pair<double, double>>& points,
                     const vector<int>& labels, int k) {
    // 1-NN分類器のk分割交差検証の正解率を返す
    int n = (int)points.size();
    vector<int> foldOf(n);
    // ほぼ等しい大きさに分ける(切り上げ分割だと空のフォールドができる)
    for (int i = 0; i < n; i++) foldOf[i] = i * k / n;
    int correct = 0;
    for (int i = 0; i < n; i++) {
        int best = -1;
        double bestDist = numeric_limits<double>::infinity();
        for (int j = 0; j < n; j++) {
            if (foldOf[j] == foldOf[i]) continue;  // テスト側は学習に使わない
            double d = hypot(points[i].first - points[j].first,
                             points[i].second - points[j].second);
            if (d < bestDist) {
                best = j;
                bestDist = d;
            }
        }
        if (labels[best] == labels[i]) correct++;
    }
    return (double)correct / n;
}
```

```rust
fn k_fold_accuracy(points: &[(f64, f64)], labels: &[i64], k: usize) -> f64 {
    // 1-NN分類器のk分割交差検証の正解率を返す
    let n = points.len();
    // ほぼ等しい大きさに分ける(切り上げ分割だと空のフォールドができる)
    let fold_of: Vec<usize> = (0..n).map(|i| i * k / n).collect();
    let mut correct = 0;
    for i in 0..n {
        let mut best = usize::MAX;
        let mut best_dist = f64::INFINITY;
        for j in 0..n {
            if fold_of[j] == fold_of[i] {
                continue; // テスト側フォールドは学習に使わない
            }
            let d = (points[i].0 - points[j].0).hypot(points[i].1 - points[j].1);
            if d < best_dist {
                best = j;
                best_dist = d;
            }
        }
        if labels[best] == labels[i] {
            correct += 1;
        }
    }
    correct as f64 / n as f64
}
```

```csharp
using System;
using System.Collections.Generic;

static double KFoldAccuracy(List<(double, double)> points, List<int> labels,
                            int k)
{
    // 1-NN分類器のk分割交差検証の正解率を返す
    int n = points.Count;
    var foldOf = new int[n];
    // ほぼ等しい大きさに分ける(切り上げ分割だと空のフォールドができる)
    for (int i = 0; i < n; i++) foldOf[i] = i * k / n;
    int correct = 0;
    for (int i = 0; i < n; i++)
    {
        int best = -1;
        double bestDist = double.PositiveInfinity;
        for (int j = 0; j < n; j++)
        {
            if (foldOf[j] == foldOf[i]) continue; // テスト側は学習に使わない
            double dx = points[i].Item1 - points[j].Item1;
            double dy = points[i].Item2 - points[j].Item2;
            double d = Math.Sqrt(dx * dx + dy * dy);
            if (d < bestDist)
            {
                best = j;
                bestDist = d;
            }
        }
        if (labels[best] == labels[i]) correct++;
    }
    return (double)correct / n;
}
```
