---
name: スタック 2 つのキュー
category: データ構造
subcategory: 区間・累積クエリ構造
complexity: ならし O(1)
summary: スタックを 2 本使って先入れ先出しを作り、いまの中身の最小値もすぐに答える。
---

## 概要

スタックなら「ここまでの最小値」を一緒に積むだけで、最小がいつでも分かる。キューでは先頭が消えるのでうまくいかない。2 本のスタックに分け、出口側が空になったときだけ全部移せば、どちらの良さも手に入る。

## 仕組み

1. 入れるときは、入口側のスタックに積む
2. 出すときは出口側から。空なら、入口側を全部移す
3. 最小値は、2 本の「ここまでの最小」の小さい方

## 特性・トレードオフ

- **計算量**: 1 つの値は多くて 2 回積まれるだけなので、ならして O(1)
- **使いどころ**: 逆の計算ができない値の、窓の集計(最小、最大公約数)

## 実装例

`queueMin([4,2,7,5,3],[1,1,1,0,1,0,0,1])` の結果は `[4,2,2,2,2,5,5,3]`(図と同じ入力)。

```python
def queue_min(a: list[int], ops: list[int]) -> list[int]:
    inn: list[list[int]] = []
    outs: list[list[int]] = []
    out: list[int] = []
    k = 0
    for op in ops:
        if op == 1:
            v = a[k]
            k += 1
            inn.append([v, min(v, inn[len(inn) - 1][1]) if len(inn) > 0 else v])
        else:
            if len(outs) == 0:
                while len(inn) > 0:
                    x = inn.pop()
                    v = x[0]
                    outs.append([v, min(v, outs[len(outs) - 1][1]) if len(outs) > 0 else v])
            gone = outs.pop()
        low = 10**9
        if len(inn) > 0:
            low = min(low, inn[len(inn) - 1][1])
        if len(outs) > 0:
            low = min(low, outs[len(outs) - 1][1])
        out.append(low)
    return out
```

```typescript
function queueMin(a: number[], ops: number[]): number[] {
  const inn: number[][] = [];
  const outs: number[][] = [];
  const out: number[] = [];
  let k = 0;
  for (const op of ops) {
    if (op === 1) {
      const v = a[k];
      k++;
      inn.push([v, inn.length > 0 ? Math.min(v, inn[inn.length - 1][1]) : v]);
    } else {
      if (outs.length === 0) {
        while (inn.length > 0) {
          const x = inn.pop()!;
          const v = x[0];
          outs.push([v, outs.length > 0 ? Math.min(v, outs[outs.length - 1][1]) : v]);
        }
      }
      const gone = outs.pop()!;
    }
    let low = 1e9;
    if (inn.length > 0) {
      low = Math.min(low, inn[inn.length - 1][1]);
    }
    if (outs.length > 0) {
      low = Math.min(low, outs[outs.length - 1][1]);
    }
    out.push(low);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> queueMin(const std::vector<int>& a, const std::vector<int>& ops) {
    std::vector<std::vector<int>> inn;
    std::vector<std::vector<int>> outs;
    std::vector<int> out;
    int k = 0;
    for (int op : ops) {
        if (op == 1) {
            int v = a[k];
            k++;
            inn.push_back(std::vector<int>{v, (int)inn.size() > 0 ? std::min(v, inn[(int)inn.size() - 1][1]) : v});
        } else {
            if ((int)outs.size() == 0) {
                while ((int)inn.size() > 0) {
                    std::vector<int> x = inn.back();
                    inn.pop_back();
                    int v = x[0];
                    outs.push_back(std::vector<int>{v, (int)outs.size() > 0 ? std::min(v, outs[(int)outs.size() - 1][1]) : v});
                }
            }
            std::vector<int> gone = outs.back();
            outs.pop_back();
        }
        int low = 1000000000;
        if ((int)inn.size() > 0) {
            low = std::min(low, inn[(int)inn.size() - 1][1]);
        }
        if ((int)outs.size() > 0) {
            low = std::min(low, outs[(int)outs.size() - 1][1]);
        }
        out.push_back(low);
    }
    return out;
}
```

```rust
fn queue_min(a: &[i32], ops: &[i32]) -> Vec<i32> {
    let mut inn: Vec<Vec<i32>> = vec![];
    let mut outs: Vec<Vec<i32>> = vec![];
    let mut out: Vec<i32> = vec![];
    let mut k: i32 = 0;
    for &op in ops {
        if op == 1 {
            let v = a[k as usize];
            k += 1;
            inn.push(vec![v, if inn.len() as i32 > 0 { v.min(inn[(inn.len() as i32 - 1) as usize][1]) } else { v }]);
        } else {
            if outs.len() as i32 == 0 {
                while inn.len() as i32 > 0 {
                    let x = inn.pop().unwrap();
                    let v = x[0];
                    outs.push(vec![v, if outs.len() as i32 > 0 { v.min(outs[(outs.len() as i32 - 1) as usize][1]) } else { v }]);
                }
            }
            let gone = outs.pop().unwrap();
        }
        let mut low = 1_000_000_000;
        if inn.len() as i32 > 0 {
            low = low.min(inn[(inn.len() as i32 - 1) as usize][1]);
        }
        if outs.len() as i32 > 0 {
            low = low.min(outs[(outs.len() as i32 - 1) as usize][1]);
        }
        out.push(low);
    }
    out
}
```

```csharp
static List<int> QueueMin(List<int> a, List<int> ops)
{
    var inn = new List<List<int>>();
    var outs = new List<List<int>>();
    var @out = new List<int>();
    int k = 0;
    foreach (int op in ops)
    {
        if (op == 1)
        {
            int v = a[k];
            k++;
            inn.Add(new List<int> { v, inn.Count > 0 ? Math.Min(v, inn[inn.Count - 1][1]) : v });
        }
        else
        {
            if (outs.Count == 0)
            {
                while (inn.Count > 0)
                {
                    List<int> x = inn[^1];
                    inn.RemoveAt(inn.Count - 1);
                    int v = x[0];
                    outs.Add(new List<int> { v, outs.Count > 0 ? Math.Min(v, outs[outs.Count - 1][1]) : v });
                }
            }
            List<int> gone = outs[^1];
            outs.RemoveAt(outs.Count - 1);
        }
        int low = 1_000_000_000;
        if (inn.Count > 0)
        {
            low = Math.Min(low, inn[inn.Count - 1][1]);
        }
        if (outs.Count > 0)
        {
            low = Math.Min(low, outs[outs.Count - 1][1]);
        }
        @out.Add(low);
    }
    return @out;
}
```
