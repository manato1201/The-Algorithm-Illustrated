---
name: 最小値つきスタック
category: データ構造
subcategory: 区間・累積クエリ構造
complexity: O(1)
summary: 積む・取り出すに加えて、「いま入っている中の最小」をいつでもすぐに答えられるスタック。
---

## 概要

最小を 1 つだけ覚えておく方法では、それが取り出されたときに、次の最小が分からなくなる。積むたびに「ここまでの最小」も一緒に積んでおけば、取り出しただけで前の最小に戻る。過去の答えを重ねて残すという、単純だが強い考え方の例になる。

## 仕組み

1. 値を積むとき、いままでの最小と比べた小さい方も積む
2. 取り出すときは、両方を取り出す
3. 最小は、もう 1 つの列のいちばん上

## 特性・トレードオフ

- **省メモリー**: 最小が変わったときだけ積む方法もある
- **応用**: 2 つ使えば、最小の分かるキューになる

## 実装例

`minStack([5,3,7,0,2,0,0,6,1,0])` の結果は `[5,3,3,3,2,3,5,5,1,5]`(図と同じ入力)。

```python
def min_stack(ops: list[int]) -> list[int]:
    # 0 は取り出し、ほかは積む値
    val: list[int] = []
    low: list[int] = []
    out: list[int] = []
    for v in ops:
        if v == 0:
            val.pop()
            low.pop()
        else:
            old = low[len(low) - 1] if len(low) > 0 else 10**9
            val.append(v)
            low.append(min(v, old))
        out.append(low[len(low) - 1])
    return out
```

```typescript
function minStack(ops: number[]): number[] {
  // 0 は取り出し、ほかは積む値
  const val: number[] = [];
  const low: number[] = [];
  const out: number[] = [];
  for (const v of ops) {
    if (v === 0) {
      val.pop()!;
      low.pop()!;
    } else {
      const old = low.length > 0 ? low[low.length - 1] : 1e9;
      val.push(v);
      low.push(Math.min(v, old));
    }
    out.push(low[low.length - 1]);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> minStack(const std::vector<int>& ops) {
    // 0 は取り出し、ほかは積む値
    std::vector<int> val;
    std::vector<int> low;
    std::vector<int> out;
    for (int v : ops) {
        if (v == 0) {
            val.pop_back();
            low.pop_back();
        } else {
            int old = (int)low.size() > 0 ? low[(int)low.size() - 1] : 1000000000;
            val.push_back(v);
            low.push_back(std::min(v, old));
        }
        out.push_back(low[(int)low.size() - 1]);
    }
    return out;
}
```

```rust
fn min_stack(ops: &[i32]) -> Vec<i32> {
    // 0 は取り出し、ほかは積む値
    let mut val: Vec<i32> = vec![];
    let mut low: Vec<i32> = vec![];
    let mut out: Vec<i32> = vec![];
    for &v in ops {
        if v == 0 {
            val.pop().unwrap();
            low.pop().unwrap();
        } else {
            let old = if low.len() as i32 > 0 { low[(low.len() as i32 - 1) as usize] } else { 1_000_000_000 };
            val.push(v);
            low.push(v.min(old));
        }
        out.push(low[(low.len() as i32 - 1) as usize]);
    }
    out
}
```

```csharp
static List<int> MinStack(List<int> ops)
{
    // 0 は取り出し、ほかは積む値
    var val = new List<int>();
    var low = new List<int>();
    var @out = new List<int>();
    foreach (int v in ops)
    {
        if (v == 0)
        {
            val.RemoveAt(val.Count - 1);
            low.RemoveAt(low.Count - 1);
        }
        else
        {
            int old = low.Count > 0 ? low[low.Count - 1] : 1_000_000_000;
            val.Add(v);
            low.Add(Math.Min(v, old));
        }
        @out.Add(low[low.Count - 1]);
    }
    return @out;
}
```
