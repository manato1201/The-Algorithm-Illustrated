---
name: 最大部分和のセグメント木
category: データ構造
subcategory: 区間・累積クエリ構造
complexity: O(log n)
summary: 値を変えながら、最大の部分和を何度でもすぐに答える。
---

## 概要

カダンの方法は速いが、値が 1 つ変わるたびに最初からやり直しになる。区間ごとに「合計・左端からの最大・右端からの最大・中の最大」の 4 つを持てば、左右の区間からその 4 つを作れる。何を持てば合わせられるかを考える、よい例題。

## 仕組み

1. 葉では、4 つとも自分の値
2. 左右を合わせる: 中の最大 = max(左の中, 右の中, 左の右端 + 右の左端)
3. 値を変えたら、葉から根までだけ計算し直す

## 特性・トレードオフ

- **計算量**: 更新 O(log n)、答えは根を見るだけ
- **持つもの**: 答えだけでは合わせられない。境目をまたぐ分の情報がいる

## 実装例

`maxSubarray([2,-4,3,-1,2,-5,4,1],[[5,1],[3,-9]])` の結果は `[5,10,8]`(図と同じ入力)。

```python
def join(x: list[int], y: list[int]) -> list[int]:
    return [x[0] + y[0], max(x[1], x[0] + y[1]), max(y[2], y[0] + x[2]), max(x[3], y[3], x[2] + y[1])]


def max_subarray(a: list[int], changes: list[list[int]]) -> list[int]:
    a = a[:]
    n = len(a)
    node = [[] for _ in range(2 * n)]
    out: list[int] = []
    for i in range(n):
        node[n + i] = [a[i], a[i], a[i], a[i]]
    for v in range(n - 1, 0, -1):
        node[v] = join(node[2 * v], node[2 * v + 1])
    out.append(node[1][3])
    for i, x in changes:
        a[i] = x
        v = n + i
        node[v] = [x, x, x, x]
        while v > 1:
            v = v // 2
            node[v] = join(node[2 * v], node[2 * v + 1])
        out.append(node[1][3])
    return out
```

```typescript
function join(x: number[], y: number[]): number[] {
  return [x[0] + y[0], Math.max(x[1], x[0] + y[1]), Math.max(y[2], y[0] + x[2]), Math.max(x[3], y[3], x[2] + y[1])];
}

function maxSubarray(a: number[], changes: number[][]): number[] {
  a = [...a];
  const n = a.length;
  const node: number[][] = Array.from({ length: 2 * n }, () => []);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    node[n + i] = [a[i], a[i], a[i], a[i]];
  }
  for (let v = n - 1; v > 0; v--) {
    node[v] = join(node[2 * v], node[2 * v + 1]);
  }
  out.push(node[1][3]);
  for (const [i, x] of changes) {
    a[i] = x;
    let v = n + i;
    node[v] = [x, x, x, x];
    while (v > 1) {
      v = Math.floor(v / 2);
      node[v] = join(node[2 * v], node[2 * v + 1]);
    }
    out.push(node[1][3]);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> join(const std::vector<int>& x, const std::vector<int>& y) {
    return std::vector<int>{x[0] + y[0], std::max(x[1], x[0] + y[1]), std::max(y[2], y[0] + x[2]), std::max({x[3], y[3], x[2] + y[1]})};
}

std::vector<int> maxSubarray(std::vector<int> a, const std::vector<std::vector<int>>& changes) {
    int n = (int)a.size();
    std::vector<std::vector<int>> node(2 * n);
    std::vector<int> out;
    for (int i = 0; i < n; i++) {
        node[n + i] = std::vector<int>{a[i], a[i], a[i], a[i]};
    }
    for (int v = n - 1; v > 0; v--) {
        node[v] = join(node[2 * v], node[2 * v + 1]);
    }
    out.push_back(node[1][3]);
    for (const auto& item : changes) {
        int i = item[0], x = item[1];
        a[i] = x;
        int v = n + i;
        node[v] = std::vector<int>{x, x, x, x};
        while (v > 1) {
            v = v / 2;
            node[v] = join(node[2 * v], node[2 * v + 1]);
        }
        out.push_back(node[1][3]);
    }
    return out;
}
```

```rust
fn join(x: &[i32], y: &[i32]) -> Vec<i32> {
    vec![x[0] + y[0], x[1].max(x[0] + y[1]), y[2].max(y[0] + x[2]), x[3].max(y[3]).max(x[2] + y[1])]
}

fn max_subarray(a: &[i32], changes: &[Vec<i32>]) -> Vec<i32> {
    let mut a = a.to_vec();
    let n = a.len() as i32;
    let mut node: Vec<Vec<i32>> = vec![Vec::new(); (2 * n) as usize];
    let mut out: Vec<i32> = vec![];
    for i in 0..n {
        node[(n + i) as usize] = vec![a[i as usize], a[i as usize], a[i as usize], a[i as usize]];
    }
    for v in (1..=n - 1).rev() {
        node[v as usize] = join(&node[(2 * v) as usize], &node[(2 * v + 1) as usize]);
    }
    out.push(node[1][3]);
    for item in changes {
        let (i, x) = (item[0], item[1]);
        a[i as usize] = x;
        let mut v = n + i;
        node[v as usize] = vec![x, x, x, x];
        while v > 1 {
            v = v / 2;
            node[v as usize] = join(&node[(2 * v) as usize], &node[(2 * v + 1) as usize]);
        }
        out.push(node[1][3]);
    }
    out
}
```

```csharp
static List<int> Join(List<int> x, List<int> y)
{
    return new List<int> { x[0] + y[0], Math.Max(x[1], x[0] + y[1]), Math.Max(y[2], y[0] + x[2]), Math.Max(x[3], Math.Max(y[3], x[2] + y[1])) };
}

static List<int> MaxSubarray(List<int> a, List<List<int>> changes)
{
    a = new List<int>(a);
    int n = a.Count;
    List<List<int>> node = Enumerable.Range(0, 2 * n).Select(_ => new List<int>()).ToList();
    var @out = new List<int>();
    for (int i = 0; i < n; i++)
    {
        node[n + i] = new List<int> { a[i], a[i], a[i], a[i] };
    }
    for (int v = n - 1; v > 0; v--)
    {
        node[v] = Join(node[2 * v], node[2 * v + 1]);
    }
    @out.Add(node[1][3]);
    foreach (var item in changes)
    {
        int i = item[0], x = item[1];
        a[i] = x;
        int v = n + i;
        node[v] = new List<int> { x, x, x, x };
        while (v > 1)
        {
            v = v / 2;
            node[v] = Join(node[2 * v], node[2 * v + 1]);
        }
        @out.Add(node[1][3]);
    }
    return @out;
}
```
