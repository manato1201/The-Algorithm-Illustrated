---
name: "3 つの和"
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n²)
summary: 並べてから 1 つを決め、残りを両端から寄せる 2 本の指で探して、足して 0 になる 3 つ組を全部見つける。
---

## 概要

3 つ組を全部試すと n³ 回かかる。並べ替えておけば、和が小さすぎるときは左の指を、大きすぎるときは右の指を動かすだけでよい。長い間、これより本質的に速い方法はないと信じられ、ほかの問題の難しさを測る「ものさし」としても使われている。

## 仕組み

1. 数を小さい順に並べる
2. 1 つ決め、残りの範囲の両端に指を置く
3. 和が小さければ左を、大きければ右を寄せる。同じ数は飛ばす

## 特性・トレードオフ

- **計算量**: 1 つ決めるごとに O(n) で、全体は O(n²)
- **注意**: 同じ組を 2 度数えないよう、同じ値を飛ばす

## 実装例

`threeSum([-4,1,-1,2,0,-1,3])` の結果は `[[-4,1,3],[-1,-1,2],[-1,0,1]]`(図と同じ入力)。

```python
def three_sum(data: list[int]) -> list[list[int]]:
    a = data[:]
    n = len(a)
    out: list[list[int]] = []
    a.sort()
    i = 0
    while i + 2 < n:
        if i > 0 and a[i] == a[i - 1]:
            i += 1
            continue
        l = i + 1
        r = n - 1
        while l < r:
            s = a[i] + a[l] + a[r]
            if s == 0:
                out.append([a[i], a[l], a[r]])
            if s > 0:
                r -= 1
            else:
                l += 1
                while s == 0 and l < r and a[l] == a[l - 1]:
                    l += 1
        i += 1
    return out
```

```typescript
function threeSum(data: number[]): number[][] {
  const a = [...data];
  const n = a.length;
  const out: number[][] = [];
  a.sort((x, y) => x - y);
  for (let i = 0; i + 2 < n; i++) {
    if (i > 0 && a[i] === a[i - 1]) {
      continue;
    }
    let l = i + 1;
    let r = n - 1;
    while (l < r) {
      const s = a[i] + a[l] + a[r];
      if (s === 0) {
        out.push([a[i], a[l], a[r]]);
      }
      if (s > 0) {
        r--;
      } else {
        l++;
        while (s === 0 && l < r && a[l] === a[l - 1]) {
          l++;
        }
      }
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<int>> threeSum(const std::vector<int>& data) {
    std::vector<int> a = data;
    int n = (int)a.size();
    std::vector<std::vector<int>> out;
    std::sort(a.begin(), a.end());
    for (int i = 0; i + 2 < n; i++) {
        if (i > 0 && a[i] == a[i - 1]) {
            continue;
        }
        int l = i + 1;
        int r = n - 1;
        while (l < r) {
            int s = a[i] + a[l] + a[r];
            if (s == 0) {
                out.push_back(std::vector<int>{a[i], a[l], a[r]});
            }
            if (s > 0) {
                r--;
            } else {
                l++;
                while (s == 0 && l < r && a[l] == a[l - 1]) {
                    l++;
                }
            }
        }
    }
    return out;
}
```

```rust
fn three_sum(data: &[i32]) -> Vec<Vec<i32>> {
    let mut a = data.to_vec();
    let n = a.len() as i32;
    let mut out: Vec<Vec<i32>> = vec![];
    a.sort();
    let mut i: i32 = 0;
    while i + 2 < n {
        if i > 0 && a[i as usize] == a[(i - 1) as usize] {
            i += 1;
            continue;
        }
        let mut l = i + 1;
        let mut r = n - 1;
        while l < r {
            let s = a[i as usize] + a[l as usize] + a[r as usize];
            if s == 0 {
                out.push(vec![a[i as usize], a[l as usize], a[r as usize]]);
            }
            if s > 0 {
                r -= 1;
            } else {
                l += 1;
                while s == 0 && l < r && a[l as usize] == a[(l - 1) as usize] {
                    l += 1;
                }
            }
        }
        i += 1;
    }
    out
}
```

```csharp
static List<List<int>> ThreeSum(List<int> data)
{
    var a = new List<int>(data);
    int n = a.Count;
    var @out = new List<List<int>>();
    a.Sort();
    for (int i = 0; i + 2 < n; i++)
    {
        if (i > 0 && a[i] == a[i - 1])
        {
            continue;
        }
        int l = i + 1;
        int r = n - 1;
        while (l < r)
        {
            int s = a[i] + a[l] + a[r];
            if (s == 0)
            {
                @out.Add(new List<int> { a[i], a[l], a[r] });
            }
            if (s > 0)
            {
                r--;
            }
            else
            {
                l++;
                while (s == 0 && l < r && a[l] == a[l - 1])
                {
                    l++;
                }
            }
        }
    }
    return @out;
}
```
