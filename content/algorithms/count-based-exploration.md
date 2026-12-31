---
name: 好奇心のおまけ(訪れた回数)
category: 強化学習
subcategory: モデルベース・探索
complexity: "1 歩が O(1)"
summary: 訪れた回数の少ない場所ほど大きなおまけの得を与え、得のない広い場所でも、すみずみまで探させる。
---

## 概要

ゴールまで何も得がない迷路では、でたらめに歩くと同じ所をうろうろするだけ。新しい場所に行くこと自体を得にすれば、自然に遠くへ進む。2016 年、この考えを画面の「珍しさ」に広げた方法が、それまで全く進めなかった有名なゲームの部屋を、次々に開けて話題になった。

## 仕組み

1. 場所ごとに、訪れた回数を数える
2. おまけ = 1 ÷ √回数 を、得に足す
3. おまけの見こみがいちばん大きいとなりへ進む

## 特性・トレードオフ

- **効果**: くじで歩くより、ずっと早く全体を訪れる
- **広い場所では**: 似た場所をまとめて数える

## 実装例

`explore(7,40)` の結果は `[41,18]`(図と同じ入力)。

```python
def explore(n: int, steps: int) -> list[int]:
    out: list[int] = []
    for curious in [True, False]:
        seen = [[0] * n for _ in range(n)]
        y = 3
        x = 3
        kinds = 1
        s = 5
        seen[y][x] = 1
        for t in range(1, steps + 1):
            by = y
            bx = x
            low = 10**9
            s = s * 16807 % 2147483647
            turn = s // 512 % 4
            for dy, dx in [[0, 1], [1, 0], [0, -1], [-1, 0]]:
                a = y + dy
                b = x + dx
                turn -= 1
                if a < 0 or b < 0 or a >= n or b >= n:
                    continue
                v = seen[a][b] if curious else 0 if turn == -1 else 1
                if v < low:
                    low = v
                    by = a
                    bx = b
            y = by
            x = bx
            if seen[y][x] == 0:
                kinds += 1
            seen[y][x] += 1
        out.append(kinds)
    return out
```

```typescript
function explore(n: number, steps: number): number[] {
  const out: number[] = [];
  for (const curious of [true, false]) {
    const seen = Array.from({ length: n }, () => Array<number>(n).fill(0));
    let y = 3;
    let x = 3;
    let kinds = 1;
    let s = 5;
    seen[y][x] = 1;
    for (let t = 1; t <= steps; t++) {
      let by = y;
      let bx = x;
      let low = 1e9;
      s = (s * 16807) % 2147483647;
      let turn = Math.floor(s / 512) % 4;
      for (const [dy, dx] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
        const a = y + dy;
        const b = x + dx;
        turn--;
        if (a < 0 || b < 0 || a >= n || b >= n) {
          continue;
        }
        const v = curious ? seen[a][b] : turn === -1 ? 0 : 1;
        if (v < low) {
          low = v;
          by = a;
          bx = b;
        }
      }
      y = by;
      x = bx;
      if (seen[y][x] === 0) {
        kinds++;
      }
      seen[y][x]++;
    }
    out.push(kinds);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<long long> explore(long long n, long long steps) {
    std::vector<long long> out;
    for (bool curious : std::vector<bool>{true, false}) {
        std::vector<std::vector<long long>> seen(n, std::vector<long long>(n, 0));
        long long y = 3;
        long long x = 3;
        long long kinds = 1;
        long long s = 5;
        seen[y][x] = 1;
        for (long long t = 1; t <= steps; t++) {
            long long by = y;
            long long bx = x;
            long long low = 1000000000;
            s = s * 16807 % 2147483647;
            long long turn = s / 512 % 4;
            for (const auto& item : std::vector<std::vector<long long>>{std::vector<long long>{0, 1}, std::vector<long long>{1, 0}, std::vector<long long>{0, -1}, std::vector<long long>{-1, 0}}) {
                long long dy = item[0], dx = item[1];
                long long a = y + dy;
                long long b = x + dx;
                turn--;
                if (a < 0 || b < 0 || a >= n || b >= n) {
                    continue;
                }
                long long v = curious ? seen[a][b] : turn == -1 ? 0 : 1;
                if (v < low) {
                    low = v;
                    by = a;
                    bx = b;
                }
            }
            y = by;
            x = bx;
            if (seen[y][x] == 0) {
                kinds++;
            }
            seen[y][x]++;
        }
        out.push_back(kinds);
    }
    return out;
}
```

```rust
fn explore(n: i64, steps: i64) -> Vec<i64> {
    let mut out: Vec<i64> = vec![];
    for curious in vec![true, false] {
        let mut seen = vec![vec![0; n as usize]; n as usize];
        let mut y: i64 = 3;
        let mut x: i64 = 3;
        let mut kinds: i64 = 1;
        let mut s: i64 = 5;
        seen[y as usize][x as usize] = 1;
        for t in 1..=steps {
            let mut by = y;
            let mut bx = x;
            let mut low = 1_000_000_000;
            s = s * 16807 % 2147483647;
            let mut turn = s / 512 % 4;
            for item in vec![vec![0, 1], vec![1, 0], vec![0, -1], vec![-1, 0]] {
                let (dy, dx) = (item[0], item[1]);
                let a = y + dy;
                let b = x + dx;
                turn -= 1;
                if a < 0 || b < 0 || a >= n || b >= n {
                    continue;
                }
                let v = if curious { seen[a as usize][b as usize] } else { if turn == -1 { 0 } else { 1 } };
                if v < low {
                    low = v;
                    by = a;
                    bx = b;
                }
            }
            y = by;
            x = bx;
            if seen[y as usize][x as usize] == 0 {
                kinds += 1;
            }
            seen[y as usize][x as usize] += 1;
        }
        out.push(kinds);
    }
    out
}
```

```csharp
static List<long> Explore(long n, long steps)
{
    var @out = new List<long>();
    foreach (bool curious in new List<bool> { true, false }) {
        List<List<long>> seen = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat((long)0, (int)n).ToList()).ToList();
        long y = 3;
        long x = 3;
        long kinds = 1;
        long s = 5;
        seen[(int)y][(int)x] = 1;
        for (long t = 1; t <= steps; t++)
        {
            long by = y;
            long bx = x;
            long low = 1_000_000_000;
            s = s * 16807 % 2147483647;
            long turn = s / 512 % 4;
            foreach (var item in new List<List<long>> { new List<long> { 0, 1 }, new List<long> { 1, 0 }, new List<long> { 0, -1 }, new List<long> { -1, 0 } }) {
                long dy = item[0], dx = item[1];
                long a = y + dy;
                long b = x + dx;
                turn--;
                if (a < 0 || b < 0 || a >= n || b >= n)
                {
                    continue;
                }
                long v = curious ? seen[(int)a][(int)b] : turn == -1 ? 0 : 1;
                if (v < low)
                {
                    low = v;
                    by = a;
                    bx = b;
                }
            }
            y = by;
            x = bx;
            if (seen[(int)y][(int)x] == 0)
            {
                kinds++;
            }
            seen[(int)y][(int)x]++;
        }
        @out.Add(kinds);
    }
    return @out;
}
```
