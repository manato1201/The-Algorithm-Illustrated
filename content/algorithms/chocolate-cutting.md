---
name: チョコレートを切る順番
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n log n)
summary: 線ごとに値段の違う板を全部切り離すとき、高い線から先に切ると、かかる値段がいちばん安くなる。
---

## 概要

横に 1 回切ると、縦の線は 2 つの板に分かれて、2 回切らなければならなくなる。だから値段の高い線は、かけらが少ないうちに切ってしまいたい。となりどうしの順番を入れ替えて比べるだけで正しさを示せるので、「入れ替えの証明」の入門としてよく出される。

## 仕組み

1. 縦と横の線の値段を、高い順に並べる
2. 高い方の線を 1 本選んで切る
3. 横に切る値段は、いまの縦の分かれた数を掛ける
4. 全部切るまでくり返す

## 特性・トレードオフ

- **注意**: 切る回数でなく、値段の合計を考えている

## 実装例

`cutChocolate([2,1,3,1,4],[4,1,2])` の結果は `42`(図と同じ入力)。

```python
def cut_chocolate(down: list[int], across: list[int]) -> int:
    a = down[:]
    b = across[:]
    a.sort(key=lambda x: -x)
    b.sort(key=lambda x: -x)
    i = 0
    j = 0
    out = 0
    while i < len(a) or j < len(b):
        if j == len(b) or i < len(a) and a[i] >= b[j]:
            out += a[i] * (j + 1)
            i += 1
        else:
            out += b[j] * (i + 1)
            j += 1
    return out
```

```typescript
function cutChocolate(down: number[], across: number[]): number {
  const a = [...down];
  const b = [...across];
  a.sort((x, y) => -x - -y);
  b.sort((x, y) => -x - -y);
  let i = 0;
  let j = 0;
  let out = 0;
  while (i < a.length || j < b.length) {
    if (j === b.length || i < a.length && a[i] >= b[j]) {
      out += a[i] * (j + 1);
      i++;
    } else {
      out += b[j] * (i + 1);
      j++;
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

int cutChocolate(const std::vector<int>& down, const std::vector<int>& across) {
    std::vector<int> a = down;
    std::vector<int> b = across;
    std::stable_sort(a.begin(), a.end(), [&](const auto& x, const auto& y) { return -x < -y; });
    std::stable_sort(b.begin(), b.end(), [&](const auto& x, const auto& y) { return -x < -y; });
    int i = 0;
    int j = 0;
    int out = 0;
    while (i < (int)a.size() || j < (int)b.size()) {
        if (j == (int)b.size() || i < (int)a.size() && a[i] >= b[j]) {
            out += a[i] * (j + 1);
            i++;
        } else {
            out += b[j] * (i + 1);
            j++;
        }
    }
    return out;
}
```

```rust
fn cut_chocolate(down: &[i32], across: &[i32]) -> i32 {
    let mut a = down.to_vec();
    let mut b = across.to_vec();
    a.sort_by_key(|&x| -x);
    b.sort_by_key(|&x| -x);
    let mut i: i32 = 0;
    let mut j: i32 = 0;
    let mut out: i32 = 0;
    while i < a.len() as i32 || j < b.len() as i32 {
        if j == b.len() as i32 || i < a.len() as i32 && a[i as usize] >= b[j as usize] {
            out += a[i as usize] * (j + 1);
            i += 1;
        } else {
            out += b[j as usize] * (i + 1);
            j += 1;
        }
    }
    out
}
```

```csharp
static int CutChocolate(List<int> down, List<int> across)
{
    var a = new List<int>(down);
    var b = new List<int>(across);
    a = a.OrderBy(x => -x).ToList();
    b = b.OrderBy(x => -x).ToList();
    int i = 0;
    int j = 0;
    int @out = 0;
    while (i < a.Count || j < b.Count)
    {
        if (j == b.Count || i < a.Count && a[i] >= b[j])
        {
            @out += a[i] * (j + 1);
            i++;
        }
        else
        {
            @out += b[j] * (i + 1);
            j++;
        }
    }
    return @out;
}
```
