---
name: セシィ・ウルマン数
category: コンパイラ・構文解析
subcategory: コード生成・最適化
complexity: O(式の大きさ)
summary: 式を計算するのに必要なレジスタの最小の数を木に書き、重い側を先に計算する。
---

## 概要

CPU のレジスタは少ない。足りないと途中の値をメモリに逃がすので遅くなる。1970 年、セシィとウルマンは「重い方の子を先に計算すれば、レジスタを最も節約できる」ことと、その必要な数がとても簡単に求まることを示した。

## 仕組み

1. 葉には 1 を書く
2. 2 つの子の数が違えば大きい方、同じなら 1 を足した数を書く
3. 数の大きい子から先に計算する

## 特性・トレードオフ

- **計算量**: 木を 1 回たどるだけ
- **保証**: 式が木の形なら、この数が本当の最小

## 実装例

`sethiUllman([-1,0,0,1,1,2,2,3,3,6,6],["+","*","-","+","e","f","*","a","b","g","h"])` の結果は `3`(図と同じ入力)。

```python
def sethi_ullman(parent: list[int], label: list[str]) -> int:
    n = len(parent)
    need = [1] * n
    for u in range(n - 1, -1, -1):
        kid: list[int] = []
        for v in range(u + 1, n):
            if parent[v] == u:
                kid.append(v)
        if len(kid) == 0:
            continue
        a = need[kid[0]]
        b = need[kid[1]]
        need[u] = a + 1 if a == b else max(a, b)
    return need[0]
```

```typescript
function sethiUllman(parent: number[], label: string[]): number {
  const n = parent.length;
  const need = Array<number>(n).fill(1);
  for (let u = n - 1; u >= 0; u--) {
    const kid: number[] = [];
    for (let v = u + 1; v < n; v++) {
      if (parent[v] === u) {
        kid.push(v);
      }
    }
    if (kid.length === 0) {
      continue;
    }
    const a = need[kid[0]];
    const b = need[kid[1]];
    need[u] = a === b ? a + 1 : Math.max(a, b);
  }
  return need[0];
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

int sethiUllman(const std::vector<int>& parent, const std::vector<std::string>& label) {
    int n = (int)parent.size();
    std::vector<int> need(n, 1);
    for (int u = n - 1; u >= 0; u--) {
        std::vector<int> kid;
        for (int v = u + 1; v < n; v++) {
            if (parent[v] == u) {
                kid.push_back(v);
            }
        }
        if ((int)kid.size() == 0) {
            continue;
        }
        int a = need[kid[0]];
        int b = need[kid[1]];
        need[u] = a == b ? a + 1 : std::max(a, b);
    }
    return need[0];
}
```

```rust
fn sethi_ullman(parent: &[i32], label: &[String]) -> i32 {
    let n = parent.len() as i32;
    let mut need = vec![1; n as usize];
    for u in (0..=n - 1).rev() {
        let mut kid: Vec<i32> = vec![];
        for v in u + 1..n {
            if parent[v as usize] == u {
                kid.push(v);
            }
        }
        if kid.len() as i32 == 0 {
            continue;
        }
        let a = need[kid[0] as usize];
        let b = need[kid[1] as usize];
        need[u as usize] = if a == b { a + 1 } else { a.max(b) };
    }
    need[0]
}
```

```csharp
static int SethiUllman(List<int> parent, List<string> label)
{
    int n = parent.Count;
    List<int> need = Enumerable.Repeat(1, n).ToList();
    for (int u = n - 1; u >= 0; u--)
    {
        var kid = new List<int>();
        for (int v = u + 1; v < n; v++)
        {
            if (parent[v] == u)
            {
                kid.Add(v);
            }
        }
        if (kid.Count == 0)
        {
            continue;
        }
        int a = need[kid[0]];
        int b = need[kid[1]];
        need[u] = a == b ? a + 1 : Math.Max(a, b);
    }
    return need[0];
}
```
