---
name: ジャカード係数(集合の似ている度合い)
category: 情報検索・ランキング
subcategory: スコアリング
complexity: O(2 つの集合の大きさ)
summary: "2 つの集合の「重なりの数 ÷ 合わせた数」で似ている度合いを測る。並べた番号を両方から進めるだけで求まる。"
---

## 概要

1901 年、植物学者のジャカードが、アルプスの 2 つの場所に生える草花がどれくらい似ているかを表すために考えた。大きさの違う集合でも 0〜1 にそろうので、文書のそっくりさや、買った物の似た客を探すのに広く使われている。ミンハッシュは、この値を速く見積もるための工夫。

## 仕組み

1. 両方の集合を、小さい順に並べる
2. 先頭を比べ、同じなら重なりを 1 増やして両方進める
3. 違えば、小さい方だけを進める
4. 重なり ÷ (合計の個数 − 重なり) が答え

## 特性・トレードオフ

- **距離にすると**: 1 − 係数 は、きちんと距離の性質を満たす

## 実装例

`jaccard([1,3,4,7,9,12],[2,3,7,8,9,10,12])` の結果は `0.4444`(図と同じ入力)。

```python
def jaccard(a: list[int], b: list[int]) -> float:
    i = 0
    j = 0
    both = 0
    while i < len(a) and j < len(b):
        if a[i] == b[j]:
            both += 1
            i += 1
            j += 1
        elif a[i] < b[j]:
            i += 1
        else:
            j += 1
    out = both / (len(a) + len(b) - both)
    return out
```

```typescript
function jaccard(a: number[], b: number[]): number {
  let i = 0;
  let j = 0;
  let both = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      both++;
      i++;
      j++;
    } else if (a[i] < b[j]) {
      i++;
    } else {
      j++;
    }
  }
  const out = both / (a.length + b.length - both);
  return out;
}
```

```cpp
#include <vector>

double jaccard(const std::vector<int>& a, const std::vector<int>& b) {
    int i = 0;
    int j = 0;
    int both = 0;
    while (i < (int)a.size() && j < (int)b.size()) {
        if (a[i] == b[j]) {
            both++;
            i++;
            j++;
        } else if (a[i] < b[j]) {
            i++;
        } else {
            j++;
        }
    }
    double out = (double)both / ((int)a.size() + (int)b.size() - both);
    return out;
}
```

```rust
fn jaccard(a: &[i32], b: &[i32]) -> f64 {
    let mut i: i32 = 0;
    let mut j: i32 = 0;
    let mut both: i32 = 0;
    while i < a.len() as i32 && j < b.len() as i32 {
        if a[i as usize] == b[j as usize] {
            both += 1;
            i += 1;
            j += 1;
        } else if a[i as usize] < b[j as usize] {
            i += 1;
        } else {
            j += 1;
        }
    }
    let out = both as f64 / (a.len() as i32 + b.len() as i32 - both) as f64;
    out
}
```

```csharp
static double Jaccard(List<int> a, List<int> b)
{
    int i = 0;
    int j = 0;
    int both = 0;
    while (i < a.Count && j < b.Count)
    {
        if (a[i] == b[j])
        {
            both++;
            i++;
            j++;
        }
        else if (a[i] < b[j])
        {
            i++;
        }
        else
        {
            j++;
        }
    }
    double @out = (double)both / (a.Count + b.Count - both);
    return @out;
}
```
