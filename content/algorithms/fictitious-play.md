---
name: 仮想プレイ
category: ゲーム
subcategory: 数理ゲーム理論
complexity: "1 回が O(手の数²)"
summary: 相手がこれまでに出した割合を信じ、それに最もよい手を出し続けると、出した割合が釣り合いに近づく。
---

## 概要

1951 年、ブラウンは、計算機で釣り合いを求める方法として「相手の過去の平均に、いつも最もよい返事をする」遊び方を示した。同じ年、ロビンソンが、勝ち負けの合計が 0 のゲームでは必ず釣り合いに近づくことを証明した。覚えるのは、相手が何を何回出したかだけでよい。

## 仕組み

1. 相手がいままでに出した手の回数を数える
2. その割合に対して、最も得な手を出す
3. お互いにくり返す

## 特性・トレードオフ

- **弱点**: 出す手はしばらく同じものが続き、近づき方が遅い
- **発展**: 学習する AI どうしを戦わせるときの、基本の考え方

## 実装例

`fictitious([[3,-1],[-2,1]],40)` の結果は `[0.4,0.225]`(図と同じ入力)。

```python
def fictitious(pay: list[list[int]], steps: int) -> list[float]:
    # 1 人目は pay を大きく、2 人目は小さくしたい
    a = [1, 0]
    b = [1, 0]
    for t in range(1, steps):
        i = 0
        j = 0
        if pay[1][0] * b[0] + pay[1][1] * b[1] > pay[0][0] * b[0] + pay[0][1] * b[1]:
            i = 1
        if pay[0][1] * a[0] + pay[1][1] * a[1] < pay[0][0] * a[0] + pay[1][0] * a[1]:
            j = 1
        a[i] += 1
        b[j] += 1
    return [a[0] / steps, b[0] / steps]
```

```typescript
function fictitious(pay: number[][], steps: number): number[] {
  // 1 人目は pay を大きく、2 人目は小さくしたい
  const a = [1, 0];
  const b = [1, 0];
  for (let t = 1; t < steps; t++) {
    let i = 0;
    let j = 0;
    if (pay[1][0] * b[0] + pay[1][1] * b[1] > pay[0][0] * b[0] + pay[0][1] * b[1]) {
      i = 1;
    }
    if (pay[0][1] * a[0] + pay[1][1] * a[1] < pay[0][0] * a[0] + pay[1][0] * a[1]) {
      j = 1;
    }
    a[i]++;
    b[j]++;
  }
  return [a[0] / steps, b[0] / steps];
}
```

```cpp
#include <vector>

std::vector<double> fictitious(const std::vector<std::vector<int>>& pay, int steps) {
    // 1 人目は pay を大きく、2 人目は小さくしたい
    std::vector<int> a = {1, 0};
    std::vector<int> b = {1, 0};
    for (int t = 1; t < steps; t++) {
        int i = 0;
        int j = 0;
        if (pay[1][0] * b[0] + pay[1][1] * b[1] > pay[0][0] * b[0] + pay[0][1] * b[1]) {
            i = 1;
        }
        if (pay[0][1] * a[0] + pay[1][1] * a[1] < pay[0][0] * a[0] + pay[1][0] * a[1]) {
            j = 1;
        }
        a[i]++;
        b[j]++;
    }
    return std::vector<double>{(double)a[0] / steps, (double)b[0] / steps};
}
```

```rust
fn fictitious(pay: &[Vec<i32>], steps: i32) -> Vec<f64> {
    // 1 人目は pay を大きく、2 人目は小さくしたい
    let mut a = vec![1, 0];
    let mut b = vec![1, 0];
    for t in 1..steps {
        let mut i: i32 = 0;
        let mut j: i32 = 0;
        if pay[1][0] * b[0] + pay[1][1] * b[1] > pay[0][0] * b[0] + pay[0][1] * b[1] {
            i = 1;
        }
        if pay[0][1] * a[0] + pay[1][1] * a[1] < pay[0][0] * a[0] + pay[1][0] * a[1] {
            j = 1;
        }
        a[i as usize] += 1;
        b[j as usize] += 1;
    }
    vec![a[0] as f64 / steps as f64, b[0] as f64 / steps as f64]
}
```

```csharp
static List<double> Fictitious(List<List<int>> pay, int steps)
{
    // 1 人目は pay を大きく、2 人目は小さくしたい
    var a = new List<int> { 1, 0 };
    var b = new List<int> { 1, 0 };
    for (int t = 1; t < steps; t++)
    {
        int i = 0;
        int j = 0;
        if (pay[1][0] * b[0] + pay[1][1] * b[1] > pay[0][0] * b[0] + pay[0][1] * b[1])
        {
            i = 1;
        }
        if (pay[0][1] * a[0] + pay[1][1] * a[1] < pay[0][0] * a[0] + pay[1][0] * a[1])
        {
            j = 1;
        }
        a[i]++;
        b[j]++;
    }
    return new List<double> { (double)a[0] / steps, (double)b[0] / steps };
}
```
