---
name: スローソート
category: ソート
subcategory: 比較ベース
complexity: n の多項式より大きい
summary: 「わざと手間を増やす」ことを真面目に突き詰めた、教材としてのソート。
---

## 概要

分割統治が仕事を減らすのとは逆に、「増やして降参する」方針で作られたソート。最大を求めるために半分ずつを丸ごと整列し、最大だけを右端に置いて、残りをもう一度最初から整列する。どこに無駄があるかを考える題材になる。

## 仕組み

1. 左半分と右半分を、それぞれ整列する
2. 両方の右端を比べて、大きい方を全体の右端に置く
3. 最大を除いた残りを、もう一度はじめから整列する

## 特性・トレードオフ

- **計算量**: n^(log₂ n / 2) より速く増える。10 個でも遅い
- **無駄の所**: 半分ずつの整列の結果を、最大を知るためだけに使って捨てる
- **学べること**: 同じ「分ける」でも、結果を使い回さなければ速くならない

## 実装例

`slowSort([4,2,5,1,3])` の結果は `[1,2,3,4,5]`(図と同じ入力)。

```python
def slow(a: list[int], lo: int, hi: int) -> None:
    if lo >= hi:
        return
    mid = (lo + hi) // 2
    slow(a, lo, mid)
    slow(a, mid + 1, hi)
    flip = a[mid] > a[hi]
    if flip:
        a[mid], a[hi] = a[hi], a[mid]
    slow(a, lo, hi - 1)


def slow_sort(a: list[int]) -> list[int]:
    b = a[:]
    slow(b, 0, len(b) - 1)
    return b
```

```typescript
function slow(a: number[], lo: number, hi: number): void {
  if (lo >= hi) {
    return;
  }
  const mid = Math.floor((lo + hi) / 2);
  slow(a, lo, mid);
  slow(a, mid + 1, hi);
  const flip = a[mid] > a[hi];
  if (flip) {
    [a[mid], a[hi]] = [a[hi], a[mid]];
  }
  slow(a, lo, hi - 1);
}

function slowSort(a: number[]): number[] {
  const b = [...a];
  slow(b, 0, b.length - 1);
  return b;
}
```

```cpp
#include <utility>
#include <vector>

void slow(std::vector<int>& a, int lo, int hi) {
    if (lo >= hi) {
        return;
    }
    int mid = (lo + hi) / 2;
    slow(a, lo, mid);
    slow(a, mid + 1, hi);
    bool flip = a[mid] > a[hi];
    if (flip) {
        std::swap(a[mid], a[hi]);
    }
    slow(a, lo, hi - 1);
}

std::vector<int> slowSort(const std::vector<int>& a) {
    std::vector<int> b = a;
    slow(b, 0, (int)b.size() - 1);
    return b;
}
```

```rust
fn slow(a: &mut Vec<i32>, lo: i32, hi: i32) {
    if lo >= hi {
        return;
    }
    let mid = (lo + hi) / 2;
    slow(a, lo, mid);
    slow(a, mid + 1, hi);
    let flip = a[mid as usize] > a[hi as usize];
    if flip {
        a.swap(mid as usize, hi as usize);
    }
    slow(a, lo, hi - 1);
}

fn slow_sort(a: &[i32]) -> Vec<i32> {
    let mut b = a.to_vec();
    let hi = b.len() as i32 - 1;
    slow(&mut b, 0, hi);
    b
}
```

```csharp
static void Slow(List<int> a, int lo, int hi)
{
    if (lo >= hi)
    {
        return;
    }
    int mid = (lo + hi) / 2;
    Slow(a, lo, mid);
    Slow(a, mid + 1, hi);
    bool flip = a[mid] > a[hi];
    if (flip)
    {
        (a[mid], a[hi]) = (a[hi], a[mid]);
    }
    Slow(a, lo, hi - 1);
}

static List<int> SlowSort(List<int> a)
{
    var b = new List<int>(a);
    Slow(b, 0, b.Count - 1);
    return b;
}
```
