---
name: 見晴らし点の木(VP 木)
category: データ構造
subcategory: 空間分割構造
complexity: 平均 O(log n)
summary: 座標がなくても「2 つの間の距離」さえ測れれば作れる木。1 つの点からの距離で、近い組と遠い組に分けていく。
---

## 概要

単語どうしの違いや、音の似方のように、縦や横のない物の「近い物探し」では、座標で切る木が使えない。1991〜93 年ごろ、ウルマンやイアニロスは、ある点からの距離だけで内側と外側に分ければよいと考えた。使うのは「遠回りは近道より長い」という性質だけ。

## 仕組み

1. 点を 1 つ選び、見晴らし点とする
2. ほかの点を、そこからの距離の真ん中で内側・外側に分ける
3. 探すときは、近そうな側から先に見る
4. いまの最良の円が境目にかからなければ、もう片方を見ない

## 特性・トレードオフ

- **条件**: 距離が三角不等式を満たすこと
- **仲間**: 整数の距離なら BK 木

## 実装例

`vpSearch([[5,5],[2,7],[8,2],[1,1],[7,8],[3,4],[9,6],[4,9],[6,3]],[6.6,3.8])` の結果は `8`(図と同じ入力)。

```python
import math

def build(ids: list[int], p: list[list[float]], cut: list[float], near: list[int], far: list[int]) -> int:
    if len(ids) == 0:
        return -1
    v = ids[0]
    rest: list[int] = []
    a: list[int] = []
    b: list[int] = []
    for i in ids:
        if i != v:
            rest.append(i)
    rest.sort(key=lambda i: math.hypot(p[i][0] - p[v][0], p[i][1] - p[v][1]))
    half = len(rest) // 2
    for k in range(len(rest)):
        if k < half:
            a.append(rest[k])
        else:
            b.append(rest[k])
    if len(rest) > 0:
        cut[v] = math.hypot(p[rest[half]][0] - p[v][0], p[rest[half]][1] - p[v][1])
    near[v] = build(a, p, cut, near, far)
    far[v] = build(b, p, cut, near, far)
    return v


def vp_search(p: list[list[float]], ask: list[float]) -> int:
    n = len(p)
    cut = [0.0] * n
    near = [-1] * n
    far = [-1] * n
    root = build(list(range(n)), p, cut, near, far)
    best = -1
    gap = 1.0e9
    stack = [root]
    limit = [0.0]
    while len(stack) > 0:
        v = stack.pop()
        need = limit.pop()
        if v < 0 or need > gap:
            continue
        d = math.hypot(p[v][0] - ask[0], p[v][1] - ask[1])
        if d < gap:
            gap = d
            best = v
        # 後で見る側を先に積む。境目までの差が、いまの最良より大きければ捨てられる
        if d < cut[v]:
            stack.append(far[v])
            limit.append(cut[v] - d)
            stack.append(near[v])
            limit.append(0.0)
        else:
            stack.append(near[v])
            limit.append(d - cut[v])
            stack.append(far[v])
            limit.append(0.0)
    return best
```

```typescript
function build(ids: number[], p: number[][], cut: number[], near: number[], far: number[]): number {
  if (ids.length === 0) {
    return -1;
  }
  const v = ids[0];
  const rest: number[] = [];
  const a: number[] = [];
  const b: number[] = [];
  for (const i of ids) {
    if (i !== v) {
      rest.push(i);
    }
  }
  rest.sort((x, y) => Math.hypot(p[x][0] - p[v][0], p[x][1] - p[v][1]) - Math.hypot(p[y][0] - p[v][0], p[y][1] - p[v][1]));
  const half = Math.floor(rest.length / 2);
  for (let k = 0; k < rest.length; k++) {
    if (k < half) {
      a.push(rest[k]);
    } else {
      b.push(rest[k]);
    }
  }
  if (rest.length > 0) {
    cut[v] = Math.hypot(p[rest[half]][0] - p[v][0], p[rest[half]][1] - p[v][1]);
  }
  near[v] = build(a, p, cut, near, far);
  far[v] = build(b, p, cut, near, far);
  return v;
}

function vpSearch(p: number[][], ask: number[]): number {
  const n = p.length;
  const cut = Array<number>(n).fill(0.0);
  const near = Array<number>(n).fill(-1);
  const far = Array<number>(n).fill(-1);
  const root = build(Array.from({ length: n }, (_, i) => i), p, cut, near, far);
  let best = -1;
  let gap = 1.0e9;
  const stack: number[] = [root];
  const limit: number[] = [0.0];
  while (stack.length > 0) {
    const v = stack.pop()!;
    const need = limit.pop()!;
    if (v < 0 || need > gap) {
      continue;
    }
    const d = Math.hypot(p[v][0] - ask[0], p[v][1] - ask[1]);
    if (d < gap) {
      gap = d;
      best = v;
    }
    // 後で見る側を先に積む。境目までの差が、いまの最良より大きければ捨てられる
    if (d < cut[v]) {
      stack.push(far[v]);
      limit.push(cut[v] - d);
      stack.push(near[v]);
      limit.push(0.0);
    } else {
      stack.push(near[v]);
      limit.push(d - cut[v]);
      stack.push(far[v]);
      limit.push(0.0);
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

int build(const std::vector<int>& ids, const std::vector<std::vector<double>>& p, std::vector<double>& cut, std::vector<int>& near_, std::vector<int>& far_) {
    if ((int)ids.size() == 0) {
        return -1;
    }
    int v = ids[0];
    std::vector<int> rest;
    std::vector<int> a;
    std::vector<int> b;
    for (int i : ids) {
        if (i != v) {
            rest.push_back(i);
        }
    }
    std::stable_sort(rest.begin(), rest.end(), [&](const auto& x, const auto& y) { return std::hypot(p[x][0] - p[v][0], p[x][1] - p[v][1]) < std::hypot(p[y][0] - p[v][0], p[y][1] - p[v][1]); });
    int half = (int)rest.size() / 2;
    for (int k = 0; k < (int)rest.size(); k++) {
        if (k < half) {
            a.push_back(rest[k]);
        } else {
            b.push_back(rest[k]);
        }
    }
    if ((int)rest.size() > 0) {
        cut[v] = std::hypot(p[rest[half]][0] - p[v][0], p[rest[half]][1] - p[v][1]);
    }
    near_[v] = build(a, p, cut, near_, far_);
    far_[v] = build(b, p, cut, near_, far_);
    return v;
}

int vpSearch(const std::vector<std::vector<double>>& p, const std::vector<double>& ask) {
    int n = (int)p.size();
    std::vector<double> cut(n, 0.0);
    std::vector<int> near_(n, -1);
    std::vector<int> far_(n, -1);
    int root = build(range(n), p, cut, near_, far_);
    int best = -1;
    double gap = 1.0e9;
    std::vector<int> stack = {root};
    std::vector<double> limit = {0.0};
    while ((int)stack.size() > 0) {
        int v = stack.back();
        stack.pop_back();
        double need = limit.back();
        limit.pop_back();
        if (v < 0 || need > gap) {
            continue;
        }
        double d = std::hypot(p[v][0] - ask[0], p[v][1] - ask[1]);
        if (d < gap) {
            gap = d;
            best = v;
        }
        // 後で見る側を先に積む。境目までの差が、いまの最良より大きければ捨てられる
        if (d < cut[v]) {
            stack.push_back(far_[v]);
            limit.push_back(cut[v] - d);
            stack.push_back(near_[v]);
            limit.push_back(0.0);
        } else {
            stack.push_back(near_[v]);
            limit.push_back(d - cut[v]);
            stack.push_back(far_[v]);
            limit.push_back(0.0);
        }
    }
    return best;
}
```

```rust
fn build(ids: &[i32], p: &[Vec<f64>], cut: &mut Vec<f64>, near: &mut Vec<i32>, far: &mut Vec<i32>) -> i32 {
    if ids.len() as i32 == 0 {
        return -1;
    }
    let v = ids[0];
    let mut rest: Vec<i32> = vec![];
    let mut a: Vec<i32> = vec![];
    let mut b: Vec<i32> = vec![];
    for &i in ids {
        if i != v {
            rest.push(i);
        }
    }
    rest.sort_by(|&x, &y| (p[x as usize][0] - p[v as usize][0]).hypot(p[x as usize][1] - p[v as usize][1]).partial_cmp(&(p[y as usize][0] - p[v as usize][0]).hypot(p[y as usize][1] - p[v as usize][1])).unwrap());
    let half = rest.len() as i32 / 2;
    for k in 0..rest.len() as i32 {
        if k < half {
            a.push(rest[k as usize]);
        } else {
            b.push(rest[k as usize]);
        }
    }
    if rest.len() as i32 > 0 {
        cut[v as usize] = (p[rest[half as usize] as usize][0] - p[v as usize][0]).hypot(p[rest[half as usize] as usize][1] - p[v as usize][1]);
    }
    near[v as usize] = build(&a, p, cut, near, far);
    far[v as usize] = build(&b, p, cut, near, far);
    v
}

fn vp_search(p: &[Vec<f64>], ask: &[f64]) -> i32 {
    let n = p.len() as i32;
    let mut cut = vec![0.0_f64; n as usize];
    let mut near = vec![-1; n as usize];
    let mut far = vec![-1; n as usize];
    let root = build(&(0..n).collect::<Vec<i32>>(), p, &mut cut, &mut near, &mut far);
    let mut best: i32 = -1;
    let mut gap: f64 = 1.0e9;
    let mut stack = vec![root];
    let mut limit = vec![0.0];
    while stack.len() as i32 > 0 {
        let v = stack.pop().unwrap();
        let need = limit.pop().unwrap();
        if v < 0 || need > gap {
            continue;
        }
        let d = (p[v as usize][0] - ask[0]).hypot(p[v as usize][1] - ask[1]);
        if d < gap {
            gap = d;
            best = v;
        }
        // 後で見る側を先に積む。境目までの差が、いまの最良より大きければ捨てられる
        if d < cut[v as usize] {
            stack.push(far[v as usize]);
            limit.push(cut[v as usize] - d);
            stack.push(near[v as usize]);
            limit.push(0.0);
        } else {
            stack.push(near[v as usize]);
            limit.push(d - cut[v as usize]);
            stack.push(far[v as usize]);
            limit.push(0.0);
        }
    }
    best
}
```

```csharp
static int Build(List<int> ids, List<List<double>> p, List<double> cut, List<int> near, List<int> far)
{
    if (ids.Count == 0)
    {
        return -1;
    }
    int v = ids[0];
    var rest = new List<int>();
    var a = new List<int>();
    var b = new List<int>();
    foreach (int i in ids)
    {
        if (i != v)
        {
            rest.Add(i);
        }
    }
    rest = rest.OrderBy(i => Math.Sqrt((p[i][0] - p[v][0]) * (p[i][0] - p[v][0]) + (p[i][1] - p[v][1]) * (p[i][1] - p[v][1]))).ToList();
    int half = rest.Count / 2;
    for (int k = 0; k < rest.Count; k++)
    {
        if (k < half)
        {
            a.Add(rest[k]);
        }
        else
        {
            b.Add(rest[k]);
        }
    }
    if (rest.Count > 0)
    {
        cut[v] = Math.Sqrt((p[rest[half]][0] - p[v][0]) * (p[rest[half]][0] - p[v][0]) + (p[rest[half]][1] - p[v][1]) * (p[rest[half]][1] - p[v][1]));
    }
    near[v] = Build(a, p, cut, near, far);
    far[v] = Build(b, p, cut, near, far);
    return v;
}

static int VpSearch(List<List<double>> p, List<double> ask)
{
    int n = p.Count;
    List<double> cut = Enumerable.Repeat(0.0, n).ToList();
    List<int> near = Enumerable.Repeat(-1, n).ToList();
    List<int> far = Enumerable.Repeat(-1, n).ToList();
    int root = Build(Enumerable.Range(0, n).ToList(), p, cut, near, far);
    int best = -1;
    double gap = 1.0e9;
    var stack = new List<int> { root };
    var limit = new List<double> { 0.0 };
    while (stack.Count > 0)
    {
        int v = stack[^1];
        stack.RemoveAt(stack.Count - 1);
        double need = limit[^1];
        limit.RemoveAt(limit.Count - 1);
        if (v < 0 || need > gap)
        {
            continue;
        }
        double d = Math.Sqrt((p[v][0] - ask[0]) * (p[v][0] - ask[0]) + (p[v][1] - ask[1]) * (p[v][1] - ask[1]));
        if (d < gap)
        {
            gap = d;
            best = v;
        }
        // 後で見る側を先に積む。境目までの差が、いまの最良より大きければ捨てられる
        if (d < cut[v])
        {
            stack.Add(far[v]);
            limit.Add(cut[v] - d);
            stack.Add(near[v]);
            limit.Add(0.0);
        }
        else
        {
            stack.Add(near[v]);
            limit.Add(d - cut[v]);
            stack.Add(far[v]);
            limit.Add(0.0);
        }
    }
    return best;
}
```
