---
name: 協調フィルタリング
category: 機械学習
subcategory: 教師なし学習
complexity: O(人数 × 品物)
summary: 好みの似ている人の点数から、まだ見ていない品物の点数を予想する。
---

## 概要

品物の中身を調べなくても、「自分と好みの似た人が気に入ったもの」はたぶん自分も気に入る。1990 年代にニュースの記事の推薦で始まり、通販や動画のおすすめの出発点になった。

## 仕組み

1. 自分とほかの人の、両方が付けた点数から似ている度合いを求める
2. 似ている度合いを重みにして、その品物の点数の平均を取る
3. 予想の高いものをすすめる

## 特性・トレードオフ

- **弱点**: 新しい人や品物には使えない(コールドスタート)
- **発展**: 行列分解で、好みの成分を取り出す

## 実装例

`predict([[5,4,1,-1],[4,5,2,4],[1,2,5,1],[5,5,1,5]],0,3)` の結果は `4.541`(図と同じ入力)。

```python
import math

def predict(rate: list[list[int]], me: int, item: int) -> float:
    top = 0.0
    base = 0.0
    for u in range(len(rate)):
        if u == me:
            continue
        dot = 0
        a = 0
        b = 0
        for i in range(len(rate[0])):
            if rate[me][i] < 0 or rate[u][i] < 0:
                continue
            dot += (rate[me][i] - 3) * (rate[u][i] - 3)
            a += (rate[me][i] - 3) * (rate[me][i] - 3)
            b += (rate[u][i] - 3) * (rate[u][i] - 3)
        like = dot / math.sqrt(a * b)
        if like <= 0:
            continue
        top += like * rate[u][item]
        base += like
    return top / base
```

```typescript
function predict(rate: number[][], me: number, item: number): number {
  let top = 0.0;
  let base = 0.0;
  for (let u = 0; u < rate.length; u++) {
    if (u === me) {
      continue;
    }
    let dot = 0;
    let a = 0;
    let b = 0;
    for (let i = 0; i < rate[0].length; i++) {
      if (rate[me][i] < 0 || rate[u][i] < 0) {
        continue;
      }
      dot += (rate[me][i] - 3) * (rate[u][i] - 3);
      a += (rate[me][i] - 3) * (rate[me][i] - 3);
      b += (rate[u][i] - 3) * (rate[u][i] - 3);
    }
    const like = dot / Math.sqrt(a * b);
    if (like <= 0) {
      continue;
    }
    top += like * rate[u][item];
    base += like;
  }
  return top / base;
}
```

```cpp
#include <cmath>
#include <vector>

double predict(const std::vector<std::vector<int>>& rate, int me, int item) {
    double top = 0.0;
    double base = 0.0;
    for (int u = 0; u < (int)rate.size(); u++) {
        if (u == me) {
            continue;
        }
        int dot = 0;
        int a = 0;
        int b = 0;
        for (int i = 0; i < (int)rate[0].size(); i++) {
            if (rate[me][i] < 0 || rate[u][i] < 0) {
                continue;
            }
            dot += (rate[me][i] - 3) * (rate[u][i] - 3);
            a += (rate[me][i] - 3) * (rate[me][i] - 3);
            b += (rate[u][i] - 3) * (rate[u][i] - 3);
        }
        double like = dot / std::sqrt(a * b);
        if (like <= 0) {
            continue;
        }
        top += like * rate[u][item];
        base += like;
    }
    return top / base;
}
```

```rust
fn predict(rate: &[Vec<i32>], me: i32, item: i32) -> f64 {
    let mut top: f64 = 0.0;
    let mut base: f64 = 0.0;
    for u in 0..rate.len() as i32 {
        if u == me {
            continue;
        }
        let mut dot: i32 = 0;
        let mut a: i32 = 0;
        let mut b: i32 = 0;
        for i in 0..rate[0].len() as i32 {
            if rate[me as usize][i as usize] < 0 || rate[u as usize][i as usize] < 0 {
                continue;
            }
            dot += (rate[me as usize][i as usize] - 3) * (rate[u as usize][i as usize] - 3);
            a += (rate[me as usize][i as usize] - 3) * (rate[me as usize][i as usize] - 3);
            b += (rate[u as usize][i as usize] - 3) * (rate[u as usize][i as usize] - 3);
        }
        let like = dot as f64 / ((a * b) as f64).sqrt();
        if like <= 0.0 {
            continue;
        }
        top += like * rate[u as usize][item as usize] as f64;
        base += like;
    }
    top / base
}
```

```csharp
static double Predict(List<List<int>> rate, int me, int item)
{
    double top = 0.0;
    double @base = 0.0;
    for (int u = 0; u < rate.Count; u++)
    {
        if (u == me)
        {
            continue;
        }
        int dot = 0;
        int a = 0;
        int b = 0;
        for (int i = 0; i < rate[0].Count; i++)
        {
            if (rate[me][i] < 0 || rate[u][i] < 0)
            {
                continue;
            }
            dot += (rate[me][i] - 3) * (rate[u][i] - 3);
            a += (rate[me][i] - 3) * (rate[me][i] - 3);
            b += (rate[u][i] - 3) * (rate[u][i] - 3);
        }
        double like = dot / Math.Sqrt(a * b);
        if (like <= 0)
        {
            continue;
        }
        top += like * rate[u][item];
        @base += like;
    }
    return top / @base;
}
```
