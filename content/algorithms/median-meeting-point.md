---
name: 集まる場所は真ん中の値
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n log n)
summary: 全部の数を同じにする(1 か所に集まる)ための、動く量の合計がいちばん小さい場所は、並べたときの真ん中の値になる。
---

## 概要

平均に集まりたくなるが、平均は 1 人だけ遠い人に引っぱられる。場所を右へ 1 動かすと、左の人は全員 1 遠くなり、右の人は全員 1 近くなる。だから左右の人数が同じになる所、つまり真ん中の人の場所が最良だと分かる。

## 仕組み

1. 小さい順に並べる
2. いちばん外の 2 人を組にする。間のどこに集まっても、2 人の合計は同じ
3. 内側へ組を作っていく
4. 真ん中に残った場所が答え

## 特性・トレードオフ

- **平均との違い**: 平均は「2 乗の合計」をいちばん小さくする場所
- **2 次元で縦横に動くなら**: 縦と横で、別々に真ん中を取ればよい

## 実装例

`meetAtMedian([14,2,30,6,9,11,4])` の結果は `43`(図と同じ入力)。

```python
def meet_at_median(a: list[int]) -> int:
    v = a[:]
    v.sort()
    n = len(v)
    mid = v[n // 2]
    i = 0
    j = n - 1
    out = 0
    while i < j:
        out += v[j] - v[i]
        i += 1
        j -= 1
    return out
```

```typescript
function meetAtMedian(a: number[]): number {
  const v = [...a];
  v.sort((x, y) => x - y);
  const n = v.length;
  const mid = v[Math.floor(n / 2)];
  let i = 0;
  let j = n - 1;
  let out = 0;
  while (i < j) {
    out += v[j] - v[i];
    i++;
    j--;
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

int meetAtMedian(const std::vector<int>& a) {
    std::vector<int> v = a;
    std::sort(v.begin(), v.end());
    int n = (int)v.size();
    int mid = v[n / 2];
    int i = 0;
    int j = n - 1;
    int out = 0;
    while (i < j) {
        out += v[j] - v[i];
        i++;
        j--;
    }
    return out;
}
```

```rust
fn meet_at_median(a: &[i32]) -> i32 {
    let mut v = a.to_vec();
    v.sort();
    let n = v.len() as i32;
    let mid = v[(n / 2) as usize];
    let mut i: i32 = 0;
    let mut j = n - 1;
    let mut out: i32 = 0;
    while i < j {
        out += v[j as usize] - v[i as usize];
        i += 1;
        j -= 1;
    }
    out
}
```

```csharp
static int MeetAtMedian(List<int> a)
{
    var v = new List<int>(a);
    v.Sort();
    int n = v.Count;
    int mid = v[n / 2];
    int i = 0;
    int j = n - 1;
    int @out = 0;
    while (i < j)
    {
        @out += v[j] - v[i];
        i++;
        j--;
    }
    return @out;
}
```
