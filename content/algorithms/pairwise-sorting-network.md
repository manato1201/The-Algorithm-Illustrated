---
name: ペアワイズ整列ネットワーク
category: ソート
subcategory: 比較ベース
complexity: O(log² n) 段(並列)
summary: まず隣どうしの組を作って大小をそろえ、組を整列してから組の中を混ぜる整列ネットワーク。
---

## 概要

1992 年に Ian Parberry が発表した整列ネットワーク。比較の数と段の数はバッチャーの奇偶マージと同じだが、比べる順番が違う。最初の段で必ず隣どうしの大小が決まるので、ハードウェアの割り当てを変えやすい。

## 仕組み

1. 隣どうし、2 つおき、4 つおき…と、離れた組の大小をそろえていく
2. 組の小さい方の列と大きい方の列が、それぞれ整列する
3. 小さい方と大きい方を、離れた距離を縮めながら比べて混ぜる

## 特性・トレードオフ

- **比較の数**: n=8 で 19 回。奇偶マージと同じ
- **段の数**: n=8 で 6 段
- **制限**: 長さは 2 のべき乗

## 実装例

`pairwiseSort([6,1,8,3,7,2,5,4])` の結果は `[1,2,3,4,5,6,7,8]`(図と同じ入力)。

```python
def pairwise_sort(v: list[int]) -> list[int]:
    v = v[:]
    n = len(v)
    a = n // 2
    # 組の大小をそろえる段
    gap = 1
    while gap < n:
        i = 0
        while i + gap < n:
            if i // gap % 2 == 0:
                if v[i] > v[i + gap]:
                    v[i], v[i + gap] = v[i + gap], v[i]
            i += 1
        gap *= 2
    # 混ぜる段
    a = n // 4
    e = 1
    while a > 0:
        d = e
        while d > 0:
            i = 0
            while i + (d + 1) * a - a < n:
                j = i + d * a
                if i // a % 2 == 1 and j < n:
                    if v[i] > v[j]:
                        v[i], v[j] = v[j], v[i]
                i += 1
            d = d // 2
        a = a // 2
        e = 2 * e + 1
    return v
```

```typescript
function pairwiseSort(v: number[]): number[] {
  v = [...v];
  const n = v.length;
  let a = Math.floor(n / 2);
  // 組の大小をそろえる段
  let gap = 1;
  while (gap < n) {
    for (let i = 0; i + gap < n; i++) {
      if (Math.floor(i / gap) % 2 === 0) {
        if (v[i] > v[i + gap]) {
          [v[i], v[i + gap]] = [v[i + gap], v[i]];
        }
      }
    }
    gap *= 2;
  }
  // 混ぜる段
  a = Math.floor(n / 4);
  let e = 1;
  while (a > 0) {
    let d = e;
    while (d > 0) {
      for (let i = 0; i + (d + 1) * a - a < n; i++) {
        const j = i + d * a;
        if (Math.floor(i / a) % 2 === 1 && j < n) {
          if (v[i] > v[j]) {
            [v[i], v[j]] = [v[j], v[i]];
          }
        }
      }
      d = Math.floor(d / 2);
    }
    a = Math.floor(a / 2);
    e = 2 * e + 1;
  }
  return v;
}
```

```cpp
#include <utility>
#include <vector>

std::vector<int> pairwiseSort(std::vector<int> v) {
    int n = (int)v.size();
    int a = n / 2;
    // 組の大小をそろえる段
    int gap = 1;
    while (gap < n) {
        for (int i = 0; i + gap < n; i++) {
            if (i / gap % 2 == 0) {
                if (v[i] > v[i + gap]) {
                    std::swap(v[i], v[i + gap]);
                }
            }
        }
        gap *= 2;
    }
    // 混ぜる段
    a = n / 4;
    int e = 1;
    while (a > 0) {
        int d = e;
        while (d > 0) {
            for (int i = 0; i + (d + 1) * a - a < n; i++) {
                int j = i + d * a;
                if (i / a % 2 == 1 && j < n) {
                    if (v[i] > v[j]) {
                        std::swap(v[i], v[j]);
                    }
                }
            }
            d = d / 2;
        }
        a = a / 2;
        e = 2 * e + 1;
    }
    return v;
}
```

```rust
fn pairwise_sort(v: &[i32]) -> Vec<i32> {
    let mut v = v.to_vec();
    let n = v.len() as i32;
    let mut a = n / 2;
    // 組の大小をそろえる段
    let mut gap: i32 = 1;
    while gap < n {
        let mut i: i32 = 0;
        while i + gap < n {
            if i / gap % 2 == 0 {
                if v[i as usize] > v[(i + gap) as usize] {
                    v.swap(i as usize, (i + gap) as usize);
                }
            }
            i += 1;
        }
        gap *= 2;
    }
    // 混ぜる段
    a = n / 4;
    let mut e: i32 = 1;
    while a > 0 {
        let mut d = e;
        while d > 0 {
            let mut i: i32 = 0;
            while i + (d + 1) * a - a < n {
                let j = i + d * a;
                if i / a % 2 == 1 && j < n {
                    if v[i as usize] > v[j as usize] {
                        v.swap(i as usize, j as usize);
                    }
                }
                i += 1;
            }
            d = d / 2;
        }
        a = a / 2;
        e = 2 * e + 1;
    }
    v
}
```

```csharp
static List<int> PairwiseSort(List<int> v)
{
    v = new List<int>(v);
    int n = v.Count;
    int a = n / 2;
    // 組の大小をそろえる段
    int gap = 1;
    while (gap < n)
    {
        for (int i = 0; i + gap < n; i++)
        {
            if (i / gap % 2 == 0)
            {
                if (v[i] > v[i + gap])
                {
                    (v[i], v[i + gap]) = (v[i + gap], v[i]);
                }
            }
        }
        gap *= 2;
    }
    // 混ぜる段
    a = n / 4;
    int e = 1;
    while (a > 0)
    {
        int d = e;
        while (d > 0)
        {
            for (int i = 0; i + (d + 1) * a - a < n; i++)
            {
                int j = i + d * a;
                if (i / a % 2 == 1 && j < n)
                {
                    if (v[i] > v[j])
                    {
                        (v[i], v[j]) = (v[j], v[i]);
                    }
                }
            }
            d = d / 2;
        }
        a = a / 2;
        e = 2 * e + 1;
    }
    return v;
}
```
