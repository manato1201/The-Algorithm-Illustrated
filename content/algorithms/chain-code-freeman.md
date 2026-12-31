---
name: フリーマンのチェインコード
category: コンピュータビジョン
subcategory: エッジ・特徴検出
complexity: O(輪郭の長さ)
summary: 輪郭を 1 周しながら進んだ向きの番号を並べ、形を短い数字の列で表す。
---

## 概要

1961 年、フリーマンは線や輪郭を短く記録する方法を考えた。座標を全部覚えるかわりに、となりへ進む向きは 8 通りしかないので、3 ビットの番号で書ける。並びの差を取れば、回転しても変わらない形の特徴にもなる。

## 仕組み

1. 輪郭の左上の点から始める
2. まわりを順に見て、次の輪郭の点への向きを番号で書く
3. 始めの点に戻ったら終わり

## 特性・トレードオフ

- **計算量**: 輪郭の長さに比例
- **使いどころ**: 図形の見分け、手書き文字の認識

## 実装例

`chainCode([[0,0,0,0,0,0,0],[0,0,1,1,1,0,0],[0,1,1,1,1,1,0],[0,1,1,1,1,1,0],[0,0,1,1,1,0,0],[0,0,0,1,0,0,0],[0,0,0,0,0,0,0]])` の結果は `[0,0,1,2,3,3,5,5,6,7]`(図と同じ入力)。

```python
def chain_code(img: list[list[int]]) -> list[int]:
    dy = [0, 1, 1, 1, 0, -1, -1, -1]
    dx = [1, 1, 0, -1, -1, -1, 0, 1]
    sy = 0
    sx = 0
    while img[sy][sx] == 0:
        sx += 1
        if sx == len(img[0]):
            sx = 0
            sy += 1
    out: list[int] = []
    y = sy
    x = sx
    dir = 0
    while True:
        # 来た向きの左後ろから、時計回りに探す
        k = (dir + 5) % 8
        while img[y + dy[k]][x + dx[k]] == 0:
            k = (k + 1) % 8
        y += dy[k]
        x += dx[k]
        dir = k
        out.append(k)
        if y == sy and x == sx:
            break
    return out
```

```typescript
function chainCode(img: number[][]): number[] {
  const dy = [0, 1, 1, 1, 0, -1, -1, -1];
  const dx = [1, 1, 0, -1, -1, -1, 0, 1];
  let sy = 0;
  let sx = 0;
  while (img[sy][sx] === 0) {
    sx++;
    if (sx === img[0].length) {
      sx = 0;
      sy++;
    }
  }
  const out: number[] = [];
  let y = sy;
  let x = sx;
  let dir = 0;
  while (true) {
    // 来た向きの左後ろから、時計回りに探す
    let k = (dir + 5) % 8;
    while (img[y + dy[k]][x + dx[k]] === 0) {
      k = (k + 1) % 8;
    }
    y += dy[k];
    x += dx[k];
    dir = k;
    out.push(k);
    if (y === sy && x === sx) {
      break;
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> chainCode(const std::vector<std::vector<int>>& img) {
    std::vector<int> dy = {0, 1, 1, 1, 0, -1, -1, -1};
    std::vector<int> dx = {1, 1, 0, -1, -1, -1, 0, 1};
    int sy = 0;
    int sx = 0;
    while (img[sy][sx] == 0) {
        sx++;
        if (sx == (int)img[0].size()) {
            sx = 0;
            sy++;
        }
    }
    std::vector<int> out;
    int y = sy;
    int x = sx;
    int dir = 0;
    while (true) {
        // 来た向きの左後ろから、時計回りに探す
        int k = (dir + 5) % 8;
        while (img[y + dy[k]][x + dx[k]] == 0) {
            k = (k + 1) % 8;
        }
        y += dy[k];
        x += dx[k];
        dir = k;
        out.push_back(k);
        if (y == sy && x == sx) {
            break;
        }
    }
    return out;
}
```

```rust
fn chain_code(img: &[Vec<i32>]) -> Vec<i32> {
    let dy = vec![0, 1, 1, 1, 0, -1, -1, -1];
    let dx = vec![1, 1, 0, -1, -1, -1, 0, 1];
    let mut sy: i32 = 0;
    let mut sx: i32 = 0;
    while img[sy as usize][sx as usize] == 0 {
        sx += 1;
        if sx == img[0].len() as i32 {
            sx = 0;
            sy += 1;
        }
    }
    let mut out: Vec<i32> = vec![];
    let mut y = sy;
    let mut x = sx;
    let mut dir: i32 = 0;
    loop {
        // 来た向きの左後ろから、時計回りに探す
        let mut k = (dir + 5) % 8;
        while img[(y + dy[k as usize]) as usize][(x + dx[k as usize]) as usize] == 0 {
            k = (k + 1) % 8;
        }
        y += dy[k as usize];
        x += dx[k as usize];
        dir = k;
        out.push(k);
        if y == sy && x == sx {
            break;
        }
    }
    out
}
```

```csharp
static List<int> ChainCode(List<List<int>> img)
{
    var dy = new List<int> { 0, 1, 1, 1, 0, -1, -1, -1 };
    var dx = new List<int> { 1, 1, 0, -1, -1, -1, 0, 1 };
    int sy = 0;
    int sx = 0;
    while (img[sy][sx] == 0)
    {
        sx++;
        if (sx == img[0].Count)
        {
            sx = 0;
            sy++;
        }
    }
    var @out = new List<int>();
    int y = sy;
    int x = sx;
    int dir = 0;
    while (true)
    {
        // 来た向きの左後ろから、時計回りに探す
        int k = (dir + 5) % 8;
        while (img[y + dy[k]][x + dx[k]] == 0)
        {
            k = (k + 1) % 8;
        }
        y += dy[k];
        x += dx[k];
        dir = k;
        @out.Add(k);
        if (y == sy && x == sx)
        {
            break;
        }
    }
    return @out;
}
```
