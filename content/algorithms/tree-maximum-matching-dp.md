---
name: 木の最大マッチング
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(点)
summary: となりどうしの組を、だれも 2 度使わずにできるだけ多く作る。木なら、葉から「自分を使う・使わない」の 2 つを覚えるだけで求まる。
---

## 概要

一般の図で組をいちばん多く作るのは、1965 年のエドモンズの方法など、とても手の込んだ計算が要る。だが、つながりが木の形なら、葉から順に決めていける。「自分が空いているか」だけを上に伝えればよいからだ。会社の上司と部下で 2 人組を作る、といった問題に当たる。

## 仕組み

1. 空き = 自分を使わない: 子の良い方を全部足す
2. 使う = 子の 1 人と組む: その子だけ「空き」に替えて 1 を足す
3. いちばん得な子を選ぶ
4. 根の大きい方が答え

## 特性・トレードオフ

- **欲張りでもよい**: 葉から順に、空いていれば親と組むだけでも最大になる
- **重みがあるとき**: 欲張りは失敗するが、この表なら解ける

## 実装例

`matching([-1,0,0,1,1,2,3,3,5,5])` の結果は `4`(図と同じ入力)。

```python
def matching(parent: list[int]) -> int:
    n = len(parent)
    open = [0] * n
    used = [-100] * n
    pick = [-1] * n
    for v in range(n - 1, -1, -1):
        all = 0
        for c in range(v + 1, n):
            if parent[c] == v:
                all += max(open[c], used[c])
        open[v] = all
        for c in range(v + 1, n):
            if parent[c] != v:
                continue
            got = all - max(open[c], used[c]) + open[c] + 1
            if got > used[v]:
                used[v] = got
                pick[v] = c
    return max(open[0], used[0])
```

```typescript
function matching(parent: number[]): number {
  const n = parent.length;
  const open = Array<number>(n).fill(0);
  const used = Array<number>(n).fill(-100);
  const pick = Array<number>(n).fill(-1);
  for (let v = n - 1; v >= 0; v--) {
    let all = 0;
    for (let c = v + 1; c < n; c++) {
      if (parent[c] === v) {
        all += Math.max(open[c], used[c]);
      }
    }
    open[v] = all;
    for (let c = v + 1; c < n; c++) {
      if (parent[c] !== v) {
        continue;
      }
      const got = all - Math.max(open[c], used[c]) + open[c] + 1;
      if (got > used[v]) {
        used[v] = got;
        pick[v] = c;
      }
    }
  }
  return Math.max(open[0], used[0]);
}
```

```cpp
#include <algorithm>
#include <vector>

int matching(const std::vector<int>& parent) {
    int n = (int)parent.size();
    std::vector<int> open(n, 0);
    std::vector<int> used(n, -100);
    std::vector<int> pick(n, -1);
    for (int v = n - 1; v >= 0; v--) {
        int all = 0;
        for (int c = v + 1; c < n; c++) {
            if (parent[c] == v) {
                all += std::max(open[c], used[c]);
            }
        }
        open[v] = all;
        for (int c = v + 1; c < n; c++) {
            if (parent[c] != v) {
                continue;
            }
            int got = all - std::max(open[c], used[c]) + open[c] + 1;
            if (got > used[v]) {
                used[v] = got;
                pick[v] = c;
            }
        }
    }
    return std::max(open[0], used[0]);
}
```

```rust
fn matching(parent: &[i32]) -> i32 {
    let n = parent.len() as i32;
    let mut open = vec![0; n as usize];
    let mut used = vec![-100; n as usize];
    let mut pick = vec![-1; n as usize];
    for v in (0..=n - 1).rev() {
        let mut all: i32 = 0;
        for c in v + 1..n {
            if parent[c as usize] == v {
                all += open[c as usize].max(used[c as usize]);
            }
        }
        open[v as usize] = all;
        for c in v + 1..n {
            if parent[c as usize] != v {
                continue;
            }
            let got = all - open[c as usize].max(used[c as usize]) + open[c as usize] + 1;
            if got > used[v as usize] {
                used[v as usize] = got;
                pick[v as usize] = c;
            }
        }
    }
    open[0].max(used[0])
}
```

```csharp
static int Matching(List<int> parent)
{
    int n = parent.Count;
    List<int> open = Enumerable.Repeat(0, n).ToList();
    List<int> used = Enumerable.Repeat(-100, n).ToList();
    List<int> pick = Enumerable.Repeat(-1, n).ToList();
    for (int v = n - 1; v >= 0; v--)
    {
        int all = 0;
        for (int c = v + 1; c < n; c++)
        {
            if (parent[c] == v)
            {
                all += Math.Max(open[c], used[c]);
            }
        }
        open[v] = all;
        for (int c = v + 1; c < n; c++)
        {
            if (parent[c] != v)
            {
                continue;
            }
            int got = all - Math.Max(open[c], used[c]) + open[c] + 1;
            if (got > used[v])
            {
                used[v] = got;
                pick[v] = c;
            }
        }
    }
    return Math.Max(open[0], used[0]);
}
```
