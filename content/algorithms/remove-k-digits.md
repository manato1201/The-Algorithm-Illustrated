---
name: k 桁を消して最小に
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n)
summary: 数から k 桁を消して、残る数をいちばん小さくする。
---

## 概要

上の桁ほど数の大きさに効く。左から見て、次の桁の方が小さければ、いまの桁を消した方が必ず小さくなる。後から小さい桁が来たときに、前の大きい桁を取り消せるよう、スタックに積みながら進む。

## 仕組み

1. 左から桁を見て、スタックに積む
2. 積む前に、上にある大きい桁を(消せる数だけ)取り除く
3. 消す数が余ったら、最後の桁から消す

## 特性・トレードオフ

- **計算量**: どの桁も 1 回積まれて 1 回消えるだけの O(n)
- **形**: 小さいものを残す単調スタック
- **仲間**: 同じ文字を 1 つにして、辞書順で最小にする問題

## 実装例

`removeDigits([1,4,3,2,2,1,9],3)` の結果は `[1,2,1,9]`(図と同じ入力)。

```python
def remove_digits(num: list[int], k: int) -> list[int]:
    keep: list[int] = []
    left = k
    for i in range(len(num)):
        while left > 0 and len(keep) > 0 and keep[len(keep) - 1] > num[i]:
            keep.pop()
            left -= 1
        keep.append(num[i])
    while left > 0:
        keep.pop()
        left -= 1
    return keep
```

```typescript
function removeDigits(num: number[], k: number): number[] {
  const keep: number[] = [];
  let left = k;
  for (let i = 0; i < num.length; i++) {
    while (left > 0 && keep.length > 0 && keep[keep.length - 1] > num[i]) {
      keep.pop()!;
      left--;
    }
    keep.push(num[i]);
  }
  while (left > 0) {
    keep.pop()!;
    left--;
  }
  return keep;
}
```

```cpp
#include <vector>

std::vector<int> removeDigits(const std::vector<int>& num, int k) {
    std::vector<int> keep;
    int left = k;
    for (int i = 0; i < (int)num.size(); i++) {
        while (left > 0 && (int)keep.size() > 0 && keep[(int)keep.size() - 1] > num[i]) {
            keep.pop_back();
            left--;
        }
        keep.push_back(num[i]);
    }
    while (left > 0) {
        keep.pop_back();
        left--;
    }
    return keep;
}
```

```rust
fn remove_digits(num: &[i32], k: i32) -> Vec<i32> {
    let mut keep: Vec<i32> = vec![];
    let mut left = k;
    for i in 0..num.len() as i32 {
        while left > 0 && keep.len() as i32 > 0 && keep[(keep.len() as i32 - 1) as usize] > num[i as usize] {
            keep.pop().unwrap();
            left -= 1;
        }
        keep.push(num[i as usize]);
    }
    while left > 0 {
        keep.pop().unwrap();
        left -= 1;
    }
    keep
}
```

```csharp
static List<int> RemoveDigits(List<int> num, int k)
{
    var keep = new List<int>();
    int left = k;
    for (int i = 0; i < num.Count; i++)
    {
        while (left > 0 && keep.Count > 0 && keep[keep.Count - 1] > num[i])
        {
            keep.RemoveAt(keep.Count - 1);
            left--;
        }
        keep.Add(num[i]);
    }
    while (left > 0)
    {
        keep.RemoveAt(keep.Count - 1);
        left--;
    }
    return keep;
}
```
