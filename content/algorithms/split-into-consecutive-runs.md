---
name: 続き番号の組に分ける
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n)
summary: 並んだ数を、3 つ以上の続き番号の組に分けられるかを、「いまある組の後ろに付ける」ことを優先して調べる。
---

## 概要

トランプの続き札の組に全部の札を分けられるか、という問題。新しい組を作ると、後の 2 枚が必ず要るようになる。すでにある組の後ろに付ければ、何も約束しなくてよい。だから付けられるなら必ず付ける。「損をしない方を先に」という、入れ替えの証明がきれいに通る例。

## 仕組み

1. 数ごとの残りの枚数を数える
2. 小さい順に見て、その数で続く組があれば、後ろに付ける
3. なければ、次の 2 枚も使って新しい組を作る
4. どちらもできなければ失敗

## 特性・トレードオフ

- **覚える物**: 「次に x が来れば続く組」の数だけ

## 実装例

`canSplit([1,2,3,3,4,4,5,5,6,7,8,9],10)` の結果は `true`(図と同じ入力)。

```python
def can_split(a: list[int], top: int) -> bool:
    left = [0] * (top + 3)
    want = [0] * (top + 3)
    for x in a:
        left[x] += 1
    for x in a:
        if left[x] == 0:
            continue
        left[x] -= 1
        if want[x] > 0:
            want[x] -= 1
            want[x + 1] += 1
        elif left[x + 1] > 0 and left[x + 2] > 0:
            left[x + 1] -= 1
            left[x + 2] -= 1
            want[x + 3] += 1
        else:
            return False
    return True
```

```typescript
function canSplit(a: number[], top: number): boolean {
  const left = Array<number>(top + 3).fill(0);
  const want = Array<number>(top + 3).fill(0);
  for (const x of a) {
    left[x]++;
  }
  for (const x of a) {
    if (left[x] === 0) {
      continue;
    }
    left[x]--;
    if (want[x] > 0) {
      want[x]--;
      want[x + 1]++;
    } else if (left[x + 1] > 0 && left[x + 2] > 0) {
      left[x + 1]--;
      left[x + 2]--;
      want[x + 3]++;
    } else {
      return false;
    }
  }
  return true;
}
```

```cpp
#include <vector>

bool canSplit(const std::vector<int>& a, int top) {
    std::vector<int> left(top + 3, 0);
    std::vector<int> want(top + 3, 0);
    for (int x : a) {
        left[x]++;
    }
    for (int x : a) {
        if (left[x] == 0) {
            continue;
        }
        left[x]--;
        if (want[x] > 0) {
            want[x]--;
            want[x + 1]++;
        } else if (left[x + 1] > 0 && left[x + 2] > 0) {
            left[x + 1]--;
            left[x + 2]--;
            want[x + 3]++;
        } else {
            return false;
        }
    }
    return true;
}
```

```rust
fn can_split(a: &[i32], top: i32) -> bool {
    let mut left = vec![0; (top + 3) as usize];
    let mut want = vec![0; (top + 3) as usize];
    for &x in a {
        left[x as usize] += 1;
    }
    for &x in a {
        if left[x as usize] == 0 {
            continue;
        }
        left[x as usize] -= 1;
        if want[x as usize] > 0 {
            want[x as usize] -= 1;
            want[(x + 1) as usize] += 1;
        } else if left[(x + 1) as usize] > 0 && left[(x + 2) as usize] > 0 {
            left[(x + 1) as usize] -= 1;
            left[(x + 2) as usize] -= 1;
            want[(x + 3) as usize] += 1;
        } else {
            return false;
        }
    }
    true
}
```

```csharp
static bool CanSplit(List<int> a, int top)
{
    List<int> left = Enumerable.Repeat(0, top + 3).ToList();
    List<int> want = Enumerable.Repeat(0, top + 3).ToList();
    foreach (int x in a)
    {
        left[x]++;
    }
    foreach (int x in a)
    {
        if (left[x] == 0)
        {
            continue;
        }
        left[x]--;
        if (want[x] > 0)
        {
            want[x]--;
            want[x + 1]++;
        }
        else if (left[x + 1] > 0 && left[x + 2] > 0)
        {
            left[x + 1]--;
            left[x + 2]--;
            want[x + 3]++;
        }
        else
        {
            return false;
        }
    }
    return true;
}
```
