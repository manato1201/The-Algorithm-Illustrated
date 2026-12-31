---
name: 基数交換ソート
category: ソート
subcategory: 非比較ベース
complexity: O(n · ビット数)
summary: いちばん上のビットが 0 か 1 かで左右に分け、1 ビットずつ下がるソート。
---

## 概要

クイックソートの「基準の値」を「ビットの 0 と 1」に置きかえたもの。値どうしを比べず、ビットを見るだけで分けられる。上の桁から行う基数ソートの中で、余分な配列を使わない形。

## 仕組み

1. 最上位のビットに注目する
2. 左から 1 を、右から 0 を探して入れ替え、0 の組と 1 の組に分ける
3. それぞれの組を、次のビットで同じように分ける

## 特性・トレードオフ

- **計算量**: 値が b ビットなら O(nb)。n が大きく b が小さいほど有利
- **場所**: 入れ替えだけなので、配列をもう 1 本使わない
- **安定性**: 安定ではない(下の桁から行う基数ソートは安定)

## 実装例

`radixExchangeSort([5,3,14,9,1,12,7,10])` の結果は `[1,3,5,7,9,10,12,14]`(図と同じ入力)。

```python
def split(a: list[int], lo: int, hi: int, bit: int) -> None:
    if lo >= hi or bit < 0:
        return
    i = lo
    j = hi
    while i <= j:
        if a[i] >> bit & 1 == 0:
            i += 1
        else:
            a[i], a[j] = a[j], a[i]
            j -= 1
    split(a, lo, i - 1, bit - 1)
    split(a, i, hi, bit - 1)


def radix_exchange_sort(a: list[int]) -> list[int]:
    b = a[:]
    top = 0
    while max(b) >> top + 1 > 0:
        top += 1
    split(b, 0, len(b) - 1, top)
    return b
```

```typescript
function split(a: number[], lo: number, hi: number, bit: number): void {
  if (lo >= hi || bit < 0) {
    return;
  }
  let i = lo;
  let j = hi;
  while (i <= j) {
    if ((a[i] >> bit & 1) === 0) {
      i++;
    } else {
      [a[i], a[j]] = [a[j], a[i]];
      j--;
    }
  }
  split(a, lo, i - 1, bit - 1);
  split(a, i, hi, bit - 1);
}

function radixExchangeSort(a: number[]): number[] {
  const b = [...a];
  let top = 0;
  while (Math.max(...b) >> top + 1 > 0) {
    top++;
  }
  split(b, 0, b.length - 1, top);
  return b;
}
```

```cpp
#include <algorithm>
#include <utility>
#include <vector>

void split(std::vector<int>& a, int lo, int hi, int bit) {
    if (lo >= hi || bit < 0) {
        return;
    }
    int i = lo;
    int j = hi;
    while (i <= j) {
        if ((a[i] >> bit & 1) == 0) {
            i++;
        } else {
            std::swap(a[i], a[j]);
            j--;
        }
    }
    split(a, lo, i - 1, bit - 1);
    split(a, i, hi, bit - 1);
}

std::vector<int> radixExchangeSort(const std::vector<int>& a) {
    std::vector<int> b = a;
    int top = 0;
    while (*std::max_element(b.begin(), b.end()) >> top + 1 > 0) {
        top++;
    }
    split(b, 0, (int)b.size() - 1, top);
    return b;
}
```

```rust
fn split(a: &mut Vec<i32>, lo: i32, hi: i32, bit: i32) {
    if lo >= hi || bit < 0 {
        return;
    }
    let mut i = lo;
    let mut j = hi;
    while i <= j {
        if a[i as usize] >> bit & 1 == 0 {
            i += 1;
        } else {
            a.swap(i as usize, j as usize);
            j -= 1;
        }
    }
    split(a, lo, i - 1, bit - 1);
    split(a, i, hi, bit - 1);
}

fn radix_exchange_sort(a: &[i32]) -> Vec<i32> {
    let mut b = a.to_vec();
    let mut top: i32 = 0;
    while *b.iter().max().unwrap() >> top + 1 > 0 {
        top += 1;
    }
    let hi = b.len() as i32 - 1;
    split(&mut b, 0, hi, top);
    b
}
```

```csharp
static void Split(List<int> a, int lo, int hi, int bit)
{
    if (lo >= hi || bit < 0)
    {
        return;
    }
    int i = lo;
    int j = hi;
    while (i <= j)
    {
        if ((a[i] >> bit & 1) == 0)
        {
            i++;
        }
        else
        {
            (a[i], a[j]) = (a[j], a[i]);
            j--;
        }
    }
    Split(a, lo, i - 1, bit - 1);
    Split(a, i, hi, bit - 1);
}

static List<int> RadixExchangeSort(List<int> a)
{
    var b = new List<int>(a);
    int top = 0;
    while (b.Max() >> top + 1 > 0)
    {
        top++;
    }
    Split(b, 0, b.Count - 1, top);
    return b;
}
```
