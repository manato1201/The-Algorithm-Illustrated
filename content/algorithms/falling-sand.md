---
name: 落ちる砂
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: "1 歩が O(マスの数)"
summary: 「下が空なら落ちる、だめなら斜め下」という決まりだけで、砂が積もって山になる。
---

## 概要

1998 年ごろ、画面に砂や水を落として遊ぶ小さなゲームが広まった。物の動きの式は何も解いていないのに、砂は山になり、水は平らに広がる。物の種類ごとに短い決まりを足すだけで遊びが増えるので、世界を全部この仕組みで作ったゲームも生まれている。

## 仕組み

1. 下の行から順に、マスを見る
2. 下が空なら 1 マス落ちる
3. ふさがっていれば、空いている斜め下へ落ちる

## 特性・トレードオフ

- **水にするには**: 斜めもだめなら横へ動かす
- **下から見る理由**: 上から見ると、1 歩で何マスも落ちる

## 実装例

`fallingSand(13,11,44)` の結果は `44`(図と同じ入力)。

```python
def falling_sand(w: int, h: int, steps: int) -> int:
    g = [[0] * w for _ in range(h)]
    for x in range(3, 6):
        g[6][x] = 2
    total = 0
    for t in range(steps):
        for y in range(h - 2, -1, -1):
            for x in range(w):
                if g[y][x] != 1:
                    continue
                side = 1 if t % 2 == 0 else -1
                for dx in [0, side, -side]:
                    if x + dx < 0 or x + dx >= w or g[y + 1][x + dx] != 0:
                        continue
                    g[y][x] = 0
                    g[y + 1][x + dx] = 1
                    break
        if g[0][5] == 0:
            g[0][5] = 1
            total += 1
    return total
```

```typescript
function fallingSand(w: number, h: number, steps: number): number {
  const g = Array.from({ length: h }, () => Array<number>(w).fill(0));
  for (let x = 3; x < 6; x++) {
    g[6][x] = 2;
  }
  let total = 0;
  for (let t = 0; t < steps; t++) {
    for (let y = h - 2; y >= 0; y--) {
      for (let x = 0; x < w; x++) {
        if (g[y][x] !== 1) {
          continue;
        }
        const side = t % 2 === 0 ? 1 : -1;
        for (const dx of [0, side, -side]) {
          if (x + dx < 0 || x + dx >= w || g[y + 1][x + dx] !== 0) {
            continue;
          }
          g[y][x] = 0;
          g[y + 1][x + dx] = 1;
          break;
        }
      }
    }
    if (g[0][5] === 0) {
      g[0][5] = 1;
      total++;
    }
  }
  return total;
}
```

```cpp
#include <vector>

int fallingSand(int w, int h, int steps) {
    std::vector<std::vector<int>> g(h, std::vector<int>(w, 0));
    for (int x = 3; x < 6; x++) {
        g[6][x] = 2;
    }
    int total = 0;
    for (int t = 0; t < steps; t++) {
        for (int y = h - 2; y >= 0; y--) {
            for (int x = 0; x < w; x++) {
                if (g[y][x] != 1) {
                    continue;
                }
                int side = t % 2 == 0 ? 1 : -1;
                for (int dx : std::vector<int>{0, side, -side}) {
                    if (x + dx < 0 || x + dx >= w || g[y + 1][x + dx] != 0) {
                        continue;
                    }
                    g[y][x] = 0;
                    g[y + 1][x + dx] = 1;
                    break;
                }
            }
        }
        if (g[0][5] == 0) {
            g[0][5] = 1;
            total++;
        }
    }
    return total;
}
```

```rust
fn falling_sand(w: i32, h: i32, steps: i32) -> i32 {
    let mut g = vec![vec![0; w as usize]; h as usize];
    for x in 3..6 {
        g[6][x as usize] = 2;
    }
    let mut total: i32 = 0;
    for t in 0..steps {
        for y in (0..=h - 2).rev() {
            for x in 0..w {
                if g[y as usize][x as usize] != 1 {
                    continue;
                }
                let side = if t % 2 == 0 { 1 } else { -1 };
                for dx in vec![0, side, -side] {
                    if x + dx < 0 || x + dx >= w || g[(y + 1) as usize][(x + dx) as usize] != 0 {
                        continue;
                    }
                    g[y as usize][x as usize] = 0;
                    g[(y + 1) as usize][(x + dx) as usize] = 1;
                    break;
                }
            }
        }
        if g[0][5] == 0 {
            g[0][5] = 1;
            total += 1;
        }
    }
    total
}
```

```csharp
static int FallingSand(int w, int h, int steps)
{
    List<List<int>> g = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0, w).ToList()).ToList();
    for (int x = 3; x < 6; x++)
    {
        g[6][x] = 2;
    }
    int total = 0;
    for (int t = 0; t < steps; t++)
    {
        for (int y = h - 2; y >= 0; y--)
        {
            for (int x = 0; x < w; x++)
            {
                if (g[y][x] != 1)
                {
                    continue;
                }
                int side = t % 2 == 0 ? 1 : -1;
                foreach (int dx in new List<int> { 0, side, -side }) {
                    if (x + dx < 0 || x + dx >= w || g[y + 1][x + dx] != 0)
                    {
                        continue;
                    }
                    g[y][x] = 0;
                    g[y + 1][x + dx] = 1;
                    break;
                }
            }
        }
        if (g[0][5] == 0)
        {
            g[0][5] = 1;
            total++;
        }
    }
    return total;
}
```
