---
name: サークルソート
category: ソート
subcategory: 比較ベース
complexity: O(n log n log n)(平均)
summary: 両端どうしを内側へ向かって比べ、半分に分けて同じことを繰り返すソート。
---

## 概要

配列を円のように丸めて、向かい合う値どうしを比べる、という発想のソート。離れた値を先に入れ替えるので、小さい値が一気に前へ動く。1 周では終わらないことがあり、入れ替えがなくなるまで周回する。

## 仕組み

1. 左端と右端を比べ、逆順なら入れ替える。両方を 1 つ内側へ進める
2. 真ん中まで来たら、左半分と右半分で同じことをする
3. 全体で 1 回も入れ替えがなくなるまで、最初から繰り返す

## 特性・トレードオフ

- **計算量**: 1 周が O(n log n)。周回は、ふつう log n 回ほどで終わる
- **安定性**: 離れた値を入れ替えるので、同じ値の順番は保たれない
- **特徴**: 比べる相手が値によらず決まっているので、並列に比べやすい

## 実装例

`circleSort([6,7,8,9,2,5,3,4])` の結果は `[2,3,4,5,6,7,8,9]`(図と同じ入力)。

```python
def circle_pass(a: list[int], lo: int, hi: int) -> int:
    if lo >= hi:
        return 0
    swaps = 0
    i = lo
    j = hi
    while i < j:
        flip = a[i] > a[j]
        if flip:
            a[i], a[j] = a[j], a[i]
            swaps += 1
        i += 1
        j -= 1
    mid = (lo + hi) // 2
    swaps += circle_pass(a, lo, mid)
    swaps += circle_pass(a, mid + 1, hi)
    return swaps


def circle_sort(a: list[int]) -> list[int]:
    a = a[:]
    while circle_pass(a, 0, len(a) - 1) > 0:
        pass
    return a
```

```typescript
function circlePass(a: number[], lo: number, hi: number): number {
  if (lo >= hi) {
    return 0;
  }
  let swaps = 0;
  let i = lo;
  let j = hi;
  while (i < j) {
    const flip = a[i] > a[j];
    if (flip) {
      [a[i], a[j]] = [a[j], a[i]];
      swaps++;
    }
    i++;
    j--;
  }
  const mid = Math.floor((lo + hi) / 2);
  swaps += circlePass(a, lo, mid);
  swaps += circlePass(a, mid + 1, hi);
  return swaps;
}

function circleSort(a: number[]): number[] {
  a = [...a];
  while (circlePass(a, 0, a.length - 1) > 0) {
  }
  return a;
}
```

```cpp
#include <utility>
#include <vector>

int circlePass(std::vector<int>& a, int lo, int hi) {
    if (lo >= hi) {
        return 0;
    }
    int swaps = 0;
    int i = lo;
    int j = hi;
    while (i < j) {
        bool flip = a[i] > a[j];
        if (flip) {
            std::swap(a[i], a[j]);
            swaps++;
        }
        i++;
        j--;
    }
    int mid = (lo + hi) / 2;
    swaps += circlePass(a, lo, mid);
    swaps += circlePass(a, mid + 1, hi);
    return swaps;
}

std::vector<int> circleSort(std::vector<int> a) {
    while (circlePass(a, 0, (int)a.size() - 1) > 0) {
    }
    return a;
}
```

```rust
fn circle_pass(a: &mut Vec<i32>, lo: i32, hi: i32) -> i32 {
    if lo >= hi {
        return 0;
    }
    let mut swaps: i32 = 0;
    let mut i = lo;
    let mut j = hi;
    while i < j {
        let flip = a[i as usize] > a[j as usize];
        if flip {
            a.swap(i as usize, j as usize);
            swaps += 1;
        }
        i += 1;
        j -= 1;
    }
    let mid = (lo + hi) / 2;
    swaps += circle_pass(a, lo, mid);
    swaps += circle_pass(a, mid + 1, hi);
    swaps
}

fn circle_sort(a: &[i32]) -> Vec<i32> {
    let mut a = a.to_vec();
    while { let hi = a.len() as i32 - 1; circle_pass(&mut a, 0, hi) } > 0 {
    }
    a
}
```

```csharp
static int CirclePass(List<int> a, int lo, int hi)
{
    if (lo >= hi)
    {
        return 0;
    }
    int swaps = 0;
    int i = lo;
    int j = hi;
    while (i < j)
    {
        bool flip = a[i] > a[j];
        if (flip)
        {
            (a[i], a[j]) = (a[j], a[i]);
            swaps++;
        }
        i++;
        j--;
    }
    int mid = (lo + hi) / 2;
    swaps += CirclePass(a, lo, mid);
    swaps += CirclePass(a, mid + 1, hi);
    return swaps;
}

static List<int> CircleSort(List<int> a)
{
    a = new List<int>(a);
    while (CirclePass(a, 0, a.Count - 1) > 0)
    {
    }
    return a;
}
```
