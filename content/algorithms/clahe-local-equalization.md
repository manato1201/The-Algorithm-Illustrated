---
name: CLAHE(区画ごとに明るさをそろえる)
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(画素数)
summary: 写真を区画に分け、それぞれで明るさの分布を広げる。数の多い明るさは切りそろえて、ざらつきが強まるのを防ぐ。
---

## 概要

写真全体の明るさを 1 回で広げると、明るい窓と暗い部屋が同じ写真にあるとき、どちらかがつぶれる。区画ごとに広げれば両方見えるが、のっぺりした所の小さなざらつきまで大きくなる。1994 年にズイデルフェルトが広めた、数の上限を決めて切る形が、レントゲン写真などで標準になった。

## 仕組み

1. 写真を区画に分ける
2. 区画の明るさの数を数え、上限を超えた分を切って、全部の明るさに配る
3. 数を足し上げて、明るさの置きかえ表を作る
4. 画素を、自分の区画の表で置きかえる

## 特性・トレードオフ

- **本物の仕上げ**: 区画の境目が見えないように、となりの表と混ぜる

## 実装例

`clahe([[1,1,2,1,5,6,6,5],[1,2,2,1,6,6,7,6],[2,1,1,1,5,6,6,6],[1,1,2,3,6,5,6,7],[3,3,4,3,2,2,3,2],[3,4,4,4,2,3,3,2],[4,3,3,3,1,2,2,2],[3,3,4,3,2,2,1,2]],6)` の結果は `[[3,3,6,3,3,6,6,3],[3,6,6,3,6,6,7,6],[6,3,3,3,3,6,6,6],[3,3,6,7,6,3,6,7],[4,4,7,4,4,4,6,4],[4,7,7,7,4,6,6,4],[7,4,4,4,1,4,4,4],[4,4,7,4,4,4,1,4]]`(図と同じ入力)。

```python
def clahe(img: list[list[int]], limit: int) -> list[list[int]]:
    out = [row[:] for row in img]
    for b in range(4):
        r0 = b // 2 * 4
        c0 = b % 2 * 4
        many = [0] * 8
        for r in range(r0, r0 + 4):
            for c in range(c0, c0 + 4):
                many[img[r][c]] += 1
        over = 0
        for v in range(8):
            if many[v] > limit:
                over += many[v] - limit
                many[v] = limit
        # 切った分を、順に 1 つずつ配る
        for k in range(over):
            many[k % 8] += 1
        map = [0] * 8
        all = 0
        for v in range(8):
            all += many[v]
            map[v] = all * 7 // 16
        for r in range(r0, r0 + 4):
            for c in range(c0, c0 + 4):
                out[r][c] = map[img[r][c]]
    return out
```

```typescript
function clahe(img: number[][], limit: number): number[][] {
  const out = img.map((row) => [...row]);
  for (let b = 0; b < 4; b++) {
    const r0 = Math.floor(b / 2) * 4;
    const c0 = b % 2 * 4;
    const many = Array<number>(8).fill(0);
    for (let r = r0; r < r0 + 4; r++) {
      for (let c = c0; c < c0 + 4; c++) {
        many[img[r][c]]++;
      }
    }
    let over = 0;
    for (let v = 0; v < 8; v++) {
      if (many[v] > limit) {
        over += many[v] - limit;
        many[v] = limit;
      }
    }
    // 切った分を、順に 1 つずつ配る
    for (let k = 0; k < over; k++) {
      many[k % 8]++;
    }
    const map = Array<number>(8).fill(0);
    let all = 0;
    for (let v = 0; v < 8; v++) {
      all += many[v];
      map[v] = Math.floor(all * 7 / 16);
    }
    for (let r = r0; r < r0 + 4; r++) {
      for (let c = c0; c < c0 + 4; c++) {
        out[r][c] = map[img[r][c]];
      }
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> clahe(const std::vector<std::vector<int>>& img, int limit) {
    std::vector<std::vector<int>> out = img;
    for (int b = 0; b < 4; b++) {
        int r0 = b / 2 * 4;
        int c0 = b % 2 * 4;
        std::vector<int> many(8, 0);
        for (int r = r0; r < r0 + 4; r++) {
            for (int c = c0; c < c0 + 4; c++) {
                many[img[r][c]]++;
            }
        }
        int over = 0;
        for (int v = 0; v < 8; v++) {
            if (many[v] > limit) {
                over += many[v] - limit;
                many[v] = limit;
            }
        }
        // 切った分を、順に 1 つずつ配る
        for (int k = 0; k < over; k++) {
            many[k % 8]++;
        }
        std::vector<int> map(8, 0);
        int all = 0;
        for (int v = 0; v < 8; v++) {
            all += many[v];
            map[v] = all * 7 / 16;
        }
        for (int r = r0; r < r0 + 4; r++) {
            for (int c = c0; c < c0 + 4; c++) {
                out[r][c] = map[img[r][c]];
            }
        }
    }
    return out;
}
```

```rust
fn clahe(img: &[Vec<i32>], limit: i32) -> Vec<Vec<i32>> {
    let mut out = img.to_vec();
    for b in 0..4 {
        let r0 = b / 2 * 4;
        let c0 = b % 2 * 4;
        let mut many = vec![0; 8];
        for r in r0..r0 + 4 {
            for c in c0..c0 + 4 {
                many[img[r as usize][c as usize] as usize] += 1;
            }
        }
        let mut over: i32 = 0;
        for v in 0..8 {
            if many[v as usize] > limit {
                over += many[v as usize] - limit;
                many[v as usize] = limit;
            }
        }
        // 切った分を、順に 1 つずつ配る
        for k in 0..over {
            many[(k % 8) as usize] += 1;
        }
        let mut map = vec![0; 8];
        let mut all: i32 = 0;
        for v in 0..8 {
            all += many[v as usize];
            map[v as usize] = all * 7 / 16;
        }
        for r in r0..r0 + 4 {
            for c in c0..c0 + 4 {
                out[r as usize][c as usize] = map[img[r as usize][c as usize] as usize];
            }
        }
    }
    out
}
```

```csharp
static List<List<int>> Clahe(List<List<int>> img, int limit)
{
    List<List<int>> @out = img.Select(row => new List<int>(row)).ToList();
    for (int b = 0; b < 4; b++)
    {
        int r0 = b / 2 * 4;
        int c0 = b % 2 * 4;
        List<int> many = Enumerable.Repeat(0, 8).ToList();
        for (int r = r0; r < r0 + 4; r++)
        {
            for (int c = c0; c < c0 + 4; c++)
            {
                many[img[r][c]]++;
            }
        }
        int over = 0;
        for (int v = 0; v < 8; v++)
        {
            if (many[v] > limit)
            {
                over += many[v] - limit;
                many[v] = limit;
            }
        }
        // 切った分を、順に 1 つずつ配る
        for (int k = 0; k < over; k++)
        {
            many[k % 8]++;
        }
        List<int> map = Enumerable.Repeat(0, 8).ToList();
        int all = 0;
        for (int v = 0; v < 8; v++)
        {
            all += many[v];
            map[v] = all * 7 / 16;
        }
        for (int r = r0; r < r0 + 4; r++)
        {
            for (int c = c0; c < c0 + 4; c++)
            {
                @out[r][c] = map[img[r][c]];
            }
        }
    }
    return @out;
}
```
