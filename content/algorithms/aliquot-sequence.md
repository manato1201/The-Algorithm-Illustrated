---
name: 約数の和の列
category: 数論・暗号
subcategory: 素数判定・素因数分解
complexity: O(段数 × √n)
summary: 「自分以外の約数の和」を取り続けて、完全数や友愛数を見つける。
---

## 概要

6 の約数 1・2・3 の和は 6 に戻る(完全数)。220 と 284 は互いの和になる(友愛数)。古代から知られる遊びだが、276 から始めた列が止まるのかどうかは、いまも分かっていない。

## 仕組み

1. 自分以外の約数の和を求める
2. その和について、同じことを繰り返す
3. 1 に着く、または前に出た数に戻ったら終わり

## 特性・トレードオフ

- **1 に着くとき**: 途中で素数になった(素数の約数の和は 1)
- **輪になるとき**: 長さ 1 が完全数、2 が友愛数、3 以上が社交数
- **速くする**: 約数は √n までの組で見つかる

## 実装例

`aliquot(562)` の結果は `[562,284,220,284]`(図と同じ入力)。

```python
def aliquot(n: int) -> list[int]:
    seen = [n]
    v = n
    while True:
        total = 1
        d = 2
        while d * d <= v:
            if v % d == 0:
                total += d
                if d * d != v:
                    total += v // d
            d += 1
        if v == 1:
            total = 0
        back = total in seen
        seen.append(total)
        if back or total <= 1:
            return seen
        v = total
    return seen
```

```typescript
function aliquot(n: number): number[] {
  const seen: number[] = [n];
  let v = n;
  while (true) {
    let total = 1;
    for (let d = 2; d * d <= v; d++) {
      if (v % d === 0) {
        total += d;
        if (d * d !== v) {
          total += Math.floor(v / d);
        }
      }
    }
    if (v === 1) {
      total = 0;
    }
    const back = seen.includes(total);
    seen.push(total);
    if (back || total <= 1) {
      return seen;
    }
    v = total;
  }
  return seen;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> aliquot(int n) {
    std::vector<int> seen = {n};
    int v = n;
    while (true) {
        int total = 1;
        for (int d = 2; d * d <= v; d++) {
            if (v % d == 0) {
                total += d;
                if (d * d != v) {
                    total += v / d;
                }
            }
        }
        if (v == 1) {
            total = 0;
        }
        bool back = std::find(seen.begin(), seen.end(), total) != seen.end();
        seen.push_back(total);
        if (back || total <= 1) {
            return seen;
        }
        v = total;
    }
    return seen;
}
```

```rust
fn aliquot(n: i32) -> Vec<i32> {
    let mut seen = vec![n];
    let mut v = n;
    loop {
        let mut total: i32 = 1;
        let mut d: i32 = 2;
        while d * d <= v {
            if v % d == 0 {
                total += d;
                if d * d != v {
                    total += v / d;
                }
            }
            d += 1;
        }
        if v == 1 {
            total = 0;
        }
        let back = seen.contains(&total);
        seen.push(total);
        if back || total <= 1 {
            return seen;
        }
        v = total;
    }
    seen
}
```

```csharp
static List<int> Aliquot(int n)
{
    var seen = new List<int> { n };
    int v = n;
    while (true)
    {
        int total = 1;
        for (int d = 2; d * d <= v; d++)
        {
            if (v % d == 0)
            {
                total += d;
                if (d * d != v)
                {
                    total += v / d;
                }
            }
        }
        if (v == 1)
        {
            total = 0;
        }
        bool back = seen.Contains(total);
        seen.Add(total);
        if (back || total <= 1)
        {
            return seen;
        }
        v = total;
    }
    return seen;
}
```
