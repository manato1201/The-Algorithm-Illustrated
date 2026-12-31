---
name: 並べ替えを何回もくり返す
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)
summary: 同じ並べ替えを何億回くり返した結果を、並べ替えを「輪」に分けて、輪の長さで割った余りだけ進めることで一気に求める。
---

## 概要

どんな並べ替えも、いくつかの輪に分かれる。長さ 3 の輪は、3 回で必ず元に戻る。だから何回くり返しても、余りの分だけ進めばよい。全部が元に戻るまでの回数は、輪の長さの最小公倍数になる。カードを切り混ぜて元に戻る回数も、これで分かる。

## 仕組み

1. まだ見ていない所から、行き先をたどる
2. 元の所に戻ったら、輪が 1 つできる
3. 回数を輪の長さで割った余りだけ、輪の上を進める

## 特性・トレードオフ

- **元に戻るまで**: 輪の長さの最小公倍数

## 実装例

`permutationPower([2,4,5,6,1,0,7,3,8],1000000001)` の結果は `[5,4,0,7,1,2,3,6,8]`(図と同じ入力)。

```python
def permutation_power(p: list[int], times: int) -> list[int]:
    n = len(p)
    out = [-1] * n
    for s in range(n):
        if out[s] >= 0:
            continue
        ring = [s]
        v = p[s]
        while v != s:
            ring.append(v)
            v = p[v]
        go = times % len(ring)
        for i in range(len(ring)):
            out[ring[i]] = ring[(i + go) % len(ring)]
    return out
```

```typescript
function permutationPower(p: number[], times: number): number[] {
  const n = p.length;
  const out = Array<number>(n).fill(-1);
  for (let s = 0; s < n; s++) {
    if (out[s] >= 0) {
      continue;
    }
    const ring = [s];
    let v = p[s];
    while (v !== s) {
      ring.push(v);
      v = p[v];
    }
    const go = times % ring.length;
    for (let i = 0; i < ring.length; i++) {
      out[ring[i]] = ring[(i + go) % ring.length];
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> permutationPower(const std::vector<int>& p, int times) {
    int n = (int)p.size();
    std::vector<int> out(n, -1);
    for (int s = 0; s < n; s++) {
        if (out[s] >= 0) {
            continue;
        }
        std::vector<int> ring = {s};
        int v = p[s];
        while (v != s) {
            ring.push_back(v);
            v = p[v];
        }
        int go = times % (int)ring.size();
        for (int i = 0; i < (int)ring.size(); i++) {
            out[ring[i]] = ring[(i + go) % (int)ring.size()];
        }
    }
    return out;
}
```

```rust
fn permutation_power(p: &[i32], times: i32) -> Vec<i32> {
    let n = p.len() as i32;
    let mut out = vec![-1; n as usize];
    for s in 0..n {
        if out[s as usize] >= 0 {
            continue;
        }
        let mut ring = vec![s];
        let mut v = p[s as usize];
        while v != s {
            ring.push(v);
            v = p[v as usize];
        }
        let go = times % ring.len() as i32;
        for i in 0..ring.len() as i32 {
            out[ring[i as usize] as usize] = ring[((i + go) % ring.len() as i32) as usize];
        }
    }
    out
}
```

```csharp
static List<int> PermutationPower(List<int> p, int times)
{
    int n = p.Count;
    List<int> @out = Enumerable.Repeat(-1, n).ToList();
    for (int s = 0; s < n; s++)
    {
        if (@out[s] >= 0)
        {
            continue;
        }
        var ring = new List<int> { s };
        int v = p[s];
        while (v != s)
        {
            ring.Add(v);
            v = p[v];
        }
        int go = times % ring.Count;
        for (int i = 0; i < ring.Count; i++)
        {
            @out[ring[i]] = ring[(i + go) % ring.Count];
        }
    }
    return @out;
}
```
