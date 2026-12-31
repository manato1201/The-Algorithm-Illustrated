---
name: ローカルバイナリパターン(LBP)
category: コンピュータビジョン
subcategory: エッジ・特徴検出
complexity: O(画素数)
summary: まわりの 8 画素が自分より明るいかを 0 と 1 で並べ、模様を 1 つの数で表す。
---

## 概要

布や草の手ざわりのような模様は、照明の明るさが変わると値が全部変わってしまう。「自分より明るいか」だけを見れば、全体が明るくなっても結果は同じになる。1996 年にオヤラたちが示し、顔の見分けにも広く使われた。

## 仕組み

1. まわりの 8 画素を、左上から時計回りに見る
2. 自分以上なら 1、暗ければ 0 とし、8 桁の 2 進数にする
3. 画像の中で、どの数がいくつあるかを数えて特徴にする

## 特性・トレードオフ

- **長所**: 明るさの変化に強く、計算が軽い
- **使いどころ**: 模様の分類、顔の認識

## 実装例

`lbp([[6,5,2,7,1],[7,6,1,3,8],[9,3,7,4,2],[2,8,5,6,4],[1,4,9,3,7]])` の結果は `[[139,255,86],[221,2,47],[136,85,138]]`(図と同じ入力)。

```python
def lbp(img: list[list[int]]) -> list[list[int]]:
    dy = [-1, -1, -1, 0, 1, 1, 1, 0]
    dx = [-1, 0, 1, 1, 1, 0, -1, -1]
    n = len(img)
    out = [[0] * (n - 2) for _ in range(n - 2)]
    for y in range(1, n - 1):
        for x in range(1, n - 1):
            code = 0
            for k in range(8):
                bit = 1 if img[y + dy[k]][x + dx[k]] >= img[y][x] else 0
                code = code * 2 + bit
            out[y - 1][x - 1] = code
    return out
```

```typescript
function lbp(img: number[][]): number[][] {
  const dy = [-1, -1, -1, 0, 1, 1, 1, 0];
  const dx = [-1, 0, 1, 1, 1, 0, -1, -1];
  const n = img.length;
  const out = Array.from({ length: n - 2 }, () => Array<number>(n - 2).fill(0));
  for (let y = 1; y < n - 1; y++) {
    for (let x = 1; x < n - 1; x++) {
      let code = 0;
      for (let k = 0; k < 8; k++) {
        const bit = img[y + dy[k]][x + dx[k]] >= img[y][x] ? 1 : 0;
        code = code * 2 + bit;
      }
      out[y - 1][x - 1] = code;
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> lbp(const std::vector<std::vector<int>>& img) {
    std::vector<int> dy = {-1, -1, -1, 0, 1, 1, 1, 0};
    std::vector<int> dx = {-1, 0, 1, 1, 1, 0, -1, -1};
    int n = (int)img.size();
    std::vector<std::vector<int>> out(n - 2, std::vector<int>(n - 2, 0));
    for (int y = 1; y < n - 1; y++) {
        for (int x = 1; x < n - 1; x++) {
            int code = 0;
            for (int k = 0; k < 8; k++) {
                int bit = img[y + dy[k]][x + dx[k]] >= img[y][x] ? 1 : 0;
                code = code * 2 + bit;
            }
            out[y - 1][x - 1] = code;
        }
    }
    return out;
}
```

```rust
fn lbp(img: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let dy = vec![-1, -1, -1, 0, 1, 1, 1, 0];
    let dx = vec![-1, 0, 1, 1, 1, 0, -1, -1];
    let n = img.len() as i32;
    let mut out = vec![vec![0; (n - 2) as usize]; (n - 2) as usize];
    for y in 1..n - 1 {
        for x in 1..n - 1 {
            let mut code: i32 = 0;
            for k in 0..8 {
                let bit = if img[(y + dy[k as usize]) as usize][(x + dx[k as usize]) as usize] >= img[y as usize][x as usize] { 1 } else { 0 };
                code = code * 2 + bit;
            }
            out[(y - 1) as usize][(x - 1) as usize] = code;
        }
    }
    out
}
```

```csharp
static List<List<int>> Lbp(List<List<int>> img)
{
    var dy = new List<int> { -1, -1, -1, 0, 1, 1, 1, 0 };
    var dx = new List<int> { -1, 0, 1, 1, 1, 0, -1, -1 };
    int n = img.Count;
    List<List<int>> @out = Enumerable.Range(0, n - 2).Select(_ => Enumerable.Repeat(0, n - 2).ToList()).ToList();
    for (int y = 1; y < n - 1; y++)
    {
        for (int x = 1; x < n - 1; x++)
        {
            int code = 0;
            for (int k = 0; k < 8; k++)
            {
                int bit = img[y + dy[k]][x + dx[k]] >= img[y][x] ? 1 : 0;
                code = code * 2 + bit;
            }
            @out[y - 1][x - 1] = code;
        }
    }
    return @out;
}
```
