---
name: 桁が増えていく最大の数
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(桁数)
summary: n 以下で、左から右へ桁が減らない数のうち、最大のものを求める。
---

## 概要

332 なら 299。桁が減っている場所を見つけたら、その前の桁を 1 減らし、後ろは全部 9 にすればよい。右から見ていくと、減らしたことで前の桁との関係が崩れても、続けて直していける。

## 仕組み

1. 右から左へ、隣り合う桁を比べる
2. 前の桁の方が大きければ、前の桁を 1 減らし、そこから右に印を付ける
3. 印から右を全部 9 にする

## 特性・トレードオフ

- **計算量**: 桁の数だけ
- **右から見る理由**: 直した影響が左へ伝わるから

## 実装例

`monotone([6,6,8,4,2,7])` の結果は `[6,6,7,9,9,9]`(図と同じ入力)。

```python
def monotone(d: list[int]) -> list[int]:
    d = d[:]
    n = len(d)
    mark = n
    for i in range(n - 1, 0, -1):
        bad = d[i - 1] > d[i]
        if bad:
            d[i - 1] -= 1
            mark = i
    for i in range(mark, n):
        d[i] = 9
    return d
```

```typescript
function monotone(d: number[]): number[] {
  d = [...d];
  const n = d.length;
  let mark = n;
  for (let i = n - 1; i > 0; i--) {
    const bad = d[i - 1] > d[i];
    if (bad) {
      d[i - 1]--;
      mark = i;
    }
  }
  for (let i = mark; i < n; i++) {
    d[i] = 9;
  }
  return d;
}
```

```cpp
#include <vector>

std::vector<int> monotone(std::vector<int> d) {
    int n = (int)d.size();
    int mark = n;
    for (int i = n - 1; i > 0; i--) {
        bool bad = d[i - 1] > d[i];
        if (bad) {
            d[i - 1]--;
            mark = i;
        }
    }
    for (int i = mark; i < n; i++) {
        d[i] = 9;
    }
    return d;
}
```

```rust
fn monotone(d: &[i32]) -> Vec<i32> {
    let mut d = d.to_vec();
    let n = d.len() as i32;
    let mut mark = n;
    for i in (1..=n - 1).rev() {
        let bad = d[(i - 1) as usize] > d[i as usize];
        if bad {
            d[(i - 1) as usize] -= 1;
            mark = i;
        }
    }
    for i in mark..n {
        d[i as usize] = 9;
    }
    d
}
```

```csharp
static List<int> Monotone(List<int> d)
{
    d = new List<int>(d);
    int n = d.Count;
    int mark = n;
    for (int i = n - 1; i > 0; i--)
    {
        bool bad = d[i - 1] > d[i];
        if (bad)
        {
            d[i - 1]--;
            mark = i;
        }
    }
    for (int i = mark; i < n; i++)
    {
        d[i] = 9;
    }
    return d;
}
```
