---
name: 相対近傍グラフ
category: 計算幾何
subcategory: 三角形分割・分割図
complexity: O(n³)
summary: 「2 点のどちらにも、もっと近い第 3 の点」がなければ結ぶ。
---

## 概要

ガブリエルグラフよりさらに線を減らし、人が点の並びを見たときに感じる「つながり」に近い形を作る。相手にとって自分より近い点が間にいるなら、そちらを通せばよい、という考え。1980 年にトゥーサンが示した。

## 仕組み

1. 2 点 a, b を選ぶ
2. a にも b にも、a と b の距離より近い点を探す
3. そのような点がなければ結ぶ

## 特性・トレードオフ

- **計算量**: 素朴には O(n³)
- **関係**: 最小全域木 ⊂ 相対近傍グラフ ⊂ ガブリエルグラフ ⊂ ドロネー三角形分割
- **使いどころ**: 点の並びから形を読み取る

## 実装例

`relativeNeighbors([[1,2],[4,1],[8,2],[2,6],[5,5],[9,7],[5,9]])` の結果は `[[0,1],[0,3],[1,2],[1,4],[3,4],[4,5],[4,6],[5,6]]`(図と同じ入力)。

```python
def dist2(a: list[int], b: list[int]) -> int:
    return (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])


def relative_neighbors(p: list[list[int]]) -> list[list[int]]:
    n = len(p)
    out: list[list[int]] = []
    for a in range(n):
        for b in range(a + 1, n):
            d = dist2(p[a], p[b])
            block = -1
            for k in range(n):
                if k != a and k != b and dist2(p[a], p[k]) < d and dist2(p[b], p[k]) < d:
                    block = k
            if block < 0:
                out.append([a, b])
    return out
```

```typescript
function dist2(a: number[], b: number[]): number {
  return (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]);
}

function relativeNeighbors(p: number[][]): number[][] {
  const n = p.length;
  const out: number[][] = [];
  for (let a = 0; a < n; a++) {
    for (let b = a + 1; b < n; b++) {
      const d = dist2(p[a], p[b]);
      let block = -1;
      for (let k = 0; k < n; k++) {
        if (k !== a && k !== b && dist2(p[a], p[k]) < d && dist2(p[b], p[k]) < d) {
          block = k;
        }
      }
      if (block < 0) {
        out.push([a, b]);
      }
    }
  }
  return out;
}
```

```cpp
#include <vector>

int dist2(const std::vector<int>& a, const std::vector<int>& b) {
    return (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]);
}

std::vector<std::vector<int>> relativeNeighbors(const std::vector<std::vector<int>>& p) {
    int n = (int)p.size();
    std::vector<std::vector<int>> out;
    for (int a = 0; a < n; a++) {
        for (int b = a + 1; b < n; b++) {
            int d = dist2(p[a], p[b]);
            int block = -1;
            for (int k = 0; k < n; k++) {
                if (k != a && k != b && dist2(p[a], p[k]) < d && dist2(p[b], p[k]) < d) {
                    block = k;
                }
            }
            if (block < 0) {
                out.push_back(std::vector<int>{a, b});
            }
        }
    }
    return out;
}
```

```rust
fn dist2(a: &[i32], b: &[i32]) -> i32 {
    (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])
}

fn relative_neighbors(p: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let n = p.len() as i32;
    let mut out: Vec<Vec<i32>> = vec![];
    for a in 0..n {
        for b in a + 1..n {
            let d = dist2(&p[a as usize], &p[b as usize]);
            let mut block: i32 = -1;
            for k in 0..n {
                if k != a && k != b && dist2(&p[a as usize], &p[k as usize]) < d && dist2(&p[b as usize], &p[k as usize]) < d {
                    block = k;
                }
            }
            if block < 0 {
                out.push(vec![a, b]);
            }
        }
    }
    out
}
```

```csharp
static int Dist2(List<int> a, List<int> b)
{
    return (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]);
}

static List<List<int>> RelativeNeighbors(List<List<int>> p)
{
    int n = p.Count;
    var @out = new List<List<int>>();
    for (int a = 0; a < n; a++)
    {
        for (int b = a + 1; b < n; b++)
        {
            int d = Dist2(p[a], p[b]);
            int block = -1;
            for (int k = 0; k < n; k++)
            {
                if (k != a && k != b && Dist2(p[a], p[k]) < d && Dist2(p[b], p[k]) < d)
                {
                    block = k;
                }
            }
            if (block < 0)
            {
                @out.Add(new List<int> { a, b });
            }
        }
    }
    return @out;
}
```
