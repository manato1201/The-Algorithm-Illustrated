---
name: フロイド・リベスト選択
category: 探索
subcategory: 配列探索
complexity: 平均 O(n)(比較 n + min(k, n−k) ほど)
summary: 小さな標本で k 番目のありかを見積もり、基準をその近くに取る選択。
---

## 概要

クイックセレクトの基準は 1 個の当てずっぽう。標本を取り、その中で「だいたい k 番目」にあたる値を基準にすれば、1 回でほとんどが片づく。1975 年の発表で、比較の回数の平均は理論の下限にとても近い。

## 仕組み

1. k の割合に合わせて、範囲の一部を標本に取る
2. 標本の中で、k 番目にあたりそうな値を基準に選ぶ
3. 基準で分け、k がある側だけを残す
4. 残りが少なくなったら、並べて答える

## 特性・トレードオフ

- **比較の回数**: およそ 1.5n(中央値のとき)。クイックセレクトは約 3.4n
- **弱い所**: 同じ値が多いときは工夫が要る
- **考え方**: 選挙の出口調査のように、標本から全体の位置を当てる

## 実装例

`sampledSelect([14,3,9,20,7,11,1,17,5,13,2,19,8,16,6],4)` の結果は `6`(図と同じ入力)。

```python
def sampled_select(a: list[int], k: int) -> int:
    a = a[:]
    lo = 0
    hi = len(a) - 1
    while hi - lo > 4:
        size = hi - lo + 1
        step = size // 5
        sample: list[int] = []
        i = lo
        while i <= hi and len(sample) < 5:
            sample.append(a[i])
            i += step
        sample.sort()
        # k の割合に合う標本を基準にする
        pivot = sample[min(4, (k - lo) * 5 // size)]
        l = lo
        r = hi
        while l <= r:
            while a[l] < pivot:
                l += 1
            while a[r] > pivot:
                r -= 1
            if l <= r:
                a[l], a[r] = a[r], a[l]
                l += 1
                r -= 1
        if k <= r:
            hi = r
        elif k >= l:
            lo = l
        else:
            return a[k]
    rest = a[lo:hi + 1]
    rest.sort()
    return rest[k - lo]
```

```typescript
function sampledSelect(a: number[], k: number): number {
  a = [...a];
  let lo = 0;
  let hi = a.length - 1;
  while (hi - lo > 4) {
    const size = hi - lo + 1;
    const step = Math.floor(size / 5);
    const sample: number[] = [];
    for (let i = lo; i <= hi && sample.length < 5; i += step) {
      sample.push(a[i]);
    }
    sample.sort((x, y) => x - y);
    // k の割合に合う標本を基準にする
    const pivot = sample[Math.min(4, Math.floor((k - lo) * 5 / size))];
    let l = lo;
    let r = hi;
    while (l <= r) {
      while (a[l] < pivot) {
        l++;
      }
      while (a[r] > pivot) {
        r--;
      }
      if (l <= r) {
        [a[l], a[r]] = [a[r], a[l]];
        l++;
        r--;
      }
    }
    if (k <= r) {
      hi = r;
    } else if (k >= l) {
      lo = l;
    } else {
      return a[k];
    }
  }
  const rest = a.slice(lo, hi + 1);
  rest.sort((x, y) => x - y);
  return rest[k - lo];
}
```

```cpp
#include <algorithm>
#include <utility>
#include <vector>

int sampledSelect(std::vector<int> a, int k) {
    int lo = 0;
    int hi = (int)a.size() - 1;
    while (hi - lo > 4) {
        int size = hi - lo + 1;
        int step = size / 5;
        std::vector<int> sample;
        for (int i = lo; i <= hi && (int)sample.size() < 5; i += step) {
            sample.push_back(a[i]);
        }
        std::sort(sample.begin(), sample.end());
        // k の割合に合う標本を基準にする
        int pivot = sample[std::min(4, (k - lo) * 5 / size)];
        int l = lo;
        int r = hi;
        while (l <= r) {
            while (a[l] < pivot) {
                l++;
            }
            while (a[r] > pivot) {
                r--;
            }
            if (l <= r) {
                std::swap(a[l], a[r]);
                l++;
                r--;
            }
        }
        if (k <= r) {
            hi = r;
        } else if (k >= l) {
            lo = l;
        } else {
            return a[k];
        }
    }
    std::vector<int> rest = std::vector<int>(a.begin() + lo, a.begin() + (hi + 1));
    std::sort(rest.begin(), rest.end());
    return rest[k - lo];
}
```

```rust
fn sampled_select(a: &[i32], k: i32) -> i32 {
    let mut a = a.to_vec();
    let mut lo: i32 = 0;
    let mut hi = a.len() as i32 - 1;
    while hi - lo > 4 {
        let size = hi - lo + 1;
        let step = size / 5;
        let mut sample: Vec<i32> = vec![];
        let mut i = lo;
        while i <= hi && (sample.len() as i32) < 5 {
            sample.push(a[i as usize]);
            i += step;
        }
        sample.sort();
        // k の割合に合う標本を基準にする
        let pivot = sample[4_i32.min((k - lo) * 5 / size) as usize];
        let mut l = lo;
        let mut r = hi;
        while l <= r {
            while a[l as usize] < pivot {
                l += 1;
            }
            while a[r as usize] > pivot {
                r -= 1;
            }
            if l <= r {
                a.swap(l as usize, r as usize);
                l += 1;
                r -= 1;
            }
        }
        if k <= r {
            hi = r;
        } else if k >= l {
            lo = l;
        } else {
            return a[k as usize];
        }
    }
    let mut rest = a[lo as usize..(hi + 1) as usize].to_vec();
    rest.sort();
    rest[(k - lo) as usize]
}
```

```csharp
static int SampledSelect(List<int> a, int k)
{
    a = new List<int>(a);
    int lo = 0;
    int hi = a.Count - 1;
    while (hi - lo > 4)
    {
        int size = hi - lo + 1;
        int step = size / 5;
        var sample = new List<int>();
        for (int i = lo; i <= hi && sample.Count < 5; i += step)
        {
            sample.Add(a[i]);
        }
        sample.Sort();
        // k の割合に合う標本を基準にする
        int pivot = sample[Math.Min(4, (k - lo) * 5 / size)];
        int l = lo;
        int r = hi;
        while (l <= r)
        {
            while (a[l] < pivot)
            {
                l++;
            }
            while (a[r] > pivot)
            {
                r--;
            }
            if (l <= r)
            {
                (a[l], a[r]) = (a[r], a[l]);
                l++;
                r--;
            }
        }
        if (k <= r)
        {
            hi = r;
        }
        else if (k >= l)
        {
            lo = l;
        }
        else
        {
            return a[k];
        }
    }
    List<int> rest = a.GetRange(lo, hi + 1 - lo);
    rest.Sort();
    return rest[k - lo];
}
```
