---
name: 集合を XOR の印で比べる
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n + 問いの数)
summary: 物ごとにでたらめな大きい数を割り当て、集合の印をその XOR にすると、2 つの区間が同じ集合かどうかを一瞬で比べられる。
---

## 概要

集合をそのまま比べると、大きさだけ手間がかかる。XOR は順番に関係なく、同じ物を 2 回入れると消える。大きなでたらめの数を使えば、違う集合の印がたまたま同じになる見込みはとても小さい。チェスの局面を覚えるゾブリストハッシュと同じ考え。

## 仕組み

1. 物の種類ごとに、でたらめな数を決める
2. 初めて出た物だけを XOR していき、先頭からの印を作る
3. 2 つの列の印を比べる
4. 同じなら、集合が同じとみなす

## 特性・トレードオフ

- **注意**: 間違える見込みは 0 ではない。64 ビットなら、まず起きない

## 実装例

`sameSets([1,2,2,3,1,4],[2,1,3,3,4,2],7)` の結果は `[2,4,6]`(図と同じ入力)。

```python
def same_sets(a: list[int], b: list[int], seed: int) -> list[int]:
    tag = [0] * 8
    out: list[int] = []
    seen_a = [0] * 8
    seen_b = [0] * 8
    s = seed
    ha = 0
    hb = 0
    for k in range(8):
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        tag[k] = s % 4096
    for i in range(len(a)):
        if seen_a[a[i]] == 0:
            ha ^= tag[a[i]]
        if seen_b[b[i]] == 0:
            hb ^= tag[b[i]]
        seen_a[a[i]] = 1
        seen_b[b[i]] = 1
        if ha == hb:
            out.append(i + 1)
    return out
```

```typescript
function sameSets(a: number[], b: number[], seed: number): number[] {
  const tag = Array<number>(8).fill(0);
  const out: number[] = [];
  const seenA = Array<number>(8).fill(0);
  const seenB = Array<number>(8).fill(0);
  let s = seed;
  let ha = 0;
  let hb = 0;
  for (let k = 0; k < 8; k++) {
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    tag[k] = s % 4096;
  }
  for (let i = 0; i < a.length; i++) {
    if (seenA[a[i]] === 0) {
      ha ^= tag[a[i]];
    }
    if (seenB[b[i]] === 0) {
      hb ^= tag[b[i]];
    }
    seenA[a[i]] = 1;
    seenB[b[i]] = 1;
    if (ha === hb) {
      out.push(i + 1);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<long long> sameSets(const std::vector<long long>& a, const std::vector<long long>& b, long long seed) {
    std::vector<long long> tag(8, 0);
    std::vector<long long> out;
    std::vector<long long> seenA(8, 0);
    std::vector<long long> seenB(8, 0);
    long long s = seed;
    long long ha = 0;
    long long hb = 0;
    for (long long k = 0; k < 8; k++) {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        tag[k] = s % 4096;
    }
    for (long long i = 0; i < (long long)a.size(); i++) {
        if (seenA[a[i]] == 0) {
            ha ^= tag[a[i]];
        }
        if (seenB[b[i]] == 0) {
            hb ^= tag[b[i]];
        }
        seenA[a[i]] = 1;
        seenB[b[i]] = 1;
        if (ha == hb) {
            out.push_back(i + 1);
        }
    }
    return out;
}
```

```rust
fn same_sets(a: &[i64], b: &[i64], seed: i64) -> Vec<i64> {
    let mut tag = vec![0; 8];
    let mut out: Vec<i64> = vec![];
    let mut seen_a = vec![0; 8];
    let mut seen_b = vec![0; 8];
    let mut s = seed;
    let mut ha: i64 = 0;
    let mut hb: i64 = 0;
    for k in 0..8 {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        tag[k as usize] = s % 4096;
    }
    for i in 0..a.len() as i64 {
        if seen_a[a[i as usize] as usize] == 0 {
            ha ^= tag[a[i as usize] as usize];
        }
        if seen_b[b[i as usize] as usize] == 0 {
            hb ^= tag[b[i as usize] as usize];
        }
        seen_a[a[i as usize] as usize] = 1;
        seen_b[b[i as usize] as usize] = 1;
        if ha == hb {
            out.push(i + 1);
        }
    }
    out
}
```

```csharp
static List<long> SameSets(List<long> a, List<long> b, long seed)
{
    List<long> tag = Enumerable.Repeat((long)0, 8).ToList();
    var @out = new List<long>();
    List<long> seenA = Enumerable.Repeat((long)0, 8).ToList();
    List<long> seenB = Enumerable.Repeat((long)0, 8).ToList();
    long s = seed;
    long ha = 0;
    long hb = 0;
    for (long k = 0; k < 8; k++)
    {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        tag[(int)k] = s % 4096;
    }
    for (long i = 0; i < a.Count; i++)
    {
        if (seenA[(int)a[(int)i]] == 0)
        {
            ha ^= tag[(int)a[(int)i]];
        }
        if (seenB[(int)b[(int)i]] == 0)
        {
            hb ^= tag[(int)b[(int)i]];
        }
        seenA[(int)a[(int)i]] = 1;
        seenB[(int)b[(int)i]] = 1;
        if (ha == hb)
        {
            @out.Add(i + 1);
        }
    }
    return @out;
}
```
