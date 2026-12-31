---
name: ホップフィールドネットワーク
category: 機械学習
subcategory: 教師なし学習
complexity: "1 部品が O(部品の数)"
summary: 覚えた絵を谷底とする地形を作り、こわれた絵から坂を下るように部品を 1 つずつ直して、元の絵を思い出す。
---

## 概要

人は、かすれた字や半分だけの顔からも、全体を思い出せる。1982 年、物理学者のホップフィールドは、磁石の仕組みに似た網で「一部から全体を思い出す記憶」を作り、必ず落ち着くことを、エネルギーが下がり続けることから示した。2024 年のノーベル物理学賞につながった仕事。

## 仕組み

1. 覚える絵ごとに、同じ色の組はつながりを強め、違う色なら弱める
2. 部品を 1 つ選び、つながりの合計の符号に合わせる
3. 変わらなくなるまでくり返す

## 特性・トレードオフ

- **覚えられる数**: 部品の数のおよそ 14% まで
- **弱点**: 多く覚えすぎると、混ざった偽の記憶に落ちる

## 実装例

`hopfield([[0,1,1,1,0,1,0,0,0,1,1,1,1,1,1,1,0,0,0,1,1,0,0,0,1],[1,1,1,1,1,0,0,1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1,0,0]],[0,3,7,11,16,20,24])` の結果は `[0,1,1,1,0,1,0,0,0,1,1,1,1,1,1,1,0,0,0,1,1,0,0,0,1]`(図と同じ入力)。

```python
def hopfield(memory: list[list[int]], broken: list[int]) -> list[int]:
    n = len(memory[0])
    w = [[0] * n for _ in range(n)]
    now: list[int] = []
    for m in memory:
        for i in range(n):
            for j in range(n):
                if i != j:
                    w[i][j] += (2 * m[i] - 1) * (2 * m[j] - 1)
    for i in range(n):
        now.append(1 - memory[0][i] if i in broken else memory[0][i])
    moved = True
    while moved:
        moved = False
        for i in range(n):
            v = 0
            for j in range(n):
                v += w[i][j] * (2 * now[j] - 1)
            next_ = 1 if v > 0 else 0 if v < 0 else now[i]
            if next_ == now[i]:
                continue
            now[i] = next_
            moved = True
    return now
```

```typescript
function hopfield(memory: number[][], broken: number[]): number[] {
  const n = memory[0].length;
  const w = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const now: number[] = [];
  for (const m of memory) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i !== j) {
          w[i][j] += (2 * m[i] - 1) * (2 * m[j] - 1);
        }
      }
    }
  }
  for (let i = 0; i < n; i++) {
    now.push(broken.includes(i) ? 1 - memory[0][i] : memory[0][i]);
  }
  let moved = true;
  while (moved) {
    moved = false;
    for (let i = 0; i < n; i++) {
      let v = 0;
      for (let j = 0; j < n; j++) {
        v += w[i][j] * (2 * now[j] - 1);
      }
      const next = v > 0 ? 1 : v < 0 ? 0 : now[i];
      if (next === now[i]) {
        continue;
      }
      now[i] = next;
      moved = true;
    }
  }
  return now;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> hopfield(const std::vector<std::vector<int>>& memory, const std::vector<int>& broken) {
    int n = (int)memory[0].size();
    std::vector<std::vector<int>> w(n, std::vector<int>(n, 0));
    std::vector<int> now;
    for (const std::vector<int>& m : memory) {
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (i != j) {
                    w[i][j] += (2 * m[i] - 1) * (2 * m[j] - 1);
                }
            }
        }
    }
    for (int i = 0; i < n; i++) {
        now.push_back(std::find(broken.begin(), broken.end(), i) != broken.end() ? 1 - memory[0][i] : memory[0][i]);
    }
    bool moved = true;
    while (moved) {
        moved = false;
        for (int i = 0; i < n; i++) {
            int v = 0;
            for (int j = 0; j < n; j++) {
                v += w[i][j] * (2 * now[j] - 1);
            }
            int next = v > 0 ? 1 : v < 0 ? 0 : now[i];
            if (next == now[i]) {
                continue;
            }
            now[i] = next;
            moved = true;
        }
    }
    return now;
}
```

```rust
fn hopfield(memory: &[Vec<i32>], broken: &[i32]) -> Vec<i32> {
    let n = memory[0].len() as i32;
    let mut w = vec![vec![0; n as usize]; n as usize];
    let mut now: Vec<i32> = vec![];
    for m in memory {
        for i in 0..n {
            for j in 0..n {
                if i != j {
                    w[i as usize][j as usize] += (2 * m[i as usize] - 1) * (2 * m[j as usize] - 1);
                }
            }
        }
    }
    for i in 0..n {
        now.push(if broken.contains(&i) { 1 - memory[0][i as usize] } else { memory[0][i as usize] });
    }
    let mut moved = true;
    while moved {
        moved = false;
        for i in 0..n {
            let mut v: i32 = 0;
            for j in 0..n {
                v += w[i as usize][j as usize] * (2 * now[j as usize] - 1);
            }
            let next = if v > 0 { 1 } else { if v < 0 { 0 } else { now[i as usize] } };
            if next == now[i as usize] {
                continue;
            }
            now[i as usize] = next;
            moved = true;
        }
    }
    now
}
```

```csharp
static List<int> Hopfield(List<List<int>> memory, List<int> broken)
{
    int n = memory[0].Count;
    List<List<int>> w = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    var now = new List<int>();
    foreach (List<int> m in memory)
    {
        for (int i = 0; i < n; i++)
        {
            for (int j = 0; j < n; j++)
            {
                if (i != j)
                {
                    w[i][j] += (2 * m[i] - 1) * (2 * m[j] - 1);
                }
            }
        }
    }
    for (int i = 0; i < n; i++)
    {
        now.Add(broken.Contains(i) ? 1 - memory[0][i] : memory[0][i]);
    }
    bool moved = true;
    while (moved)
    {
        moved = false;
        for (int i = 0; i < n; i++)
        {
            int v = 0;
            for (int j = 0; j < n; j++)
            {
                v += w[i][j] * (2 * now[j] - 1);
            }
            int next = v > 0 ? 1 : v < 0 ? 0 : now[i];
            if (next == now[i])
            {
                continue;
            }
            now[i] = next;
            moved = true;
        }
    }
    return now;
}
```
