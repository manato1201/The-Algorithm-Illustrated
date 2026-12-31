---
name: 学習型インデックス
category: 探索
subcategory: 配列探索
complexity: O(log 誤差)
summary: 値から位置を予測する式を作り、予測の近くだけを探す。
---

## 概要

索引とは「値を入れると位置が返る関数」だ、と見れば、直線の当てはめで代わりができる。2018 年の論文が、B 木をこの予測に置きかえて話題になった。予測の外れの最大を覚えておけば、その幅だけを探せば必ず見つかる。

## 仕組み

1. 値と位置の関係に、直線を当てはめる
2. すべての値で予測の外れを調べ、最大の誤差を覚える
3. 探すときは、予測した位置の前後「最大の誤差」だけを二分探索する

## 特性・トレードオフ

- **計算量**: 予測は定数時間。探すのは誤差の幅だけ
- **場所**: 直線なら数が 2 つ。木に比べてとても小さい
- **弱い所**: 値の分布が直線に合わないと、誤差が大きくなる(区間ごとに式を分ける)

## 実装例

`learnedSearch([3,7,12,14,21,26,28,35,41,44,52,55],41)` の結果は `8`(図と同じ入力)。

```python
import math

def learned_search(a: list[int], x: int) -> int:
    n = len(a)
    # 最小二乗法で、位置 = w * 値 + b を求める
    sx = 0.0
    sy = 0.0
    sxx = 0.0
    sxy = 0.0
    for i in range(n):
        sx += a[i]
        sy += i
        sxx += a[i] * a[i]
        sxy += a[i] * i
    w = (n * sxy - sx * sy) / (n * sxx - sx * sx)
    b = (sy - w * sx) / n
    worst = 0
    for i in range(n):
        worst = max(worst, abs(i - math.floor(w * a[i] + b + 0.5)))
    guess = max(0, min(n - 1, math.floor(w * x + b + 0.5)))
    lo = max(0, guess - worst)
    hi = min(n - 1, guess + worst)
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x:
            return mid
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
```

```typescript
function learnedSearch(a: number[], x: number): number {
  const n = a.length;
  // 最小二乗法で、位置 = w * 値 + b を求める
  let sx = 0.0;
  let sy = 0.0;
  let sxx = 0.0;
  let sxy = 0.0;
  for (let i = 0; i < n; i++) {
    sx += a[i];
    sy += i;
    sxx += a[i] * a[i];
    sxy += a[i] * i;
  }
  const w = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  const b = (sy - w * sx) / n;
  let worst = 0;
  for (let i = 0; i < n; i++) {
    worst = Math.max(worst, Math.abs(i - Math.round(w * a[i] + b)));
  }
  const guess = Math.max(0, Math.min(n - 1, Math.round(w * x + b)));
  let lo = Math.max(0, guess - worst);
  let hi = Math.min(n - 1, guess + worst);
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (a[mid] === x) {
      return mid;
    }
    if (a[mid] < x) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return -1;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

int learnedSearch(const std::vector<int>& a, int x) {
    int n = (int)a.size();
    // 最小二乗法で、位置 = w * 値 + b を求める
    double sx = 0.0;
    double sy = 0.0;
    double sxx = 0.0;
    double sxy = 0.0;
    for (int i = 0; i < n; i++) {
        sx += a[i];
        sy += i;
        sxx += a[i] * a[i];
        sxy += a[i] * i;
    }
    double w = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    double b = (sy - w * sx) / n;
    int worst = 0;
    for (int i = 0; i < n; i++) {
        worst = std::max(worst, std::abs(i - (int)std::floor(w * a[i] + b + 0.5)));
    }
    int guess = std::max(0, std::min(n - 1, (int)std::floor(w * x + b + 0.5)));
    int lo = std::max(0, guess - worst);
    int hi = std::min(n - 1, guess + worst);
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        if (a[mid] == x) {
            return mid;
        }
        if (a[mid] < x) {
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    return -1;
}
```

```rust
fn learned_search(a: &[i32], x: i32) -> i32 {
    let n = a.len() as i32;
    // 最小二乗法で、位置 = w * 値 + b を求める
    let mut sx: f64 = 0.0;
    let mut sy: f64 = 0.0;
    let mut sxx: f64 = 0.0;
    let mut sxy: f64 = 0.0;
    for i in 0..n {
        sx += a[i as usize] as f64;
        sy += i as f64;
        sxx += (a[i as usize] * a[i as usize]) as f64;
        sxy += (a[i as usize] * i) as f64;
    }
    let w = (n as f64 * sxy - sx * sy) / (n as f64 * sxx - sx * sx);
    let b = (sy - w * sx) / n as f64;
    let mut worst: i32 = 0;
    for i in 0..n {
        worst = worst.max((i - (w * a[i as usize] as f64 + b + 0.5).floor() as i32).abs());
    }
    let guess = 0_i32.max((n - 1).min((w * x as f64 + b + 0.5).floor() as i32));
    let mut lo = 0_i32.max(guess - worst);
    let mut hi = (n - 1).min(guess + worst);
    while lo <= hi {
        let mid = (lo + hi) / 2;
        if a[mid as usize] == x {
            return mid;
        }
        if a[mid as usize] < x {
            lo = mid + 1;
        } else {
            hi = mid - 1;
        }
    }
    -1
}
```

```csharp
static int LearnedSearch(List<int> a, int x)
{
    int n = a.Count;
    // 最小二乗法で、位置 = w * 値 + b を求める
    double sx = 0.0;
    double sy = 0.0;
    double sxx = 0.0;
    double sxy = 0.0;
    for (int i = 0; i < n; i++)
    {
        sx += a[i];
        sy += i;
        sxx += a[i] * a[i];
        sxy += a[i] * i;
    }
    double w = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    double b = (sy - w * sx) / n;
    int worst = 0;
    for (int i = 0; i < n; i++)
    {
        worst = Math.Max(worst, Math.Abs(i - (int)Math.Floor(w * a[i] + b + 0.5)));
    }
    int guess = Math.Max(0, Math.Min(n - 1, (int)Math.Floor(w * x + b + 0.5)));
    int lo = Math.Max(0, guess - worst);
    int hi = Math.Min(n - 1, guess + worst);
    while (lo <= hi)
    {
        int mid = (lo + hi) / 2;
        if (a[mid] == x)
        {
            return mid;
        }
        if (a[mid] < x)
        {
            lo = mid + 1;
        }
        else
        {
            hi = mid - 1;
        }
    }
    return -1;
}
```
