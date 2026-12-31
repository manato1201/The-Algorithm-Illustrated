---
name: ボトムアップマージソート
category: ソート
subcategory: 比較ベース
complexity: O(n log n)
summary: 長さ 1 の列から始めて、隣どうしを混ぜながら長さを倍にしていくマージソート。
---

## 概要

ふつうのマージソートは、半分に分ける再帰で書く。分けるだけの作業は値を動かさないので、最初から「長さ 1 の整列済みの列」が並んでいると見れば、再帰なしで書ける。リンクリストや外部記憶のソートの基本形。

## 仕組み

1. 幅を 1 にする。1 個だけの列は整列済み
2. 隣り合う幅ずつの 2 つの列を、小さい方から順に取って混ぜる
3. 端まで済んだら幅を 2 倍にする
4. 幅が全体の長さ以上になったら終わり

## 特性・トレードオフ

- **計算量**: 幅を倍にするのが log₂ n 回、1 回に全部を動かすので O(n log n)
- **再帰**: 使わないので、呼び出しの深さを気にしなくてよい
- **安定性**: 等しいとき左から取れば安定

## 実装例

`mergeSortBottomUp([8,3,5,1,9,6,2,7])` の結果は `[1,2,3,5,6,7,8,9]`(図と同じ入力)。

```python
def merge_sort_bottom_up(a: list[int]) -> list[int]:
    n = len(a)
    width = 1
    while width < n:
        out: list[int] = []
        for lo in range(0, n, (2 * width)):
            mid = min(lo + width, n)
            hi = min(lo + 2 * width, n)
            i = lo
            j = mid
            while i < mid or j < hi:
                if j >= hi or i < mid and a[i] <= a[j]:
                    out.append(a[i])
                    i += 1
                else:
                    out.append(a[j])
                    j += 1
        a = out
        width *= 2
    return a
```

```typescript
function mergeSortBottomUp(a: number[]): number[] {
  const n = a.length;
  let width = 1;
  while (width < n) {
    const out: number[] = [];
    for (let lo = 0; lo < n; lo += 2 * width) {
      const mid = Math.min(lo + width, n);
      const hi = Math.min(lo + 2 * width, n);
      let i = lo;
      let j = mid;
      while (i < mid || j < hi) {
        if (j >= hi || i < mid && a[i] <= a[j]) {
          out.push(a[i]);
          i++;
        } else {
          out.push(a[j]);
          j++;
        }
      }
    }
    a = out;
    width *= 2;
  }
  return a;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> mergeSortBottomUp(std::vector<int> a) {
    int n = (int)a.size();
    int width = 1;
    while (width < n) {
        std::vector<int> out;
        for (int lo = 0; lo < n; lo += 2 * width) {
            int mid = std::min(lo + width, n);
            int hi = std::min(lo + 2 * width, n);
            int i = lo;
            int j = mid;
            while (i < mid || j < hi) {
                if (j >= hi || i < mid && a[i] <= a[j]) {
                    out.push_back(a[i]);
                    i++;
                } else {
                    out.push_back(a[j]);
                    j++;
                }
            }
        }
        a = out;
        width *= 2;
    }
    return a;
}
```

```rust
fn merge_sort_bottom_up(a: &[i32]) -> Vec<i32> {
    let mut a = a.to_vec();
    let n = a.len() as i32;
    let mut width: i32 = 1;
    while width < n {
        let mut out: Vec<i32> = vec![];
        for lo in (0..n).step_by((2 * width) as usize) {
            let mid = (lo + width).min(n);
            let hi = (lo + 2 * width).min(n);
            let mut i = lo;
            let mut j = mid;
            while i < mid || j < hi {
                if j >= hi || i < mid && a[i as usize] <= a[j as usize] {
                    out.push(a[i as usize]);
                    i += 1;
                } else {
                    out.push(a[j as usize]);
                    j += 1;
                }
            }
        }
        a = out.clone();
        width *= 2;
    }
    a
}
```

```csharp
static List<int> MergeSortBottomUp(List<int> a)
{
    int n = a.Count;
    int width = 1;
    while (width < n)
    {
        var @out = new List<int>();
        for (int lo = 0; lo < n; lo += 2 * width)
        {
            int mid = Math.Min(lo + width, n);
            int hi = Math.Min(lo + 2 * width, n);
            int i = lo;
            int j = mid;
            while (i < mid || j < hi)
            {
                if (j >= hi || i < mid && a[i] <= a[j])
                {
                    @out.Add(a[i]);
                    i++;
                }
                else
                {
                    @out.Add(a[j]);
                    j++;
                }
            }
        }
        a = @out;
        width *= 2;
    }
    return a;
}
```
