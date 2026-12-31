---
name: 細線化(Zhang-Suen 法)
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(回数 × 画素数)
summary: 太い線を、つながりを切らずに外側から削り、太さ 1 の骨組みにする。
---

## 概要

手書きの文字は、ペンの太さで見た目が変わる。太さをなくして骨組みだけにすれば、形を比べやすい。むやみに削ると線が切れるので、1984 年にチャンとスエンは、まわり 8 画素を見て「消しても切れない」ときだけ消す条件を決めた。

## 仕組み

1. 白い画素のまわりが、2〜6 個の白で、白黒の切り替わりが 1 回だけかを調べる
2. 右下のふちと左上のふちを、交互に消していく
3. 消える画素がなくなるまでくり返す

## 特性・トレードオフ

- **条件の意味**: 端を短くせず、つながりも切らない
- **使いどころ**: 文字認識、指紋、道路の地図作り

## 実装例

`thinning([[0,0,0,0,0,0,0,0,0,0],[0,1,1,1,0,0,0,0,0,0],[0,1,1,1,0,0,0,0,0,0],[0,1,1,1,0,0,0,0,0,0],[0,1,1,1,1,1,1,1,1,0],[0,1,1,1,1,1,1,1,1,0],[0,1,1,1,1,1,1,1…)` の結果は `[[0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,0,1,0,0,0,0,0,0,0],[0,0,1,0,0,0,0,0,0,0],[0,0,1,0,0,0,0,0,0,0],[0,0,1,1,1,1,1,0,0,0],[0,0,0,0,0,0,0,0,…`(図と同じ入力)。

```python
def thinning(img: list[list[int]]) -> list[list[int]]:
    h = len(img)
    w = len(img[0])
    a = [row[:] for row in img]
    dy = [-1, -1, 0, 1, 1, 1, 0, -1]
    dx = [0, 1, 1, 1, 0, -1, -1, -1]
    step = 0
    quiet = 0
    while quiet < 2:
        gone: list[list[int]] = []
        for y in range(1, h - 1):
            for x in range(1, w - 1):
                if a[y][x] == 0:
                    continue
                count = 0
                turn = 0
                p: list[int] = []
                for k in range(8):
                    p.append(a[y + dy[k]][x + dx[k]])
                for k in range(8):
                    count += p[k]
                    if p[k] == 0 and p[(k + 1) % 8] == 1:
                        turn += 1
                u = p[0] * p[2] * p[4] if step % 2 == 0 else p[0] * p[2] * p[6]
                v = p[2] * p[4] * p[6] if step % 2 == 0 else p[0] * p[4] * p[6]
                if count >= 2 and count <= 6 and turn == 1 and u == 0 and v == 0:
                    gone.append([y, x])
        for p in gone:
            a[p[0]][p[1]] = 0
        quiet = quiet + 1 if len(gone) == 0 else 0
        step += 1
    return a
```

```typescript
function thinning(img: number[][]): number[][] {
  const h = img.length;
  const w = img[0].length;
  const a = img.map((row) => [...row]);
  const dy = [-1, -1, 0, 1, 1, 1, 0, -1];
  const dx = [0, 1, 1, 1, 0, -1, -1, -1];
  let step = 0;
  let quiet = 0;
  while (quiet < 2) {
    const gone: number[][] = [];
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        if (a[y][x] === 0) {
          continue;
        }
        let count = 0;
        let turn = 0;
        const p: number[] = [];
        for (let k = 0; k < 8; k++) {
          p.push(a[y + dy[k]][x + dx[k]]);
        }
        for (let k = 0; k < 8; k++) {
          count += p[k];
          if (p[k] === 0 && p[(k + 1) % 8] === 1) {
            turn++;
          }
        }
        const u = step % 2 === 0 ? p[0] * p[2] * p[4] : p[0] * p[2] * p[6];
        const v = step % 2 === 0 ? p[2] * p[4] * p[6] : p[0] * p[4] * p[6];
        if (count >= 2 && count <= 6 && turn === 1 && u === 0 && v === 0) {
          gone.push([y, x]);
        }
      }
    }
    for (const p of gone) {
      a[p[0]][p[1]] = 0;
    }
    quiet = gone.length === 0 ? quiet + 1 : 0;
    step++;
  }
  return a;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> thinning(const std::vector<std::vector<int>>& img) {
    int h = (int)img.size();
    int w = (int)img[0].size();
    std::vector<std::vector<int>> a = img;
    std::vector<int> dy = {-1, -1, 0, 1, 1, 1, 0, -1};
    std::vector<int> dx = {0, 1, 1, 1, 0, -1, -1, -1};
    int step = 0;
    int quiet = 0;
    while (quiet < 2) {
        std::vector<std::vector<int>> gone;
        for (int y = 1; y < h - 1; y++) {
            for (int x = 1; x < w - 1; x++) {
                if (a[y][x] == 0) {
                    continue;
                }
                int count = 0;
                int turn = 0;
                std::vector<int> p;
                for (int k = 0; k < 8; k++) {
                    p.push_back(a[y + dy[k]][x + dx[k]]);
                }
                for (int k = 0; k < 8; k++) {
                    count += p[k];
                    if (p[k] == 0 && p[(k + 1) % 8] == 1) {
                        turn++;
                    }
                }
                int u = step % 2 == 0 ? p[0] * p[2] * p[4] : p[0] * p[2] * p[6];
                int v = step % 2 == 0 ? p[2] * p[4] * p[6] : p[0] * p[4] * p[6];
                if (count >= 2 && count <= 6 && turn == 1 && u == 0 && v == 0) {
                    gone.push_back(std::vector<int>{y, x});
                }
            }
        }
        for (const std::vector<int>& p : gone) {
            a[p[0]][p[1]] = 0;
        }
        quiet = (int)gone.size() == 0 ? quiet + 1 : 0;
        step++;
    }
    return a;
}
```

```rust
fn thinning(img: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let h = img.len() as i32;
    let w = img[0].len() as i32;
    let mut a = img.to_vec();
    let dy = vec![-1, -1, 0, 1, 1, 1, 0, -1];
    let dx = vec![0, 1, 1, 1, 0, -1, -1, -1];
    let mut step: i32 = 0;
    let mut quiet: i32 = 0;
    while quiet < 2 {
        let mut gone: Vec<Vec<i32>> = vec![];
        for y in 1..h - 1 {
            for x in 1..w - 1 {
                if a[y as usize][x as usize] == 0 {
                    continue;
                }
                let mut count: i32 = 0;
                let mut turn: i32 = 0;
                let mut p: Vec<i32> = vec![];
                for k in 0..8 {
                    p.push(a[(y + dy[k as usize]) as usize][(x + dx[k as usize]) as usize]);
                }
                for k in 0..8 {
                    count += p[k as usize];
                    if p[k as usize] == 0 && p[((k + 1) % 8) as usize] == 1 {
                        turn += 1;
                    }
                }
                let u = if step % 2 == 0 { p[0] * p[2] * p[4] } else { p[0] * p[2] * p[6] };
                let v = if step % 2 == 0 { p[2] * p[4] * p[6] } else { p[0] * p[4] * p[6] };
                if count >= 2 && count <= 6 && turn == 1 && u == 0 && v == 0 {
                    gone.push(vec![y, x]);
                }
            }
        }
        for p in &gone {
            a[p[0] as usize][p[1] as usize] = 0;
        }
        quiet = if gone.len() as i32 == 0 { quiet + 1 } else { 0 };
        step += 1;
    }
    a
}
```

```csharp
static List<List<int>> Thinning(List<List<int>> img)
{
    int h = img.Count;
    int w = img[0].Count;
    List<List<int>> a = img.Select(row => new List<int>(row)).ToList();
    var dy = new List<int> { -1, -1, 0, 1, 1, 1, 0, -1 };
    var dx = new List<int> { 0, 1, 1, 1, 0, -1, -1, -1 };
    int step = 0;
    int quiet = 0;
    while (quiet < 2)
    {
        var gone = new List<List<int>>();
        for (int y = 1; y < h - 1; y++)
        {
            for (int x = 1; x < w - 1; x++)
            {
                if (a[y][x] == 0)
                {
                    continue;
                }
                int count = 0;
                int turn = 0;
                var p = new List<int>();
                for (int k = 0; k < 8; k++)
                {
                    p.Add(a[y + dy[k]][x + dx[k]]);
                }
                for (int k = 0; k < 8; k++)
                {
                    count += p[k];
                    if (p[k] == 0 && p[(k + 1) % 8] == 1)
                    {
                        turn++;
                    }
                }
                int u = step % 2 == 0 ? p[0] * p[2] * p[4] : p[0] * p[2] * p[6];
                int v = step % 2 == 0 ? p[2] * p[4] * p[6] : p[0] * p[4] * p[6];
                if (count >= 2 && count <= 6 && turn == 1 && u == 0 && v == 0)
                {
                    gone.Add(new List<int> { y, x });
                }
            }
        }
        foreach (List<int> p in gone)
        {
            a[p[0]][p[1]] = 0;
        }
        quiet = gone.Count == 0 ? quiet + 1 : 0;
        step++;
    }
    return a;
}
```
