---
name: ポテンシャルによる報酬の形作り
category: 強化学習
subcategory: 価値ベース手法
complexity: "1 歩が O(1)"
summary: 「ゴールへの近さ」の差をおまけの得として足し、最もよい動き方を変えずに、学ぶのを速くする。
---

## 概要

ゴールだけに得があると、くじで着くまで何も学べない。近づくたびにおまけを付けると、今度は同じ所をぐるぐる回って稼ぐことがある。1999 年、ン・ハラダ・ラッセルは、おまけを「場所の点の差」にすれば、往復すると打ち消し合い、最もよい動きが変わらないことを証明した。

## 仕組み

1. 場所ごとに、ゴールへの近さの点 Φ を決める
2. 動くたびに γΦ(次) − Φ(いま) をおまけに足す
3. あとは、ふつうの Q 学習と同じ

## 特性・トレードオフ

- **保証**: 最もよい動き方は変わらない
- **効果**: ゴールが遠いほど、速さの差が大きい

## 実装例

`shaping(8,14,3)` の結果は `[289,114]`(図と同じ入力)。

```python
def walk_learn(n: int, games: int, shaped: bool, seed: int) -> list[int]:
    q = [[0.0] * 2 for _ in range(n)]
    out: list[int] = []
    s = seed
    for g in range(games):
        x = 0
        steps = 0
        while x < n - 1 and steps < 300:
            s = s * 16807 % 2147483647
            a = 1 if q[x][1] > q[x][0] else 0
            if q[x][1] == q[x][0] or s % 10 == 0:
                a = s // 512 % 2
            to = x + 1 if a == 1 else max(0, x - 1)
            r = 1.0 if to == n - 1 else 0.0
            if shaped:
                r += (0.9 * to - x) / n
            next_ = 0.0 if to == n - 1 else max(q[to][0], q[to][1])
            q[x][a] += 0.5 * (r + 0.9 * next_ - q[x][a])
            x = to
            steps += 1
        out.append(steps)
    return out


def shaping(n: int, games: int, seed: int) -> list[int]:
    plain = walk_learn(n, games, False, seed)
    shaped = walk_learn(n, games, True, seed)
    return [sum(plain), sum(shaped)]
```

```typescript
function walkLearn(n: number, games: number, shaped: boolean, seed: number): number[] {
  const q: number[][] = Array.from({ length: n }, () => Array<number>(2).fill(0.0));
  const out: number[] = [];
  let s = seed;
  for (let g = 0; g < games; g++) {
    let x = 0;
    let steps = 0;
    while (x < n - 1 && steps < 300) {
      s = (s * 16807) % 2147483647;
      let a = q[x][1] > q[x][0] ? 1 : 0;
      if (q[x][1] === q[x][0] || s % 10 === 0) {
        a = Math.floor(s / 512) % 2;
      }
      const to = a === 1 ? x + 1 : Math.max(0, x - 1);
      let r = to === n - 1 ? 1.0 : 0.0;
      if (shaped) {
        r += (0.9 * to - x) / n;
      }
      const next = to === n - 1 ? 0.0 : Math.max(q[to][0], q[to][1]);
      q[x][a] += 0.5 * (r + 0.9 * next - q[x][a]);
      x = to;
      steps++;
    }
    out.push(steps);
  }
  return out;
}

function shaping(n: number, games: number, seed: number): number[] {
  const plain = walkLearn(n, games, false, seed);
  const shaped = walkLearn(n, games, true, seed);
  return [plain.reduce((s, x) => s + x, 0), shaped.reduce((s, x) => s + x, 0)];
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

std::vector<long long> walkLearn(long long n, long long games, bool shaped, long long seed) {
    std::vector<std::vector<double>> q(n, std::vector<double>(2, 0.0));
    std::vector<long long> out;
    long long s = seed;
    for (long long g = 0; g < games; g++) {
        long long x = 0;
        long long steps = 0;
        while (x < n - 1 && steps < 300) {
            s = s * 16807 % 2147483647;
            long long a = q[x][1] > q[x][0] ? 1 : 0;
            if (q[x][1] == q[x][0] || s % 10 == 0) {
                a = s / 512 % 2;
            }
            long long to = a == 1 ? x + 1 : std::max<long long>(0, x - 1);
            double r = to == n - 1 ? 1.0 : 0.0;
            if (shaped) {
                r += (0.9 * to - x) / n;
            }
            double next = to == n - 1 ? 0.0 : std::max<double>(q[to][0], q[to][1]);
            q[x][a] += 0.5 * (r + 0.9 * next - q[x][a]);
            x = to;
            steps++;
        }
        out.push_back(steps);
    }
    return out;
}

std::vector<long long> shaping(long long n, long long games, long long seed) {
    std::vector<long long> plain = walkLearn(n, games, false, seed);
    std::vector<long long> shaped = walkLearn(n, games, true, seed);
    return std::vector<long long>{std::accumulate(plain.begin(), plain.end(), 0LL), std::accumulate(shaped.begin(), shaped.end(), 0LL)};
}
```

```rust
fn walk_learn(n: i64, games: i64, shaped: bool, seed: i64) -> Vec<i64> {
    let mut q = vec![vec![0.0_f64; 2]; n as usize];
    let mut out: Vec<i64> = vec![];
    let mut s = seed;
    for g in 0..games {
        let mut x: i64 = 0;
        let mut steps: i64 = 0;
        while x < n - 1 && steps < 300 {
            s = s * 16807 % 2147483647;
            let mut a = if q[x as usize][1] > q[x as usize][0] { 1 } else { 0 };
            if q[x as usize][1] == q[x as usize][0] || s % 10 == 0 {
                a = s / 512 % 2;
            }
            let to = if a == 1 { x + 1 } else { 0_i64.max(x - 1) };
            let mut r = if to == n - 1 { 1.0 } else { 0.0 };
            if shaped {
                r += (0.9 * to as f64 - x as f64) / n as f64;
            }
            let next = if to == n - 1 { 0.0 } else { q[to as usize][0].max(q[to as usize][1]) };
            q[x as usize][a as usize] += 0.5 * (r + 0.9 * next - q[x as usize][a as usize]);
            x = to;
            steps += 1;
        }
        out.push(steps);
    }
    out
}

fn shaping(n: i64, games: i64, seed: i64) -> Vec<i64> {
    let plain = walk_learn(n, games, false, seed);
    let shaped = walk_learn(n, games, true, seed);
    vec![plain.iter().sum::<i64>(), shaped.iter().sum::<i64>()]
}
```

```csharp
static List<long> WalkLearn(long n, long games, bool shaped, long seed)
{
    List<List<double>> q = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat(0.0, 2).ToList()).ToList();
    var @out = new List<long>();
    long s = seed;
    for (long g = 0; g < games; g++)
    {
        long x = 0;
        long steps = 0;
        while (x < n - 1 && steps < 300)
        {
            s = s * 16807 % 2147483647;
            long a = q[(int)x][1] > q[(int)x][0] ? 1 : 0;
            if (q[(int)x][1] == q[(int)x][0] || s % 10 == 0)
            {
                a = s / 512 % 2;
            }
            long to = a == 1 ? x + 1 : Math.Max(0, x - 1);
            double r = to == n - 1 ? 1.0 : 0.0;
            if (shaped)
            {
                r += (0.9 * to - x) / n;
            }
            double next = to == n - 1 ? 0.0 : Math.Max(q[(int)to][0], q[(int)to][1]);
            q[(int)x][(int)a] += 0.5 * (r + 0.9 * next - q[(int)x][(int)a]);
            x = to;
            steps++;
        }
        @out.Add(steps);
    }
    return @out;
}

static List<long> Shaping(long n, long games, long seed)
{
    List<long> plain = WalkLearn(n, games, false, seed);
    List<long> shaped = WalkLearn(n, games, true, seed);
    return new List<long> { plain.Sum(), shaped.Sum() };
}
```
