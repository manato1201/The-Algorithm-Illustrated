---
name: 並べて最大の数を作る
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n log n)
summary: いくつかの数を並べてつなげ、できる数をいちばん大きくする。
---

## 概要

9 と 34 と 3 なら、大きい順の 34・9・3 ではなく 9・34・3 がよい。3 と 34 はどちらが先か。2 つだけを両方の順でつなげて比べれば、34|3 と 3|34 で決まる。この比べ方で並べ替えると、全体でも最大になる。

## 仕組み

1. 2 つの数 a, b を、ab と ba の両方につなげて比べる
2. 大きくなる方の順番にする
3. この決まりで並べ替えて、全部つなげる

## 特性・トレードオフ

- **計算量**: 並べ替えの O(n log n)
- **正しい理由**: この比べ方は「順番」として矛盾しない
- **考え方**: 全体の並びの問題を、2 つの比べ方に落とす

## 実装例

`largestNumber([3,30,34,5,9])` の結果は `[9,5,34,3,30]`(図と同じ入力)。

```python
def joined(a: int, b: int) -> int:
    shift = 1
    while shift <= b:
        shift *= 10
    return a * shift + b


def largest_number(a: list[int]) -> list[int]:
    a = a[:]
    n = len(a)
    for i in range(1, n):
        for j in range(i, 0, -1):
            front = joined(a[j - 1], a[j])
            back = joined(a[j], a[j - 1])
            if back <= front:
                break
            a[j - 1], a[j] = a[j], a[j - 1]
    return a
```

```typescript
function joined(a: number, b: number): number {
  let shift = 1;
  while (shift <= b) {
    shift *= 10;
  }
  return a * shift + b;
}

function largestNumber(a: number[]): number[] {
  a = [...a];
  const n = a.length;
  for (let i = 1; i < n; i++) {
    for (let j = i; j > 0; j--) {
      const front = joined(a[j - 1], a[j]);
      const back = joined(a[j], a[j - 1]);
      if (back <= front) {
        break;
      }
      [a[j - 1], a[j]] = [a[j], a[j - 1]];
    }
  }
  return a;
}
```

```cpp
#include <utility>
#include <vector>

int joined(int a, int b) {
    int shift = 1;
    while (shift <= b) {
        shift *= 10;
    }
    return a * shift + b;
}

std::vector<int> largestNumber(std::vector<int> a) {
    int n = (int)a.size();
    for (int i = 1; i < n; i++) {
        for (int j = i; j > 0; j--) {
            int front = joined(a[j - 1], a[j]);
            int back = joined(a[j], a[j - 1]);
            if (back <= front) {
                break;
            }
            std::swap(a[j - 1], a[j]);
        }
    }
    return a;
}
```

```rust
fn joined(a: i32, b: i32) -> i32 {
    let mut shift: i32 = 1;
    while shift <= b {
        shift *= 10;
    }
    a * shift + b
}

fn largest_number(a: &[i32]) -> Vec<i32> {
    let mut a = a.to_vec();
    let n = a.len() as i32;
    for i in 1..n {
        for j in (1..=i).rev() {
            let front = joined(a[(j - 1) as usize], a[j as usize]);
            let back = joined(a[j as usize], a[(j - 1) as usize]);
            if back <= front {
                break;
            }
            a.swap((j - 1) as usize, j as usize);
        }
    }
    a
}
```

```csharp
static int Joined(int a, int b)
{
    int shift = 1;
    while (shift <= b)
    {
        shift *= 10;
    }
    return a * shift + b;
}

static List<int> LargestNumber(List<int> a)
{
    a = new List<int>(a);
    int n = a.Count;
    for (int i = 1; i < n; i++)
    {
        for (int j = i; j > 0; j--)
        {
            int front = Joined(a[j - 1], a[j]);
            int back = Joined(a[j], a[j - 1]);
            if (back <= front)
            {
                break;
            }
            (a[j - 1], a[j]) = (a[j], a[j - 1]);
        }
    }
    return a;
}
```
