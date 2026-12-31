---
name: N クイーン(ビットで持つ)
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n!) より小さい
summary: 縦と 2 つの斜めの効き筋を 3 つの整数で持ち、置ける列をビット演算で一度に求めながら、全部の置き方を数える。
---

## 概要

8 個のクイーンが互いに取れないように置く問題は、1848 年にベッツェルが出し、ガウスも考えた。答えは 92 通り。盤を調べ直すと遅いが、効き筋をビットで持てば、次の行では左右に 1 つずらすだけでよい。再帰と枝刈りの見本として、いまも速さの競争が続いている。

## 仕組み

1. 縦・右下がり・左下がりの効き筋を、整数 3 つで持つ
2. 置ける列 = どの筋にも入っていない列
3. いちばん下のビットの列に置き、斜めの筋をずらして次の行へ
4. 最後の行まで置けたら、1 通りと数える

## 特性・トレードオフ

- **速さのわけ**: 1 マスずつの確かめが要らない

## 実装例

`queens(6)` の結果は `4`(図と同じ入力)。

```python
def queens(n: int) -> int:
    full = (1 << n) - 1
    at = [-1] * n
    left = [0] * (n + 1)
    down = [0] * (n + 1)
    up = [0] * (n + 1)
    free = [0] * (n + 1)
    free[0] = full
    r = 0
    found = 0
    while r >= 0:
        if free[r] == 0:
            r -= 1
            if r >= 0:
                at[r] = -1
            continue
        bit = free[r] & -free[r]
        free[r] ^= bit
        c = 0
        while 1 << c != bit:
            c += 1
        at[r] = c
        if r == n - 1:
            found += 1
            at[r] = -1
            continue
        left[r + 1] = left[r] | bit
        down[r + 1] = (down[r] | bit) << 1 & full
        up[r + 1] = (up[r] | bit) >> 1
        r += 1
        free[r] = full & ~(left[r] | down[r] | up[r])
    return found
```

```typescript
function queens(n: number): number {
  const full = (1 << n) - 1;
  const at = Array<number>(n).fill(-1);
  const left = Array<number>(n + 1).fill(0);
  const down = Array<number>(n + 1).fill(0);
  const up = Array<number>(n + 1).fill(0);
  const free = Array<number>(n + 1).fill(0);
  free[0] = full;
  let r = 0;
  let found = 0;
  while (r >= 0) {
    if (free[r] === 0) {
      r--;
      if (r >= 0) {
        at[r] = -1;
      }
      continue;
    }
    const bit = free[r] & -free[r];
    free[r] ^= bit;
    let c = 0;
    while (1 << c !== bit) {
      c++;
    }
    at[r] = c;
    if (r === n - 1) {
      found++;
      at[r] = -1;
      continue;
    }
    left[r + 1] = left[r] | bit;
    down[r + 1] = (down[r] | bit) << 1 & full;
    up[r + 1] = (up[r] | bit) >> 1;
    r++;
    free[r] = full & ~(left[r] | down[r] | up[r]);
  }
  return found;
}
```

```cpp
#include <vector>

int queens(int n) {
    int full = (1 << n) - 1;
    std::vector<int> at(n, -1);
    std::vector<int> left(n + 1, 0);
    std::vector<int> down(n + 1, 0);
    std::vector<int> up(n + 1, 0);
    std::vector<int> free(n + 1, 0);
    free[0] = full;
    int r = 0;
    int found = 0;
    while (r >= 0) {
        if (free[r] == 0) {
            r--;
            if (r >= 0) {
                at[r] = -1;
            }
            continue;
        }
        int bit = free[r] & -free[r];
        free[r] ^= bit;
        int c = 0;
        while (1 << c != bit) {
            c++;
        }
        at[r] = c;
        if (r == n - 1) {
            found++;
            at[r] = -1;
            continue;
        }
        left[r + 1] = left[r] | bit;
        down[r + 1] = (down[r] | bit) << 1 & full;
        up[r + 1] = (up[r] | bit) >> 1;
        r++;
        free[r] = full & ~(left[r] | down[r] | up[r]);
    }
    return found;
}
```

```rust
fn queens(n: i32) -> i32 {
    let full = (1 << n) - 1;
    let mut at = vec![-1; n as usize];
    let mut left = vec![0; (n + 1) as usize];
    let mut down = vec![0; (n + 1) as usize];
    let mut up = vec![0; (n + 1) as usize];
    let mut free = vec![0; (n + 1) as usize];
    free[0] = full;
    let mut r: i32 = 0;
    let mut found: i32 = 0;
    while r >= 0 {
        if free[r as usize] == 0 {
            r -= 1;
            if r >= 0 {
                at[r as usize] = -1;
            }
            continue;
        }
        let bit = free[r as usize] & -free[r as usize];
        free[r as usize] ^= bit;
        let mut c: i32 = 0;
        while 1 << c != bit {
            c += 1;
        }
        at[r as usize] = c;
        if r == n - 1 {
            found += 1;
            at[r as usize] = -1;
            continue;
        }
        left[(r + 1) as usize] = left[r as usize] | bit;
        down[(r + 1) as usize] = (down[r as usize] | bit) << 1 & full;
        up[(r + 1) as usize] = (up[r as usize] | bit) >> 1;
        r += 1;
        free[r as usize] = full & !(left[r as usize] | down[r as usize] | up[r as usize]);
    }
    found
}
```

```csharp
static int Queens(int n)
{
    int full = (1 << n) - 1;
    List<int> at = Enumerable.Repeat(-1, n).ToList();
    List<int> left = Enumerable.Repeat(0, n + 1).ToList();
    List<int> down = Enumerable.Repeat(0, n + 1).ToList();
    List<int> up = Enumerable.Repeat(0, n + 1).ToList();
    List<int> free = Enumerable.Repeat(0, n + 1).ToList();
    free[0] = full;
    int r = 0;
    int found = 0;
    while (r >= 0)
    {
        if (free[r] == 0)
        {
            r--;
            if (r >= 0)
            {
                at[r] = -1;
            }
            continue;
        }
        int bit = free[r] & -free[r];
        free[r] ^= bit;
        int c = 0;
        while (1 << c != bit)
        {
            c++;
        }
        at[r] = c;
        if (r == n - 1)
        {
            found++;
            at[r] = -1;
            continue;
        }
        left[r + 1] = left[r] | bit;
        down[r + 1] = (down[r] | bit) << 1 & full;
        up[r + 1] = (up[r] | bit) >> 1;
        r++;
        free[r] = full & ~(left[r] | down[r] | up[r]);
    }
    return found;
}
```
