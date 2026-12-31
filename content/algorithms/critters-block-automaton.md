---
name: クリッターズ(元に戻せる決まり)
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: "1 歩が O(マスの数)"
summary: "2 × 2 のかたまりごとに入れ替え、かたまりの区切りを毎回ずらすことで、時間を逆に進められる世界を作る。"
---

## 概要

ふつうの格子の世界は、進めると前の状態が分からなくなる。1987 年ごろ、トフォリとマーゴラスは、2 × 2 のかたまりを 1 対 1 で入れ替えれば、必ず元に戻せると示した。物理の法則も元に戻せるので、熱や計算と時間の向きの関係を考える道具になっている。

## 仕組み

1. 格子を 2 × 2 のかたまりに区切る
2. 1 が 2 個ならそのまま、ほかは全部を裏返す(3 個なら 180 度も回す)
3. 次は、区切りを斜めに 1 マスずらす

## 特性・トレードオフ

- **戻し方**: 同じ決まりを、逆の順で当てはめる
- **性質**: 中身が 1 対 1 で移るので、情報が失われない

## 実装例

`critters(12,14,5)` の結果は `[[0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,1,0,0,…`(図と同じ入力)。

```python
def start(n: int, seed: int) -> list[list[int]]:
    g = [[0] * n for _ in range(n)]
    s = seed
    for y in range(4, 8):
        for x in range(4, 8):
            s = s * 16807 % 2147483647
            g[y][x] = s // 512 % 2
    return g


def turn(g: list[list[int]], shift: int, back: bool) -> list[list[int]]:
    n = len(g)
    out = [[0] * n for _ in range(n)]
    for y in range(shift, n + shift, 2):
        for x in range(shift, n + shift, 2):
            y2 = (y + 1) % n
            x2 = (x + 1) % n
            a = y % n
            b = x % n
            c = g[a][b] + g[a][x2] + g[y2][b] + g[y2][x2]
            flip = 0 if c == 2 else 1
            spin = c == 1 if back else c == 3
            out[a][b] = (g[y2][x2] if spin else g[a][b]) ^ flip
            out[y2][x2] = (g[a][b] if spin else g[y2][x2]) ^ flip
            out[a][x2] = (g[y2][b] if spin else g[a][x2]) ^ flip
            out[y2][b] = (g[a][x2] if spin else g[y2][b]) ^ flip
    return out


def critters(n: int, steps: int, seed: int) -> list[list[int]]:
    g = start(n, seed)
    for t in range(steps):
        g = turn(g, t % 2, False)
    for t in range(steps - 1, -1, -1):
        g = turn(g, t % 2, True)
    return g
```

```typescript
function start(n: number, seed: number): number[][] {
  const g = Array.from({ length: n }, () => Array<number>(n).fill(0));
  let s = seed;
  for (let y = 4; y < 8; y++) {
    for (let x = 4; x < 8; x++) {
      s = (s * 16807) % 2147483647;
      g[y][x] = Math.floor(s / 512) % 2;
    }
  }
  return g;
}

function turn(g: number[][], shift: number, back: boolean): number[][] {
  const n = g.length;
  const out = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let y = shift; y < n + shift; y += 2) {
    for (let x = shift; x < n + shift; x += 2) {
      const y2 = (y + 1) % n;
      const x2 = (x + 1) % n;
      const a = y % n;
      const b = x % n;
      const c = g[a][b] + g[a][x2] + g[y2][b] + g[y2][x2];
      const flip = c === 2 ? 0 : 1;
      const spin = back ? c === 1 : c === 3;
      out[a][b] = (spin ? g[y2][x2] : g[a][b]) ^ flip;
      out[y2][x2] = (spin ? g[a][b] : g[y2][x2]) ^ flip;
      out[a][x2] = (spin ? g[y2][b] : g[a][x2]) ^ flip;
      out[y2][b] = (spin ? g[a][x2] : g[y2][b]) ^ flip;
    }
  }
  return out;
}

function critters(n: number, steps: number, seed: number): number[][] {
  let g = start(n, seed);
  for (let t = 0; t < steps; t++) {
    g = turn(g, t % 2, false);
  }
  for (let t = steps - 1; t >= 0; t--) {
    g = turn(g, t % 2, true);
  }
  return g;
}
```

```cpp
#include <vector>

std::vector<std::vector<long long>> start(long long n, long long seed) {
    std::vector<std::vector<long long>> g(n, std::vector<long long>(n, 0));
    long long s = seed;
    for (long long y = 4; y < 8; y++) {
        for (long long x = 4; x < 8; x++) {
            s = s * 16807 % 2147483647;
            g[y][x] = s / 512 % 2;
        }
    }
    return g;
}

std::vector<std::vector<long long>> turn(const std::vector<std::vector<long long>>& g, long long shift, bool back) {
    long long n = (long long)g.size();
    std::vector<std::vector<long long>> out(n, std::vector<long long>(n, 0));
    for (long long y = shift; y < n + shift; y += 2) {
        for (long long x = shift; x < n + shift; x += 2) {
            long long y2 = (y + 1) % n;
            long long x2 = (x + 1) % n;
            long long a = y % n;
            long long b = x % n;
            long long c = g[a][b] + g[a][x2] + g[y2][b] + g[y2][x2];
            long long flip = c == 2 ? 0 : 1;
            bool spin = back ? c == 1 : c == 3;
            out[a][b] = (spin ? g[y2][x2] : g[a][b]) ^ flip;
            out[y2][x2] = (spin ? g[a][b] : g[y2][x2]) ^ flip;
            out[a][x2] = (spin ? g[y2][b] : g[a][x2]) ^ flip;
            out[y2][b] = (spin ? g[a][x2] : g[y2][b]) ^ flip;
        }
    }
    return out;
}

std::vector<std::vector<long long>> critters(long long n, long long steps, long long seed) {
    std::vector<std::vector<long long>> g = start(n, seed);
    for (long long t = 0; t < steps; t++) {
        g = turn(g, t % 2, false);
    }
    for (long long t = steps - 1; t >= 0; t--) {
        g = turn(g, t % 2, true);
    }
    return g;
}
```

```rust
fn start(n: i64, seed: i64) -> Vec<Vec<i64>> {
    let mut g = vec![vec![0; n as usize]; n as usize];
    let mut s = seed;
    for y in 4..8 {
        for x in 4..8 {
            s = s * 16807 % 2147483647;
            g[y as usize][x as usize] = s / 512 % 2;
        }
    }
    g
}

fn turn(g: &[Vec<i64>], shift: i64, back: bool) -> Vec<Vec<i64>> {
    let n = g.len() as i64;
    let mut out = vec![vec![0; n as usize]; n as usize];
    for y in (shift..n + shift).step_by(2) {
        for x in (shift..n + shift).step_by(2) {
            let y2 = (y + 1) % n;
            let x2 = (x + 1) % n;
            let a = y % n;
            let b = x % n;
            let c = g[a as usize][b as usize] + g[a as usize][x2 as usize] + g[y2 as usize][b as usize] + g[y2 as usize][x2 as usize];
            let flip = if c == 2 { 0 } else { 1 };
            let spin = if back { c == 1 } else { c == 3 };
            out[a as usize][b as usize] = (if spin { g[y2 as usize][x2 as usize] } else { g[a as usize][b as usize] }) ^ flip;
            out[y2 as usize][x2 as usize] = (if spin { g[a as usize][b as usize] } else { g[y2 as usize][x2 as usize] }) ^ flip;
            out[a as usize][x2 as usize] = (if spin { g[y2 as usize][b as usize] } else { g[a as usize][x2 as usize] }) ^ flip;
            out[y2 as usize][b as usize] = (if spin { g[a as usize][x2 as usize] } else { g[y2 as usize][b as usize] }) ^ flip;
        }
    }
    out
}

fn critters(n: i64, steps: i64, seed: i64) -> Vec<Vec<i64>> {
    let mut g = start(n, seed);
    for t in 0..steps {
        g = turn(&g, t % 2, false);
    }
    for t in (0..=steps - 1).rev() {
        g = turn(&g, t % 2, true);
    }
    g
}
```

```csharp
static List<List<long>> Start(long n, long seed)
{
    List<List<long>> g = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat((long)0, (int)n).ToList()).ToList();
    long s = seed;
    for (long y = 4; y < 8; y++)
    {
        for (long x = 4; x < 8; x++)
        {
            s = s * 16807 % 2147483647;
            g[(int)y][(int)x] = s / 512 % 2;
        }
    }
    return g;
}

static List<List<long>> Turn(List<List<long>> g, long shift, bool back)
{
    long n = g.Count;
    List<List<long>> @out = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat((long)0, (int)n).ToList()).ToList();
    for (long y = shift; y < n + shift; y += 2)
    {
        for (long x = shift; x < n + shift; x += 2)
        {
            long y2 = (y + 1) % n;
            long x2 = (x + 1) % n;
            long a = y % n;
            long b = x % n;
            long c = g[(int)a][(int)b] + g[(int)a][(int)x2] + g[(int)y2][(int)b] + g[(int)y2][(int)x2];
            long flip = c == 2 ? 0 : 1;
            bool spin = back ? c == 1 : c == 3;
            @out[(int)a][(int)b] = (spin ? g[(int)y2][(int)x2] : g[(int)a][(int)b]) ^ flip;
            @out[(int)y2][(int)x2] = (spin ? g[(int)a][(int)b] : g[(int)y2][(int)x2]) ^ flip;
            @out[(int)a][(int)x2] = (spin ? g[(int)y2][(int)b] : g[(int)a][(int)x2]) ^ flip;
            @out[(int)y2][(int)b] = (spin ? g[(int)a][(int)x2] : g[(int)y2][(int)b]) ^ flip;
        }
    }
    return @out;
}

static List<List<long>> Critters(long n, long steps, long seed)
{
    List<List<long>> g = Start(n, seed);
    for (long t = 0; t < steps; t++)
    {
        g = Turn(g, t % 2, false);
    }
    for (long t = steps - 1; t >= 0; t--)
    {
        g = Turn(g, t % 2, true);
    }
    return g;
}
```
