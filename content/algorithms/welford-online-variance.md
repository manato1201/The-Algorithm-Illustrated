---
name: Welfordのオンライン分散
category: 数値計算
subcategory: 信号処理
complexity: O(n)時間、O(1)追加メモリ(1パス)
summary: 平均と分散を、データを保存せず1パスで数値的に安定に計算する漸化式。ストリーム処理の定番。
---

## 概要

データが次々に流れてくる場面では、平均と分散を求めるために全データを保存したくない。また、教科書的な「二乗の平均から平均の二乗を引く」計算は、値が大きく分散が小さい場合に桁落ちを起こして精度が崩れることがある。Welfordの方法は、個数・平均・偏差二乗和の3つの数を少しずつ更新する漸化式で、1パス・定数メモリ・数値的に安定、という3点を両立させる。

## 仕組み

新しい値 x が来るたびに、次の更新を行う。

1. 個数 n を1増やす
2. delta = x - 旧平均 とし、平均 += delta / n で平均を更新する
3. delta2 = x - 新平均 とし、偏差二乗和 M2 += delta × delta2 と更新する
4. 母分散は M2 / n、標本分散(不偏分散)は M2 / (n - 1) で得られる

## 特性・トレードオフ

- **計算量**: O(n)時間、保持するのは3つの数だけなのでO(1)メモリ
- **数値的安定性**: 偏差同士の積を積み上げるため、大きな値の二乗同士の引き算が起きず、桁落ちしにくい
- **合成可能性**: 部分データごとに (n, 平均, M2) を計算しておけば、後から合成して全体の分散が得られる。並列・分散集計に向く
- **注意**: 母分散と標本分散のどちらが欲しいかで割る数が変わる。実装例は母分散を返す。標本分散はn=1では定義できず、空データの平均・分散も定義できない(実装例は便宜上(0, 0)を返す)

## 実装例

```python
def online_mean_variance(data: list[float]) -> tuple[float, float]:
    # (平均, 母分散) を返す。データは保持しない
    count = 0
    mean = 0.0
    m2 = 0.0  # 偏差二乗和
    for x in data:
        count += 1
        delta = x - mean
        mean += delta / count
        delta2 = x - mean
        m2 += delta * delta2
    if count == 0:
        return (0.0, 0.0)
    return (mean, m2 / count)
```

```typescript
function onlineMeanVariance(data: number[]): [number, number] {
  // [平均, 母分散] を返す。データは保持しない
  let count = 0;
  let mean = 0;
  let m2 = 0; // 偏差二乗和
  for (const x of data) {
    count++;
    const delta = x - mean;
    mean += delta / count;
    const delta2 = x - mean;
    m2 += delta * delta2;
  }
  if (count === 0) return [0, 0];
  return [mean, m2 / count];
}
```

```cpp
#include <utility>
#include <vector>

// (平均, 母分散) を返す。データは保持しない
std::pair<double, double> onlineMeanVariance(const std::vector<double>& data) {
    long count = 0;
    double mean = 0.0;
    double m2 = 0.0;  // 偏差二乗和
    for (double x : data) {
        count++;
        double delta = x - mean;
        mean += delta / count;
        double delta2 = x - mean;
        m2 += delta * delta2;
    }
    if (count == 0) return {0.0, 0.0};
    return {mean, m2 / count};
}
```

```rust
// (平均, 母分散) を返す。データは保持しない
fn online_mean_variance(data: &[f64]) -> (f64, f64) {
    let mut count = 0usize;
    let mut mean = 0.0;
    let mut m2 = 0.0; // 偏差二乗和
    for &x in data {
        count += 1;
        let delta = x - mean;
        mean += delta / count as f64;
        let delta2 = x - mean;
        m2 += delta * delta2;
    }
    if count == 0 {
        return (0.0, 0.0);
    }
    (mean, m2 / count as f64)
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

// (平均, 母分散) を返す。データは保持しない
static (double, double) OnlineMeanVariance(double[] data)
{
    long count = 0;
    double mean = 0.0;
    double m2 = 0.0; // 偏差二乗和
    foreach (double x in data)
    {
        count++;
        double delta = x - mean;
        mean += delta / count;
        double delta2 = x - mean;
        m2 += delta * delta2;
    }
    if (count == 0) return (0.0, 0.0);
    return (mean, m2 / count);
}
```
