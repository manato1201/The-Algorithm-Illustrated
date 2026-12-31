---
name: 救命ボートの問題
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n log n)
summary: "1 そうに 2 人まで、重さの上限つきで乗るとき、ボートの数を最小にする。"
---

## 概要

いちばん重い人は、誰と乗るかがいちばん難しい。いちばん軽い人とも乗れないなら、1 人で乗るしかない。乗れるなら、軽い人を付けておいて損はない。両端から決めていく貪欲法。

## 仕組み

1. 体重を小さい順に並べる
2. いちばん重い人と、いちばん軽い人が一緒に乗れるかを見る
3. 乗れれば 2 人、だめなら重い人だけを乗せる

## 特性・トレードオフ

- **計算量**: 並べ替えの O(n log n)。決めるのは O(n)
- **正しい理由**: 重い人の相手を軽い人に替えても、上限を超えない
- **3 人以上乗れると**: 急に難しくなる(ビンパッキング問題)

## 実装例

`boats([50,82,35,61,48,75,30],100)` の結果は `5`(図と同じ入力)。

```python
def boats(w: list[int], cap: int) -> int:
    w = w[:]
    w.sort()
    i = 0
    j = len(w) - 1
    count = 0
    while i <= j:
        two = i < j and w[i] + w[j] <= cap
        count += 1
        if two:
            i += 1
        j -= 1
    return count
```

```typescript
function boats(w: number[], cap: number): number {
  w = [...w];
  w.sort((x, y) => x - y);
  let i = 0;
  let j = w.length - 1;
  let count = 0;
  while (i <= j) {
    const two = i < j && w[i] + w[j] <= cap;
    count++;
    if (two) {
      i++;
    }
    j--;
  }
  return count;
}
```

```cpp
#include <algorithm>
#include <vector>

int boats(std::vector<int> w, int cap) {
    std::sort(w.begin(), w.end());
    int i = 0;
    int j = (int)w.size() - 1;
    int count = 0;
    while (i <= j) {
        bool two = i < j && w[i] + w[j] <= cap;
        count++;
        if (two) {
            i++;
        }
        j--;
    }
    return count;
}
```

```rust
fn boats(w: &[i32], cap: i32) -> i32 {
    let mut w = w.to_vec();
    w.sort();
    let mut i: i32 = 0;
    let mut j = w.len() as i32 - 1;
    let mut count: i32 = 0;
    while i <= j {
        let two = i < j && w[i as usize] + w[j as usize] <= cap;
        count += 1;
        if two {
            i += 1;
        }
        j -= 1;
    }
    count
}
```

```csharp
static int Boats(List<int> w, int cap)
{
    w = new List<int>(w);
    w.Sort();
    int i = 0;
    int j = w.Count - 1;
    int count = 0;
    while (i <= j)
    {
        bool two = i < j && w[i] + w[j] <= cap;
        count++;
        if (two)
        {
            i++;
        }
        j--;
    }
    return count;
}
```
