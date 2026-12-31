---
name: k 番目の順列(階乗進法)
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n²)
summary: 順番の番号を階乗の位で割っていき、途中を作らずに k 番目の並びを直接求める。
---

## 概要

4 つの並びは 24 通りあり、先頭が同じものは 6 通りずつ固まっている。だから番号を 6 で割れば先頭が決まる。1888 年、レイサンが示したこの「階乗の位で数える」方法を使うと、順列を番号 1 つで表せるので、並びをそのまま表の添え字に使える。

## 仕組み

1. 残りの数の個数を m として、番号を (m−1)! で割る
2. 商の番目の数を取り出して並べる
3. 余りを次の番号として、くり返す

## 特性・トレードオフ

- **計算量**: 取り出しを木で行えば O(n log n)
- **逆**: 並びから番号も同じ考えで求められる

## 実装例

`kthPermutation([1,2,3,4,5],86)` の結果は `[4,3,2,1,5]`(図と同じ入力)。

```python
def kth_permutation(items: list[int], index: int) -> list[int]:
    left = items[:]
    out: list[int] = []
    k = index
    fact = 1
    for i in range(1, len(items)):
        fact *= i
    while len(left) > 0:
        q = k // fact
        out.append(left[q])
        left.pop(q)
        k %= fact
        if len(left) > 0:
            fact = fact // len(left)
    return out
```

```typescript
function kthPermutation(items: number[], index: number): number[] {
  const left = [...items];
  const out: number[] = [];
  let k = index;
  let fact = 1;
  for (let i = 1; i < items.length; i++) {
    fact *= i;
  }
  while (left.length > 0) {
    const q = Math.floor(k / fact);
    out.push(left[q]);
    left.splice(q, 1);
    k %= fact;
    if (left.length > 0) {
      fact = Math.floor(fact / left.length);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> kthPermutation(const std::vector<int>& items, int index) {
    std::vector<int> left = items;
    std::vector<int> out;
    int k = index;
    int fact = 1;
    for (int i = 1; i < (int)items.size(); i++) {
        fact *= i;
    }
    while ((int)left.size() > 0) {
        int q = k / fact;
        out.push_back(left[q]);
        left.erase(left.begin() + q);
        k %= fact;
        if ((int)left.size() > 0) {
            fact = fact / (int)left.size();
        }
    }
    return out;
}
```

```rust
fn kth_permutation(items: &[i32], index: i32) -> Vec<i32> {
    let mut left = items.to_vec();
    let mut out: Vec<i32> = vec![];
    let mut k = index;
    let mut fact: i32 = 1;
    for i in 1..items.len() as i32 {
        fact *= i;
    }
    while left.len() as i32 > 0 {
        let q = k / fact;
        out.push(left[q as usize]);
        left.remove(q as usize);
        k %= fact;
        if left.len() as i32 > 0 {
            fact = fact / left.len() as i32;
        }
    }
    out
}
```

```csharp
static List<int> KthPermutation(List<int> items, int index)
{
    var left = new List<int>(items);
    var @out = new List<int>();
    int k = index;
    int fact = 1;
    for (int i = 1; i < items.Count; i++)
    {
        fact *= i;
    }
    while (left.Count > 0)
    {
        int q = k / fact;
        @out.Add(left[q]);
        left.RemoveAt((int)(q));
        k %= fact;
        if (left.Count > 0)
        {
            fact = fact / left.Count;
        }
    }
    return @out;
}
```
