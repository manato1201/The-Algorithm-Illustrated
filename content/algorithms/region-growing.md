---
name: 領域拡張法
category: コンピュータビジョン
subcategory: セグメンテーション・追跡
complexity: O(画素数)
summary: "1 つの点から始めて、似た明るさのとなりを次々に取り込み、ひとまとまりの物を切り出す。"
---

## 概要

画像の中の 1 つの臓器だけを取り出したいとき、全体に同じしきい値を使うと、別の場所まで選ばれてしまう。種になる点を決め、つながった似た画素だけを広げていけば、その物だけが選べる。お絵かきソフトの「自動選択」も同じ考え。

## 仕組み

1. 種になる画素を決める
2. となりの画素が、いまの領域の平均に近ければ取り込む
3. 取り込める画素がなくなったら終わり

## 特性・トレードオフ

- **計算量**: 画素数に比例
- **弱点**: 境目が 1 か所でもぼやけていると、外へ漏れる

## 実装例

`regionGrow([[2,2,3,2,7,8],[2,7,8,3,7,7],[3,8,9,8,2,8],[2,7,8,8,3,2],[2,3,7,2,2,3],[3,2,2,3,2,2]],[2,2],3)` の結果は `[[2,2],[1,2],[2,3],[3,2],[2,1],[1,1],[3,3],[4,2],[3,1]]`(図と同じ入力)。

```python
def region_grow(img: list[list[int]], seed: list[int], gap: int) -> list[list[int]]:
    h = len(img)
    w = len(img[0])
    seen = [[0] * w for _ in range(h)]
    out = [seed]
    q = [seed]
    seen[seed[0]][seed[1]] = 1
    total = img[seed[0]][seed[1]]
    while len(q) > 0:
        y, x = q.pop(0)
        for a, b in [[y - 1, x], [y, x + 1], [y + 1, x], [y, x - 1]]:
            if a < 0 or a >= h or b < 0 or b >= w or seen[a][b] == 1:
                continue
            if abs(img[a][b] - total / len(out)) > gap:
                continue
            seen[a][b] = 1
            total += img[a][b]
            out.append([a, b])
            q.append([a, b])
    return out
```

```typescript
function regionGrow(img: number[][], seed: number[], gap: number): number[][] {
  const h = img.length;
  const w = img[0].length;
  const seen = Array.from({ length: h }, () => Array<number>(w).fill(0));
  const out: number[][] = [seed];
  const q: number[][] = [seed];
  seen[seed[0]][seed[1]] = 1;
  let total = img[seed[0]][seed[1]];
  while (q.length > 0) {
    const [y, x] = q.shift()!;
    for (const [a, b] of [[y - 1, x], [y, x + 1], [y + 1, x], [y, x - 1]]) {
      if (a < 0 || a >= h || b < 0 || b >= w || seen[a][b] === 1) {
        continue;
      }
      if (Math.abs(img[a][b] - total / out.length) > gap) {
        continue;
      }
      seen[a][b] = 1;
      total += img[a][b];
      out.push([a, b]);
      q.push([a, b]);
    }
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<int>> regionGrow(const std::vector<std::vector<int>>& img, const std::vector<int>& seed, int gap) {
    int h = (int)img.size();
    int w = (int)img[0].size();
    std::vector<std::vector<int>> seen(h, std::vector<int>(w, 0));
    std::vector<std::vector<int>> out = {seed};
    std::vector<std::vector<int>> q = {seed};
    seen[seed[0]][seed[1]] = 1;
    int total = img[seed[0]][seed[1]];
    while ((int)q.size() > 0) {
        std::vector<int> item = q.front();
        q.erase(q.begin());
        int y = item[0], x = item[1];
        for (const auto& item2 : std::vector<std::vector<int>>{std::vector<int>{y - 1, x}, std::vector<int>{y, x + 1}, std::vector<int>{y + 1, x}, std::vector<int>{y, x - 1}}) {
            int a = item2[0], b = item2[1];
            if (a < 0 || a >= h || b < 0 || b >= w || seen[a][b] == 1) {
                continue;
            }
            if (std::abs(img[a][b] - (double)total / (int)out.size()) > gap) {
                continue;
            }
            seen[a][b] = 1;
            total += img[a][b];
            out.push_back(std::vector<int>{a, b});
            q.push_back(std::vector<int>{a, b});
        }
    }
    return out;
}
```

```rust
fn region_grow(img: &[Vec<i32>], seed: &[i32], gap: i32) -> Vec<Vec<i32>> {
    let h = img.len() as i32;
    let w = img[0].len() as i32;
    let mut seen = vec![vec![0; w as usize]; h as usize];
    let mut out = vec![seed.to_vec()];
    let mut q = vec![seed.to_vec()];
    seen[seed[0] as usize][seed[1] as usize] = 1;
    let mut total = img[seed[0] as usize][seed[1] as usize];
    while q.len() as i32 > 0 {
        let item = q.remove(0);
        let (y, x) = (item[0], item[1]);
        for item in vec![vec![y - 1, x], vec![y, x + 1], vec![y + 1, x], vec![y, x - 1]] {
            let (a, b) = (item[0], item[1]);
            if a < 0 || a >= h || b < 0 || b >= w || seen[a as usize][b as usize] == 1 {
                continue;
            }
            if (img[a as usize][b as usize] as f64 - total as f64 / (out.len() as i32) as f64).abs() > gap as f64 {
                continue;
            }
            seen[a as usize][b as usize] = 1;
            total += img[a as usize][b as usize];
            out.push(vec![a, b]);
            q.push(vec![a, b]);
        }
    }
    out
}
```

```csharp
static List<List<int>> RegionGrow(List<List<int>> img, List<int> seed, int gap)
{
    int h = img.Count;
    int w = img[0].Count;
    List<List<int>> seen = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0, w).ToList()).ToList();
    var @out = new List<List<int>> { seed };
    var q = new List<List<int>> { seed };
    seen[seed[0]][seed[1]] = 1;
    int total = img[seed[0]][seed[1]];
    while (q.Count > 0)
    {
        var item = q[0];
        q.RemoveAt(0);
        int y = item[0], x = item[1];
        foreach (var item2 in new List<List<int>> { new List<int> { y - 1, x }, new List<int> { y, x + 1 }, new List<int> { y + 1, x }, new List<int> { y, x - 1 } }) {
            int a = item2[0], b = item2[1];
            if (a < 0 || a >= h || b < 0 || b >= w || seen[a][b] == 1)
            {
                continue;
            }
            if (Math.Abs(img[a][b] - (double)total / @out.Count) > gap)
            {
                continue;
            }
            seen[a][b] = 1;
            total += img[a][b];
            @out.Add(new List<int> { a, b });
            q.Add(new List<int> { a, b });
        }
    }
    return @out;
}
```
