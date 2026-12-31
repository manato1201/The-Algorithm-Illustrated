---
name: ゼータ変換
category: 数論・暗号
subcategory: 高速演算
complexity: O(n 2ⁿ)
summary: 「自分の部分集合すべての合計」を、全部の集合について一度に求める。
---

## 概要

集合ごとに部分集合を並べて足すと 3ⁿ 回かかる。要素を 1 つずつ「入っていてもいなくてもよい」に緩めていけば、n × 2ⁿ 回で済む。累積和を n 次元に広げたものと見ることができる。

## 仕組み

1. 表 f[集合] を用意する
2. 要素 i ごとに、i を含む集合へ「i を除いた集合」の値を足す
3. 全部の要素が済めば、部分集合の合計になる

## 特性・トレードオフ

- **計算量**: 20 要素なら 35 億回が 2000 万回になる
- **見方**: 各軸に沿った累積和を、順に n 回とる
- **逆**: 足す代わりに引けば、もとに戻る(メビウス変換)

## 実装例

`zeta([1,2,0,3,4,0,1,2])` の結果は `[1,3,1,6,5,7,6,13]`(図と同じ入力)。

```python
def zeta(f: list[int]) -> list[int]:
    g = f[:]
    n = 0
    while 1 << n < len(g):
        n += 1
    for i in range(n):
        for s in range(len(g)):
            if s >> i & 1 == 0:
                continue
            g[s] += g[s ^ 1 << i]
    return g
```

```typescript
function zeta(f: number[]): number[] {
  const g = [...f];
  let n = 0;
  while (1 << n < g.length) {
    n++;
  }
  for (let i = 0; i < n; i++) {
    for (let s = 0; s < g.length; s++) {
      if ((s >> i & 1) === 0) {
        continue;
      }
      g[s] += g[s ^ 1 << i];
    }
  }
  return g;
}
```

```cpp
#include <vector>

std::vector<int> zeta(const std::vector<int>& f) {
    std::vector<int> g = f;
    int n = 0;
    while (1 << n < (int)g.size()) {
        n++;
    }
    for (int i = 0; i < n; i++) {
        for (int s = 0; s < (int)g.size(); s++) {
            if ((s >> i & 1) == 0) {
                continue;
            }
            g[s] += g[s ^ 1 << i];
        }
    }
    return g;
}
```

```rust
fn zeta(f: &[i32]) -> Vec<i32> {
    let mut g = f.to_vec();
    let mut n: i32 = 0;
    while 1 << n < g.len() as i32 {
        n += 1;
    }
    for i in 0..n {
        for s in 0..g.len() as i32 {
            if s >> i & 1 == 0 {
                continue;
            }
            g[s as usize] += g[(s ^ 1 << i) as usize];
        }
    }
    g
}
```

```csharp
static List<int> Zeta(List<int> f)
{
    var g = new List<int>(f);
    int n = 0;
    while (1 << n < g.Count)
    {
        n++;
    }
    for (int i = 0; i < n; i++)
    {
        for (int s = 0; s < g.Count; s++)
        {
            if ((s >> i & 1) == 0)
            {
                continue;
            }
            g[s] += g[s ^ 1 << i];
        }
    }
    return g;
}
```
