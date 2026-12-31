---
name: アリの片付け(死骸の山)
category: シミュレーション・群知能
subcategory: 群れ行動シミュレーション
complexity: "1 歩が O(1)"
summary: 「まわりに少なければ拾い、多ければ置く」だけで、だれも指図しないのに、散らばった物がいくつかの山にまとまる。
---

## 概要

1991 年、ドヌブールたちは、巣の死骸を 1 か所に集めるアリの行動を、短い確率の決まりで説明した。1 匹は全体を見ていない。できかけの山が次のアリの行動を変え、山はますます育つ。のちに、データを似たものどうしに分ける方法としても使われた。

## 仕組み

1. でたらめに歩く
2. 手ぶらで物に出会い、まわりに物が少なければ拾う
3. 運んでいて、まわりに物が多ければ置く

## 特性・トレードオフ

- **考え方**: 作りかけの物が、次の仕事を指示する(スティグマジー)
- **調整**: 拾いやすさと置きやすさの差で、山の数が変わる

## 実装例

`antClusters(14,44,12,12000,6)` の結果は `3.7297`(図と同じ入力)。

```python
def ant_clusters(n: int, items: int, ants: int, steps: int, seed: int) -> float:
    g = [[0] * n for _ in range(n)]
    at: list[list[int]] = []
    s = seed
    for i in range(items):
        s = s * 16807 % 2147483647
        g[s // 64 % n][s // 4096 % n] = 1
    for i in range(ants):
        at.append([i * 5 % n, i * 3 % n, 0])
    mean = 0.0
    for t in range(steps + 1):
        if t % 1000 == 0:
            c = 0
            m = 0
            for y in range(n):
                for x in range(n):
                    if g[y][x] == 0:
                        continue
                    m += 1
                    for a in range(y + n - 1, y + n + 1 + 1):
                        for b in range(x + n - 1, x + n + 1 + 1):
                            c += g[a % n][b % n]
            mean = c / m - 1
        i = t % ants
        a = [at[i][0], at[i][1], at[i][2]]
        s = s * 16807 % 2147483647
        d = s // 64 % 4
        a[0] = (a[0] + (1 if d == 0 else n - 1 if d == 1 else 0)) % n
        a[1] = (a[1] + (1 if d == 2 else n - 1 if d == 3 else 0)) % n
        c = 0
        for y in range(a[0] + n - 1, a[0] + n + 1 + 1):
            for x in range(a[1] + n - 1, a[1] + n + 1 + 1):
                c += g[y % n][x % n]
        s = s * 16807 % 2147483647
        luck = s / 2147483647
        if a[2] == 0 and g[a[0]][a[1]] == 1:
            p = 1.0 / c
            if luck < p * p:
                g[a[0]][a[1]] = 0
                a[2] = 1
        elif a[2] == 1 and g[a[0]][a[1]] == 0:
            p = c / (c + 2.0)
            if luck < p * p:
                g[a[0]][a[1]] = 1
                a[2] = 0
        at[i] = a
    return mean
```

```typescript
function antClusters(n: number, items: number, ants: number, steps: number, seed: number): number {
  const g = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const at: number[][] = [];
  let s = seed;
  for (let i = 0; i < items; i++) {
    s = (s * 16807) % 2147483647;
    g[Math.floor(s / 64) % n][Math.floor(s / 4096) % n] = 1;
  }
  for (let i = 0; i < ants; i++) {
    at.push([i * 5 % n, i * 3 % n, 0]);
  }
  let mean = 0.0;
  for (let t = 0; t <= steps; t++) {
    if (t % 1000 === 0) {
      let c = 0;
      let m = 0;
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          if (g[y][x] === 0) {
            continue;
          }
          m++;
          for (let a = y + n - 1; a <= y + n + 1; a++) {
            for (let b = x + n - 1; b <= x + n + 1; b++) {
              c += g[a % n][b % n];
            }
          }
        }
      }
      mean = c / m - 1;
    }
    const i = t % ants;
    const a = [at[i][0], at[i][1], at[i][2]];
    s = (s * 16807) % 2147483647;
    const d = Math.floor(s / 64) % 4;
    a[0] = (a[0] + (d === 0 ? 1 : d === 1 ? n - 1 : 0)) % n;
    a[1] = (a[1] + (d === 2 ? 1 : d === 3 ? n - 1 : 0)) % n;
    let c = 0;
    for (let y = a[0] + n - 1; y <= a[0] + n + 1; y++) {
      for (let x = a[1] + n - 1; x <= a[1] + n + 1; x++) {
        c += g[y % n][x % n];
      }
    }
    s = (s * 16807) % 2147483647;
    const luck = s / 2147483647;
    if (a[2] === 0 && g[a[0]][a[1]] === 1) {
      const p = 1.0 / c;
      if (luck < p * p) {
        g[a[0]][a[1]] = 0;
        a[2] = 1;
      }
    } else if (a[2] === 1 && g[a[0]][a[1]] === 0) {
      const p = c / (c + 2.0);
      if (luck < p * p) {
        g[a[0]][a[1]] = 1;
        a[2] = 0;
      }
    }
    at[i] = a;
  }
  return mean;
}
```

```cpp
#include <vector>

double antClusters(long long n, long long items, long long ants, long long steps, long long seed) {
    std::vector<std::vector<long long>> g(n, std::vector<long long>(n, 0));
    std::vector<std::vector<long long>> at;
    long long s = seed;
    for (long long i = 0; i < items; i++) {
        s = s * 16807 % 2147483647;
        g[s / 64 % n][s / 4096 % n] = 1;
    }
    for (long long i = 0; i < ants; i++) {
        at.push_back(std::vector<long long>{i * 5 % n, i * 3 % n, 0});
    }
    double mean = 0.0;
    for (long long t = 0; t <= steps; t++) {
        if (t % 1000 == 0) {
            long long c = 0;
            long long m = 0;
            for (long long y = 0; y < n; y++) {
                for (long long x = 0; x < n; x++) {
                    if (g[y][x] == 0) {
                        continue;
                    }
                    m++;
                    for (long long a = y + n - 1; a <= y + n + 1; a++) {
                        for (long long b = x + n - 1; b <= x + n + 1; b++) {
                            c += g[a % n][b % n];
                        }
                    }
                }
            }
            mean = (double)c / m - 1;
        }
        long long i = t % ants;
        std::vector<long long> a = {at[i][0], at[i][1], at[i][2]};
        s = s * 16807 % 2147483647;
        long long d = s / 64 % 4;
        a[0] = (a[0] + (d == 0 ? 1 : d == 1 ? n - 1 : 0)) % n;
        a[1] = (a[1] + (d == 2 ? 1 : d == 3 ? n - 1 : 0)) % n;
        long long c = 0;
        for (long long y = a[0] + n - 1; y <= a[0] + n + 1; y++) {
            for (long long x = a[1] + n - 1; x <= a[1] + n + 1; x++) {
                c += g[y % n][x % n];
            }
        }
        s = s * 16807 % 2147483647;
        double luck = s / 2147483647.0;
        if (a[2] == 0 && g[a[0]][a[1]] == 1) {
            double p = 1.0 / c;
            if (luck < p * p) {
                g[a[0]][a[1]] = 0;
                a[2] = 1;
            }
        } else if (a[2] == 1 && g[a[0]][a[1]] == 0) {
            double p = c / (c + 2.0);
            if (luck < p * p) {
                g[a[0]][a[1]] = 1;
                a[2] = 0;
            }
        }
        at[i] = a;
    }
    return mean;
}
```

```rust
fn ant_clusters(n: i64, items: i64, ants: i64, steps: i64, seed: i64) -> f64 {
    let mut g = vec![vec![0; n as usize]; n as usize];
    let mut at: Vec<Vec<i64>> = vec![];
    let mut s = seed;
    for i in 0..items {
        s = s * 16807 % 2147483647;
        g[(s / 64 % n) as usize][(s / 4096 % n) as usize] = 1;
    }
    for i in 0..ants {
        at.push(vec![i * 5 % n, i * 3 % n, 0]);
    }
    let mut mean: f64 = 0.0;
    for t in 0..=steps {
        if t % 1000 == 0 {
            let mut c: i64 = 0;
            let mut m: i64 = 0;
            for y in 0..n {
                for x in 0..n {
                    if g[y as usize][x as usize] == 0 {
                        continue;
                    }
                    m += 1;
                    for a in y + n - 1..=y + n + 1 {
                        for b in x + n - 1..=x + n + 1 {
                            c += g[(a % n) as usize][(b % n) as usize];
                        }
                    }
                }
            }
            mean = c as f64 / m as f64 - 1.0;
        }
        let mut i = t % ants;
        let mut a = vec![at[i as usize][0], at[i as usize][1], at[i as usize][2]];
        s = s * 16807 % 2147483647;
        let d = s / 64 % 4;
        a[0] = (a[0] + (if d == 0 { 1 } else { if d == 1 { n - 1 } else { 0 } })) % n;
        a[1] = (a[1] + (if d == 2 { 1 } else { if d == 3 { n - 1 } else { 0 } })) % n;
        let mut c: i64 = 0;
        for y in a[0] + n - 1..=a[0] + n + 1 {
            for x in a[1] + n - 1..=a[1] + n + 1 {
                c += g[(y % n) as usize][(x % n) as usize];
            }
        }
        s = s * 16807 % 2147483647;
        let luck = s as f64 / 2147483647.0;
        if a[2] == 0 && g[a[0] as usize][a[1] as usize] == 1 {
            let p = 1.0 / c as f64;
            if luck < p * p {
                g[a[0] as usize][a[1] as usize] = 0;
                a[2] = 1;
            }
        } else if a[2] == 1 && g[a[0] as usize][a[1] as usize] == 0 {
            let p = c as f64 / (c as f64 + 2.0);
            if luck < p * p {
                g[a[0] as usize][a[1] as usize] = 1;
                a[2] = 0;
            }
        }
        at[i as usize] = a.clone();
    }
    mean
}
```

```csharp
static double AntClusters(long n, long items, long ants, long steps, long seed)
{
    List<List<long>> g = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat((long)0, (int)n).ToList()).ToList();
    var at = new List<List<long>>();
    long s = seed;
    for (long i = 0; i < items; i++)
    {
        s = s * 16807 % 2147483647;
        g[(int)(s / 64 % n)][(int)(s / 4096 % n)] = 1;
    }
    for (long i = 0; i < ants; i++)
    {
        at.Add(new List<long> { i * 5 % n, i * 3 % n, 0 });
    }
    double mean = 0.0;
    for (long t = 0; t <= steps; t++)
    {
        if (t % 1000 == 0)
        {
            long c2 = 0;
            long m = 0;
            for (long y = 0; y < n; y++)
            {
                for (long x = 0; x < n; x++)
                {
                    if (g[(int)y][(int)x] == 0)
                    {
                        continue;
                    }
                    m++;
                    for (long a2 = y + n - 1; a2 <= y + n + 1; a2++)
                    {
                        for (long b = x + n - 1; b <= x + n + 1; b++)
                        {
                            c2 += g[(int)(a2 % n)][(int)(b % n)];
                        }
                    }
                }
            }
            mean = (double)c2 / m - 1;
        }
        long i = t % ants;
        var a = new List<long> { at[(int)i][0], at[(int)i][1], at[(int)i][2] };
        s = s * 16807 % 2147483647;
        long d = s / 64 % 4;
        a[0] = (a[0] + (d == 0 ? 1 : d == 1 ? n - 1 : 0)) % n;
        a[1] = (a[1] + (d == 2 ? 1 : d == 3 ? n - 1 : 0)) % n;
        long c = 0;
        for (long y = a[0] + n - 1; y <= a[0] + n + 1; y++)
        {
            for (long x = a[1] + n - 1; x <= a[1] + n + 1; x++)
            {
                c += g[(int)(y % n)][(int)(x % n)];
            }
        }
        s = s * 16807 % 2147483647;
        double luck = s / 2147483647.0;
        if (a[2] == 0 && g[(int)a[0]][(int)a[1]] == 1)
        {
            double p = 1.0 / c;
            if (luck < p * p)
            {
                g[(int)a[0]][(int)a[1]] = 0;
                a[2] = 1;
            }
        }
        else if (a[2] == 1 && g[(int)a[0]][(int)a[1]] == 0)
        {
            double p = c / (c + 2.0);
            if (luck < p * p)
            {
                g[(int)a[0]][(int)a[1]] = 1;
                a[2] = 0;
            }
        }
        at[(int)i] = a;
    }
    return mean;
}
```
