---
name: "1 回の入れ替えで最大の数にする"
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(桁数)
summary: 数の 2 つの桁を 1 回だけ入れ替えて、できるだけ大きな数にする。各数字が最後に出る場所を覚えておく。
---

## 概要

全部の組を試すと桁数の 2 乗の手間がかかる。大きくするには、できるだけ左の桁を、それより大きい数字に替えたい。替える相手は、同じ数字なら右にある方が、小さい数字を後ろへ追いやれる。この 2 つの理由から、1 回見るだけで決まる。

## 仕組み

1. 0〜9 の数字ごとに、最後に出る場所を覚える
2. 左の桁から、9 から順に、より大きい数字が後ろにあるか調べる
3. 見つかれば入れ替えて終わり

## 特性・トレードオフ

- **見つからなければ**: 初めから大きい順なので、そのままが最大

## 実装例

`maxSwap([9,9,7,3,6,8,1,8])` の結果は `[9,9,8,3,6,8,1,7]`(図と同じ入力)。

```python
def max_swap(a: list[int]) -> list[int]:
    v = a[:]
    last = [-1] * 10
    for i in range(len(v)):
        last[v[i]] = i
    for i in range(len(v)):
        to = -1
        for d in range(9, v[i], -1):
            if last[d] > i:
                to = d
                break
        if to < 0:
            continue
        k = last[to]
        v[k] = v[i]
        v[i] = to
        break
    return v
```

```typescript
function maxSwap(a: number[]): number[] {
  const v = [...a];
  const last = Array<number>(10).fill(-1);
  for (let i = 0; i < v.length; i++) {
    last[v[i]] = i;
  }
  for (let i = 0; i < v.length; i++) {
    let to = -1;
    for (let d = 9; d > v[i]; d--) {
      if (last[d] > i) {
        to = d;
        break;
      }
    }
    if (to < 0) {
      continue;
    }
    const k = last[to];
    v[k] = v[i];
    v[i] = to;
    break;
  }
  return v;
}
```

```cpp
#include <vector>

std::vector<int> maxSwap(const std::vector<int>& a) {
    std::vector<int> v = a;
    std::vector<int> last(10, -1);
    for (int i = 0; i < (int)v.size(); i++) {
        last[v[i]] = i;
    }
    for (int i = 0; i < (int)v.size(); i++) {
        int to = -1;
        for (int d = 9; d > v[i]; d--) {
            if (last[d] > i) {
                to = d;
                break;
            }
        }
        if (to < 0) {
            continue;
        }
        int k = last[to];
        v[k] = v[i];
        v[i] = to;
        break;
    }
    return v;
}
```

```rust
fn max_swap(a: &[i32]) -> Vec<i32> {
    let mut v = a.to_vec();
    let mut last = vec![-1; 10];
    for i in 0..v.len() as i32 {
        last[v[i as usize] as usize] = i;
    }
    for i in 0..v.len() as i32 {
        let mut to: i32 = -1;
        for d in (v[i as usize] + 1..=9).rev() {
            if last[d as usize] > i {
                to = d;
                break;
            }
        }
        if to < 0 {
            continue;
        }
        let k = last[to as usize];
        v[k as usize] = v[i as usize];
        v[i as usize] = to;
        break;
    }
    v
}
```

```csharp
static List<int> MaxSwap(List<int> a)
{
    var v = new List<int>(a);
    List<int> last = Enumerable.Repeat(-1, 10).ToList();
    for (int i = 0; i < v.Count; i++)
    {
        last[v[i]] = i;
    }
    for (int i = 0; i < v.Count; i++)
    {
        int to = -1;
        for (int d = 9; d > v[i]; d--)
        {
            if (last[d] > i)
            {
                to = d;
                break;
            }
        }
        if (to < 0)
        {
            continue;
        }
        int k = last[to];
        v[k] = v[i];
        v[i] = to;
        break;
    }
    return v;
}
```
