---
name: 品質によるトリミング
category: バイオインフォマティクス
subcategory: ゲノムアセンブリ
complexity: O(n)
summary: 読み取りの確かさが低い端を、合計が最も小さくなる所で切り落とす。
---

## 概要

DNA を読む機械は、終わりに近づくほど間違いが増える。1998 年、グリーンの作った Phred は、1 文字ごとに間違いの確率を「Q20 = 100 回に 1 回」のように数で付けた。低い所で単純に切ると 1 つの外れで切れてしまうので、足し合わせて最もよい切り場所を選ぶ。

## 仕組み

1. 右端から順に「品質 − 基準」を足していく
2. 合計が最も小さくなった場所を覚える
3. そこから右を切り落とす

## 特性・トレードオフ

- **計算量**: 長さに比例
- **Q の意味**: Q = −10 × log₁₀(間違いの確率)

## 実装例

`trimEnd([35,38,36,34,37,30,33,28,12,25,18,9,21,7,5],20)` の結果は `8`(図と同じ入力)。

```python
def trim_end(q: list[int], base: int) -> int:
    total = 0
    low = 0
    cut = len(q)
    for i in range(len(q) - 1, -1, -1):
        total += q[i] - base
        best = total < low
        if best:
            low = total
            cut = i
        if total > 0:
            break
    return cut
```

```typescript
function trimEnd(q: number[], base: number): number {
  let total = 0;
  let low = 0;
  let cut = q.length;
  for (let i = q.length - 1; i >= 0; i--) {
    total += q[i] - base;
    const best = total < low;
    if (best) {
      low = total;
      cut = i;
    }
    if (total > 0) {
      break;
    }
  }
  return cut;
}
```

```cpp
#include <vector>

int trimEnd(const std::vector<int>& q, int base) {
    int total = 0;
    int low = 0;
    int cut = (int)q.size();
    for (int i = (int)q.size() - 1; i >= 0; i--) {
        total += q[i] - base;
        bool best = total < low;
        if (best) {
            low = total;
            cut = i;
        }
        if (total > 0) {
            break;
        }
    }
    return cut;
}
```

```rust
fn trim_end(q: &[i32], base: i32) -> i32 {
    let mut total: i32 = 0;
    let mut low: i32 = 0;
    let mut cut = q.len() as i32;
    for i in (0..=q.len() as i32 - 1).rev() {
        total += q[i as usize] - base;
        let best = total < low;
        if best {
            low = total;
            cut = i;
        }
        if total > 0 {
            break;
        }
    }
    cut
}
```

```csharp
static int TrimEnd(List<int> q, int @base)
{
    int total = 0;
    int low = 0;
    int cut = q.Count;
    for (int i = q.Count - 1; i >= 0; i--)
    {
        total += q[i] - @base;
        bool best = total < low;
        if (best)
        {
            low = total;
            cut = i;
        }
        if (total > 0)
        {
            break;
        }
    }
    return cut;
}
```
