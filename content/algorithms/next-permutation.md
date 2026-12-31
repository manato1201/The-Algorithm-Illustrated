---
name: 次の順列
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: "1 回が O(n)"
summary: いまの並びの次に大きい並びを、右端から崩れる場所を探し、入れ替えて裏返すだけで作る。
---

## 概要

全部の並び方を順に試すとき、いくつ試したかを覚えていなくても、いまの並びだけから次が作れると便利だ。14 世紀のインドの数学者ナーラーヤナが、すでにこの手順を書いている。C++ の標準ライブラリにも同じ名前で入っている。

## 仕組み

1. 右から見て、初めて「左 < 右」になる場所を探す
2. その左の数より大きい数を、右端から探して入れ替える
3. その場所より右を裏返す

## 特性・トレードオフ

- **計算量**: 1 回 O(n)、全部を並べるとならして 1 回あたり一定
- **終わり**: 全部が大きい順なら、次はない

## 実装例

`nextPermutation([2,4,1,3],7)` の結果は `[3,4,2,1]`(図と同じ入力)。

```python
def next_permutation(start: list[int], times: int) -> list[int]:
    a = start[:]
    n = len(a)
    for t in range(times):
        i = n - 2
        while i >= 0 and a[i] >= a[i + 1]:
            i -= 1
        if i < 0:
            break
        j = n - 1
        while a[j] <= a[i]:
            j -= 1
        a[i], a[j] = a[j], a[i]
        l = i + 1
        r = n - 1
        while l < r:
            a[l], a[r] = a[r], a[l]
            l += 1
            r -= 1
    return a
```

```typescript
function nextPermutation(start: number[], times: number): number[] {
  const a = [...start];
  const n = a.length;
  for (let t = 0; t < times; t++) {
    let i = n - 2;
    while (i >= 0 && a[i] >= a[i + 1]) {
      i--;
    }
    if (i < 0) {
      break;
    }
    let j = n - 1;
    while (a[j] <= a[i]) {
      j--;
    }
    [a[i], a[j]] = [a[j], a[i]];
    let l = i + 1;
    let r = n - 1;
    while (l < r) {
      [a[l], a[r]] = [a[r], a[l]];
      l++;
      r--;
    }
  }
  return a;
}
```

```cpp
#include <utility>
#include <vector>

std::vector<int> nextPermutation(const std::vector<int>& start, int times) {
    std::vector<int> a = start;
    int n = (int)a.size();
    for (int t = 0; t < times; t++) {
        int i = n - 2;
        while (i >= 0 && a[i] >= a[i + 1]) {
            i--;
        }
        if (i < 0) {
            break;
        }
        int j = n - 1;
        while (a[j] <= a[i]) {
            j--;
        }
        std::swap(a[i], a[j]);
        int l = i + 1;
        int r = n - 1;
        while (l < r) {
            std::swap(a[l], a[r]);
            l++;
            r--;
        }
    }
    return a;
}
```

```rust
fn next_permutation(start: &[i32], times: i32) -> Vec<i32> {
    let mut a = start.to_vec();
    let n = a.len() as i32;
    for t in 0..times {
        let mut i = n - 2;
        while i >= 0 && a[i as usize] >= a[(i + 1) as usize] {
            i -= 1;
        }
        if i < 0 {
            break;
        }
        let mut j = n - 1;
        while a[j as usize] <= a[i as usize] {
            j -= 1;
        }
        a.swap(i as usize, j as usize);
        let mut l = i + 1;
        let mut r = n - 1;
        while l < r {
            a.swap(l as usize, r as usize);
            l += 1;
            r -= 1;
        }
    }
    a
}
```

```csharp
static List<int> NextPermutation(List<int> start, int times)
{
    var a = new List<int>(start);
    int n = a.Count;
    for (int t = 0; t < times; t++)
    {
        int i = n - 2;
        while (i >= 0 && a[i] >= a[i + 1])
        {
            i--;
        }
        if (i < 0)
        {
            break;
        }
        int j = n - 1;
        while (a[j] <= a[i])
        {
            j--;
        }
        (a[i], a[j]) = (a[j], a[i]);
        int l = i + 1;
        int r = n - 1;
        while (l < r)
        {
            (a[l], a[r]) = (a[r], a[l]);
            l++;
            r--;
        }
    }
    return a;
}
```
