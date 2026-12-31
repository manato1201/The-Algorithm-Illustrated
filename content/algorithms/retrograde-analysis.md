---
name: 後退解析
category: ゲーム
subcategory: ゲームAI・意思決定
complexity: O(局面の数 × 手の数)
summary: 終わりの局面から手をさかのぼり、すべての局面が「勝ち」か「負け」かを、完全に決める。
---

## 概要

先を読む探索は、いつまでも終わらない局面(同じ所の行き来)が苦手だ。1965 年ごろベルマンが考え、のちにトンプソンがチェスの終盤に使った方法は、逆から始める。「相手を負けの局面に送れるなら勝ち」という決まりだけで、終わりから順に全部が決まっていく。

## 仕組み

1. もう動けない局面を「負け」とする
2. 負けの局面へ行ける局面は「勝ち」
3. 行き先が全部「勝ち」の局面は「負け」。変わらなくなるまで続ける

## 特性・トレードオフ

- **残った局面**: どちらも決まらなければ「引き分け」
- **実績**: 駒が 7 個以下のチェスは、全部の局面が解かれている

## 実装例

`retrograde([[1,2],[3],[3,4],[],[2,5],[6],[3,5],[0,8],[7]])` の結果は `[-1,1,1,-1,1,-1,1,1,-1]`(図と同じ入力)。

```python
def retrograde(next_: list[list[int]]) -> list[int]:
    n = len(next_)
    back = [[] for _ in range(n)]
    left = [0] * n
    out = [0] * n
    for i in range(n):
        left[i] = len(next_[i])
        for j in next_[i]:
            back[j].append(i)
    q: list[int] = []
    for i in range(n):
        if left[i] == 0:
            out[i] = -1
            q.append(i)
    while len(q) > 0:
        v = q.pop(0)
        for u in back[v]:
            if out[u] != 0:
                continue
            left[u] -= 1
            if out[v] == -1:
                out[u] = 1
                q.append(u)
            elif left[u] == 0:
                out[u] = -1
                q.append(u)
    return out
```

```typescript
function retrograde(next: number[][]): number[] {
  const n = next.length;
  const back: number[][] = Array.from({ length: n }, () => []);
  const left = Array<number>(n).fill(0);
  const out = Array<number>(n).fill(0);
  for (let i = 0; i < n; i++) {
    left[i] = next[i].length;
    for (const j of next[i]) {
      back[j].push(i);
    }
  }
  const q: number[] = [];
  for (let i = 0; i < n; i++) {
    if (left[i] === 0) {
      out[i] = -1;
      q.push(i);
    }
  }
  while (q.length > 0) {
    const v = q.shift()!;
    for (const u of back[v]) {
      if (out[u] !== 0) {
        continue;
      }
      left[u]--;
      if (out[v] === -1) {
        out[u] = 1;
        q.push(u);
      } else if (left[u] === 0) {
        out[u] = -1;
        q.push(u);
      }
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> retrograde(const std::vector<std::vector<int>>& next) {
    int n = (int)next.size();
    std::vector<std::vector<int>> back(n);
    std::vector<int> left(n, 0);
    std::vector<int> out(n, 0);
    for (int i = 0; i < n; i++) {
        left[i] = (int)next[i].size();
        for (int j : next[i]) {
            back[j].push_back(i);
        }
    }
    std::vector<int> q;
    for (int i = 0; i < n; i++) {
        if (left[i] == 0) {
            out[i] = -1;
            q.push_back(i);
        }
    }
    while ((int)q.size() > 0) {
        int v = q.front();
        q.erase(q.begin());
        for (int u : back[v]) {
            if (out[u] != 0) {
                continue;
            }
            left[u]--;
            if (out[v] == -1) {
                out[u] = 1;
                q.push_back(u);
            } else if (left[u] == 0) {
                out[u] = -1;
                q.push_back(u);
            }
        }
    }
    return out;
}
```

```rust
fn retrograde(next: &[Vec<i32>]) -> Vec<i32> {
    let n = next.len() as i32;
    let mut back: Vec<Vec<i32>> = vec![Vec::new(); n as usize];
    let mut left = vec![0; n as usize];
    let mut out = vec![0; n as usize];
    for i in 0..n {
        left[i as usize] = next[i as usize].len() as i32;
        for &j in &next[i as usize] {
            back[j as usize].push(i);
        }
    }
    let mut q: Vec<i32> = vec![];
    for i in 0..n {
        if left[i as usize] == 0 {
            out[i as usize] = -1;
            q.push(i);
        }
    }
    while q.len() as i32 > 0 {
        let v = q.remove(0);
        for &u in &back[v as usize] {
            if out[u as usize] != 0 {
                continue;
            }
            left[u as usize] -= 1;
            if out[v as usize] == -1 {
                out[u as usize] = 1;
                q.push(u);
            } else if left[u as usize] == 0 {
                out[u as usize] = -1;
                q.push(u);
            }
        }
    }
    out
}
```

```csharp
static List<int> Retrograde(List<List<int>> next)
{
    int n = next.Count;
    List<List<int>> back = Enumerable.Range(0, n).Select(_ => new List<int>()).ToList();
    List<int> left = Enumerable.Repeat(0, n).ToList();
    List<int> @out = Enumerable.Repeat(0, n).ToList();
    for (int i = 0; i < n; i++)
    {
        left[i] = next[i].Count;
        foreach (int j in next[i])
        {
            back[j].Add(i);
        }
    }
    var q = new List<int>();
    for (int i = 0; i < n; i++)
    {
        if (left[i] == 0)
        {
            @out[i] = -1;
            q.Add(i);
        }
    }
    while (q.Count > 0)
    {
        int v = q[0];
        q.RemoveAt(0);
        foreach (int u in back[v])
        {
            if (@out[u] != 0)
            {
                continue;
            }
            left[u]--;
            if (@out[v] == -1)
            {
                @out[u] = 1;
                q.Add(u);
            }
            else if (left[u] == 0)
            {
                @out[u] = -1;
                q.Add(u);
            }
        }
    }
    return @out;
}
```
