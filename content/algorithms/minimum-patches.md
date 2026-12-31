---
name: 足りない数を足して全部作る
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(数の個数 + log 目標)
summary: "1 から n までの全部の数を、選んだ数の和で作れるように、足りない数をできるだけ少なく足す。"
---

## 概要

おもりの組で、1 グラムから n グラムまで全部を量れるようにしたい。「1〜m−1 まで作れる」と分かっているとき、m 以下の数を 1 つ足せば、作れる範囲がその分だけ伸びる。足りないときに足すべきなのは、いちばん遠くまで伸びる m そのもの。この見方だけで、組み合わせを調べずに済む。

## 仕組み

1. 「m より小さい数は全部作れる」という m を覚える(初めは 1)
2. 次の数が m 以下なら、m に足す
3. そうでなければ m を新しく入れて、m を 2 倍にする
4. m が n を超えたら終わり

## 特性・トレードオフ

- **仲間**: 2 進法のおもり 1, 2, 4, 8 …

## 実装例

`patches([1,5,10,31],100)` の結果は `4`(図と同じ入力)。

```python
def patches(nums: list[int], n: int) -> int:
    m = 1
    i = 0
    out = 0
    while m <= n:
        use = m
        own = i < len(nums) and nums[i] <= m
        if own:
            use = nums[i]
            i += 1
        else:
            out += 1
        m += use
    return out
```

```typescript
function patches(nums: number[], n: number): number {
  let m = 1;
  let i = 0;
  let out = 0;
  while (m <= n) {
    let use = m;
    const own = i < nums.length && nums[i] <= m;
    if (own) {
      use = nums[i];
      i++;
    } else {
      out++;
    }
    m += use;
  }
  return out;
}
```

```cpp
#include <vector>

int patches(const std::vector<int>& nums, int n) {
    int m = 1;
    int i = 0;
    int out = 0;
    while (m <= n) {
        int use = m;
        bool own = i < (int)nums.size() && nums[i] <= m;
        if (own) {
            use = nums[i];
            i++;
        } else {
            out++;
        }
        m += use;
    }
    return out;
}
```

```rust
fn patches(nums: &[i32], n: i32) -> i32 {
    let mut m: i32 = 1;
    let mut i: i32 = 0;
    let mut out: i32 = 0;
    while m <= n {
        let mut use_ = m;
        let own = i < nums.len() as i32 && nums[i as usize] <= m;
        if own {
            use_ = nums[i as usize];
            i += 1;
        } else {
            out += 1;
        }
        m += use_;
    }
    out
}
```

```csharp
static int Patches(List<int> nums, int n)
{
    int m = 1;
    int i = 0;
    int @out = 0;
    while (m <= n)
    {
        int use = m;
        bool own = i < nums.Count && nums[i] <= m;
        if (own)
        {
            use = nums[i];
            i++;
        }
        else
        {
            @out++;
        }
        m += use;
    }
    return @out;
}
```
