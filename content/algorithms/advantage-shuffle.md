---
name: 勝てる相手にだけ勝つ並べ方
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n log n)
summary: 相手の馬に 1 頭ずつ当てるとき、勝てるなら最も弱い馬で勝ち、勝てないなら最も弱い馬を捨て駒にして、勝つ数を最大にする。
---

## 概要

中国の戦国時代、孫臏は、格上の馬を持つ相手に「弱い馬を強い馬に、強い馬を中くらいの馬に」当てさせて、2 勝 1 敗で勝たせたという。同じ考えを何頭にでも広げたのがこの方法。強い相手から順に、勝てるかどうかだけを見れば、最良の当て方が決まる。

## 仕組み

1. 自分の馬を弱い順に、相手を強い順に並べる
2. いちばん強い馬で勝てるなら、それを当てる
3. 勝てないなら、いちばん弱い馬を当てる
4. 勝った数が最大になる

## 特性・トレードオフ

- **理由**: どうせ負けるなら、最も惜しくない馬で負ける

## 実装例

`advantage([12,24,8,32,15],[13,25,32,11,14])` の結果は `[15,32,8,12,24]`(図と同じ入力)。

```python
def advantage(a: list[int], b: list[int]) -> list[int]:
    n = len(a)
    mine = a[:]
    order = list(range(n))
    out = [0] * n
    mine.sort()
    order.sort(key=lambda i: -b[i])
    lo = 0
    hi = n - 1
    for k in range(n):
        i = order[k]
        win = mine[hi] > b[i]
        pick = lo
        if win:
            pick = hi
            hi -= 1
        else:
            lo += 1
        out[i] = mine[pick]
    return out
```

```typescript
function advantage(a: number[], b: number[]): number[] {
  const n = a.length;
  const mine = [...a];
  const order = Array.from({ length: n }, (_, i) => i);
  const out = Array<number>(n).fill(0);
  mine.sort((x, y) => x - y);
  order.sort((x, y) => -b[x] - -b[y]);
  let lo = 0;
  let hi = n - 1;
  for (let k = 0; k < n; k++) {
    const i = order[k];
    const win = mine[hi] > b[i];
    let pick = lo;
    if (win) {
      pick = hi;
      hi--;
    } else {
      lo++;
    }
    out[i] = mine[pick];
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

std::vector<int> advantage(const std::vector<int>& a, const std::vector<int>& b) {
    int n = (int)a.size();
    std::vector<int> mine = a;
    std::vector<int> order = range(n);
    std::vector<int> out(n, 0);
    std::sort(mine.begin(), mine.end());
    std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return -b[x] < -b[y]; });
    int lo = 0;
    int hi = n - 1;
    for (int k = 0; k < n; k++) {
        int i = order[k];
        bool win = mine[hi] > b[i];
        int pick = lo;
        if (win) {
            pick = hi;
            hi--;
        } else {
            lo++;
        }
        out[i] = mine[pick];
    }
    return out;
}
```

```rust
fn advantage(a: &[i32], b: &[i32]) -> Vec<i32> {
    let n = a.len() as i32;
    let mut mine = a.to_vec();
    let mut order = (0..n).collect::<Vec<i32>>();
    let mut out = vec![0; n as usize];
    mine.sort();
    order.sort_by_key(|&i| -b[i as usize]);
    let mut lo: i32 = 0;
    let mut hi = n - 1;
    for k in 0..n {
        let i = order[k as usize];
        let win = mine[hi as usize] > b[i as usize];
        let mut pick = lo;
        if win {
            pick = hi;
            hi -= 1;
        } else {
            lo += 1;
        }
        out[i as usize] = mine[pick as usize];
    }
    out
}
```

```csharp
static List<int> Advantage(List<int> a, List<int> b)
{
    int n = a.Count;
    var mine = new List<int>(a);
    List<int> order = Enumerable.Range(0, n).ToList();
    List<int> @out = Enumerable.Repeat(0, n).ToList();
    mine.Sort();
    order = order.OrderBy(i => -b[i]).ToList();
    int lo = 0;
    int hi = n - 1;
    for (int k = 0; k < n; k++)
    {
        int i = order[k];
        bool win = mine[hi] > b[i];
        int pick = lo;
        if (win)
        {
            pick = hi;
            hi--;
        }
        else
        {
            lo++;
        }
        @out[i] = mine[pick];
    }
    return @out;
}
```
