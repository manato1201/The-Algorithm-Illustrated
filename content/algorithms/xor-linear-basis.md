---
name: xor の線形基底
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n × 桁数)
summary: たくさんの数を、xor で作れる数の種類を変えずに、桁の数以下の「部品」へまとめる。
---

## 概要

いくつか選んで xor した最大の値はいくつか。選び方は 2ⁿ 通りもある。xor は「桁ごとに 2 で割った余りの足し算」なので、連立方程式の掃き出し法がそのまま使える。何万個の数も、桁の数だけの部品に縮められ、質問にすぐ答えられるようになる。

## 仕組み

1. 数の、いちばん上の桁を見る
2. その桁の部品があれば xor して消し、次の桁へ進む
3. なければ、その数を新しい部品にする。0 になったら、もう作れる数

## 特性・トレードオフ

- **作れる数の種類**: 部品が k 個なら 2ᵏ 通り
- **最大の値**: 上の桁の部品から順に、大きくなるなら xor する

## 実装例

`maxXor([12,10,6,7,3,9])` の結果は `15`(図と同じ入力)。

```python
def max_xor(data: list[int]) -> int:
    base = [0] * 4
    for x in data:
        v = x
        for b in range(3, -1, -1):
            if v >> b & 1 == 0:
                continue
            if base[b] == 0:
                base[b] = v
                break
            v ^= base[b]
    out = 0
    for b in range(3, -1, -1):
        out = max(out, out ^ base[b])
    return out
```

```typescript
function maxXor(data: number[]): number {
  const base = Array<number>(4).fill(0);
  for (const x of data) {
    let v = x;
    for (let b = 3; b >= 0; b--) {
      if ((v >> b & 1) === 0) {
        continue;
      }
      if (base[b] === 0) {
        base[b] = v;
        break;
      }
      v ^= base[b];
    }
  }
  let out = 0;
  for (let b = 3; b >= 0; b--) {
    out = Math.max(out, out ^ base[b]);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

int maxXor(const std::vector<int>& data) {
    std::vector<int> base(4, 0);
    for (int x : data) {
        int v = x;
        for (int b = 3; b >= 0; b--) {
            if ((v >> b & 1) == 0) {
                continue;
            }
            if (base[b] == 0) {
                base[b] = v;
                break;
            }
            v ^= base[b];
        }
    }
    int out = 0;
    for (int b = 3; b >= 0; b--) {
        out = std::max(out, out ^ base[b]);
    }
    return out;
}
```

```rust
fn max_xor(data: &[i32]) -> i32 {
    let mut base = vec![0; 4];
    for &x in data {
        let mut v = x;
        for b in (0..=3).rev() {
            if v >> b & 1 == 0 {
                continue;
            }
            if base[b as usize] == 0 {
                base[b as usize] = v;
                break;
            }
            v ^= base[b as usize];
        }
    }
    let mut out: i32 = 0;
    for b in (0..=3).rev() {
        out = out.max(out ^ base[b as usize]);
    }
    out
}
```

```csharp
static int MaxXor(List<int> data)
{
    List<int> @base = Enumerable.Repeat(0, 4).ToList();
    foreach (int x in data)
    {
        int v = x;
        for (int b = 3; b >= 0; b--)
        {
            if ((v >> b & 1) == 0)
            {
                continue;
            }
            if (@base[b] == 0)
            {
                @base[b] = v;
                break;
            }
            v ^= @base[b];
        }
    }
    int @out = 0;
    for (int b = 3; b >= 0; b--)
    {
        @out = Math.Max(@out, @out ^ @base[b]);
    }
    return @out;
}
```
