---
name: 九去法(桁を足して確かめる)
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(桁数)
summary: 桁の数字を足し続けて 1 桁にすると、9 で割った余りになる。計算の答えが合っているかを、すぐに確かめられる。
---

## 概要

そろばんや筆算で計算していた時代、大きな掛け算の間違いを見つけるために、インドやアラビアの数学者が千年以上前から使っていた。10 を 9 で割ると 1 余るので、どの桁の数字も「そのままの余り」になる。間違いの 9 回に 8 回は見つけられる。

## 仕組み

1. 桁の数字を全部足す
2. 2 桁以上なら、もう一度足す
3. 残った 1 桁が、9 で割った余り(0 は 9 と書く)
4. 掛け算の両辺で比べ、違えば間違い

## 特性・トレードオフ

- **見つけられない物**: 桁の入れ違い、9 の倍数だけのずれ

## 実装例

`digitalRoot([4872,3956,19273632,19273362])` の結果は `[3,5,6,6]`(図と同じ入力)。

```python
def digital_root(nums: list[int]) -> list[int]:
    out: list[int] = []
    for x in nums:
        v = x
        while v >= 10:
            s = 0
            r = v
            while r > 0:
                s += r % 10
                r = r // 10
            v = s
        out.append(v)
    return out
```

```typescript
function digitalRoot(nums: number[]): number[] {
  const out: number[] = [];
  for (const x of nums) {
    let v = x;
    while (v >= 10) {
      let s = 0;
      let r = v;
      while (r > 0) {
        s += r % 10;
        r = Math.floor(r / 10);
      }
      v = s;
    }
    out.push(v);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> digitalRoot(const std::vector<int>& nums) {
    std::vector<int> out;
    for (int x : nums) {
        int v = x;
        while (v >= 10) {
            int s = 0;
            int r = v;
            while (r > 0) {
                s += r % 10;
                r = r / 10;
            }
            v = s;
        }
        out.push_back(v);
    }
    return out;
}
```

```rust
fn digital_root(nums: &[i32]) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    for &x in nums {
        let mut v = x;
        while v >= 10 {
            let mut s: i32 = 0;
            let mut r = v;
            while r > 0 {
                s += r % 10;
                r = r / 10;
            }
            v = s;
        }
        out.push(v);
    }
    out
}
```

```csharp
static List<int> DigitalRoot(List<int> nums)
{
    var @out = new List<int>();
    foreach (int x in nums)
    {
        int v = x;
        while (v >= 10)
        {
            int s = 0;
            int r = v;
            while (r > 0)
            {
                s += r % 10;
                r = r / 10;
            }
            v = s;
        }
        @out.Add(v);
    }
    return @out;
}
```
