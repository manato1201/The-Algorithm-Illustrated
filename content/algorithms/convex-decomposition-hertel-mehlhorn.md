---
name: 凸な部品への分割
category: 計算幾何
subcategory: 三角形分割・分割図
complexity: O(頂点の数)
summary: 三角形に分けた形から、消しても角がへこまない線だけを消していき、少ない凸の部品にまとめる。
---

## 概要

物理の計算や道探しは、へこみのない形だと、とても簡単になる。最も少ない部品に分けるのは手間がかかるが、1983 年、ヘルテルとメールホルンは、三角形に分けてから余分な線を消すだけで、最も少ない数の 4 倍以内に必ず収まることを示した。実際には、ほぼ最良になることが多い。

## 仕組み

1. 形を三角形に分ける
2. 内側の線を 1 本選ぶ
3. 線の両端で、合わせた角が 180° 以下なら消す
4. そうでなければ残す

## 特性・トレードオフ

- **保証**: 部品の数は、最も少ない場合の 4 倍以下
- **使い道**: ナビメッシュ、当たり判定

## 実装例

`decompose([[0,0],[4,0],[4,2.4],[6.4,2.4],[6.4,6],[3,6],[3,4],[0,4]],[[0,1,2],[0,2,6],[0,6,7],[2,3,4],[2,4,6],[4,5,6]])` の結果は `[[0,1,2,6,7],[6,2,3,4,5]]`(図と同じ入力)。

```python
def decompose(p: list[list[float]], tri: list[list[int]]) -> list[list[int]]:
    part: list[list[int]] = []
    for t in tri:
        part.append([t[0], t[1], t[2]])
    a = 0
    while a < len(part):
        joined = False
        b = a + 1
        while b < len(part):
            u = part[a]
            w = part[b]
            n = len(u)
            m = len(w)
            for i in range(n):
                for j in range(m):
                    # u の i → i+1 が、w の j+1 → j と同じ線か
                    if joined or u[i] != w[(j + 1) % m] or u[(i + 1) % n] != w[j]:
                        continue
                    next_: list[int] = []
                    for k in range(1, n + 1):
                        next_.append(u[(i + k) % n])
                    for k in range(2, m):
                        next_.append(w[(j + k) % m])
                    good = True
                    for k in range(len(next_)):
                        x = p[next_[k]]
                        y = p[next_[(k + 1) % len(next_)]]
                        z = p[next_[(k + 2) % len(next_)]]
                        if (y[0] - x[0]) * (z[1] - y[1]) - (y[1] - x[1]) * (z[0] - y[0]) < -1e-9:
                            good = False
                    if good:
                        part[a] = next_
                        part.pop(b)
                        joined = True
            if joined:
                break
            b += 1
        if not joined:
            a += 1
    return part
```

```typescript
function decompose(p: number[][], tri: number[][]): number[][] {
  const part: number[][] = [];
  for (const t of tri) {
    part.push([t[0], t[1], t[2]]);
  }
  let a = 0;
  while (a < part.length) {
    let joined = false;
    for (let b = a + 1; b < part.length; b++) {
      const u = part[a];
      const w = part[b];
      const n = u.length;
      const m = w.length;
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < m; j++) {
          // u の i → i+1 が、w の j+1 → j と同じ線か
          if (joined || u[i] !== w[(j + 1) % m] || u[(i + 1) % n] !== w[j]) {
            continue;
          }
          const next: number[] = [];
          for (let k = 1; k <= n; k++) {
            next.push(u[(i + k) % n]);
          }
          for (let k = 2; k < m; k++) {
            next.push(w[(j + k) % m]);
          }
          let good = true;
          for (let k = 0; k < next.length; k++) {
            const x = p[next[k]];
            const y = p[next[(k + 1) % next.length]];
            const z = p[next[(k + 2) % next.length]];
            if ((y[0] - x[0]) * (z[1] - y[1]) - (y[1] - x[1]) * (z[0] - y[0]) < -1e-9) {
              good = false;
            }
          }
          if (good) {
            part[a] = next;
            part.splice(b, 1);
            joined = true;
          }
        }
      }
      if (joined) {
        break;
      }
    }
    if (!joined) {
      a++;
    }
  }
  return part;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> decompose(const std::vector<std::vector<double>>& p, const std::vector<std::vector<int>>& tri) {
    std::vector<std::vector<int>> part;
    for (const std::vector<int>& t : tri) {
        part.push_back(std::vector<int>{t[0], t[1], t[2]});
    }
    int a = 0;
    while (a < (int)part.size()) {
        bool joined = false;
        for (int b = a + 1; b < (int)part.size(); b++) {
            std::vector<int> u = part[a];
            std::vector<int> w = part[b];
            int n = (int)u.size();
            int m = (int)w.size();
            for (int i = 0; i < n; i++) {
                for (int j = 0; j < m; j++) {
                    // u の i → i+1 が、w の j+1 → j と同じ線か
                    if (joined || u[i] != w[(j + 1) % m] || u[(i + 1) % n] != w[j]) {
                        continue;
                    }
                    std::vector<int> next;
                    for (int k = 1; k <= n; k++) {
                        next.push_back(u[(i + k) % n]);
                    }
                    for (int k = 2; k < m; k++) {
                        next.push_back(w[(j + k) % m]);
                    }
                    bool good = true;
                    for (int k = 0; k < (int)next.size(); k++) {
                        std::vector<double> x = p[next[k]];
                        std::vector<double> y = p[next[(k + 1) % (int)next.size()]];
                        std::vector<double> z = p[next[(k + 2) % (int)next.size()]];
                        if ((y[0] - x[0]) * (z[1] - y[1]) - (y[1] - x[1]) * (z[0] - y[0]) < -1e-9) {
                            good = false;
                        }
                    }
                    if (good) {
                        part[a] = next;
                        part.erase(part.begin() + b);
                        joined = true;
                    }
                }
            }
            if (joined) {
                break;
            }
        }
        if (!joined) {
            a++;
        }
    }
    return part;
}
```

```rust
fn decompose(p: &[Vec<f64>], tri: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let mut part: Vec<Vec<i32>> = vec![];
    for t in tri {
        part.push(vec![t[0], t[1], t[2]]);
    }
    let mut a: i32 = 0;
    while a < part.len() as i32 {
        let mut joined = false;
        let mut b = a + 1;
        while b < part.len() as i32 {
            let u = part[a as usize].clone();
            let w = part[b as usize].clone();
            let n = u.len() as i32;
            let m = w.len() as i32;
            for i in 0..n {
                for j in 0..m {
                    // u の i → i+1 が、w の j+1 → j と同じ線か
                    if joined || u[i as usize] != w[((j + 1) % m) as usize] || u[((i + 1) % n) as usize] != w[j as usize] {
                        continue;
                    }
                    let mut next: Vec<i32> = vec![];
                    for k in 1..=n {
                        next.push(u[((i + k) % n) as usize]);
                    }
                    for k in 2..m {
                        next.push(w[((j + k) % m) as usize]);
                    }
                    let mut good = true;
                    for k in 0..next.len() as i32 {
                        let x = p[next[k as usize] as usize].clone();
                        let y = p[next[((k + 1) % next.len() as i32) as usize] as usize].clone();
                        let z = p[next[((k + 2) % next.len() as i32) as usize] as usize].clone();
                        if (y[0] - x[0]) * (z[1] - y[1]) - (y[1] - x[1]) * (z[0] - y[0]) < -1e-9 {
                            good = false;
                        }
                    }
                    if good {
                        part[a as usize] = next.clone();
                        part.remove(b as usize);
                        joined = true;
                    }
                }
            }
            if joined {
                break;
            }
            b += 1;
        }
        if !joined {
            a += 1;
        }
    }
    part
}
```

```csharp
static List<List<int>> Decompose(List<List<double>> p, List<List<int>> tri)
{
    var part = new List<List<int>>();
    foreach (List<int> t in tri)
    {
        part.Add(new List<int> { t[0], t[1], t[2] });
    }
    int a = 0;
    while (a < part.Count)
    {
        bool joined = false;
        for (int b = a + 1; b < part.Count; b++)
        {
            List<int> u = part[a];
            List<int> w = part[b];
            int n = u.Count;
            int m = w.Count;
            for (int i = 0; i < n; i++)
            {
                for (int j = 0; j < m; j++)
                {
                    // u の i → i+1 が、w の j+1 → j と同じ線か
                    if (joined || u[i] != w[(j + 1) % m] || u[(i + 1) % n] != w[j])
                    {
                        continue;
                    }
                    var next = new List<int>();
                    for (int k = 1; k <= n; k++)
                    {
                        next.Add(u[(i + k) % n]);
                    }
                    for (int k = 2; k < m; k++)
                    {
                        next.Add(w[(j + k) % m]);
                    }
                    bool good = true;
                    for (int k = 0; k < next.Count; k++)
                    {
                        List<double> x = p[next[k]];
                        List<double> y = p[next[(k + 1) % next.Count]];
                        List<double> z = p[next[(k + 2) % next.Count]];
                        if ((y[0] - x[0]) * (z[1] - y[1]) - (y[1] - x[1]) * (z[0] - y[0]) < -1e-9)
                        {
                            good = false;
                        }
                    }
                    if (good)
                    {
                        part[a] = next;
                        part.RemoveAt((int)(b));
                        joined = true;
                    }
                }
            }
            if (joined)
            {
                break;
            }
        }
        if (!joined)
        {
            a++;
        }
    }
    return part;
}
```
