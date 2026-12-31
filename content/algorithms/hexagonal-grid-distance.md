---
name: 六角形マスの距離と範囲
category: ゲーム
subcategory: 手続き型コンテンツ生成
complexity: "1 組が O(1)"
summary: 六角形のマスを「足すと 0 になる 3 つの数」で表すと、距離も範囲も簡単な式になる。
---

## 概要

四角いマスでは、斜めに動くと距離が 1.4 倍になってしまう。六角形なら、どのとなりも同じ遠さになるので、戦争や探検のゲームで好まれてきた。並びがずれていて計算が面倒だが、立方体を斜めに切った面とみなせば、3 つの座標の足し引きだけで済む。

## 仕組み

1. マスを q, r, s(q + r + s = 0)で表す
2. 距離は、3 つの差の大きさのうち最大のもの
3. 距離 n 以下のマスは、q と r の範囲を決めて列挙する

## 特性・トレードオフ

- **距離 n 以下のマスの数**: 3n(n + 1) + 1
- **動き方**: 6 つの向きは、3 つの数の 1 つを +1、別の 1 つを −1 する

## 実装例

`hexRings(3)` の結果は `[1,6,12,18]`(図と同じ入力)。

```python
def hex_rings(most: int) -> list[int]:
    out = [0] * (most + 1)
    for n in range(most + 1):
        for q in range(-n, n + 1):
            for r in range(max(-n, -q - n), min(n, -q + n) + 1):
                s = -q - r
                if max(abs(q), max(abs(r), abs(s))) == n:
                    out[n] += 1
    return out
```

```typescript
function hexRings(most: number): number[] {
  const out = Array<number>(most + 1).fill(0);
  for (let n = 0; n <= most; n++) {
    for (let q = -n; q <= n; q++) {
      for (let r = Math.max(-n, -q - n); r <= Math.min(n, -q + n); r++) {
        const s = -q - r;
        if (Math.max(Math.abs(q), Math.max(Math.abs(r), Math.abs(s))) === n) {
          out[n]++;
        }
      }
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<int> hexRings(int most) {
    std::vector<int> out(most + 1, 0);
    for (int n = 0; n <= most; n++) {
        for (int q = -n; q <= n; q++) {
            for (int r = std::max(-n, -q - n); r <= std::min(n, -q + n); r++) {
                int s = -q - r;
                if (std::max(std::abs(q), std::max(std::abs(r), std::abs(s))) == n) {
                    out[n]++;
                }
            }
        }
    }
    return out;
}
```

```rust
fn hex_rings(most: i32) -> Vec<i32> {
    let mut out = vec![0; (most + 1) as usize];
    for n in 0..=most {
        for q in -n..=n {
            for r in (-n).max(-q - n)..=n.min(-q + n) {
                let s = -q - r;
                if q.abs().max(r.abs().max(s.abs())) == n {
                    out[n as usize] += 1;
                }
            }
        }
    }
    out
}
```

```csharp
static List<int> HexRings(int most)
{
    List<int> @out = Enumerable.Repeat(0, most + 1).ToList();
    for (int n = 0; n <= most; n++)
    {
        for (int q = -n; q <= n; q++)
        {
            for (int r = Math.Max(-n, -q - n); r <= Math.Min(n, -q + n); r++)
            {
                int s = -q - r;
                if (Math.Max(Math.Abs(q), Math.Max(Math.Abs(r), Math.Abs(s))) == n)
                {
                    @out[n]++;
                }
            }
        }
    }
    return @out;
}
```
