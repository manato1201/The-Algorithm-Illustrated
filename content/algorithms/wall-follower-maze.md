---
name: 右手法(壁づたい)
category: 探索
subcategory: グラフ・経路探索
complexity: O(壁の長さ)
summary: 壁に右手をつけたまま進むだけで、迷路の出口に着く方法。
---

## 概要

地図も記憶も要らない迷路の解き方。壁がすべて外側とつながっている迷路なら、壁に沿って歩くことは、1 本の輪をたどるのと同じなので、必ず出口に着く。ロボット掃除機や、初期のマイクロマウスの基本の動き。

## 仕組み

1. 右が空いていれば、右を向いて進む
2. だめなら前、それもだめなら左、最後に後ろを試す
3. 出口に着くまで繰り返す

## 特性・トレードオフ

- **覚えること**: いまの位置と向きだけ
- **だめな場合**: 離れ小島の壁があると、同じ所を回り続ける(プレッジ法で直せる)
- **道の長さ**: 最短とは限らず、行き止まりにも必ず入る

## 実装例

`rightHand(["#########","#S..#...#","###.#.#.#","#...#.#.#","#.###.#.#","#.....#E#","#########"])` の結果は `[[1,1],[1,2],[1,3],[2,3],[3,3],[3,2],[3,1],[4,1],[5,1],[5,2],[5,3],[5,4],[5,5],[4,5],[3,5],[2,5],[1,5],[1,6],[1,7],[2,7],[3,7],[4,7],[5,7]]`(図と同じ入力)。

```python
ROW = [-1, 0, 1, 0]
COL = [0, 1, 0, -1]


def right_hand(m: list[str]) -> list[list[int]]:
    r = 1
    c = 1
    dir = 1
    path = [[r, c]]
    while m[r][c] != "E":
        # 右・前・左・後ろの順に試す
        for turn in [1, 0, 3, 2]:
            d = (dir + turn) % 4
            if m[r + ROW[d]][c + COL[d]] != "#":
                dir = d
                break
        r += ROW[dir]
        c += COL[dir]
        path.append([r, c])
    return path
```

```typescript
const ROW: number[] = [-1, 0, 1, 0];
const COL: number[] = [0, 1, 0, -1];

function rightHand(m: string[]): number[][] {
  let r = 1;
  let c = 1;
  let dir = 1;
  const path: number[][] = [[r, c]];
  while (m[r][c] !== "E") {
    // 右・前・左・後ろの順に試す
    for (const turn of [1, 0, 3, 2]) {
      const d = (dir + turn) % 4;
      if (m[r + ROW[d]][c + COL[d]] !== "#") {
        dir = d;
        break;
      }
    }
    r += ROW[dir];
    c += COL[dir];
    path.push([r, c]);
  }
  return path;
}
```

```cpp
#include <string>
#include <vector>

const std::vector<int> ROW = {-1, 0, 1, 0};
const std::vector<int> COL = {0, 1, 0, -1};

std::vector<std::vector<int>> rightHand(const std::vector<std::string>& m) {
    int r = 1;
    int c = 1;
    int dir = 1;
    std::vector<std::vector<int>> path = {std::vector<int>{r, c}};
    while (m[r][c] != 'E') {
        // 右・前・左・後ろの順に試す
        for (int turn : std::vector<int>{1, 0, 3, 2}) {
            int d = (dir + turn) % 4;
            if (m[r + ROW[d]][c + COL[d]] != '#') {
                dir = d;
                break;
            }
        }
        r += ROW[dir];
        c += COL[dir];
        path.push_back(std::vector<int>{r, c});
    }
    return path;
}
```

```rust
const ROW: &[i32] = &[-1, 0, 1, 0];
const COL: &[i32] = &[0, 1, 0, -1];

fn right_hand(m: &[String]) -> Vec<Vec<i32>> {
    let mut r: i32 = 1;
    let mut c: i32 = 1;
    let mut dir: i32 = 1;
    let mut path = vec![vec![r, c]];
    while m[r as usize].as_bytes()[c as usize] as char != 'E' {
        // 右・前・左・後ろの順に試す
        for turn in vec![1, 0, 3, 2] {
            let d = (dir + turn) % 4;
            if m[(r + ROW[d as usize]) as usize].as_bytes()[(c + COL[d as usize]) as usize] as char != '#' {
                dir = d;
                break;
            }
        }
        r += ROW[dir as usize];
        c += COL[dir as usize];
        path.push(vec![r, c]);
    }
    path
}
```

```csharp
static readonly List<int> ROW = new List<int> { -1, 0, 1, 0 };
static readonly List<int> COL = new List<int> { 0, 1, 0, -1 };

static List<List<int>> RightHand(List<string> m)
{
    int r = 1;
    int c = 1;
    int dir = 1;
    var path = new List<List<int>> { new List<int> { r, c } };
    while (m[r][c] != 'E')
    {
        // 右・前・左・後ろの順に試す
        foreach (int turn in new List<int> { 1, 0, 3, 2 }) {
            int d = (dir + turn) % 4;
            if (m[r + ROW[d]][c + COL[d]] != '#')
            {
                dir = d;
                break;
            }
        }
        r += ROW[dir];
        c += COL[dir];
        path.Add(new List<int> { r, c });
    }
    return path;
}
```
