---
name: ポインタジャンピング
category: 並行処理・並列アルゴリズム
subcategory: 並列計算パターン
complexity: O(log n) 段
summary: 全員が同時に「次の次」へ矢印をつなぎ替え、長い列の端までの距離を log n 段で求める。
---

## 概要

つながった列の端までの距離は、1 つずつたどれば n 回かかる。ところが全員が同時に「次の人の次」を自分の次にすると、矢印の長さが毎回 2 倍になる。1979 年にワイリーが示したこの方法は、並列計算でいちばん基本の道具になっている。

## 仕組み

1. 全員が、次の人の距離を自分の距離に足す
2. 同時に、次の人を「次の人の次」に変える
3. 全員の矢印が端に届くまでくり返す

## 特性・トレードオフ

- **段の数**: log₂ n。仕事の合計は n log n
- **応用**: 木の根を探す、連結成分、式の計算

## 実装例

`pointerJump([3,0,6,4,7,2,1,7])` の結果は `[3,4,6,2,1,7,5,0]`(図と同じ入力)。

```python
def pointer_jump(next_: list[int]) -> list[int]:
    n = len(next_)
    to = next_[:]
    dist = [0] * n
    for i in range(n):
        dist[i] = 0 if to[i] == i else 1
    more = True
    step = 0
    while more:
        more = False
        step += 1
        t = to[:]
        d = dist[:]
        for i in range(n):
            d[i] = dist[i] + dist[to[i]]
            t[i] = to[to[i]]
            if t[i] != to[i]:
                more = True
        to = t
        dist = d
    return dist
```

```typescript
function pointerJump(next: number[]): number[] {
  const n = next.length;
  let to = [...next];
  let dist = Array<number>(n).fill(0);
  for (let i = 0; i < n; i++) {
    dist[i] = to[i] === i ? 0 : 1;
  }
  let more = true;
  let step = 0;
  while (more) {
    more = false;
    step++;
    const t = [...to];
    const d = [...dist];
    for (let i = 0; i < n; i++) {
      d[i] = dist[i] + dist[to[i]];
      t[i] = to[to[i]];
      if (t[i] !== to[i]) {
        more = true;
      }
    }
    to = t;
    dist = d;
  }
  return dist;
}
```

```cpp
#include <vector>

std::vector<int> pointerJump(const std::vector<int>& next) {
    int n = (int)next.size();
    std::vector<int> to = next;
    std::vector<int> dist(n, 0);
    for (int i = 0; i < n; i++) {
        dist[i] = to[i] == i ? 0 : 1;
    }
    bool more = true;
    int step = 0;
    while (more) {
        more = false;
        step++;
        std::vector<int> t = to;
        std::vector<int> d = dist;
        for (int i = 0; i < n; i++) {
            d[i] = dist[i] + dist[to[i]];
            t[i] = to[to[i]];
            if (t[i] != to[i]) {
                more = true;
            }
        }
        to = t;
        dist = d;
    }
    return dist;
}
```

```rust
fn pointer_jump(next: &[i32]) -> Vec<i32> {
    let n = next.len() as i32;
    let mut to = next.to_vec();
    let mut dist = vec![0; n as usize];
    for i in 0..n {
        dist[i as usize] = if to[i as usize] == i { 0 } else { 1 };
    }
    let mut more = true;
    let mut step: i32 = 0;
    while more {
        more = false;
        step += 1;
        let mut t = to.clone();
        let mut d = dist.clone();
        for i in 0..n {
            d[i as usize] = dist[i as usize] + dist[to[i as usize] as usize];
            t[i as usize] = to[to[i as usize] as usize];
            if t[i as usize] != to[i as usize] {
                more = true;
            }
        }
        to = t.clone();
        dist = d.clone();
    }
    dist
}
```

```csharp
static List<int> PointerJump(List<int> next)
{
    int n = next.Count;
    var to = new List<int>(next);
    List<int> dist = Enumerable.Repeat(0, n).ToList();
    for (int i = 0; i < n; i++)
    {
        dist[i] = to[i] == i ? 0 : 1;
    }
    bool more = true;
    int step = 0;
    while (more)
    {
        more = false;
        step++;
        var t = new List<int>(to);
        var d = new List<int>(dist);
        for (int i = 0; i < n; i++)
        {
            d[i] = dist[i] + dist[to[i]];
            t[i] = to[to[i]];
            if (t[i] != to[i])
            {
                more = true;
            }
        }
        to = t;
        dist = d;
    }
    return dist;
}
```
