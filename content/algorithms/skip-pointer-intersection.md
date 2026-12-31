---
name: スキップポインタ
category: 情報検索・ランキング
subcategory: スコアリング
complexity: O(√長さ) ずつ飛べる
summary: 長い文書番号の列に「ここまで飛べる」印を付けておき、短い列と合わせるときに、見なくてよい所を飛ばす。
---

## 概要

めずらしい語とよくある語を両方含む文書を探すとき、よくある語の長い列を 1 つずつ見るのはむだだ。1996 年、モファットとゾーベルは、列に飛び石を置いて、目標より小さいと分かる区間を丸ごと飛ばす方法で、検索の手間が大きく減ることを示した。

## 仕組み

1. 長い列に、√長さ ごとの飛び石を置く
2. 短い列の値を順に取り、長い列の飛び先を見る
3. 飛び先がまだ目標以下なら、一気に飛ぶ
4. 行き過ぎそうなら、1 つずつ進む

## 特性・トレードオフ

- **長所**: 片方がとても短いとき、ほとんどを見ずに済む
- **目安**: 長さ P なら、√P おきに置く

## 実装例

`skipIntersect([2,3,5,8,11,14,17,19,23,26,29,31,37,41,43,47],[8,30,41])` の結果は `[8,41]`(図と同じ入力)。

```python
import math

def skip_intersect(long: list[int], short: list[int]) -> list[int]:
    out: list[int] = []
    gap = math.floor(math.sqrt(len(long)))
    i = 0
    looks = 0
    for want in short:
        while i < len(long) and long[i] < want:
            looks += 1
            if i % gap == 0 and i + gap < len(long) and long[i + gap] <= want:
                i += gap
            else:
                i += 1
        if i < len(long) and long[i] == want:
            out.append(want)
        looks += 1
    return out
```

```typescript
function skipIntersect(long: number[], short: number[]): number[] {
  const out: number[] = [];
  const gap = Math.floor(Math.sqrt(long.length));
  let i = 0;
  let looks = 0;
  for (const want of short) {
    while (i < long.length && long[i] < want) {
      looks++;
      if (i % gap === 0 && i + gap < long.length && long[i + gap] <= want) {
        i += gap;
      } else {
        i++;
      }
    }
    if (i < long.length && long[i] === want) {
      out.push(want);
    }
    looks++;
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<int> skipIntersect(const std::vector<int>& long_, const std::vector<int>& short_) {
    std::vector<int> out;
    int gap = (int)std::floor(std::sqrt((int)long_.size()));
    int i = 0;
    int looks = 0;
    for (int want : short_) {
        while (i < (int)long_.size() && long_[i] < want) {
            looks++;
            if (i % gap == 0 && i + gap < (int)long_.size() && long_[i + gap] <= want) {
                i += gap;
            } else {
                i++;
            }
        }
        if (i < (int)long_.size() && long_[i] == want) {
            out.push_back(want);
        }
        looks++;
    }
    return out;
}
```

```rust
fn skip_intersect(long: &[i32], short: &[i32]) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    let gap = ((long.len() as i32) as f64).sqrt().floor() as i32;
    let mut i: i32 = 0;
    let mut looks: i32 = 0;
    for &want in short {
        while i < long.len() as i32 && long[i as usize] < want {
            looks += 1;
            if i % gap == 0 && i + gap < long.len() as i32 && long[(i + gap) as usize] <= want {
                i += gap;
            } else {
                i += 1;
            }
        }
        if i < long.len() as i32 && long[i as usize] == want {
            out.push(want);
        }
        looks += 1;
    }
    out
}
```

```csharp
static List<int> SkipIntersect(List<int> @long, List<int> @short)
{
    var @out = new List<int>();
    int gap = (int)Math.Floor(Math.Sqrt(@long.Count));
    int i = 0;
    int looks = 0;
    foreach (int want in @short)
    {
        while (i < @long.Count && @long[i] < want)
        {
            looks++;
            if (i % gap == 0 && i + gap < @long.Count && @long[i + gap] <= want)
            {
                i += gap;
            }
            else
            {
                i++;
            }
        }
        if (i < @long.Count && @long[i] == want)
        {
            @out.Add(want);
        }
        looks++;
    }
    return @out;
}
```
