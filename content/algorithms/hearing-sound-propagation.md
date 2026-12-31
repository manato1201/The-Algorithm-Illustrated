---
name: 音の伝わり方(聞こえる敵)
category: キャラクターAI・空間AI
subcategory: 空間認識・知覚
complexity: O(マスの数)
summary: 音の大きさを壁に沿って広げながら弱め、壁の向こうの敵には回り道の分だけ小さく聞こえるようにする。
---

## 概要

音を「距離だけ」で計算すると、分厚い壁の向こうの足音まで聞こえてしまう。マスを 1 つずつ広げていけば、音は扉や廊下を通って回りこむ。幅優先探索をそのまま使えて、敵は「どちらから聞こえたか」もたどれるので、音のした方へ歩いて調べに来られる。

## 仕組み

1. 音を出したマスに、大きさを置く
2. となりのマスへ、1 マスごとに弱めながら広げる
3. 敵のマスの大きさが、耳の良さを超えていれば気づく

## 特性・トレードオフ

- **計算量**: 音の届くマスだけを調べる
- **応用**: 扉のマスは大きく弱める、床の種類で音量を変える

## 実装例

`hear(["..#....","..#.##.","..#.#..","....#.."],0,[[0,3],[3,6],[2,1]],14)` の結果は `[1,0,1]`(図と同じ入力)。

```python
def hear(rows: list[str], from_: int, enemy: list[list[int]], loud: int) -> list[int]:
    h = len(rows)
    map: list[list[str]] = []
    for r in rows:
        map.append(list(r))
    w = len(map[0])
    vol = [[0] * w for _ in range(h)]
    vol[0][from_] = loud
    edge = [from_]
    for v in range(loud - 1, 0, -1):
        next_: list[int] = []
        for p in edge:
            y = p // w
            x = p % w
            for dy, dx in [[0, 1], [1, 0], [0, -1], [-1, 0]]:
                a = y + dy
                b = x + dx
                if a < 0 or b < 0 or a >= h or b >= w or map[a][b] == "#" or vol[a][b] > 0:
                    continue
                vol[a][b] = v
                next_.append(a * w + b)
        edge = next_
    out: list[int] = []
    for y, x in enemy:
        out.append(1 if vol[y][x] >= 2 else 0)
    return out
```

```typescript
function hear(rows: string[], from: number, enemy: number[][], loud: number): number[] {
  const h = rows.length;
  const map: string[][] = [];
  for (const r of rows) {
    map.push([...r]);
  }
  const w = map[0].length;
  const vol = Array.from({ length: h }, () => Array<number>(w).fill(0));
  vol[0][from] = loud;
  let edge = [from];
  for (let v = loud - 1; v > 0; v--) {
    const next: number[] = [];
    for (const p of edge) {
      const y = Math.floor(p / w);
      const x = p % w;
      for (const [dy, dx] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
        const a = y + dy;
        const b = x + dx;
        if (a < 0 || b < 0 || a >= h || b >= w || map[a][b] === "#" || vol[a][b] > 0) {
          continue;
        }
        vol[a][b] = v;
        next.push(a * w + b);
      }
    }
    edge = next;
  }
  const out: number[] = [];
  for (const [y, x] of enemy) {
    out.push(vol[y][x] >= 2 ? 1 : 0);
  }
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::vector<int> hear(const std::vector<std::string>& rows, int from, const std::vector<std::vector<int>>& enemy, int loud) {
    int h = (int)rows.size();
    std::vector<std::vector<char>> map;
    for (const std::string& r : rows) {
        map.push_back(std::vector<char>(r.begin(), r.end()));
    }
    int w = (int)map[0].size();
    std::vector<std::vector<int>> vol(h, std::vector<int>(w, 0));
    vol[0][from] = loud;
    std::vector<int> edge = {from};
    for (int v = loud - 1; v > 0; v--) {
        std::vector<int> next;
        for (int p : edge) {
            int y = p / w;
            int x = p % w;
            for (const auto& item : std::vector<std::vector<int>>{std::vector<int>{0, 1}, std::vector<int>{1, 0}, std::vector<int>{0, -1}, std::vector<int>{-1, 0}}) {
                int dy = item[0], dx = item[1];
                int a = y + dy;
                int b = x + dx;
                if (a < 0 || b < 0 || a >= h || b >= w || map[a][b] == '#' || vol[a][b] > 0) {
                    continue;
                }
                vol[a][b] = v;
                next.push_back(a * w + b);
            }
        }
        edge = next;
    }
    std::vector<int> out;
    for (const auto& item2 : enemy) {
        int y = item2[0], x = item2[1];
        out.push_back(vol[y][x] >= 2 ? 1 : 0);
    }
    return out;
}
```

```rust
fn hear(rows: &[String], from: i32, enemy: &[Vec<i32>], loud: i32) -> Vec<i32> {
    let h = rows.len() as i32;
    let mut map: Vec<Vec<char>> = vec![];
    for r in rows {
        map.push(r.chars().collect::<Vec<char>>());
    }
    let w = map[0].len() as i32;
    let mut vol = vec![vec![0; w as usize]; h as usize];
    vol[0][from as usize] = loud;
    let mut edge = vec![from];
    for v in (1..=loud - 1).rev() {
        let mut next: Vec<i32> = vec![];
        for &p in &edge {
            let y = p / w;
            let x = p % w;
            for item in vec![vec![0, 1], vec![1, 0], vec![0, -1], vec![-1, 0]] {
                let (dy, dx) = (item[0], item[1]);
                let a = y + dy;
                let b = x + dx;
                if a < 0 || b < 0 || a >= h || b >= w || map[a as usize][b as usize] == '#' || vol[a as usize][b as usize] > 0 {
                    continue;
                }
                vol[a as usize][b as usize] = v;
                next.push(a * w + b);
            }
        }
        edge = next.clone();
    }
    let mut out: Vec<i32> = vec![];
    for item in enemy {
        let (y, x) = (item[0], item[1]);
        out.push(if vol[y as usize][x as usize] >= 2 { 1 } else { 0 });
    }
    out
}
```

```csharp
static List<int> Hear(List<string> rows, int from, List<List<int>> enemy, int loud)
{
    int h = rows.Count;
    var map = new List<List<char>>();
    foreach (string r in rows)
    {
        map.Add(r.ToList());
    }
    int w = map[0].Count;
    List<List<int>> vol = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0, w).ToList()).ToList();
    vol[0][from] = loud;
    var edge = new List<int> { from };
    for (int v = loud - 1; v > 0; v--)
    {
        var next = new List<int>();
        foreach (int p in edge)
        {
            int y = p / w;
            int x = p % w;
            foreach (var item in new List<List<int>> { new List<int> { 0, 1 }, new List<int> { 1, 0 }, new List<int> { 0, -1 }, new List<int> { -1, 0 } }) {
                int dy = item[0], dx = item[1];
                int a = y + dy;
                int b = x + dx;
                if (a < 0 || b < 0 || a >= h || b >= w || map[a][b] == '#' || vol[a][b] > 0)
                {
                    continue;
                }
                vol[a][b] = v;
                next.Add(a * w + b);
            }
        }
        edge = next;
    }
    var @out = new List<int>();
    foreach (var item2 in enemy)
    {
        int y = item2[0], x = item2[1];
        @out.Add(vol[y][x] >= 2 ? 1 : 0);
    }
    return @out;
}
```
