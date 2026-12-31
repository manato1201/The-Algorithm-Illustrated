---
name: 包除原理
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(2ᵏ)
summary: 重なりを引きすぎたら足し、足しすぎたら引くことをくり返し、「どれかに当てはまる」数を正しく数える。
---

## 概要

2 でも 3 でも 5 でも割り切れない数はいくつあるか。2 の倍数と 3 の倍数を別々に引くと、6 の倍数を 2 度引いてしまう。18 世紀のド・モアブルたちが使った考えで、選んだ条件の数が奇数なら足し、偶数なら引くと、どの数もちょうど 1 度だけ数えられる。

## 仕組み

1. 条件の選び方(空でない)を、すべて調べる
2. 選んだ条件を全部満たす数を求める
3. 選んだ数が奇数なら足し、偶数なら引く

## 特性・トレードオフ

- **計算量**: 条件が k 個なら 2ᵏ 通り
- **例**: オイラーの φ 関数、撹乱順列の数

## 実装例

`countAny(30,[2,3,5])` の結果は `22`(図と同じ入力)。

```python
def count_any(n: int, div: list[int]) -> int:
    out = 0
    for s in range(1, 1 << len(div)):
        lcm = 1
        for i in range(len(div)):
            if s >> i & 1 == 1:
                lcm *= div[i]
        c = n // lcm
        odd = bin(s).count("1") % 2 == 1
        out += c if odd else -c
    return out
```

```typescript
/** 1 のビットの数 */
function popcount(x: number): number {
  let n = 0;
  for (let v = x; v > 0; v = Math.floor(v / 2)) n += v % 2;
  return n;
}

function countAny(n: number, div: number[]): number {
  let out = 0;
  for (let s = 1; s < 1 << div.length; s++) {
    let lcm = 1;
    for (let i = 0; i < div.length; i++) {
      if ((s >> i & 1) === 1) {
        lcm *= div[i];
      }
    }
    const c = Math.floor(n / lcm);
    const odd = popcount(s) % 2 === 1;
    out += odd ? c : -c;
  }
  return out;
}
```

```cpp
#include <bit>
#include <vector>

int countAny(int n, const std::vector<int>& div) {
    int out = 0;
    for (int s = 1; s < 1 << (int)div.size(); s++) {
        int lcm = 1;
        for (int i = 0; i < (int)div.size(); i++) {
            if ((s >> i & 1) == 1) {
                lcm *= div[i];
            }
        }
        int c = n / lcm;
        bool odd = std::popcount((unsigned long long)s) % 2 == 1;
        out += odd ? c : -c;
    }
    return out;
}
```

```rust
fn count_any(n: i32, div: &[i32]) -> i32 {
    let mut out: i32 = 0;
    for s in 1..1 << div.len() as i32 {
        let mut lcm: i32 = 1;
        for i in 0..div.len() as i32 {
            if s >> i & 1 == 1 {
                lcm *= div[i as usize];
            }
        }
        let c = n / lcm;
        let odd = (s as u32).count_ones() as i32 % 2 == 1;
        out += if odd { c } else { -c };
    }
    out
}
```

```csharp
static int CountAny(int n, List<int> div)
{
    int @out = 0;
    for (int s = 1; s < 1 << div.Count; s++)
    {
        int lcm = 1;
        for (int i = 0; i < div.Count; i++)
        {
            if ((s >> i & 1) == 1)
            {
                lcm *= div[i];
            }
        }
        int c = n / lcm;
        bool odd = System.Numerics.BitOperations.PopCount((ulong)s) % 2 == 1;
        @out += odd ? c : -c;
    }
    return @out;
}
```
