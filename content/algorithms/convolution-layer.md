---
name: 畳み込み層
category: 機械学習
subcategory: 最適化基礎
complexity: O(画素の数 × 窓の大きさ²)
summary: 小さな窓 1 つを絵の全体にずらして当て、場所によらず同じ形を見つける。覚える重みは、窓の分だけで済む。
---

## 概要

1980 年、福島邦彦は、目の仕組みをまねて「場所がずれても同じ形を見つける」ネオコグニトロンを作った。1989 年ごろ、ルカンたちがこれを正解との差で学べるようにし、手書きの数字を読む仕組みを実用にした。全部をつなぐより、重みがけた違いに少ない。

## 仕組み

1. 窓を左上に置き、重なった所を掛けて足す
2. 1 つずらして、同じ重みでくり返す
3. 負の値を 0 にする
4. 2 × 2 ごとに最大だけを残して、絵を縮める

## 特性・トレードオフ

- **長所**: 形がどこにあっても、同じ重みで見つかる
- **重みの数**: 6 × 6 → 4 × 4 を全部つなぐと 576、窓なら 9

## 実装例

`convLayer([[0,0,0,1,0,0],[0,0,0,1,0,0],[0,0,0,1,0,0],[0,1,0,0,0,0],[0,1,0,0,0,0],[0,1,0,0,0,0]],[[-1,2,-1],[-1,2,-1],[-1,2,-1]])` の結果は `[[2,6],[6,2]]`(図と同じ入力)。

```python
def conv_layer(img: list[list[int]], win: list[list[int]]) -> list[list[int]]:
    n = len(img) - len(win) + 1
    k = len(win)
    half = n // 2
    map = [[0] * n for _ in range(n)]
    out = [[0] * half for _ in range(half)]
    for y in range(n):
        for x in range(n):
            v = 0
            for i in range(k):
                for j in range(k):
                    v += img[y + i][x + j] * win[i][j]
            map[y][x] = max(0, v)
    for i in range(half):
        for j in range(half):
            y = i * 2
            x = j * 2
            out[i][j] = max(max(map[y][x], map[y][x + 1]), max(map[y + 1][x], map[y + 1][x + 1]))
    return out
```

```typescript
function convLayer(img: number[][], win: number[][]): number[][] {
  const n = img.length - win.length + 1;
  const k = win.length;
  const half = Math.floor(n / 2);
  const map = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const out = Array.from({ length: half }, () => Array<number>(half).fill(0));
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let v = 0;
      for (let i = 0; i < k; i++) {
        for (let j = 0; j < k; j++) {
          v += img[y + i][x + j] * win[i][j];
        }
      }
      map[y][x] = Math.max(0, v);
    }
  }
  for (let i = 0; i < half; i++) {
    for (let j = 0; j < half; j++) {
      const y = i * 2;
      const x = j * 2;
      out[i][j] = Math.max(Math.max(map[y][x], map[y][x + 1]), Math.max(map[y + 1][x], map[y + 1][x + 1]));
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<int>> convLayer(const std::vector<std::vector<int>>& img, const std::vector<std::vector<int>>& win) {
    int n = (int)img.size() - (int)win.size() + 1;
    int k = (int)win.size();
    int half = n / 2;
    std::vector<std::vector<int>> map(n, std::vector<int>(n, 0));
    std::vector<std::vector<int>> out(half, std::vector<int>(half, 0));
    for (int y = 0; y < n; y++) {
        for (int x = 0; x < n; x++) {
            int v = 0;
            for (int i = 0; i < k; i++) {
                for (int j = 0; j < k; j++) {
                    v += img[y + i][x + j] * win[i][j];
                }
            }
            map[y][x] = std::max(0, v);
        }
    }
    for (int i = 0; i < half; i++) {
        for (int j = 0; j < half; j++) {
            int y = i * 2;
            int x = j * 2;
            out[i][j] = std::max(std::max(map[y][x], map[y][x + 1]), std::max(map[y + 1][x], map[y + 1][x + 1]));
        }
    }
    return out;
}
```

```rust
fn conv_layer(img: &[Vec<i32>], win: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let n = img.len() as i32 - win.len() as i32 + 1;
    let k = win.len() as i32;
    let half = n / 2;
    let mut map = vec![vec![0; n as usize]; n as usize];
    let mut out = vec![vec![0; half as usize]; half as usize];
    for y in 0..n {
        for x in 0..n {
            let mut v: i32 = 0;
            for i in 0..k {
                for j in 0..k {
                    v += img[(y + i) as usize][(x + j) as usize] * win[i as usize][j as usize];
                }
            }
            map[y as usize][x as usize] = 0_i32.max(v);
        }
    }
    for i in 0..half {
        for j in 0..half {
            let mut y = i * 2;
            let mut x = j * 2;
            out[i as usize][j as usize] = map[y as usize][x as usize].max(map[y as usize][(x + 1) as usize]).max(map[(y + 1) as usize][x as usize].max(map[(y + 1) as usize][(x + 1) as usize]));
        }
    }
    out
}
```

```csharp
static List<List<int>> ConvLayer(List<List<int>> img, List<List<int>> win)
{
    int n = img.Count - win.Count + 1;
    int k = win.Count;
    int half = n / 2;
    List<List<int>> map = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    List<List<int>> @out = Enumerable.Range(0, half).Select(_ => Enumerable.Repeat(0, half).ToList()).ToList();
    for (int y = 0; y < n; y++)
    {
        for (int x = 0; x < n; x++)
        {
            int v = 0;
            for (int i = 0; i < k; i++)
            {
                for (int j = 0; j < k; j++)
                {
                    v += img[y + i][x + j] * win[i][j];
                }
            }
            map[y][x] = Math.Max(0, v);
        }
    }
    for (int i = 0; i < half; i++)
    {
        for (int j = 0; j < half; j++)
        {
            int y = i * 2;
            int x = j * 2;
            @out[i][j] = Math.Max(Math.Max(map[y][x], map[y][x + 1]), Math.Max(map[y + 1][x], map[y + 1][x + 1]));
        }
    }
    return @out;
}
```
