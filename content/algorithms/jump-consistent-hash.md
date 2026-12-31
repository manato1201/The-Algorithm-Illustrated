---
name: ジャンプ一貫ハッシュ
category: 分散システム
subcategory: データ分散・整合性
complexity: O(log 台数)
summary: 表を 1 つも持たず、短い式で「次に引っ越す台数」へ飛びながら、キーの置き場所を決める。
---

## 概要

コンシステントハッシュは、輪の上に点を何千個も置く表が要る。2014 年、グーグルのランピングとヴィーチは、「台数が 1 つ増えるたび、キーは 1/台数 の確率で新しい台へ引っ越す」ことを、くじを引きながら一気に飛んで調べる 5 行ほどの式にした。

## 仕組み

1. キーを種にして、くじを引く
2. くじから、次に引っ越す台数へ飛ぶ
3. 台数を超えたら、最後にいた台が置き場所

## 特性・トレードオフ

- **長所**: 表が要らず、台を足したときの引っ越しが最も少ない
- **弱点**: 台は番号の最後だけで増減できる

## 実装例

`jumpHash([7,21,35,58,90,123],10)` の結果は `[3,3,2,7,0,9]`(図と同じ入力)。

```python
import math

def jump_hash(keys: list[int], n: int) -> list[int]:
    out: list[int] = []
    for key in keys:
        s = key * 16807 % 2147483647 * 16807 % 2147483647
        b = -1
        j = 0
        while j < n:
            b = j
            s = s * 16807 % 2147483647
            j = math.floor((b + 1) * (2147483647 / s))
        out.append(b)
    return out
```

```typescript
function jumpHash(keys: number[], n: number): number[] {
  const out: number[] = [];
  for (const key of keys) {
    let s = ((key * 16807) % 2147483647 * 16807) % 2147483647;
    let b = -1;
    let j = 0;
    while (j < n) {
      b = j;
      s = (s * 16807) % 2147483647;
      j = Math.floor((b + 1) * (2147483647 / s));
    }
    out.push(b);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<long long> jumpHash(const std::vector<long long>& keys, long long n) {
    std::vector<long long> out;
    for (long long key : keys) {
        long long s = key * 16807 % 2147483647 * 16807 % 2147483647;
        long long b = -1;
        long long j = 0;
        while (j < n) {
            b = j;
            s = s * 16807 % 2147483647;
            j = (long long)std::floor((b + 1) * ((double)2147483647 / s));
        }
        out.push_back(b);
    }
    return out;
}
```

```rust
fn jump_hash(keys: &[i64], n: i64) -> Vec<i64> {
    let mut out: Vec<i64> = vec![];
    for &key in keys {
        let mut s = key * 16807 % 2147483647 * 16807 % 2147483647;
        let mut b: i64 = -1;
        let mut j: i64 = 0;
        while j < n {
            b = j;
            s = s * 16807 % 2147483647;
            j = ((b + 1) as f64 * (2147483647.0 / s as f64)).floor() as i64;
        }
        out.push(b);
    }
    out
}
```

```csharp
static List<long> JumpHash(List<long> keys, long n)
{
    var @out = new List<long>();
    foreach (long key in keys)
    {
        long s = key * 16807 % 2147483647 * 16807 % 2147483647;
        long b = -1;
        long j = 0;
        while (j < n)
        {
            b = j;
            s = s * 16807 % 2147483647;
            j = (long)Math.Floor((b + 1) * ((double)2147483647 / s));
        }
        @out.Add(b);
    }
    return @out;
}
```
