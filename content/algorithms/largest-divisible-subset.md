---
name: 割り切れる組の最大
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n²)
summary: どの 2 つを取っても一方が他方を割り切る、最も大きい組を求める。
---

## 概要

条件は全部の組についてだが、小さい順に並べると「直前の数を割り切るか」だけ見ればよい。割り切る関係は続けて成り立つから。すると、最長増加部分列とまったく同じ形になる。

## 仕組み

1. 小さい順に並べる
2. 数 i を割り切る前の数の中で、組が最も大きいものにつなぐ
3. 最も大きい組の終わりから、逆にたどる

## 特性・トレードオフ

- **計算量**: 組ごとに見て O(n²)
- **なぜ直前だけでよいか**: a が b を、b が c を割り切れば、a は c を割り切る
- **気づき**: 「全部の組が条件を満たす」は、順番を決めると鎖になることがある

## 実装例

`divisibleSubset([12,4,3,24,8,9,2,16])` の結果は `[2,4,8,16]`(図と同じ入力)。

```python
def divisible_subset(nums: list[int]) -> list[int]:
    nums = nums[:]
    nums.sort()
    n = len(nums)
    size = [1] * n
    from_ = [-1] * n
    end = 0
    for i in range(n):
        for j in range(i):
            if nums[i] % nums[j] == 0 and size[j] + 1 > size[i]:
                size[i] = size[j] + 1
                from_[i] = j
        if size[i] > size[end]:
            end = i
    out: list[int] = []
    v = end
    while v >= 0:
        out.append(nums[v])
        v = from_[v]
    out.reverse()
    return out
```

```typescript
function divisibleSubset(nums: number[]): number[] {
  nums = [...nums];
  nums.sort((x, y) => x - y);
  const n = nums.length;
  const size = Array<number>(n).fill(1);
  const from = Array<number>(n).fill(-1);
  let end = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < i; j++) {
      if (nums[i] % nums[j] === 0 && size[j] + 1 > size[i]) {
        size[i] = size[j] + 1;
        from[i] = j;
      }
    }
    if (size[i] > size[end]) {
      end = i;
    }
  }
  const out: number[] = [];
  let v = end;
  while (v >= 0) {
    out.push(nums[v]);
    v = from[v];
  }
  out.reverse();
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> divisibleSubset(std::vector<int> nums) {
    std::sort(nums.begin(), nums.end());
    int n = (int)nums.size();
    std::vector<int> size(n, 1);
    std::vector<int> from(n, -1);
    int end = 0;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i; j++) {
            if (nums[i] % nums[j] == 0 && size[j] + 1 > size[i]) {
                size[i] = size[j] + 1;
                from[i] = j;
            }
        }
        if (size[i] > size[end]) {
            end = i;
        }
    }
    std::vector<int> out;
    int v = end;
    while (v >= 0) {
        out.push_back(nums[v]);
        v = from[v];
    }
    std::reverse(out.begin(), out.end());
    return out;
}
```

```rust
fn divisible_subset(nums: &[i32]) -> Vec<i32> {
    let mut nums = nums.to_vec();
    nums.sort();
    let n = nums.len() as i32;
    let mut size = vec![1; n as usize];
    let mut from = vec![-1; n as usize];
    let mut end: i32 = 0;
    for i in 0..n {
        for j in 0..i {
            if nums[i as usize] % nums[j as usize] == 0 && size[j as usize] + 1 > size[i as usize] {
                size[i as usize] = size[j as usize] + 1;
                from[i as usize] = j;
            }
        }
        if size[i as usize] > size[end as usize] {
            end = i;
        }
    }
    let mut out: Vec<i32> = vec![];
    let mut v = end;
    while v >= 0 {
        out.push(nums[v as usize]);
        v = from[v as usize];
    }
    out.reverse();
    out
}
```

```csharp
static List<int> DivisibleSubset(List<int> nums)
{
    nums = new List<int>(nums);
    nums.Sort();
    int n = nums.Count;
    List<int> size = Enumerable.Repeat(1, n).ToList();
    List<int> from = Enumerable.Repeat(-1, n).ToList();
    int end = 0;
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < i; j++)
        {
            if (nums[i] % nums[j] == 0 && size[j] + 1 > size[i])
            {
                size[i] = size[j] + 1;
                from[i] = j;
            }
        }
        if (size[i] > size[end])
        {
            end = i;
        }
    }
    var @out = new List<int>();
    int v = end;
    while (v >= 0)
    {
        @out.Add(nums[v]);
        v = from[v];
    }
    @out.Reverse();
    return @out;
}
```
