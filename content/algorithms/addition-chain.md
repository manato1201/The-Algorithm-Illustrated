---
name: 加算連鎖
category: 数論・暗号
subcategory: 高速演算
complexity: 指数時間(最短を探す場合)
summary: x の n 乗を、できるだけ少ない掛け算で作る順番を探す。
---

## 概要

2 乗を繰り返す方法で x¹⁵ を作ると 6 回かかるが、x³ を作って 5 乗すれば 5 回で済む。「前にある 2 つの数を足して次を作る」列の、最も短いものを探す問題になる。同じ指数を何度も使う暗号の計算で役に立つ。

## 仕組み

1. 1 から始め、前にある 2 つの数の和を次に加える
2. 目標に届くまで、長さの上限を 1 ずつ増やして探す
3. 最初に見つかった列が最短

## 特性・トレードオフ

- **2 乗の繰り返し**: 最短とは限らない(15、23、27 など)
- **枝を切る**: いまの最大を倍にし続けても届かないなら、やめる
- **難しさ**: 目標が 1 つでも、大きな数の最短を求めるのは難しい

## 実装例

`shortestChain(15)` の結果は `[1,2,4,5,10,15]`(図と同じ入力)。

```python
def extend(chain: list[int], n: int, limit: int) -> bool:
    last = chain[len(chain) - 1]
    if last == n:
        return True
    if len(chain) > limit:
        return False
    if last * (1 << limit + 1 - len(chain)) < n:
        return False
    for i in range(len(chain) - 1, -1, -1):
        next_ = last + chain[i]
        if next_ > n:
            continue
        chain.append(next_)
        if extend(chain, n, limit):
            return True
        chain.pop()
    return False


def shortest_chain(n: int) -> list[int]:
    for limit in range(1, 12):
        chain = [1]
        if extend(chain, n, limit):
            return chain
    return []
```

```typescript
function extend(chain: number[], n: number, limit: number): boolean {
  const last = chain[chain.length - 1];
  if (last === n) {
    return true;
  }
  if (chain.length > limit) {
    return false;
  }
  if (last * (1 << limit + 1 - chain.length) < n) {
    return false;
  }
  for (let i = chain.length - 1; i >= 0; i--) {
    const next = last + chain[i];
    if (next > n) {
      continue;
    }
    chain.push(next);
    if (extend(chain, n, limit)) {
      return true;
    }
    chain.pop()!;
  }
  return false;
}

function shortestChain(n: number): number[] {
  for (let limit = 1; limit < 12; limit++) {
    const chain: number[] = [1];
    if (extend(chain, n, limit)) {
      return chain;
    }
  }
  return [];
}
```

```cpp
#include <vector>

bool extend(std::vector<int>& chain, int n, int limit) {
    int last = chain[(int)chain.size() - 1];
    if (last == n) {
        return true;
    }
    if ((int)chain.size() > limit) {
        return false;
    }
    if (last * (1 << limit + 1 - (int)chain.size()) < n) {
        return false;
    }
    for (int i = (int)chain.size() - 1; i >= 0; i--) {
        int next = last + chain[i];
        if (next > n) {
            continue;
        }
        chain.push_back(next);
        if (extend(chain, n, limit)) {
            return true;
        }
        chain.pop_back();
    }
    return false;
}

std::vector<int> shortestChain(int n) {
    for (int limit = 1; limit < 12; limit++) {
        std::vector<int> chain = {1};
        if (extend(chain, n, limit)) {
            return chain;
        }
    }
    return std::vector<int>{};
}
```

```rust
fn extend(chain: &mut Vec<i32>, n: i32, limit: i32) -> bool {
    let last = chain[(chain.len() as i32 - 1) as usize];
    if last == n {
        return true;
    }
    if chain.len() as i32 > limit {
        return false;
    }
    if last * (1 << limit + 1 - chain.len() as i32) < n {
        return false;
    }
    for i in (0..=chain.len() as i32 - 1).rev() {
        let next = last + chain[i as usize];
        if next > n {
            continue;
        }
        chain.push(next);
        if extend(chain, n, limit) {
            return true;
        }
        chain.pop().unwrap();
    }
    false
}

fn shortest_chain(n: i32) -> Vec<i32> {
    for limit in 1..12 {
        let mut chain = vec![1];
        if extend(&mut chain, n, limit) {
            return chain;
        }
    }
    vec![]
}
```

```csharp
static bool Extend(List<int> chain, int n, int limit)
{
    int last = chain[chain.Count - 1];
    if (last == n)
    {
        return true;
    }
    if (chain.Count > limit)
    {
        return false;
    }
    if (last * (1 << limit + 1 - chain.Count) < n)
    {
        return false;
    }
    for (int i = chain.Count - 1; i >= 0; i--)
    {
        int next = last + chain[i];
        if (next > n)
        {
            continue;
        }
        chain.Add(next);
        if (Extend(chain, n, limit))
        {
            return true;
        }
        chain.RemoveAt(chain.Count - 1);
    }
    return false;
}

static List<int> ShortestChain(int n)
{
    for (int limit = 1; limit < 12; limit++)
    {
        var chain = new List<int> { 1 };
        if (Extend(chain, n, limit))
        {
            return chain;
        }
    }
    return new List<int>();
}
```
