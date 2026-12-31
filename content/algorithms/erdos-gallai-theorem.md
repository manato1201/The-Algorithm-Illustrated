---
name: エルデシュ・ガライの判定
category: グラフ
subcategory: 連結性・順序
complexity: O(点 log 点)
summary: 「それぞれの人の友だちの数」の表だけを見て、そんなつながり方が本当にあり得るかを、不等式で判定する。
---

## 概要

5 人の友だちの数が 4, 4, 4, 1, 1 だと言われたら、本当にあり得るだろうか。1960 年、エルデシュとガライは、大きい順に k 人を見て「その k 人どうしで使える分と、残りの人が出せる分」で足りるかを調べれば、必ず正しく分かることを証明した。実際に図を作らずに済む。

## 仕組み

1. 合計が奇数なら、あり得ない
2. 大きい順に並べる
3. 上から k 人の合計 ≤ k(k − 1) + 残りの人ごとの min(数, k) の合計 を、全部の k で調べる

## 特性・トレードオフ

- **意味**: 左は必要な手の数、右は用意できる手の数
- **図も作りたいとき**: ハベル・ハキミの方法を使う

## 実装例

`graphical([[3,3,2,2,2],[4,4,4,1,1],[5,5,4,3,2,2,1]])` の結果は `[1,0,1]`(図と同じ入力)。

```python
def graphical(all: list[list[int]]) -> list[int]:
    out: list[int] = []
    for deg in all:
        d: list[int] = []
        for v in deg:
            d.append(v)
        d.sort(key=lambda v: -v)
        ok = sum(d) % 2 == 0
        for k in range(1, len(d) + 1):
            if not ok:
                break
            need = 0
            room = k * (k - 1)
            for i in range(len(d)):
                if i < k:
                    need += d[i]
                else:
                    room += min(d[i], k)
            if need > room:
                ok = False
        out.append(1 if ok else 0)
    return out
```

```typescript
function graphical(all: number[][]): number[] {
  const out: number[] = [];
  for (const deg of all) {
    const d: number[] = [];
    for (const v of deg) {
      d.push(v);
    }
    d.sort((x, y) => -x - -y);
    let ok = d.reduce((s, x) => s + x, 0) % 2 === 0;
    for (let k = 1; k <= d.length; k++) {
      if (!ok) {
        break;
      }
      let need = 0;
      let room = k * (k - 1);
      for (let i = 0; i < d.length; i++) {
        if (i < k) {
          need += d[i];
        } else {
          room += Math.min(d[i], k);
        }
      }
      if (need > room) {
        ok = false;
      }
    }
    out.push(ok ? 1 : 0);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

std::vector<int> graphical(const std::vector<std::vector<int>>& all) {
    std::vector<int> out;
    for (const std::vector<int>& deg : all) {
        std::vector<int> d;
        for (int v : deg) {
            d.push_back(v);
        }
        std::stable_sort(d.begin(), d.end(), [&](const auto& x, const auto& y) { return -x < -y; });
        bool ok = std::accumulate(d.begin(), d.end(), 0) % 2 == 0;
        for (int k = 1; k <= (int)d.size(); k++) {
            if (!ok) {
                break;
            }
            int need = 0;
            int room = k * (k - 1);
            for (int i = 0; i < (int)d.size(); i++) {
                if (i < k) {
                    need += d[i];
                } else {
                    room += std::min(d[i], k);
                }
            }
            if (need > room) {
                ok = false;
            }
        }
        out.push_back(ok ? 1 : 0);
    }
    return out;
}
```

```rust
fn graphical(all: &[Vec<i32>]) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    for deg in all {
        let mut d: Vec<i32> = vec![];
        for &v in deg {
            d.push(v);
        }
        d.sort_by_key(|&v| -v);
        let mut ok = d.iter().sum::<i32>() % 2 == 0;
        for k in 1..=d.len() as i32 {
            if !ok {
                break;
            }
            let mut need: i32 = 0;
            let mut room = k * (k - 1);
            for i in 0..d.len() as i32 {
                if i < k {
                    need += d[i as usize];
                } else {
                    room += d[i as usize].min(k);
                }
            }
            if need > room {
                ok = false;
            }
        }
        out.push(if ok { 1 } else { 0 });
    }
    out
}
```

```csharp
static List<int> Graphical(List<List<int>> all)
{
    var @out = new List<int>();
    foreach (List<int> deg in all)
    {
        var d = new List<int>();
        foreach (int v in deg)
        {
            d.Add(v);
        }
        d = d.OrderBy(v => -v).ToList();
        bool ok = d.Sum() % 2 == 0;
        for (int k = 1; k <= d.Count; k++)
        {
            if (!ok)
            {
                break;
            }
            int need = 0;
            int room = k * (k - 1);
            for (int i = 0; i < d.Count; i++)
            {
                if (i < k)
                {
                    need += d[i];
                }
                else
                {
                    room += Math.Min(d[i], k);
                }
            }
            if (need > room)
            {
                ok = false;
            }
        }
        @out.Add(ok ? 1 : 0);
    }
    return @out;
}
```
