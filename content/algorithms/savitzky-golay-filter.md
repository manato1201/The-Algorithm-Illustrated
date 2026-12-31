---
name: サビツキー・ゴーレイ法
category: 数値計算
subcategory: 信号処理
complexity: O(長さ × 窓)
summary: 窓の中の点に放物線を当てはめ、その真ん中の値を採る。山の高さや鋭さをつぶさずに、ざらつきだけを取る。
---

## 概要

移動平均は、とがった山をつぶしてしまう。1964 年、化学者のサビツキーとゴーレイは、分析の機械が出す山の形を残したまま滑らかにするため、放物線を当てはめる方法を発表した。当てはめは毎回解かなくてもよく、決まった重みを掛けて足すだけで済む。

## 仕組み

1. 窓の 5 点に、放物線を最小二乗で当てはめる
2. 真ん中の値は (−3, 12, 17, 12, −3) ÷ 35 の重み付きの和になる
3. 窓を 1 つずつずらす

## 特性・トレードオフ

- **長所**: 山の高さと幅が、移動平均よりずっとよく残る
- **応用**: 重みを変えると、なめらかな傾きも出せる

## 実装例

`savgol([2,3,2,4,3,8,19,30,18,9,4,3,4,2,3,2],[-3,12,17,12,-3],35)` の結果は `[2.9429,2.7143,3.7714,8.5143,20.4571,25.8,20.1429,9.0857,4.1714,3.2571,3.0571,2.9429]`(図と同じ入力)。

```python
def savgol(a: list[int], weight: list[int], total: int) -> list[float]:
    h = len(weight) // 2
    out: list[float] = []
    for i in range(h, len(a) - h):
        v = 0
        for k in range(-h, h + 1):
            v += weight[k + h] * a[i + k]
        out.append(v / total)
    return out
```

```typescript
function savgol(a: number[], weight: number[], total: number): number[] {
  const h = Math.floor(weight.length / 2);
  const out: number[] = [];
  for (let i = h; i < a.length - h; i++) {
    let v = 0;
    for (let k = -h; k <= h; k++) {
      v += weight[k + h] * a[i + k];
    }
    out.push(v / total);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> savgol(const std::vector<int>& a, const std::vector<int>& weight, int total) {
    int h = (int)weight.size() / 2;
    std::vector<double> out;
    for (int i = h; i < (int)a.size() - h; i++) {
        int v = 0;
        for (int k = -h; k <= h; k++) {
            v += weight[k + h] * a[i + k];
        }
        out.push_back((double)v / total);
    }
    return out;
}
```

```rust
fn savgol(a: &[i32], weight: &[i32], total: i32) -> Vec<f64> {
    let h = weight.len() as i32 / 2;
    let mut out: Vec<f64> = vec![];
    for i in h..a.len() as i32 - h {
        let mut v: i32 = 0;
        for k in -h..=h {
            v += weight[(k + h) as usize] * a[(i + k) as usize];
        }
        out.push(v as f64 / total as f64);
    }
    out
}
```

```csharp
static List<double> Savgol(List<int> a, List<int> weight, int total)
{
    int h = weight.Count / 2;
    var @out = new List<double>();
    for (int i = h; i < a.Count - h; i++)
    {
        int v = 0;
        for (int k = -h; k <= h; k++)
        {
            v += weight[k + h] * a[i + k];
        }
        @out.Add((double)v / total);
    }
    return @out;
}
```
