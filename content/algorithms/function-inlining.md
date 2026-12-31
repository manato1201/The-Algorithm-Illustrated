---
name: 関数の埋め込み(インライン展開)
category: コンパイラ・構文解析
subcategory: コード生成・最適化
complexity: O(呼び出しの数)
summary: 小さな関数の呼び出しを、中身そのものに置きかえる。呼び出しの手間が消え、その場でさらに計算をまとめられる。
---

## 概要

関数に分けると読みやすいが、呼ぶたびに引数を渡して戻る手間がかかる。小さい関数では、中身よりその手間の方が大きい。そこで 1950 年代の Fortran の時代から、呼び出しを中身に置きかえる工夫が使われてきた。やりすぎると命令が増えて、かえって遅くなるので、大きさで判断する。

## 仕組み

1. 呼び出しごとに、中身の大きさと、呼び出しの手間を比べる
2. 得なら、呼び出しを中身に置きかえる
3. 自分自身を呼ぶ関数は、置きかえない
4. 増えすぎる前に止める

## 特性・トレードオフ

- **おまけの効果**: 引数が決まった数なら、その場で計算を終えられる

## 実装例

`inlining([2,3,12,6,30],[[4,1],[4,0],[3,0],[4,2],[2,2],[4,3]],5,45)` の結果は `[2,3,12,7,33]`(図と同じ入力)。

```python
def inlining(size: list[int], calls: list[list[int]], small: int, limit: int) -> list[int]:
    # size は命令の数。calls は [呼ぶ関数, 呼ばれる関数]。呼び出しは 1 命令
    now = size[:]
    n = len(size)
    # 内側の呼び出しから順に決める
    order = [2, 0, 1, 4, 3, 5]
    for k in order:
        u = calls[k][0]
        v = calls[k][1]
        ok = u != v and now[v] <= small and now[u] + now[v] - 1 <= limit
        if ok:
            now[u] += now[v] - 1
    return now
```

```typescript
function inlining(size: number[], calls: number[][], small: number, limit: number): number[] {
  // size は命令の数。calls は [呼ぶ関数, 呼ばれる関数]。呼び出しは 1 命令
  const now = [...size];
  const n = size.length;
  // 内側の呼び出しから順に決める
  const order = [2, 0, 1, 4, 3, 5];
  for (const k of order) {
    const u = calls[k][0];
    const v = calls[k][1];
    const ok = u !== v && now[v] <= small && now[u] + now[v] - 1 <= limit;
    if (ok) {
      now[u] += now[v] - 1;
    }
  }
  return now;
}
```

```cpp
#include <vector>

std::vector<int> inlining(const std::vector<int>& size, const std::vector<std::vector<int>>& calls, int small_, int limit) {
    // size は命令の数。calls は [呼ぶ関数, 呼ばれる関数]。呼び出しは 1 命令
    std::vector<int> now = size;
    int n = (int)size.size();
    // 内側の呼び出しから順に決める
    std::vector<int> order = {2, 0, 1, 4, 3, 5};
    for (int k : order) {
        int u = calls[k][0];
        int v = calls[k][1];
        bool ok = u != v && now[v] <= small_ && now[u] + now[v] - 1 <= limit;
        if (ok) {
            now[u] += now[v] - 1;
        }
    }
    return now;
}
```

```rust
fn inlining(size: &[i32], calls: &[Vec<i32>], small: i32, limit: i32) -> Vec<i32> {
    // size は命令の数。calls は [呼ぶ関数, 呼ばれる関数]。呼び出しは 1 命令
    let mut now = size.to_vec();
    let n = size.len() as i32;
    // 内側の呼び出しから順に決める
    let order = vec![2, 0, 1, 4, 3, 5];
    for &k in &order {
        let u = calls[k as usize][0];
        let v = calls[k as usize][1];
        let ok = u != v && now[v as usize] <= small && now[u as usize] + now[v as usize] - 1 <= limit;
        if ok {
            now[u as usize] += now[v as usize] - 1;
        }
    }
    now
}
```

```csharp
static List<int> Inlining(List<int> size, List<List<int>> calls, int small, int limit)
{
    // size は命令の数。calls は [呼ぶ関数, 呼ばれる関数]。呼び出しは 1 命令
    var now = new List<int>(size);
    int n = size.Count;
    // 内側の呼び出しから順に決める
    var order = new List<int> { 2, 0, 1, 4, 3, 5 };
    foreach (int k in order)
    {
        int u = calls[k][0];
        int v = calls[k][1];
        bool ok = u != v && now[v] <= small && now[u] + now[v] - 1 <= limit;
        if (ok)
        {
            now[u] += now[v] - 1;
        }
    }
    return now;
}
```
