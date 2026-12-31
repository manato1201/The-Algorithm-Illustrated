---
name: "3 分割マージソート"
category: ソート
subcategory: 比較ベース
complexity: O(n log n)
summary: "3 つに分けて整列し、3 本の先頭を比べながら混ぜるマージソート。"
---

## 概要

2 つでなく 3 つに分けると、段の数が log₂ n から log₃ n に減る。そのぶん 1 回の選び方で比べる数が増えるので、比較の総数はほとんど変わらない。読み書きが高くつく外部記憶では、段が減ることが効く。

## 仕組み

1. 範囲を 3 等分する
2. それぞれを同じ方法で整列する
3. 3 本の先頭のうち、最も小さいものを取り続ける

## 特性・トレードオフ

- **計算量**: O(n log₃ n) 段。比較の回数まで含めると 2 分割とほぼ同じ
- **向く場面**: データを動かす手間が、比べる手間より大きいとき
- **一般化**: k 本に増やすと、先頭の最小を選ぶのにヒープや勝ち抜き戦の木を使う

## 実装例

`threeWayMergeSort([7,2,9,4,1,8,6,3,5])` の結果は `[1,2,3,4,5,6,7,8,9]`(図と同じ入力)。

```python
def sort3(a: list[int], lo: int, hi: int) -> None:
    if hi - lo < 2:
        return
    third = max(1, (hi - lo) // 3)
    m1 = lo + third
    m2 = min(m1 + third, hi)
    sort3(a, lo, m1)
    sort3(a, m1, m2)
    sort3(a, m2, hi)
    out: list[int] = []
    i = lo
    j = m1
    k = m2
    while len(out) < hi - lo:
        # 3 本の先頭のうち、いちばん小さいもの
        best = 10**9
        if i < m1:
            best = min(best, a[i])
        if j < m2:
            best = min(best, a[j])
        if k < hi:
            best = min(best, a[k])
        out.append(best)
        if i < m1 and a[i] == best:
            i += 1
        elif j < m2 and a[j] == best:
            j += 1
        else:
            k += 1
    for t in range(len(out)):
        a[lo + t] = out[t]


def three_way_merge_sort(a: list[int]) -> list[int]:
    b = a[:]
    sort3(b, 0, len(b))
    return b
```

```typescript
function sort3(a: number[], lo: number, hi: number): void {
  if (hi - lo < 2) {
    return;
  }
  const third = Math.max(1, Math.floor((hi - lo) / 3));
  const m1 = lo + third;
  const m2 = Math.min(m1 + third, hi);
  sort3(a, lo, m1);
  sort3(a, m1, m2);
  sort3(a, m2, hi);
  const out: number[] = [];
  let i = lo;
  let j = m1;
  let k = m2;
  while (out.length < hi - lo) {
    // 3 本の先頭のうち、いちばん小さいもの
    let best = 1e9;
    if (i < m1) {
      best = Math.min(best, a[i]);
    }
    if (j < m2) {
      best = Math.min(best, a[j]);
    }
    if (k < hi) {
      best = Math.min(best, a[k]);
    }
    out.push(best);
    if (i < m1 && a[i] === best) {
      i++;
    } else if (j < m2 && a[j] === best) {
      j++;
    } else {
      k++;
    }
  }
  for (let t = 0; t < out.length; t++) {
    a[lo + t] = out[t];
  }
}

function threeWayMergeSort(a: number[]): number[] {
  const b = [...a];
  sort3(b, 0, b.length);
  return b;
}
```

```cpp
#include <algorithm>
#include <vector>

void sort3(std::vector<int>& a, int lo, int hi) {
    if (hi - lo < 2) {
        return;
    }
    int third = std::max(1, (hi - lo) / 3);
    int m1 = lo + third;
    int m2 = std::min(m1 + third, hi);
    sort3(a, lo, m1);
    sort3(a, m1, m2);
    sort3(a, m2, hi);
    std::vector<int> out;
    int i = lo;
    int j = m1;
    int k = m2;
    while ((int)out.size() < hi - lo) {
        // 3 本の先頭のうち、いちばん小さいもの
        int best = 1000000000;
        if (i < m1) {
            best = std::min(best, a[i]);
        }
        if (j < m2) {
            best = std::min(best, a[j]);
        }
        if (k < hi) {
            best = std::min(best, a[k]);
        }
        out.push_back(best);
        if (i < m1 && a[i] == best) {
            i++;
        } else if (j < m2 && a[j] == best) {
            j++;
        } else {
            k++;
        }
    }
    for (int t = 0; t < (int)out.size(); t++) {
        a[lo + t] = out[t];
    }
}

std::vector<int> threeWayMergeSort(const std::vector<int>& a) {
    std::vector<int> b = a;
    sort3(b, 0, (int)b.size());
    return b;
}
```

```rust
fn sort3(a: &mut Vec<i32>, lo: i32, hi: i32) {
    if hi - lo < 2 {
        return;
    }
    let third = 1_i32.max((hi - lo) / 3);
    let m1 = lo + third;
    let m2 = (m1 + third).min(hi);
    sort3(a, lo, m1);
    sort3(a, m1, m2);
    sort3(a, m2, hi);
    let mut out: Vec<i32> = vec![];
    let mut i = lo;
    let mut j = m1;
    let mut k = m2;
    while (out.len() as i32) < hi - lo {
        // 3 本の先頭のうち、いちばん小さいもの
        let mut best = 1_000_000_000;
        if i < m1 {
            best = best.min(a[i as usize]);
        }
        if j < m2 {
            best = best.min(a[j as usize]);
        }
        if k < hi {
            best = best.min(a[k as usize]);
        }
        out.push(best);
        if i < m1 && a[i as usize] == best {
            i += 1;
        } else if j < m2 && a[j as usize] == best {
            j += 1;
        } else {
            k += 1;
        }
    }
    for t in 0..out.len() as i32 {
        a[(lo + t) as usize] = out[t as usize];
    }
}

fn three_way_merge_sort(a: &[i32]) -> Vec<i32> {
    let mut b = a.to_vec();
    let hi = b.len() as i32;
    sort3(&mut b, 0, hi);
    b
}
```

```csharp
static void Sort3(List<int> a, int lo, int hi)
{
    if (hi - lo < 2)
    {
        return;
    }
    int third = Math.Max(1, (hi - lo) / 3);
    int m1 = lo + third;
    int m2 = Math.Min(m1 + third, hi);
    Sort3(a, lo, m1);
    Sort3(a, m1, m2);
    Sort3(a, m2, hi);
    var @out = new List<int>();
    int i = lo;
    int j = m1;
    int k = m2;
    while (@out.Count < hi - lo)
    {
        // 3 本の先頭のうち、いちばん小さいもの
        int best = 1_000_000_000;
        if (i < m1)
        {
            best = Math.Min(best, a[i]);
        }
        if (j < m2)
        {
            best = Math.Min(best, a[j]);
        }
        if (k < hi)
        {
            best = Math.Min(best, a[k]);
        }
        @out.Add(best);
        if (i < m1 && a[i] == best)
        {
            i++;
        }
        else if (j < m2 && a[j] == best)
        {
            j++;
        }
        else
        {
            k++;
        }
    }
    for (int t = 0; t < @out.Count; t++)
    {
        a[lo + t] = @out[t];
    }
}

static List<int> ThreeWayMergeSort(List<int> a)
{
    var b = new List<int>(a);
    Sort3(b, 0, b.Count);
    return b;
}
```
