---
name: スキャンライン塗りつぶし
category: 探索
subcategory: グラフ・経路探索
complexity: O(マスの数)
summary: 横一列をまとめて塗り、上下の列には区間の始まりだけを積む塗りつぶし。
---

## 概要

お絵かきソフトの「バケツ」。1 マスずつ上下左右を調べると、同じマスを何度も見て、積む数も増える。横につながる区間を一気に塗り、上下の行で新しい区間が始まる所だけを積めば、積む数がずっと少なくなる。

## 仕組み

1. 積んだマスから、左右の端まで一気に塗る
2. 塗った区間の上の行を見て、塗れる区間ごとに 1 つだけ積む
3. 下の行も同じようにする
4. 積んだものがなくなるまで続ける

## 特性・トレードオフ

- **計算量**: O(マスの数)。1 マスを見るのは数回まで
- **良い所**: 横に並んだデータを続けて読むので、キャッシュに乗りやすい
- **注意**: 色の近さで広げるときは、もとの色との差で判定する

## 実装例

`scanlineFill(["..#.....",".##..##.",".#..#...","....#.#.","##....#."],0,3)` の結果は `[[1,1,0,1,1,1,1,1],[1,0,0,1,1,0,0,1],[1,0,1,1,0,1,1,1],[1,1,1,1,0,1,0,1],[0,0,1,1,1,1,0,1]]`(図と同じ入力)。

```python
def scanline_fill(g: list[str], start_row: int, start_col: int) -> list[list[int]]:
    rows = len(g)
    cols = len(g[0])
    paint = [[0] * cols for _ in range(rows)]
    stack = [[start_row, start_col]]
    while len(stack) > 0:
        r, c = stack.pop()
        if paint[r][c] == 1:
            continue
        left = c
        right = c
        while left > 0 and g[r][left - 1] == "." and paint[r][left - 1] == 0:
            left -= 1
        while right < cols - 1 and g[r][right + 1] == "." and paint[r][right + 1] == 0:
            right += 1
        for x in range(left, right + 1):
            paint[r][x] = 1
        for y in [r - 1, r + 1]:
            if y < 0 or y >= rows:
                continue
            inside = False
            for x in range(left, right + 1):
                open = g[y][x] == "." and paint[y][x] == 0
                # 区間が始まる所だけを積む
                if open and not inside:
                    stack.append([y, x])
                inside = open
    return paint
```

```typescript
function scanlineFill(g: string[], startRow: number, startCol: number): number[][] {
  const rows = g.length;
  const cols = g[0].length;
  const paint = Array.from({ length: rows }, () => Array<number>(cols).fill(0));
  const stack: number[][] = [[startRow, startCol]];
  while (stack.length > 0) {
    const [r, c] = stack.pop()!;
    if (paint[r][c] === 1) {
      continue;
    }
    let left = c;
    let right = c;
    while (left > 0 && g[r][left - 1] === "." && paint[r][left - 1] === 0) {
      left--;
    }
    while (right < cols - 1 && g[r][right + 1] === "." && paint[r][right + 1] === 0) {
      right++;
    }
    for (let x = left; x <= right; x++) {
      paint[r][x] = 1;
    }
    for (const y of [r - 1, r + 1]) {
      if (y < 0 || y >= rows) {
        continue;
      }
      let inside = false;
      for (let x = left; x <= right; x++) {
        const open = g[y][x] === "." && paint[y][x] === 0;
        // 区間が始まる所だけを積む
        if (open && !inside) {
          stack.push([y, x]);
        }
        inside = open;
      }
    }
  }
  return paint;
}
```

```cpp
#include <string>
#include <vector>

std::vector<std::vector<int>> scanlineFill(const std::vector<std::string>& g, int startRow, int startCol) {
    int rows = (int)g.size();
    int cols = (int)g[0].size();
    std::vector<std::vector<int>> paint(rows, std::vector<int>(cols, 0));
    std::vector<std::vector<int>> stack = {std::vector<int>{startRow, startCol}};
    while ((int)stack.size() > 0) {
        std::vector<int> item = stack.back();
        stack.pop_back();
        int r = item[0], c = item[1];
        if (paint[r][c] == 1) {
            continue;
        }
        int left = c;
        int right = c;
        while (left > 0 && g[r][left - 1] == '.' && paint[r][left - 1] == 0) {
            left--;
        }
        while (right < cols - 1 && g[r][right + 1] == '.' && paint[r][right + 1] == 0) {
            right++;
        }
        for (int x = left; x <= right; x++) {
            paint[r][x] = 1;
        }
        for (int y : std::vector<int>{r - 1, r + 1}) {
            if (y < 0 || y >= rows) {
                continue;
            }
            bool inside = false;
            for (int x = left; x <= right; x++) {
                bool open = g[y][x] == '.' && paint[y][x] == 0;
                // 区間が始まる所だけを積む
                if (open && !inside) {
                    stack.push_back(std::vector<int>{y, x});
                }
                inside = open;
            }
        }
    }
    return paint;
}
```

```rust
fn scanline_fill(g: &[String], start_row: i32, start_col: i32) -> Vec<Vec<i32>> {
    let rows = g.len() as i32;
    let cols = g[0].len() as i32;
    let mut paint = vec![vec![0; cols as usize]; rows as usize];
    let mut stack = vec![vec![start_row, start_col]];
    while stack.len() as i32 > 0 {
        let item = stack.pop().unwrap();
        let (r, c) = (item[0], item[1]);
        if paint[r as usize][c as usize] == 1 {
            continue;
        }
        let mut left = c;
        let mut right = c;
        while left > 0 && g[r as usize].as_bytes()[(left - 1) as usize] as char == '.' && paint[r as usize][(left - 1) as usize] == 0 {
            left -= 1;
        }
        while right < cols - 1 && g[r as usize].as_bytes()[(right + 1) as usize] as char == '.' && paint[r as usize][(right + 1) as usize] == 0 {
            right += 1;
        }
        for x in left..=right {
            paint[r as usize][x as usize] = 1;
        }
        for y in vec![r - 1, r + 1] {
            if y < 0 || y >= rows {
                continue;
            }
            let mut inside = false;
            for x in left..=right {
                let open = g[y as usize].as_bytes()[x as usize] as char == '.' && paint[y as usize][x as usize] == 0;
                // 区間が始まる所だけを積む
                if open && !inside {
                    stack.push(vec![y, x]);
                }
                inside = open;
            }
        }
    }
    paint
}
```

```csharp
static List<List<int>> ScanlineFill(List<string> g, int startRow, int startCol)
{
    int rows = g.Count;
    int cols = g[0].Length;
    List<List<int>> paint = Enumerable.Range(0, rows).Select(_ => Enumerable.Repeat(0, cols).ToList()).ToList();
    var stack = new List<List<int>> { new List<int> { startRow, startCol } };
    while (stack.Count > 0)
    {
        var item = stack[^1];
        stack.RemoveAt(stack.Count - 1);
        int r = item[0], c = item[1];
        if (paint[r][c] == 1)
        {
            continue;
        }
        int left = c;
        int right = c;
        while (left > 0 && g[r][left - 1] == '.' && paint[r][left - 1] == 0)
        {
            left--;
        }
        while (right < cols - 1 && g[r][right + 1] == '.' && paint[r][right + 1] == 0)
        {
            right++;
        }
        for (int x = left; x <= right; x++)
        {
            paint[r][x] = 1;
        }
        foreach (int y in new List<int> { r - 1, r + 1 }) {
            if (y < 0 || y >= rows)
            {
                continue;
            }
            bool inside = false;
            for (int x = left; x <= right; x++)
            {
                bool open = g[y][x] == '.' && paint[y][x] == 0;
                // 区間が始まる所だけを積む
                if (open && !inside)
                {
                    stack.Add(new List<int> { y, x });
                }
                inside = open;
            }
        }
    }
    return paint;
}
```
