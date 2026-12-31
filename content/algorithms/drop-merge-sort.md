---
name: ドロップマージソート
category: ソート
subcategory: 比較ベース
complexity: O(n + k log k)(k は外れた値の数)
summary: 順番を乱している少数の値だけを抜き出して整列し、最後に混ぜるソート。
---

## 概要

ほとんど整列しているデータに、少しだけ乱れがある場合に向く。乱している値を捨てる「落とすソート」の考えを使い、捨てずに別にためて整列してから戻す。2016 年に Emil Ernerfeldt が公開した。

## 仕組み

1. 前から読み、増える順を保つ値は残す
2. 直前に残した値より小さければ、その値を抜き出す(連続して外れるなら、残した方を疑って戻す)
3. 抜き出した値だけを整列する
4. 残した列と、抜き出した列を混ぜる

## 特性・トレードオフ

- **計算量**: 乱れが 2 割ほどまでなら、ふつうのソートより速い
- **弱い所**: ばらばらな入力では、抜き出す値が多くなって得がない
- **安定性**: 安定ではない

## 実装例

`dropMergeSort([1,2,9,4,5,3,7,8,6,10])` の結果は `[1,2,3,4,5,6,7,8,9,10]`(図と同じ入力)。

```python
def drop_merge_sort(a: list[int]) -> list[int]:
    keep: list[int] = []
    drop: list[int] = []
    miss = 0
    for x in a:
        if len(keep) == 0 or x >= keep[len(keep) - 1]:
            keep.append(x)
            miss = 0
        else:
            miss += 1
            before = keep[len(keep) - 2] if len(keep) > 1 else -10**9
            if miss == 1 and x >= before:
                # 残した最後の値の方が外れていた、とみなして入れ替える
                wrong = keep.pop()
                drop.append(wrong)
                keep.append(x)
            else:
                drop.append(x)
    drop.sort()
    out: list[int] = []
    i = 0
    j = 0
    while i < len(keep) or j < len(drop):
        if j >= len(drop) or i < len(keep) and keep[i] <= drop[j]:
            out.append(keep[i])
            i += 1
        else:
            out.append(drop[j])
            j += 1
    return out
```

```typescript
function dropMergeSort(a: number[]): number[] {
  const keep: number[] = [];
  const drop: number[] = [];
  let miss = 0;
  for (const x of a) {
    if (keep.length === 0 || x >= keep[keep.length - 1]) {
      keep.push(x);
      miss = 0;
    } else {
      miss++;
      const before = keep.length > 1 ? keep[keep.length - 2] : -1e9;
      if (miss === 1 && x >= before) {
        // 残した最後の値の方が外れていた、とみなして入れ替える
        const wrong = keep.pop()!;
        drop.push(wrong);
        keep.push(x);
      } else {
        drop.push(x);
      }
    }
  }
  drop.sort((x, y) => x - y);
  const out: number[] = [];
  let i = 0;
  let j = 0;
  while (i < keep.length || j < drop.length) {
    if (j >= drop.length || i < keep.length && keep[i] <= drop[j]) {
      out.push(keep[i]);
      i++;
    } else {
      out.push(drop[j]);
      j++;
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> dropMergeSort(const std::vector<int>& a) {
    std::vector<int> keep;
    std::vector<int> drop;
    int miss = 0;
    for (int x : a) {
        if ((int)keep.size() == 0 || x >= keep[(int)keep.size() - 1]) {
            keep.push_back(x);
            miss = 0;
        } else {
            miss++;
            int before = (int)keep.size() > 1 ? keep[(int)keep.size() - 2] : -1000000000;
            if (miss == 1 && x >= before) {
                // 残した最後の値の方が外れていた、とみなして入れ替える
                int wrong = keep.back();
                keep.pop_back();
                drop.push_back(wrong);
                keep.push_back(x);
            } else {
                drop.push_back(x);
            }
        }
    }
    std::sort(drop.begin(), drop.end());
    std::vector<int> out;
    int i = 0;
    int j = 0;
    while (i < (int)keep.size() || j < (int)drop.size()) {
        if (j >= (int)drop.size() || i < (int)keep.size() && keep[i] <= drop[j]) {
            out.push_back(keep[i]);
            i++;
        } else {
            out.push_back(drop[j]);
            j++;
        }
    }
    return out;
}
```

```rust
fn drop_merge_sort(a: &[i32]) -> Vec<i32> {
    let mut keep: Vec<i32> = vec![];
    let mut drop: Vec<i32> = vec![];
    let mut miss: i32 = 0;
    for &x in a {
        if keep.len() as i32 == 0 || x >= keep[(keep.len() as i32 - 1) as usize] {
            keep.push(x);
            miss = 0;
        } else {
            miss += 1;
            let before = if keep.len() as i32 > 1 { keep[(keep.len() as i32 - 2) as usize] } else { -1_000_000_000 };
            if miss == 1 && x >= before {
                // 残した最後の値の方が外れていた、とみなして入れ替える
                let wrong = keep.pop().unwrap();
                drop.push(wrong);
                keep.push(x);
            } else {
                drop.push(x);
            }
        }
    }
    drop.sort();
    let mut out: Vec<i32> = vec![];
    let mut i: i32 = 0;
    let mut j: i32 = 0;
    while i < keep.len() as i32 || j < drop.len() as i32 {
        if j >= drop.len() as i32 || i < keep.len() as i32 && keep[i as usize] <= drop[j as usize] {
            out.push(keep[i as usize]);
            i += 1;
        } else {
            out.push(drop[j as usize]);
            j += 1;
        }
    }
    out
}
```

```csharp
static List<int> DropMergeSort(List<int> a)
{
    var keep = new List<int>();
    var drop = new List<int>();
    int miss = 0;
    foreach (int x in a)
    {
        if (keep.Count == 0 || x >= keep[keep.Count - 1])
        {
            keep.Add(x);
            miss = 0;
        }
        else
        {
            miss++;
            int before = keep.Count > 1 ? keep[keep.Count - 2] : -1_000_000_000;
            if (miss == 1 && x >= before)
            {
                // 残した最後の値の方が外れていた、とみなして入れ替える
                int wrong = keep[^1];
                keep.RemoveAt(keep.Count - 1);
                drop.Add(wrong);
                keep.Add(x);
            }
            else
            {
                drop.Add(x);
            }
        }
    }
    drop.Sort();
    var @out = new List<int>();
    int i = 0;
    int j = 0;
    while (i < keep.Count || j < drop.Count)
    {
        if (j >= drop.Count || i < keep.Count && keep[i] <= drop[j])
        {
            @out.Add(keep[i]);
            i++;
        }
        else
        {
            @out.Add(drop[j]);
            j++;
        }
    }
    return @out;
}
```
