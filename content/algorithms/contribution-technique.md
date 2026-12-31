---
name: 主客転倒(1 つずつの貢献を足す)
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n log n)
summary: 「全部の組の差の合計」を、組ごとではなく、数 1 つが合計に何回足され、何回引かれるかで数える。
---

## 概要

全部の組や区間を並べて足すと、数が多すぎて間に合わない。見る向きを変えて「この 1 つは、答えに何回出てくるか」を数えれば、1 つあたりの計算で済む。和の順番を入れ替えるだけの、とても広く使える考え方。

## 仕組み

1. 小さい順に並べる
2. i 番目の数は、自分より小さい i 個との組で足される
3. 自分より大きい n − 1 − i 個との組で引かれる
4. 数 × (i − (n − 1 − i)) を全部足す

## 特性・トレードオフ

- **ほかの例**: 部分配列の最小値の合計、木の全部の点の間の距離

## 実装例

`pairDifferences([8,3,11,5,1,7])` の結果は `67`(図と同じ入力)。

```python
def pair_differences(a: list[int]) -> int:
    v = a[:]
    n = len(v)
    v.sort()
    out = 0
    for i in range(n):
        times = i - (n - 1 - i)
        out += v[i] * times
    return out
```

```typescript
function pairDifferences(a: number[]): number {
  const v = [...a];
  const n = v.length;
  v.sort((x, y) => x - y);
  let out = 0;
  for (let i = 0; i < n; i++) {
    const times = i - (n - 1 - i);
    out += v[i] * times;
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

int pairDifferences(const std::vector<int>& a) {
    std::vector<int> v = a;
    int n = (int)v.size();
    std::sort(v.begin(), v.end());
    int out = 0;
    for (int i = 0; i < n; i++) {
        int times = i - (n - 1 - i);
        out += v[i] * times;
    }
    return out;
}
```

```rust
fn pair_differences(a: &[i32]) -> i32 {
    let mut v = a.to_vec();
    let n = v.len() as i32;
    v.sort();
    let mut out: i32 = 0;
    for i in 0..n {
        let times = i - (n - 1 - i);
        out += v[i as usize] * times;
    }
    out
}
```

```csharp
static int PairDifferences(List<int> a)
{
    var v = new List<int>(a);
    int n = v.Count;
    v.Sort();
    int @out = 0;
    for (int i = 0; i < n; i++)
    {
        int times = i - (n - 1 - i);
        @out += v[i] * times;
    }
    return @out;
}
```
