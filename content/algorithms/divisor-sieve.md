---
name: 約数の個数の篩
category: 数論・暗号
subcategory: 素数判定・素因数分解
complexity: O(n log n)
summary: "1 から n までの全部の数について、約数の個数を一度に求める。"
---

## 概要

1 つずつ約数を探すと、数ごとに √n かかる。逆に「d の倍数すべてに 1 を足す」と考えれば、割り算を一度も使わずに済む。足す回数は n/1 + n/2 + n/3 + … で、n log n ほどにしかならない。

## 仕組み

1. 個数の表を 0 で始める
2. d = 1, 2, 3, … について、d の倍数に 1 を足す
3. 全部の d が済めば、表が約数の個数になる

## 特性・トレードオフ

- **計算量**: 調和級数の和なので O(n log n)
- **応用**: 足す数を d にすれば約数の和、完全数の判定にもなる
- **見方**: 「数の約数」を「約数の倍数」に置きかえる、篩の基本

## 実装例

`divisorCounts(24)` の結果は `[0,1,2,2,3,2,4,2,4,3,4,2,6,2,4,4,5,2,6,2,6,4,4,2,8]`(図と同じ入力)。

```python
def divisor_counts(n: int) -> list[int]:
    count = [0] * (n + 1)
    for d in range(1, n + 1):
        for k in range(d, n + 1, d):
            count[k] += 1
    return count
```

```typescript
function divisorCounts(n: number): number[] {
  const count = Array<number>(n + 1).fill(0);
  for (let d = 1; d <= n; d++) {
    for (let k = d; k <= n; k += d) {
      count[k]++;
    }
  }
  return count;
}
```

```cpp
#include <vector>

std::vector<int> divisorCounts(int n) {
    std::vector<int> count(n + 1, 0);
    for (int d = 1; d <= n; d++) {
        for (int k = d; k <= n; k += d) {
            count[k]++;
        }
    }
    return count;
}
```

```rust
fn divisor_counts(n: i32) -> Vec<i32> {
    let mut count = vec![0; (n + 1) as usize];
    for d in 1..=n {
        for k in (d..=n).step_by(d as usize) {
            count[k as usize] += 1;
        }
    }
    count
}
```

```csharp
static List<int> DivisorCounts(int n)
{
    List<int> count = Enumerable.Repeat(0, n + 1).ToList();
    for (int d = 1; d <= n; d++)
    {
        for (int k = d; k <= n; k += d)
        {
            count[k]++;
        }
    }
    return count;
}
```
