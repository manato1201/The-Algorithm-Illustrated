---
name: クロージング(穴埋め)
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(画素数 × 型の大きさ)
summary: 膨らませてから縮め、大きさを変えずに小さな穴やすき間だけを埋める。
---

## 概要

文字を読み取った画像では、かすれて線が切れたり、中に小さな穴があいたりする。膨らませれば穴はふさがるが、線も太ってしまう。同じ分だけ縮めれば太さは元に戻り、ふさがった穴は開かないまま残る。

## 仕組み

1. 白を膨らませて、穴とすき間をふさぐ
2. 同じ型で縮めて、太さを元に戻す
3. 逆の順に行うと、小さなごみを消す「オープニング」になる

## 特性・トレードオフ

- **性質**: 2 回続けても、1 回目と変わらない
- **使いどころ**: 文字認識の前の掃除、地図の道路の抽出

## 実装例

`closing([[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,1,1,0,1,1,0,0],[0,0,1,1,0,1,1,0,0],[0,0,1,1,1,1,1,0,0],[0,0,1,0,1,1,1,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0…)` の結果は `[[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,1,1,1,1,1,0,0],[0,0,1,1,1,1,1,0,0],[0,0,1,1,1,1,1,0,0],[0,0,1,1,1,1,1,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,…`(図と同じ入力)。

```python
def sweep(img: list[list[int]], want: int) -> list[list[int]]:
    # 3×3 の中に want が 1 つでもあれば want にする
    h = len(img)
    w = len(img[0])
    out = [row[:] for row in img]
    for y in range(h):
        for x in range(w):
            for k in range(9):
                v = y - 1 + k // 3
                u = x - 1 + k % 3
                if v >= 0 and v < h and u >= 0 and u < w and img[v][u] == want:
                    out[y][x] = want
    return out


def closing(img: list[list[int]]) -> list[list[int]]:
    big = sweep(img, 1)
    out = sweep(big, 0)
    return out
```

```typescript
function sweep(img: number[][], want: number): number[][] {
  // 3×3 の中に want が 1 つでもあれば want にする
  const h = img.length;
  const w = img[0].length;
  const out = img.map((row) => [...row]);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      for (let k = 0; k < 9; k++) {
        const v = y - 1 + Math.floor(k / 3);
        const u = x - 1 + k % 3;
        if (v >= 0 && v < h && u >= 0 && u < w && img[v][u] === want) {
          out[y][x] = want;
        }
      }
    }
  }
  return out;
}

function closing(img: number[][]): number[][] {
  const big = sweep(img, 1);
  const out = sweep(big, 0);
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> sweep(const std::vector<std::vector<int>>& img, int want) {
    // 3×3 の中に want が 1 つでもあれば want にする
    int h = (int)img.size();
    int w = (int)img[0].size();
    std::vector<std::vector<int>> out = img;
    for (int y = 0; y < h; y++) {
        for (int x = 0; x < w; x++) {
            for (int k = 0; k < 9; k++) {
                int v = y - 1 + k / 3;
                int u = x - 1 + k % 3;
                if (v >= 0 && v < h && u >= 0 && u < w && img[v][u] == want) {
                    out[y][x] = want;
                }
            }
        }
    }
    return out;
}

std::vector<std::vector<int>> closing(const std::vector<std::vector<int>>& img) {
    std::vector<std::vector<int>> big = sweep(img, 1);
    std::vector<std::vector<int>> out = sweep(big, 0);
    return out;
}
```

```rust
fn sweep(img: &[Vec<i32>], want: i32) -> Vec<Vec<i32>> {
    // 3×3 の中に want が 1 つでもあれば want にする
    let h = img.len() as i32;
    let w = img[0].len() as i32;
    let mut out = img.to_vec();
    for y in 0..h {
        for x in 0..w {
            for k in 0..9 {
                let v = y - 1 + k / 3;
                let u = x - 1 + k % 3;
                if v >= 0 && v < h && u >= 0 && u < w && img[v as usize][u as usize] == want {
                    out[y as usize][x as usize] = want;
                }
            }
        }
    }
    out
}

fn closing(img: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let big = sweep(img, 1);
    let out = sweep(&big, 0);
    out
}
```

```csharp
static List<List<int>> Sweep(List<List<int>> img, int want)
{
    // 3×3 の中に want が 1 つでもあれば want にする
    int h = img.Count;
    int w = img[0].Count;
    List<List<int>> @out = img.Select(row => new List<int>(row)).ToList();
    for (int y = 0; y < h; y++)
    {
        for (int x = 0; x < w; x++)
        {
            for (int k = 0; k < 9; k++)
            {
                int v = y - 1 + k / 3;
                int u = x - 1 + k % 3;
                if (v >= 0 && v < h && u >= 0 && u < w && img[v][u] == want)
                {
                    @out[y][x] = want;
                }
            }
        }
    }
    return @out;
}

static List<List<int>> Closing(List<List<int>> img)
{
    List<List<int>> big = Sweep(img, 1);
    List<List<int>> @out = Sweep(big, 0);
    return @out;
}
```
