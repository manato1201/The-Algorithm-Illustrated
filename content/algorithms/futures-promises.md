---
name: 後で届く結果の約束(フューチャー)
category: 並行処理・並列アルゴリズム
subcategory: 並列計算パターン
complexity: いちばん長い道の長さ
summary: 「結果が後で入る箱」を先に渡しておき、待たずに次の仕事を組み立て、必要な結果がそろった物から進める。
---

## 概要

結果を待つたびに止まっていては、手が空いてしまう。1977 年、ベイカーとヒューイットは、まだ終わっていない計算を値のように持ち回る「フューチャー」を考えた。いまの多くの言葉にある async / await は、この箱を、ふつうの順番の文のように書けるようにした物。

## 仕組み

1. 仕事を頼むと、すぐに空の箱が返る
2. 箱を使う仕事を、その箱に結び付けておく
3. 結果が入ったら、結び付けた仕事を始める
4. 最後の箱に入ったら終わり

## 特性・トレードオフ

- **全体の時間**: 仕事の合計ではなく、頼り合いのいちばん長い道
- **注意**: 2 つの箱が互いを待つと、永久に進まない

## 実装例

`futures([3,4,2,3,2,1],[[2,0],[3,1],[3,0],[4,2],[5,4],[5,3]])` の結果は `8`(図と同じ入力)。

```python
def futures(cost: list[int], need: list[list[int]]) -> int:
    n = len(cost)
    start = [-1] * n
    end = [-1] * n
    t = 0
    left = n
    while left > 0:
        for i in range(n):
            if start[i] >= 0:
                continue
            ready = True
            for a, b in need:
                if a == i and (end[b] < 0 or end[b] > t):
                    ready = False
            if ready:
                start[i] = t
                end[i] = t + cost[i]
                left -= 1
        t += 1
    out = 0
    for e in end:
        out = max(out, e)
    return out
```

```typescript
function futures(cost: number[], need: number[][]): number {
  const n = cost.length;
  const start = Array<number>(n).fill(-1);
  const end = Array<number>(n).fill(-1);
  let t = 0;
  let left = n;
  while (left > 0) {
    for (let i = 0; i < n; i++) {
      if (start[i] >= 0) {
        continue;
      }
      let ready = true;
      for (const [a, b] of need) {
        if (a === i && (end[b] < 0 || end[b] > t)) {
          ready = false;
        }
      }
      if (ready) {
        start[i] = t;
        end[i] = t + cost[i];
        left--;
      }
    }
    t++;
  }
  let out = 0;
  for (const e of end) {
    out = Math.max(out, e);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

int futures(const std::vector<int>& cost, const std::vector<std::vector<int>>& need) {
    int n = (int)cost.size();
    std::vector<int> start(n, -1);
    std::vector<int> end(n, -1);
    int t = 0;
    int left = n;
    while (left > 0) {
        for (int i = 0; i < n; i++) {
            if (start[i] >= 0) {
                continue;
            }
            bool ready = true;
            for (const auto& item : need) {
                int a = item[0], b = item[1];
                if (a == i && (end[b] < 0 || end[b] > t)) {
                    ready = false;
                }
            }
            if (ready) {
                start[i] = t;
                end[i] = t + cost[i];
                left--;
            }
        }
        t++;
    }
    int out = 0;
    for (int e : end) {
        out = std::max(out, e);
    }
    return out;
}
```

```rust
fn futures(cost: &[i32], need: &[Vec<i32>]) -> i32 {
    let n = cost.len() as i32;
    let mut start = vec![-1; n as usize];
    let mut end = vec![-1; n as usize];
    let mut t: i32 = 0;
    let mut left = n;
    while left > 0 {
        for i in 0..n {
            if start[i as usize] >= 0 {
                continue;
            }
            let mut ready = true;
            for item in need {
                let (a, b) = (item[0], item[1]);
                if a == i && (end[b as usize] < 0 || end[b as usize] > t) {
                    ready = false;
                }
            }
            if ready {
                start[i as usize] = t;
                end[i as usize] = t + cost[i as usize];
                left -= 1;
            }
        }
        t += 1;
    }
    let mut out: i32 = 0;
    for &e in &end {
        out = out.max(e);
    }
    out
}
```

```csharp
static int Futures(List<int> cost, List<List<int>> need)
{
    int n = cost.Count;
    List<int> start = Enumerable.Repeat(-1, n).ToList();
    List<int> end = Enumerable.Repeat(-1, n).ToList();
    int t = 0;
    int left = n;
    while (left > 0)
    {
        for (int i = 0; i < n; i++)
        {
            if (start[i] >= 0)
            {
                continue;
            }
            bool ready = true;
            foreach (var item in need)
            {
                int a = item[0], b = item[1];
                if (a == i && (end[b] < 0 || end[b] > t))
                {
                    ready = false;
                }
            }
            if (ready)
            {
                start[i] = t;
                end[i] = t + cost[i];
                left--;
            }
        }
        t++;
    }
    int @out = 0;
    foreach (int e in end)
    {
        @out = Math.Max(@out, e);
    }
    return @out;
}
```
