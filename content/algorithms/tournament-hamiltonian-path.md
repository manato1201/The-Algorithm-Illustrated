---
name: 総当たり戦の一列並べ
category: グラフ
subcategory: 連結性・順序
complexity: O(n²)
summary: 全員が 1 回ずつ戦った結果から、「前の人が次の人に勝っている」列を必ず作る。
---

## 概要

じゃんけんのように A が B に、B が C に、C が A に勝つこともある。それでも「隣どうしは前の人が勝ち」という並び方は必ず 1 つはある(レーデイの定理、1934 年)。証明がそのまま、挿入ソートと同じ作り方になっている。

## 仕組み

1. 1 人ずつ、できている列に入れる
2. 前から見て、自分が勝てる最初の人の前に入る
3. 誰にも勝てなければ最後に入る

## 特性・トレードオフ

- **なぜ入れるか**: 前の人には負けているので、前の人 → 自分 → 勝てる人、と続く
- **速くする**: 二分探索にすると、比べる回数は O(n log n)
- **注意**: 列の先頭が「最も強い」とは限らない

## 実装例

`lineUp([[0,1,0,1,0],[0,0,1,1,0],[1,0,0,0,1],[0,0,1,0,1],[1,1,0,0,0]])` の結果は `[3,2,4,0,1]`(図と同じ入力)。

```python
def line_up(win: list[list[int]]) -> list[int]:
    line: list[int] = []
    for v in range(len(win)):
        at = 0
        while at < len(line) and win[v][line[at]] == 0:
            at += 1
        line.append(v)
        for k in range(len(line) - 1, at, -1):
            line[k] = line[k - 1]
        line[at] = v
    return line
```

```typescript
function lineUp(win: number[][]): number[] {
  const line: number[] = [];
  for (let v = 0; v < win.length; v++) {
    let at = 0;
    while (at < line.length && win[v][line[at]] === 0) {
      at++;
    }
    line.push(v);
    for (let k = line.length - 1; k > at; k--) {
      line[k] = line[k - 1];
    }
    line[at] = v;
  }
  return line;
}
```

```cpp
#include <vector>

std::vector<int> lineUp(const std::vector<std::vector<int>>& win) {
    std::vector<int> line;
    for (int v = 0; v < (int)win.size(); v++) {
        int at = 0;
        while (at < (int)line.size() && win[v][line[at]] == 0) {
            at++;
        }
        line.push_back(v);
        for (int k = (int)line.size() - 1; k > at; k--) {
            line[k] = line[k - 1];
        }
        line[at] = v;
    }
    return line;
}
```

```rust
fn line_up(win: &[Vec<i32>]) -> Vec<i32> {
    let mut line: Vec<i32> = vec![];
    for v in 0..win.len() as i32 {
        let mut at: i32 = 0;
        while at < line.len() as i32 && win[v as usize][line[at as usize] as usize] == 0 {
            at += 1;
        }
        line.push(v);
        for k in (at + 1..=line.len() as i32 - 1).rev() {
            line[k as usize] = line[(k - 1) as usize];
        }
        line[at as usize] = v;
    }
    line
}
```

```csharp
static List<int> LineUp(List<List<int>> win)
{
    var line = new List<int>();
    for (int v = 0; v < win.Count; v++)
    {
        int at = 0;
        while (at < line.Count && win[v][line[at]] == 0)
        {
            at++;
        }
        line.Add(v);
        for (int k = line.Count - 1; k > at; k--)
        {
            line[k] = line[k - 1];
        }
        line[at] = v;
    }
    return line;
}
```
