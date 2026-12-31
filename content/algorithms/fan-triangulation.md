---
name: 扇形の三角形分割
category: 計算幾何
subcategory: 三角形分割・分割図
complexity: O(n)
summary: 凸多角形を、1 つの頂点から対角線を引くだけで三角形に分ける。
---

## 概要

画像を描く装置は三角形しか扱えないので、多角形はまず三角形に分ける必要がある。凸な形なら、1 つの頂点から他の頂点へ線を引いても外にはみ出さない。だから何も調べずに n − 2 個の三角形にできる。

## 仕組み

1. 頂点 0 を扇の要にする
2. となり合う 2 頂点と要で、三角形を 1 つ作る
3. 最後の頂点まで続ける。三角形は n − 2 個

## 特性・トレードオフ

- **計算量**: 頂点の数だけ。調べることは何もない
- **条件**: 凸であること。へこんだ形では耳切り法を使う
- **弱点**: 細長い三角形ができやすい

## 実装例

`fan([[2,0],[7,0],[10,3],[9,7],[5,9],[1,6]])` の結果は `[[0,1,2],[0,2,3],[0,3,4],[0,4,5]]`(図と同じ入力)。

```python
def fan(p: list[list[int]]) -> list[list[int]]:
    out: list[list[int]] = []
    i = 1
    while i + 1 < len(p):
        out.append([0, i, i + 1])
        i += 1
    return out
```

```typescript
function fan(p: number[][]): number[][] {
  const out: number[][] = [];
  for (let i = 1; i + 1 < p.length; i++) {
    out.push([0, i, i + 1]);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> fan(const std::vector<std::vector<int>>& p) {
    std::vector<std::vector<int>> out;
    for (int i = 1; i + 1 < (int)p.size(); i++) {
        out.push_back(std::vector<int>{0, i, i + 1});
    }
    return out;
}
```

```rust
fn fan(p: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let mut out: Vec<Vec<i32>> = vec![];
    let mut i: i32 = 1;
    while i + 1 < p.len() as i32 {
        out.push(vec![0, i, i + 1]);
        i += 1;
    }
    out
}
```

```csharp
static List<List<int>> Fan(List<List<int>> p)
{
    var @out = new List<List<int>>();
    for (int i = 1; i + 1 < p.Count; i++)
    {
        @out.Add(new List<int> { 0, i, i + 1 });
    }
    return @out;
}
```
