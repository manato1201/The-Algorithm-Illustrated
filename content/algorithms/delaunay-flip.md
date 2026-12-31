---
name: 辺の交換によるドロネー化
category: 計算幾何
subcategory: 三角形分割・分割図
complexity: O(n²)
summary: となり合う三角形の対角線を入れ替えながら、細長い三角形をなくしていく。
---

## 概要

どんな三角形分割から始めても、「外接円の中に、向かいの点が入っていたら対角線を入れ替える」をくり返すと、必ずドロネー三角形分割にたどり着く。入れ替えるたびに最小の角が大きくなるので、いつか終わる。ローソンが 1977 年に示した。

## 仕組み

1. となり合う 2 つの三角形が作る四角形を見る
2. 一方の外接円の中に、もう一方の頂点が入っていれば、対角線を入れ替える
3. 入れ替える所がなくなるまで続ける

## 特性・トレードオフ

- **計算量**: 最悪 O(n²)、ふつうはずっと少ない
- **長所**: 点を足した後の直しにも使える
- **3 次元**: 同じ方法では止まってしまうことがある

## 実装例

`flipAll([[0,4],[3,1],[8,0],[10,5],[5,5],[6,9],[2,8]],[[0,1,6],[1,4,6],[1,2,4],[2,3,5],[2,5,4],[4,5,6]])` の結果は `[[1,4,0],[4,6,0],[1,2,4],[5,4,3],[4,2,3],[4,5,6]]`(図と同じ入力)。

```python
def in_circle(a: list[int], b: list[int], c: list[int], q: list[int]) -> bool:
    ax = a[0] - q[0]
    ay = a[1] - q[1]
    bx = b[0] - q[0]
    by = b[1] - q[1]
    cx = c[0] - q[0]
    cy = c[1] - q[1]
    aw = ax * ax + ay * ay
    bw = bx * bx + by * by
    cw = cx * cx + cy * cy
    return ax * (by * cw - bw * cy) - ay * (bx * cw - bw * cx) + aw * (bx * cy - by * cx) > 0


def flip_all(p: list[list[int]], tri: list[list[int]]) -> list[list[int]]:
    tri = [row[:] for row in tri]
    again = True
    while again:
        again = False
        i = 0
        while i < len(tri) and not again:
            j = 0
            while j < len(tri) and not again:
                if i == j:
                    j += 1
                    continue
                for k in range(3):
                    a = tri[i][k]
                    b = tri[i][(k + 1) % 3]
                    c = tri[i][(k + 2) % 3]
                    d = -1
                    for q in range(3):
                        if tri[j][q] == b and tri[j][(q + 1) % 3] == a:
                            d = tri[j][(q + 2) % 3]
                    if d < 0 or not in_circle(p[a], p[b], p[c], p[d]):
                        continue
                    tri[i] = [a, d, c]
                    tri[j] = [d, b, c]
                    again = True
                    break
                j += 1
            i += 1
    return tri
```

```typescript
function inCircle(a: number[], b: number[], c: number[], q: number[]): boolean {
  const ax = a[0] - q[0];
  const ay = a[1] - q[1];
  const bx = b[0] - q[0];
  const by = b[1] - q[1];
  const cx = c[0] - q[0];
  const cy = c[1] - q[1];
  const aw = ax * ax + ay * ay;
  const bw = bx * bx + by * by;
  const cw = cx * cx + cy * cy;
  return ax * (by * cw - bw * cy) - ay * (bx * cw - bw * cx) + aw * (bx * cy - by * cx) > 0;
}

function flipAll(p: number[][], tri: number[][]): number[][] {
  tri = tri.map((row) => [...row]);
  let again = true;
  while (again) {
    again = false;
    for (let i = 0; i < tri.length && !again; i++) {
      for (let j = 0; j < tri.length && !again; j++) {
        if (i === j) {
          continue;
        }
        for (let k = 0; k < 3; k++) {
          const a = tri[i][k];
          const b = tri[i][(k + 1) % 3];
          const c = tri[i][(k + 2) % 3];
          let d = -1;
          for (let q = 0; q < 3; q++) {
            if (tri[j][q] === b && tri[j][(q + 1) % 3] === a) {
              d = tri[j][(q + 2) % 3];
            }
          }
          if (d < 0 || !inCircle(p[a], p[b], p[c], p[d])) {
            continue;
          }
          tri[i] = [a, d, c];
          tri[j] = [d, b, c];
          again = true;
          break;
        }
      }
    }
  }
  return tri;
}
```

```cpp
#include <vector>

bool inCircle(const std::vector<int>& a, const std::vector<int>& b, const std::vector<int>& c, const std::vector<int>& q) {
    int ax = a[0] - q[0];
    int ay = a[1] - q[1];
    int bx = b[0] - q[0];
    int by = b[1] - q[1];
    int cx = c[0] - q[0];
    int cy = c[1] - q[1];
    int aw = ax * ax + ay * ay;
    int bw = bx * bx + by * by;
    int cw = cx * cx + cy * cy;
    return ax * (by * cw - bw * cy) - ay * (bx * cw - bw * cx) + aw * (bx * cy - by * cx) > 0;
}

std::vector<std::vector<int>> flipAll(const std::vector<std::vector<int>>& p, std::vector<std::vector<int>> tri) {
    bool again = true;
    while (again) {
        again = false;
        for (int i = 0; i < (int)tri.size() && !again; i++) {
            for (int j = 0; j < (int)tri.size() && !again; j++) {
                if (i == j) {
                    continue;
                }
                for (int k = 0; k < 3; k++) {
                    int a = tri[i][k];
                    int b = tri[i][(k + 1) % 3];
                    int c = tri[i][(k + 2) % 3];
                    int d = -1;
                    for (int q = 0; q < 3; q++) {
                        if (tri[j][q] == b && tri[j][(q + 1) % 3] == a) {
                            d = tri[j][(q + 2) % 3];
                        }
                    }
                    if (d < 0 || !inCircle(p[a], p[b], p[c], p[d])) {
                        continue;
                    }
                    tri[i] = std::vector<int>{a, d, c};
                    tri[j] = std::vector<int>{d, b, c};
                    again = true;
                    break;
                }
            }
        }
    }
    return tri;
}
```

```rust
fn in_circle(a: &[i32], b: &[i32], c: &[i32], q: &[i32]) -> bool {
    let ax = a[0] - q[0];
    let ay = a[1] - q[1];
    let bx = b[0] - q[0];
    let by = b[1] - q[1];
    let cx = c[0] - q[0];
    let cy = c[1] - q[1];
    let aw = ax * ax + ay * ay;
    let bw = bx * bx + by * by;
    let cw = cx * cx + cy * cy;
    ax * (by * cw - bw * cy) - ay * (bx * cw - bw * cx) + aw * (bx * cy - by * cx) > 0
}

fn flip_all(p: &[Vec<i32>], tri: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let mut tri = tri.to_vec();
    let mut again = true;
    while again {
        again = false;
        let mut i: i32 = 0;
        while i < tri.len() as i32 && !again {
            let mut j: i32 = 0;
            while j < tri.len() as i32 && !again {
                if i == j {
                    j += 1;
                    continue;
                }
                for k in 0..3 {
                    let a = tri[i as usize][k as usize];
                    let b = tri[i as usize][((k + 1) % 3) as usize];
                    let c = tri[i as usize][((k + 2) % 3) as usize];
                    let mut d: i32 = -1;
                    for q in 0..3 {
                        if tri[j as usize][q as usize] == b && tri[j as usize][((q + 1) % 3) as usize] == a {
                            d = tri[j as usize][((q + 2) % 3) as usize];
                        }
                    }
                    if d < 0 || !in_circle(&p[a as usize], &p[b as usize], &p[c as usize], &p[d as usize]) {
                        continue;
                    }
                    tri[i as usize] = vec![a, d, c];
                    tri[j as usize] = vec![d, b, c];
                    again = true;
                    break;
                }
                j += 1;
            }
            i += 1;
        }
    }
    tri
}
```

```csharp
static bool InCircle(List<int> a, List<int> b, List<int> c, List<int> q)
{
    int ax = a[0] - q[0];
    int ay = a[1] - q[1];
    int bx = b[0] - q[0];
    int by = b[1] - q[1];
    int cx = c[0] - q[0];
    int cy = c[1] - q[1];
    int aw = ax * ax + ay * ay;
    int bw = bx * bx + by * by;
    int cw = cx * cx + cy * cy;
    return ax * (by * cw - bw * cy) - ay * (bx * cw - bw * cx) + aw * (bx * cy - by * cx) > 0;
}

static List<List<int>> FlipAll(List<List<int>> p, List<List<int>> tri)
{
    tri = tri.Select(row => new List<int>(row)).ToList();
    bool again = true;
    while (again)
    {
        again = false;
        for (int i = 0; i < tri.Count && !again; i++)
        {
            for (int j = 0; j < tri.Count && !again; j++)
            {
                if (i == j)
                {
                    continue;
                }
                for (int k = 0; k < 3; k++)
                {
                    int a = tri[i][k];
                    int b = tri[i][(k + 1) % 3];
                    int c = tri[i][(k + 2) % 3];
                    int d = -1;
                    for (int q = 0; q < 3; q++)
                    {
                        if (tri[j][q] == b && tri[j][(q + 1) % 3] == a)
                        {
                            d = tri[j][(q + 2) % 3];
                        }
                    }
                    if (d < 0 || !InCircle(p[a], p[b], p[c], p[d]))
                    {
                        continue;
                    }
                    tri[i] = new List<int> { a, d, c };
                    tri[j] = new List<int> { d, b, c };
                    again = true;
                    break;
                }
            }
        }
    }
    return tri;
}
```
