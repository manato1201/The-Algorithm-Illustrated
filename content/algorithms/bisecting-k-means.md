---
name: 二分 k 平均法
category: 機械学習
subcategory: 教師なし学習
complexity: O(データ × 分ける回数)
summary: 全体を 1 つの組として始め、いちばん散らばった組を 2 つに分けることをくり返して、k 個の組にする。
---

## 概要

ふつうの k 平均法は、初めの中心の選び方が悪いと、おかしな分け方のまま止まる。2000 年、スタインバックたちは、文書を分ける実験で、2 つに分けるだけの簡単な問題をくり返す方が、質がそろい、しかも速いことを示した。分けた順番が、そのまま木の形の分類になる。

## 仕組み

1. 全部を 1 つの組にする
2. 散らばり(重心からの距離の 2 乗の合計)が最大の組を選ぶ
3. その中のいちばん離れた 2 点から始めて、2 つに分ける
4. 組の数が k になるまでくり返す

## 特性・トレードオフ

- **おまけ**: 組の親子の関係も分かる

## 実装例

`bisect([[1,1],[1.6,1.8],[2.2,0.9],[1.2,6],[2,6.8],[2.4,5.8],[6.4,6.2],[7.2,5.6],[6.8,7],[6.2,1.4],[7,2.2],[7.4,1]],4)` の結果は `[0,0,0,2,2,2,1,1,1,3,3,3]`(図と同じ入力)。

```python
import math

def bisect(p: list[list[float]], k: int) -> list[int]:
    n = len(p)
    group = [0] * n
    many = 1
    while many < k:
        # 組ごとの散らばり
        mx = [0.0] * many
        my = [0.0] * many
        size = [0] * many
        wide = [0.0] * many
        for i in range(n):
            mx[group[i]] += p[i][0]
            my[group[i]] += p[i][1]
            size[group[i]] += 1
        for i in range(n):
            g = group[i]
            wide[g] += math.pow(p[i][0] - mx[g] / size[g], 2) + math.pow(p[i][1] - my[g] / size[g], 2)
        g = 0
        for q in range(1, many):
            if wide[q] > wide[g]:
                g = q
        a = 0
        b = 0
        far = -1.0
        for i in range(n):
            for j in range(i + 1, n):
                if group[i] != g or group[j] != g:
                    continue
                d = math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1])
                if d > far:
                    far = d
                    a = i
                    b = j
        ax = p[a][0]
        ay = p[a][1]
        bx = p[b][0]
        by = p[b][1]
        inside: list[int] = []
        for i in range(n):
            if group[i] == g:
                inside.append(i)
        for t in range(5):
            sax = 0.0
            say = 0.0
            sbx = 0.0
            sby = 0.0
            na = 0
            nb = 0
            for i in inside:
                if math.hypot(p[i][0] - ax, p[i][1] - ay) <= math.hypot(p[i][0] - bx, p[i][1] - by):
                    group[i] = g
                    sax += p[i][0]
                    say += p[i][1]
                    na += 1
                else:
                    group[i] = many
                    sbx += p[i][0]
                    sby += p[i][1]
                    nb += 1
            ax = sax / na
            ay = say / na
            bx = sbx / nb
            by = sby / nb
        many += 1
    return group
```

```typescript
function bisect(p: number[][], k: number): number[] {
  const n = p.length;
  const group = Array<number>(n).fill(0);
  let many = 1;
  while (many < k) {
    // 組ごとの散らばり
    const mx = Array<number>(many).fill(0.0);
    const my = Array<number>(many).fill(0.0);
    const size = Array<number>(many).fill(0);
    const wide = Array<number>(many).fill(0.0);
    for (let i = 0; i < n; i++) {
      mx[group[i]] += p[i][0];
      my[group[i]] += p[i][1];
      size[group[i]]++;
    }
    for (let i = 0; i < n; i++) {
      const g = group[i];
      wide[g] += Math.pow(p[i][0] - mx[g] / size[g], 2) + Math.pow(p[i][1] - my[g] / size[g], 2);
    }
    let g = 0;
    for (let q = 1; q < many; q++) {
      if (wide[q] > wide[g]) {
        g = q;
      }
    }
    let a = 0;
    let b = 0;
    let far = -1.0;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (group[i] !== g || group[j] !== g) {
          continue;
        }
        const d = Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
        if (d > far) {
          far = d;
          a = i;
          b = j;
        }
      }
    }
    let ax = p[a][0];
    let ay = p[a][1];
    let bx = p[b][0];
    let by = p[b][1];
    const inside: number[] = [];
    for (let i = 0; i < n; i++) {
      if (group[i] === g) {
        inside.push(i);
      }
    }
    for (let t = 0; t < 5; t++) {
      let sax = 0.0;
      let say = 0.0;
      let sbx = 0.0;
      let sby = 0.0;
      let na = 0;
      let nb = 0;
      for (const i of inside) {
        if (Math.hypot(p[i][0] - ax, p[i][1] - ay) <= Math.hypot(p[i][0] - bx, p[i][1] - by)) {
          group[i] = g;
          sax += p[i][0];
          say += p[i][1];
          na++;
        } else {
          group[i] = many;
          sbx += p[i][0];
          sby += p[i][1];
          nb++;
        }
      }
      ax = sax / na;
      ay = say / na;
      bx = sbx / nb;
      by = sby / nb;
    }
    many++;
  }
  return group;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<int> bisect(const std::vector<std::vector<double>>& p, int k) {
    int n = (int)p.size();
    std::vector<int> group(n, 0);
    int many = 1;
    while (many < k) {
        // 組ごとの散らばり
        std::vector<double> mx(many, 0.0);
        std::vector<double> my(many, 0.0);
        std::vector<int> size(many, 0);
        std::vector<double> wide(many, 0.0);
        for (int i = 0; i < n; i++) {
            mx[group[i]] += p[i][0];
            my[group[i]] += p[i][1];
            size[group[i]]++;
        }
        for (int i = 0; i < n; i++) {
            int g = group[i];
            wide[g] += std::pow(p[i][0] - mx[g] / size[g], 2) + std::pow(p[i][1] - my[g] / size[g], 2);
        }
        int g = 0;
        for (int q = 1; q < many; q++) {
            if (wide[q] > wide[g]) {
                g = q;
            }
        }
        int a = 0;
        int b = 0;
        double far_ = -1.0;
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if (group[i] != g || group[j] != g) {
                    continue;
                }
                double d = std::hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
                if (d > far_) {
                    far_ = d;
                    a = i;
                    b = j;
                }
            }
        }
        double ax = p[a][0];
        double ay = p[a][1];
        double bx = p[b][0];
        double by = p[b][1];
        std::vector<int> inside;
        for (int i = 0; i < n; i++) {
            if (group[i] == g) {
                inside.push_back(i);
            }
        }
        for (int t = 0; t < 5; t++) {
            double sax = 0.0;
            double say = 0.0;
            double sbx = 0.0;
            double sby = 0.0;
            int na = 0;
            int nb = 0;
            for (int i : inside) {
                if (std::hypot(p[i][0] - ax, p[i][1] - ay) <= std::hypot(p[i][0] - bx, p[i][1] - by)) {
                    group[i] = g;
                    sax += p[i][0];
                    say += p[i][1];
                    na++;
                } else {
                    group[i] = many;
                    sbx += p[i][0];
                    sby += p[i][1];
                    nb++;
                }
            }
            ax = sax / na;
            ay = say / na;
            bx = sbx / nb;
            by = sby / nb;
        }
        many++;
    }
    return group;
}
```

```rust
fn bisect(p: &[Vec<f64>], k: i32) -> Vec<i32> {
    let n = p.len() as i32;
    let mut group = vec![0; n as usize];
    let mut many: i32 = 1;
    while many < k {
        // 組ごとの散らばり
        let mut mx = vec![0.0_f64; many as usize];
        let mut my = vec![0.0_f64; many as usize];
        let mut size = vec![0; many as usize];
        let mut wide = vec![0.0_f64; many as usize];
        for i in 0..n {
            mx[group[i as usize] as usize] += p[i as usize][0];
            my[group[i as usize] as usize] += p[i as usize][1];
            size[group[i as usize] as usize] += 1;
        }
        for i in 0..n {
            let mut g = group[i as usize];
            wide[g as usize] += (p[i as usize][0] - mx[g as usize] / size[g as usize] as f64).powf(2.0) + (p[i as usize][1] - my[g as usize] / size[g as usize] as f64).powf(2.0);
        }
        let mut g: i32 = 0;
        for q in 1..many {
            if wide[q as usize] > wide[g as usize] {
                g = q;
            }
        }
        let mut a: i32 = 0;
        let mut b: i32 = 0;
        let mut far: f64 = -1.0;
        for i in 0..n {
            for j in i + 1..n {
                if group[i as usize] != g || group[j as usize] != g {
                    continue;
                }
                let d = (p[i as usize][0] - p[j as usize][0]).hypot(p[i as usize][1] - p[j as usize][1]);
                if d > far {
                    far = d;
                    a = i;
                    b = j;
                }
            }
        }
        let mut ax = p[a as usize][0];
        let mut ay = p[a as usize][1];
        let mut bx = p[b as usize][0];
        let mut by = p[b as usize][1];
        let mut inside: Vec<i32> = vec![];
        for i in 0..n {
            if group[i as usize] == g {
                inside.push(i);
            }
        }
        for t in 0..5 {
            let mut sax: f64 = 0.0;
            let mut say: f64 = 0.0;
            let mut sbx: f64 = 0.0;
            let mut sby: f64 = 0.0;
            let mut na: i32 = 0;
            let mut nb: i32 = 0;
            for &i in &inside {
                if (p[i as usize][0] - ax).hypot(p[i as usize][1] - ay) <= (p[i as usize][0] - bx).hypot(p[i as usize][1] - by) {
                    group[i as usize] = g;
                    sax += p[i as usize][0];
                    say += p[i as usize][1];
                    na += 1;
                } else {
                    group[i as usize] = many;
                    sbx += p[i as usize][0];
                    sby += p[i as usize][1];
                    nb += 1;
                }
            }
            ax = sax / na as f64;
            ay = say / na as f64;
            bx = sbx / nb as f64;
            by = sby / nb as f64;
        }
        many += 1;
    }
    group
}
```

```csharp
static List<int> Bisect(List<List<double>> p, int k)
{
    int n = p.Count;
    List<int> group = Enumerable.Repeat(0, n).ToList();
    int many = 1;
    while (many < k)
    {
        // 組ごとの散らばり
        List<double> mx = Enumerable.Repeat(0.0, many).ToList();
        List<double> my = Enumerable.Repeat(0.0, many).ToList();
        List<int> size = Enumerable.Repeat(0, many).ToList();
        List<double> wide = Enumerable.Repeat(0.0, many).ToList();
        for (int i = 0; i < n; i++)
        {
            mx[group[i]] += p[i][0];
            my[group[i]] += p[i][1];
            size[group[i]]++;
        }
        for (int i = 0; i < n; i++)
        {
            int g2 = group[i];
            wide[g2] += Math.Pow(p[i][0] - mx[g2] / size[g2], 2) + Math.Pow(p[i][1] - my[g2] / size[g2], 2);
        }
        int g = 0;
        for (int q = 1; q < many; q++)
        {
            if (wide[q] > wide[g])
            {
                g = q;
            }
        }
        int a = 0;
        int b = 0;
        double far = -1.0;
        for (int i = 0; i < n; i++)
        {
            for (int j = i + 1; j < n; j++)
            {
                if (group[i] != g || group[j] != g)
                {
                    continue;
                }
                double d = Math.Sqrt((p[i][0] - p[j][0]) * (p[i][0] - p[j][0]) + (p[i][1] - p[j][1]) * (p[i][1] - p[j][1]));
                if (d > far)
                {
                    far = d;
                    a = i;
                    b = j;
                }
            }
        }
        double ax = p[a][0];
        double ay = p[a][1];
        double bx = p[b][0];
        double by = p[b][1];
        var inside = new List<int>();
        for (int i = 0; i < n; i++)
        {
            if (group[i] == g)
            {
                inside.Add(i);
            }
        }
        for (int t = 0; t < 5; t++)
        {
            double sax = 0.0;
            double say = 0.0;
            double sbx = 0.0;
            double sby = 0.0;
            int na = 0;
            int nb = 0;
            foreach (int i in inside)
            {
                if (Math.Sqrt((p[i][0] - ax) * (p[i][0] - ax) + (p[i][1] - ay) * (p[i][1] - ay)) <= Math.Sqrt((p[i][0] - bx) * (p[i][0] - bx) + (p[i][1] - by) * (p[i][1] - by)))
                {
                    group[i] = g;
                    sax += p[i][0];
                    say += p[i][1];
                    na++;
                }
                else
                {
                    group[i] = many;
                    sbx += p[i][0];
                    sby += p[i][1];
                    nb++;
                }
            }
            ax = sax / na;
            ay = say / na;
            bx = sbx / nb;
            by = sby / nb;
        }
        many++;
    }
    return group;
}
```
