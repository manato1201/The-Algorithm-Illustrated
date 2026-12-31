---
name: 美術館の見張り(3 色で塗る証明)
category: 計算幾何
subcategory: 三角形分割・分割図
complexity: O(頂点の数)
summary: 角ばった美術館の全部を見張るのに、頂点の数 ÷ 3 人で必ず足りることを、三角形に分けて 3 色で塗って示し、置き場所も決める。
---

## 概要

1973 年、クレーが「n 個の角を持つ美術館には、見張りが何人要るか」と問いかけた。フヴァータルが n ÷ 3 人で足りることを証明し、1978 年にはフィスクが、塗り絵だけの驚くほど短い証明を見つけた。数学の「美しい証明」の例として、よく紹介される。

## 仕組み

1. 多角形を三角形に分ける
2. どの三角形も 3 つの角の色が違うように、3 色で塗る
3. いちばん少ない色の頂点に、見張りを置く
4. どの三角形にもその色があるので、全部が見える

## 特性・トレードオフ

- **足りないことは**: くしの形では、ちょうど n ÷ 3 人が必要
- **最も少ない人数は**: 形ごとに求めるのは、とても難しい問題

## 実装例

`guards([[0,0],[3,2],[6,0],[6,5],[4.4,7],[3.4,4.4],[1.6,7],[0,5.4]],[[0,1,7],[1,5,7],[5,6,7],[1,3,5],[1,2,3],[3,4,5]])` の結果は `[3,7]`(図と同じ入力)。

```python
def guards(pts: list[list[float]], tri: list[list[int]]) -> list[int]:
    color = [-1] * len(pts)
    done = [0] * len(tri)
    out: list[int] = []
    for k in range(3):
        color[tri[0][k]] = k
    done[0] = 1
    left = len(tri) - 1
    while left > 0:
        for t in range(len(tri)):
            if done[t] == 1:
                continue
            blank = -1
            many = 0
            used = 0
            for v in tri[t]:
                if color[v] < 0:
                    blank = v
                else:
                    many += 1
                    used += color[v]
            if many < 2:
                continue
            if blank >= 0:
                color[blank] = 3 - used
            done[t] = 1
            left -= 1
    rare = 0
    count = [0] * 3
    for c in color:
        count[c] += 1
    for k in range(1, 3):
        if count[k] < count[rare]:
            rare = k
    for v in range(len(pts)):
        if color[v] == rare:
            out.append(v)
    return out
```

```typescript
function guards(pts: number[][], tri: number[][]): number[] {
  const color = Array<number>(pts.length).fill(-1);
  const done = Array<number>(tri.length).fill(0);
  const out: number[] = [];
  for (let k = 0; k < 3; k++) {
    color[tri[0][k]] = k;
  }
  done[0] = 1;
  let left = tri.length - 1;
  while (left > 0) {
    for (let t = 0; t < tri.length; t++) {
      if (done[t] === 1) {
        continue;
      }
      let blank = -1;
      let many = 0;
      let used = 0;
      for (const v of tri[t]) {
        if (color[v] < 0) {
          blank = v;
        } else {
          many++;
          used += color[v];
        }
      }
      if (many < 2) {
        continue;
      }
      if (blank >= 0) {
        color[blank] = 3 - used;
      }
      done[t] = 1;
      left--;
    }
  }
  let rare = 0;
  const count = Array<number>(3).fill(0);
  for (const c of color) {
    count[c]++;
  }
  for (let k = 1; k < 3; k++) {
    if (count[k] < count[rare]) {
      rare = k;
    }
  }
  for (let v = 0; v < pts.length; v++) {
    if (color[v] === rare) {
      out.push(v);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> guards(const std::vector<std::vector<double>>& pts, const std::vector<std::vector<int>>& tri) {
    std::vector<int> color((int)pts.size(), -1);
    std::vector<int> done((int)tri.size(), 0);
    std::vector<int> out;
    for (int k = 0; k < 3; k++) {
        color[tri[0][k]] = k;
    }
    done[0] = 1;
    int left = (int)tri.size() - 1;
    while (left > 0) {
        for (int t = 0; t < (int)tri.size(); t++) {
            if (done[t] == 1) {
                continue;
            }
            int blank = -1;
            int many = 0;
            int used = 0;
            for (int v : tri[t]) {
                if (color[v] < 0) {
                    blank = v;
                } else {
                    many++;
                    used += color[v];
                }
            }
            if (many < 2) {
                continue;
            }
            if (blank >= 0) {
                color[blank] = 3 - used;
            }
            done[t] = 1;
            left--;
        }
    }
    int rare = 0;
    std::vector<int> count(3, 0);
    for (int c : color) {
        count[c]++;
    }
    for (int k = 1; k < 3; k++) {
        if (count[k] < count[rare]) {
            rare = k;
        }
    }
    for (int v = 0; v < (int)pts.size(); v++) {
        if (color[v] == rare) {
            out.push_back(v);
        }
    }
    return out;
}
```

```rust
fn guards(pts: &[Vec<f64>], tri: &[Vec<i32>]) -> Vec<i32> {
    let mut color = vec![-1; (pts.len() as i32) as usize];
    let mut done = vec![0; (tri.len() as i32) as usize];
    let mut out: Vec<i32> = vec![];
    for k in 0..3 {
        color[tri[0][k as usize] as usize] = k;
    }
    done[0] = 1;
    let mut left = tri.len() as i32 - 1;
    while left > 0 {
        for t in 0..tri.len() as i32 {
            if done[t as usize] == 1 {
                continue;
            }
            let mut blank: i32 = -1;
            let mut many: i32 = 0;
            let mut used: i32 = 0;
            for &v in &tri[t as usize] {
                if color[v as usize] < 0 {
                    blank = v;
                } else {
                    many += 1;
                    used += color[v as usize];
                }
            }
            if many < 2 {
                continue;
            }
            if blank >= 0 {
                color[blank as usize] = 3 - used;
            }
            done[t as usize] = 1;
            left -= 1;
        }
    }
    let mut rare: i32 = 0;
    let mut count = vec![0; 3];
    for &c in &color {
        count[c as usize] += 1;
    }
    for k in 1..3 {
        if count[k as usize] < count[rare as usize] {
            rare = k;
        }
    }
    for v in 0..pts.len() as i32 {
        if color[v as usize] == rare {
            out.push(v);
        }
    }
    out
}
```

```csharp
static List<int> Guards(List<List<double>> pts, List<List<int>> tri)
{
    List<int> color = Enumerable.Repeat(-1, pts.Count).ToList();
    List<int> done = Enumerable.Repeat(0, tri.Count).ToList();
    var @out = new List<int>();
    for (int k = 0; k < 3; k++)
    {
        color[tri[0][k]] = k;
    }
    done[0] = 1;
    int left = tri.Count - 1;
    while (left > 0)
    {
        for (int t = 0; t < tri.Count; t++)
        {
            if (done[t] == 1)
            {
                continue;
            }
            int blank = -1;
            int many = 0;
            int used = 0;
            foreach (int v in tri[t])
            {
                if (color[v] < 0)
                {
                    blank = v;
                }
                else
                {
                    many++;
                    used += color[v];
                }
            }
            if (many < 2)
            {
                continue;
            }
            if (blank >= 0)
            {
                color[blank] = 3 - used;
            }
            done[t] = 1;
            left--;
        }
    }
    int rare = 0;
    List<int> count = Enumerable.Repeat(0, 3).ToList();
    foreach (int c in color)
    {
        count[c]++;
    }
    for (int k = 1; k < 3; k++)
    {
        if (count[k] < count[rare])
        {
            rare = k;
        }
    }
    for (int v = 0; v < pts.Count; v++)
    {
        if (color[v] == rare)
        {
            @out.Add(v);
        }
    }
    return @out;
}
```
