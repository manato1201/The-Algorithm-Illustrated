---
name: 数論変換
category: 数論・暗号
subcategory: 高速演算
complexity: O(n log n)
summary: 高速フーリエ変換を、複素数の代わりに整数の余りだけで行う。
---

## 概要

フーリエ変換を小数で計算すると、丸めの誤差が出る。「何回か掛けると 1 に戻る数」さえあればよいので、素数の世界の原始根で代用できる。誤差がまったく出ず、大きな整数や多項式の掛け算に使われる。

## 仕組み

1. 長さ n の 1 の n 乗根 w を、原始根から作る
2. 番号のビットを逆さにした順に並べ替える
3. 長さ 2, 4, 8, … の組に分け、足し引きと w の掛け算で合わせる

## 特性・トレードオフ

- **計算量**: O(n log n)
- **素数の条件**: p − 1 が n で割り切れること(998244353 がよく使われる)
- **もとに戻す**: w の逆数で同じことをして、n で割る

## 実装例

`ntt([3,1,4,1,5,9,2,6],17,9)` の結果は `[14,13,7,11,14,1,14,1]`(図と同じ入力)。

```python
def ntt(a: list[int], p: int, root: int) -> list[int]:
    n = len(a)
    x = a[:]
    i = 1
    j = 0
    while i < n:
        bit = n // 2
        while j & bit != 0:
            j ^= bit
            bit = bit // 2
        j ^= bit
        if i < j:
            x[i], x[j] = x[j], x[i]
        i += 1
    len_ = 2
    while len_ <= n:
        # 長さ len 用の根。len 乗すると 1 に戻る
        w = root
        k = n
        while k > len_:
            w = w * w % p
            k = k // 2
        for s in range(0, n, len_):
            t = 1
            half = len_ // 2
            for k in range(half):
                u = x[s + k]
                v = x[s + k + half] * t % p
                x[s + k] = (u + v) % p
                x[s + k + half] = (u - v) % p
                t = t * w % p
        len_ *= 2
    return x
```

```typescript
function ntt(a: number[], p: number, root: number): number[] {
  const n = a.length;
  const x = [...a];
  for (let i = 1, j = 0; i < n; i++) {
    let bit = Math.floor(n / 2);
    while ((j & bit) !== 0) {
      j ^= bit;
      bit = Math.floor(bit / 2);
    }
    j ^= bit;
    if (i < j) {
      [x[i], x[j]] = [x[j], x[i]];
    }
  }
  for (let len = 2; len <= n; len *= 2) {
    // 長さ len 用の根。len 乗すると 1 に戻る
    let w = root;
    for (let k = n; k > len; k = Math.floor(k / 2)) {
      w = w * w % p;
    }
    for (let s = 0; s < n; s += len) {
      let t = 1;
      const half = Math.floor(len / 2);
      for (let k = 0; k < half; k++) {
        const u = x[s + k];
        const v = x[s + k + half] * t % p;
        x[s + k] = (u + v) % p;
        x[s + k + half] = (((u - v) % p) + p) % p;
        t = t * w % p;
      }
    }
  }
  return x;
}
```

```cpp
#include <utility>
#include <vector>

std::vector<int> ntt(const std::vector<int>& a, int p, int root) {
    int n = (int)a.size();
    std::vector<int> x = a;
    for (int i = 1, j = 0; i < n; i++) {
        int bit = n / 2;
        while ((j & bit) != 0) {
            j ^= bit;
            bit = bit / 2;
        }
        j ^= bit;
        if (i < j) {
            std::swap(x[i], x[j]);
        }
    }
    for (int len = 2; len <= n; len *= 2) {
        // 長さ len 用の根。len 乗すると 1 に戻る
        int w = root;
        for (int k = n; k > len; k = k / 2) {
            w = w * w % p;
        }
        for (int s = 0; s < n; s += len) {
            int t = 1;
            int half = len / 2;
            for (int k = 0; k < half; k++) {
                int u = x[s + k];
                int v = x[s + k + half] * t % p;
                x[s + k] = (u + v) % p;
                x[s + k + half] = ((u - v) % p + p) % p;
                t = t * w % p;
            }
        }
    }
    return x;
}
```

```rust
fn ntt(a: &[i32], p: i32, root: i32) -> Vec<i32> {
    let n = a.len() as i32;
    let mut x = a.to_vec();
    let mut i: i32 = 1;
    let mut j: i32 = 0;
    while i < n {
        let mut bit = n / 2;
        while j & bit != 0 {
            j ^= bit;
            bit = bit / 2;
        }
        j ^= bit;
        if i < j {
            x.swap(i as usize, j as usize);
        }
        i += 1;
    }
    let mut len: i32 = 2;
    while len <= n {
        // 長さ len 用の根。len 乗すると 1 に戻る
        let mut w = root;
        let mut k = n;
        while k > len {
            w = w * w % p;
            k = k / 2;
        }
        for s in (0..n).step_by(len as usize) {
            let mut t: i32 = 1;
            let half = len / 2;
            for k in 0..half {
                let u = x[(s + k) as usize];
                let v = x[(s + k + half) as usize] * t % p;
                x[(s + k) as usize] = (u + v) % p;
                x[(s + k + half) as usize] = (u - v).rem_euclid(p);
                t = t * w % p;
            }
        }
        len *= 2;
    }
    x
}
```

```csharp
static List<int> Ntt(List<int> a, int p, int root)
{
    int n = a.Count;
    var x = new List<int>(a);
    for (int i = 1, j = 0; i < n; i++)
    {
        int bit = n / 2;
        while ((j & bit) != 0)
        {
            j ^= bit;
            bit = bit / 2;
        }
        j ^= bit;
        if (i < j)
        {
            (x[i], x[j]) = (x[j], x[i]);
        }
    }
    for (int len = 2; len <= n; len *= 2)
    {
        // 長さ len 用の根。len 乗すると 1 に戻る
        int w = root;
        for (int k = n; k > len; k = k / 2)
        {
            w = w * w % p;
        }
        for (int s = 0; s < n; s += len)
        {
            int t = 1;
            int half = len / 2;
            for (int k = 0; k < half; k++)
            {
                int u = x[s + k];
                int v = x[s + k + half] * t % p;
                x[s + k] = (u + v) % p;
                x[s + k + half] = ((u - v) % p + p) % p;
                t = t * w % p;
            }
        }
    }
    return x;
}
```
