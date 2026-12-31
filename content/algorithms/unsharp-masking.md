---
name: アンシャープマスク
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(画素数)
summary: ぼかした画像との差を足し戻して、輪郭をくっきり見せる。
---

## 概要

写真の現像では、わざとぼかしたネガを重ねて焼き、輪郭を引き立てる技が 1930 年代から使われてきた。ぼかすと失われる分が「細かい部分」なので、それを余分に足せばくっきりする。名前は「ぼけた(unsharp)マスク」から来ている。

## 仕組み

1. 画像をぼかす
2. もとの画像からぼかした画像を引き、細かい部分を取り出す
3. それを何倍かして、もとの画像に足す

## 特性・トレードオフ

- **強すぎると**: 輪郭のまわりに、白や黒の縁取りが出る
- **計算量**: ぼかし 1 回と足し引き

## 実装例

`unsharp([2,2,2,2,2,3,5,7,8,8,8,8,8],1.5)` の結果は `[2,2,2,2,0.5,1.5,5,8.5,9.5,8,8,8,8]`(図と同じ入力)。

```python
def unsharp(a: list[int], amount: float) -> list[float]:
    n = len(a)
    soft: list[float] = []
    fine: list[float] = []
    out: list[float] = []
    for i in range(n):
        soft.append((a[max(0, i - 1)] + 2 * a[i] + a[min(n - 1, i + 1)]) / 4)
    for i in range(n):
        fine.append(a[i] - soft[i])
    for i in range(n):
        out.append(a[i] + 4 * amount * fine[i])
    return out
```

```typescript
function unsharp(a: number[], amount: number): number[] {
  const n = a.length;
  const soft: number[] = [];
  const fine: number[] = [];
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    soft.push((a[Math.max(0, i - 1)] + 2 * a[i] + a[Math.min(n - 1, i + 1)]) / 4);
  }
  for (let i = 0; i < n; i++) {
    fine.push(a[i] - soft[i]);
  }
  for (let i = 0; i < n; i++) {
    out.push(a[i] + 4 * amount * fine[i]);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<double> unsharp(const std::vector<int>& a, double amount) {
    int n = (int)a.size();
    std::vector<double> soft;
    std::vector<double> fine;
    std::vector<double> out;
    for (int i = 0; i < n; i++) {
        soft.push_back((a[std::max(0, i - 1)] + 2 * a[i] + a[std::min(n - 1, i + 1)]) / 4.0);
    }
    for (int i = 0; i < n; i++) {
        fine.push_back(a[i] - soft[i]);
    }
    for (int i = 0; i < n; i++) {
        out.push_back(a[i] + 4 * amount * fine[i]);
    }
    return out;
}
```

```rust
fn unsharp(a: &[i32], amount: f64) -> Vec<f64> {
    let n = a.len() as i32;
    let mut soft: Vec<f64> = vec![];
    let mut fine: Vec<f64> = vec![];
    let mut out: Vec<f64> = vec![];
    for i in 0..n {
        soft.push((a[0_i32.max(i - 1) as usize] + 2 * a[i as usize] + a[(n - 1).min(i + 1) as usize]) as f64 / 4.0);
    }
    for i in 0..n {
        fine.push(a[i as usize] as f64 - soft[i as usize]);
    }
    for i in 0..n {
        out.push(a[i as usize] as f64 + 4.0 * amount * fine[i as usize]);
    }
    out
}
```

```csharp
static List<double> Unsharp(List<int> a, double amount)
{
    int n = a.Count;
    var soft = new List<double>();
    var fine = new List<double>();
    var @out = new List<double>();
    for (int i = 0; i < n; i++)
    {
        soft.Add((a[Math.Max(0, i - 1)] + 2 * a[i] + a[Math.Min(n - 1, i + 1)]) / 4.0);
    }
    for (int i = 0; i < n; i++)
    {
        fine.Add(a[i] - soft[i]);
    }
    for (int i = 0; i < n; i++)
    {
        @out.Add(a[i] + 4 * amount * fine[i]);
    }
    return @out;
}
```
