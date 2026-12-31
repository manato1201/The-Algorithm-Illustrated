---
name: へこみのある囲み(k 近傍法)
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(点² )
summary: 近くの k 個の中から、いちばん右に曲がれる点を選んで進み、点の集まりをへこみに沿って囲む。
---

## 概要

輪ゴムをかけたような凸包では、L 字に散らばった点の、何もない所まで囲んでしまう。2007 年、モレイラとサントスは、プレゼントを包むように囲む方法で、相手を近くの k 個だけに限れば、へこみに沿って囲めることを示した。地図の上で、鳥の群れや町の広がりを表すときに使われる。

## 仕組み

1. いちばん下の点から始める
2. いまの点の近くの k 個を集める
3. 前の向きから見て、いちばん右に曲がる点を選ぶ
4. 囲みが自分と交わらない物だけを使う
5. 始めの点に戻ったら終わり

## 特性・トレードオフ

- **k が小さい**: 細かくへこむ。小さすぎると途中で失敗する
- **k が大きい**: 凸包に近づく

## 実装例

`concave([[1,1],[2.2,0.8],[3.6,1.1],[5,0.7],[6.4,1],[6.8,2.2],[5.6,2.4],[4.2,2.6],[2.9,2.8],[2.7,4],[2.8,5.4],[2.4,6.6],[1.2,6.8],[0.8,5.4],[0.9,4],[0.7,2.5],…)` の結果は `[3,4,5,6,7,8,9,10,11,12,13,15,0,1]`(図と同じ入力)。

```python
import math

def concave(p: list[list[float]], k: int) -> list[int]:
    n = len(p)
    used = [0] * n
    first = 0
    for i in range(1, n):
        if p[i][1] < p[first][1]:
            first = i
    out = [first]
    used[first] = 1
    at = first
    dx = 1.0
    dy = 0.0
    for step in range(n):
        if step == 3:
            used[first] = 0
        near = list(range(n))
        near.sort(key=lambda i: math.hypot(p[i][0] - p[at][0], p[i][1] - p[at][1]))
        pick: list[int] = []
        turn: list[float] = []
        for i in near:
            if used[i] == 1 or i == at or len(pick) == k:
                continue
            pick.append(i)
            # 進む向きから見た角度(右いっぱい = 小さい)
            vx = p[i][0] - p[at][0]
            vy = p[i][1] - p[at][1]
            turn.append(math.atan2(dx * vy - dy * vx, dx * vx + dy * vy))
        order = list(range(len(pick)))
        order.sort(key=lambda i: turn[i])
        next_ = -1
        for o in order:
            q = pick[o]
            hit = False
            e = 0
            while e + 2 < len(out):
                a = p[out[e]]
                b = p[out[e + 1]]
                c = p[at]
                d = p[q]
                if out[e] == q:
                    e += 1
                    continue
                s1 = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
                s2 = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])
                s3 = (d[0] - c[0]) * (a[1] - c[1]) - (d[1] - c[1]) * (a[0] - c[0])
                s4 = (d[0] - c[0]) * (b[1] - c[1]) - (d[1] - c[1]) * (b[0] - c[0])
                if s1 * s2 < 0 and s3 * s4 < 0:
                    hit = True
                e += 1
            if not hit:
                next_ = q
                break
        if next_ < 0:
            break
        dx = p[next_][0] - p[at][0]
        dy = p[next_][1] - p[at][1]
        if next_ == first:
            break
        out.append(next_)
        used[next_] = 1
        at = next_
    return out
```

```typescript
function concave(p: number[][], k: number): number[] {
  const n = p.length;
  const used = Array<number>(n).fill(0);
  let first = 0;
  for (let i = 1; i < n; i++) {
    if (p[i][1] < p[first][1]) {
      first = i;
    }
  }
  const out = [first];
  used[first] = 1;
  let at = first;
  let dx = 1.0;
  let dy = 0.0;
  for (let step = 0; step < n; step++) {
    if (step === 3) {
      used[first] = 0;
    }
    const near = Array.from({ length: n }, (_, i) => i);
    near.sort((x, y) => Math.hypot(p[x][0] - p[at][0], p[x][1] - p[at][1]) - Math.hypot(p[y][0] - p[at][0], p[y][1] - p[at][1]));
    const pick: number[] = [];
    const turn: number[] = [];
    for (const i of near) {
      if (used[i] === 1 || i === at || pick.length === k) {
        continue;
      }
      pick.push(i);
      // 進む向きから見た角度(右いっぱい = 小さい)
      const vx = p[i][0] - p[at][0];
      const vy = p[i][1] - p[at][1];
      turn.push(Math.atan2(dx * vy - dy * vx, dx * vx + dy * vy));
    }
    const order = Array.from({ length: pick.length }, (_, i) => i);
    order.sort((x, y) => turn[x] - turn[y]);
    let next = -1;
    for (const o of order) {
      const q = pick[o];
      let hit = false;
      for (let e = 0; e + 2 < out.length; e++) {
        const a = p[out[e]];
        const b = p[out[e + 1]];
        const c = p[at];
        const d = p[q];
        if (out[e] === q) {
          continue;
        }
        const s1 = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        const s2 = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
        const s3 = (d[0] - c[0]) * (a[1] - c[1]) - (d[1] - c[1]) * (a[0] - c[0]);
        const s4 = (d[0] - c[0]) * (b[1] - c[1]) - (d[1] - c[1]) * (b[0] - c[0]);
        if (s1 * s2 < 0 && s3 * s4 < 0) {
          hit = true;
        }
      }
      if (!hit) {
        next = q;
        break;
      }
    }
    if (next < 0) {
      break;
    }
    dx = p[next][0] - p[at][0];
    dy = p[next][1] - p[at][1];
    if (next === first) {
      break;
    }
    out.push(next);
    used[next] = 1;
    at = next;
  }
  return out;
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

std::vector<int> concave(const std::vector<std::vector<double>>& p, int k) {
    int n = (int)p.size();
    std::vector<int> used(n, 0);
    int first = 0;
    for (int i = 1; i < n; i++) {
        if (p[i][1] < p[first][1]) {
            first = i;
        }
    }
    std::vector<int> out = {first};
    used[first] = 1;
    int at = first;
    double dx = 1.0;
    double dy = 0.0;
    for (int step = 0; step < n; step++) {
        if (step == 3) {
            used[first] = 0;
        }
        std::vector<int> near_ = range(n);
        std::stable_sort(near_.begin(), near_.end(), [&](const auto& x, const auto& y) { return std::hypot(p[x][0] - p[at][0], p[x][1] - p[at][1]) < std::hypot(p[y][0] - p[at][0], p[y][1] - p[at][1]); });
        std::vector<int> pick;
        std::vector<double> turn;
        for (int i : near_) {
            if (used[i] == 1 || i == at || (int)pick.size() == k) {
                continue;
            }
            pick.push_back(i);
            // 進む向きから見た角度(右いっぱい = 小さい)
            double vx = p[i][0] - p[at][0];
            double vy = p[i][1] - p[at][1];
            turn.push_back(std::atan2(dx * vy - dy * vx, dx * vx + dy * vy));
        }
        std::vector<int> order = range((int)pick.size());
        std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return turn[x] < turn[y]; });
        int next = -1;
        for (int o : order) {
            int q = pick[o];
            bool hit = false;
            for (int e = 0; e + 2 < (int)out.size(); e++) {
                std::vector<double> a = p[out[e]];
                std::vector<double> b = p[out[e + 1]];
                std::vector<double> c = p[at];
                std::vector<double> d = p[q];
                if (out[e] == q) {
                    continue;
                }
                double s1 = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
                double s2 = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
                double s3 = (d[0] - c[0]) * (a[1] - c[1]) - (d[1] - c[1]) * (a[0] - c[0]);
                double s4 = (d[0] - c[0]) * (b[1] - c[1]) - (d[1] - c[1]) * (b[0] - c[0]);
                if (s1 * s2 < 0 && s3 * s4 < 0) {
                    hit = true;
                }
            }
            if (!hit) {
                next = q;
                break;
            }
        }
        if (next < 0) {
            break;
        }
        dx = p[next][0] - p[at][0];
        dy = p[next][1] - p[at][1];
        if (next == first) {
            break;
        }
        out.push_back(next);
        used[next] = 1;
        at = next;
    }
    return out;
}
```

```rust
fn concave(p: &[Vec<f64>], k: i32) -> Vec<i32> {
    let n = p.len() as i32;
    let mut used = vec![0; n as usize];
    let mut first: i32 = 0;
    for i in 1..n {
        if p[i as usize][1] < p[first as usize][1] {
            first = i;
        }
    }
    let mut out = vec![first];
    used[first as usize] = 1;
    let mut at = first;
    let mut dx: f64 = 1.0;
    let mut dy: f64 = 0.0;
    for step in 0..n {
        if step == 3 {
            used[first as usize] = 0;
        }
        let mut near = (0..n).collect::<Vec<i32>>();
        near.sort_by(|&x, &y| (p[x as usize][0] - p[at as usize][0]).hypot(p[x as usize][1] - p[at as usize][1]).partial_cmp(&(p[y as usize][0] - p[at as usize][0]).hypot(p[y as usize][1] - p[at as usize][1])).unwrap());
        let mut pick: Vec<i32> = vec![];
        let mut turn: Vec<f64> = vec![];
        for &i in &near {
            if used[i as usize] == 1 || i == at || pick.len() as i32 == k {
                continue;
            }
            pick.push(i);
            // 進む向きから見た角度(右いっぱい = 小さい)
            let vx = p[i as usize][0] - p[at as usize][0];
            let vy = p[i as usize][1] - p[at as usize][1];
            turn.push((dx * vy - dy * vx).atan2(dx * vx + dy * vy));
        }
        let mut order = (0..pick.len() as i32).collect::<Vec<i32>>();
        order.sort_by(|&x, &y| turn[x as usize].partial_cmp(&turn[y as usize]).unwrap());
        let mut next: i32 = -1;
        for &o in &order {
            let q = pick[o as usize];
            let mut hit = false;
            let mut e: i32 = 0;
            while e + 2 < out.len() as i32 {
                let a = p[out[e as usize] as usize].clone();
                let b = p[out[(e + 1) as usize] as usize].clone();
                let c = p[at as usize].clone();
                let d = p[q as usize].clone();
                if out[e as usize] == q {
                    e += 1;
                    continue;
                }
                let s1 = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
                let s2 = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
                let s3 = (d[0] - c[0]) * (a[1] - c[1]) - (d[1] - c[1]) * (a[0] - c[0]);
                let s4 = (d[0] - c[0]) * (b[1] - c[1]) - (d[1] - c[1]) * (b[0] - c[0]);
                if s1 * s2 < 0.0 && s3 * s4 < 0.0 {
                    hit = true;
                }
                e += 1;
            }
            if !hit {
                next = q;
                break;
            }
        }
        if next < 0 {
            break;
        }
        dx = p[next as usize][0] - p[at as usize][0];
        dy = p[next as usize][1] - p[at as usize][1];
        if next == first {
            break;
        }
        out.push(next);
        used[next as usize] = 1;
        at = next;
    }
    out
}
```

```csharp
static List<int> Concave(List<List<double>> p, int k)
{
    int n = p.Count;
    List<int> used = Enumerable.Repeat(0, n).ToList();
    int first = 0;
    for (int i = 1; i < n; i++)
    {
        if (p[i][1] < p[first][1])
        {
            first = i;
        }
    }
    var @out = new List<int> { first };
    used[first] = 1;
    int at = first;
    double dx = 1.0;
    double dy = 0.0;
    for (int step = 0; step < n; step++)
    {
        if (step == 3)
        {
            used[first] = 0;
        }
        List<int> near = Enumerable.Range(0, n).ToList();
        near = near.OrderBy(i => Math.Sqrt((p[i][0] - p[at][0]) * (p[i][0] - p[at][0]) + (p[i][1] - p[at][1]) * (p[i][1] - p[at][1]))).ToList();
        var pick = new List<int>();
        var turn = new List<double>();
        foreach (int i in near)
        {
            if (used[i] == 1 || i == at || pick.Count == k)
            {
                continue;
            }
            pick.Add(i);
            // 進む向きから見た角度(右いっぱい = 小さい)
            double vx = p[i][0] - p[at][0];
            double vy = p[i][1] - p[at][1];
            turn.Add(Math.Atan2(dx * vy - dy * vx, dx * vx + dy * vy));
        }
        List<int> order = Enumerable.Range(0, pick.Count).ToList();
        order = order.OrderBy(i => turn[i]).ToList();
        int next = -1;
        foreach (int o in order)
        {
            int q = pick[o];
            bool hit = false;
            for (int e = 0; e + 2 < @out.Count; e++)
            {
                List<double> a = p[@out[e]];
                List<double> b = p[@out[e + 1]];
                List<double> c = p[at];
                List<double> d = p[q];
                if (@out[e] == q)
                {
                    continue;
                }
                double s1 = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
                double s2 = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
                double s3 = (d[0] - c[0]) * (a[1] - c[1]) - (d[1] - c[1]) * (a[0] - c[0]);
                double s4 = (d[0] - c[0]) * (b[1] - c[1]) - (d[1] - c[1]) * (b[0] - c[0]);
                if (s1 * s2 < 0 && s3 * s4 < 0)
                {
                    hit = true;
                }
            }
            if (!hit)
            {
                next = q;
                break;
            }
        }
        if (next < 0)
        {
            break;
        }
        dx = p[next][0] - p[at][0];
        dy = p[next][1] - p[at][1];
        if (next == first)
        {
            break;
        }
        @out.Add(next);
        used[next] = 1;
        at = next;
    }
    return @out;
}
```
