---
name: 木の塗り分けの数え上げ
category: 動的計画法
subcategory: 数列・部分列
complexity: O(点の数)
summary: 黒どうしがとなり合わないように、木の点を白と黒に塗る方法の数を、葉から順に「この点が白・黒の場合」に分けて数える。
---

## 概要

全部の塗り方は 2 の点の数乗あり、並べて調べることはできない。だが木では、ある点の色を決めれば、子どもの枝どうしは無関係になる。無関係な物の数は掛け算でよい。「枝ごとの答えを掛け合わせる」という、木の上の数え上げの基本の形。

## 仕組み

1. 葉は、白でも黒でも 1 通り
2. 白の点: 子どもはどちらでもよいので、(白 + 黒) を掛ける
3. 黒の点: 子どもは白だけなので、白 を掛ける
4. 根の 白 + 黒 が答え

## 特性・トレードオフ

- **仲間**: 重みを足して最大を取れば、最大独立集合になる

## 実装例

`colorings([-1,0,0,1,1,2,2,2,4])` の結果は `120`(図と同じ入力)。

```python
def colorings(parent: list[int]) -> int:
    n = len(parent)
    white = [1] * n
    black = [1] * n
    # 親の番号は必ず子より小さい
    for v in range(n - 1, -1, -1):
        if v > 0:
            white[parent[v]] *= white[v] + black[v]
            black[parent[v]] *= white[v]
    return white[0] + black[0]
```

```typescript
function colorings(parent: number[]): number {
  const n = parent.length;
  const white = Array<number>(n).fill(1);
  const black = Array<number>(n).fill(1);
  // 親の番号は必ず子より小さい
  for (let v = n - 1; v >= 0; v--) {
    if (v > 0) {
      white[parent[v]] *= white[v] + black[v];
      black[parent[v]] *= white[v];
    }
  }
  return white[0] + black[0];
}
```

```cpp
#include <vector>

int colorings(const std::vector<int>& parent) {
    int n = (int)parent.size();
    std::vector<int> white(n, 1);
    std::vector<int> black(n, 1);
    // 親の番号は必ず子より小さい
    for (int v = n - 1; v >= 0; v--) {
        if (v > 0) {
            white[parent[v]] *= white[v] + black[v];
            black[parent[v]] *= white[v];
        }
    }
    return white[0] + black[0];
}
```

```rust
fn colorings(parent: &[i32]) -> i32 {
    let n = parent.len() as i32;
    let mut white = vec![1; n as usize];
    let mut black = vec![1; n as usize];
    // 親の番号は必ず子より小さい
    for v in (0..=n - 1).rev() {
        if v > 0 {
            white[parent[v as usize] as usize] *= white[v as usize] + black[v as usize];
            black[parent[v as usize] as usize] *= white[v as usize];
        }
    }
    white[0] + black[0]
}
```

```csharp
static int Colorings(List<int> parent)
{
    int n = parent.Count;
    List<int> white = Enumerable.Repeat(1, n).ToList();
    List<int> black = Enumerable.Repeat(1, n).ToList();
    // 親の番号は必ず子より小さい
    for (int v = n - 1; v >= 0; v--)
    {
        if (v > 0)
        {
            white[parent[v]] *= white[v] + black[v];
            black[parent[v]] *= white[v];
        }
    }
    return white[0] + black[0];
}
```
