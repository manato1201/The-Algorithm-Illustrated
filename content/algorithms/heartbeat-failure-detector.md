---
name: ハートビートと時間切れ
category: 分散システム
subcategory: 障害検出・選出
complexity: "1 回が O(台数)"
summary: 「生きているよ」の知らせを決まった間隔で送り、しばらく来なければ止まったとみなす、最も基本の故障の見つけ方。
---

## 概要

離れた機械が「止まった」のか「遅いだけ」なのかは、外からは区別できない。そこで、一定の時間だけ知らせがなければ止まったと決める。待つ時間が短いと早合点が増え、長いと気付くのが遅れる。この釣り合いを自動で調整する方法が、のちに生まれた。

## 仕組み

1. それぞれの台が、決まった間隔で知らせを送る
2. 見張り役は、最後に届いた時刻を覚える
3. いまの時刻 − 最後の時刻 が上限を超えたら、止まったとみなす
4. また届いたら、取り消す

## 特性・トレードオフ

- **長所**: とても単純で、軽い
- **弱点**: 遅れと故障を取り違えることがある

## 実装例

`heartbeat([[0,1,2,3,4,5,6,7,8,9,10,11],[0,1,2,3],[0,1,2,6,7,8,9,10,11]],12,2)` の結果は `[[2,5],[1,6]]`(図と同じ入力)。

```python
def heartbeat(beats: list[list[int]], steps: int, limit: int) -> list[list[int]]:
    n = len(beats)
    last = [0] * n
    dead = [0] * n
    out: list[list[int]] = []
    for t in range(steps):
        for i in range(n):
            if t in beats[i]:
                last[i] = t
                if dead[i] == 1:
                    dead[i] = 0
            elif dead[i] == 0 and t - last[i] > limit:
                dead[i] = 1
                out.append([i, t])
    return out
```

```typescript
function heartbeat(beats: number[][], steps: number, limit: number): number[][] {
  const n = beats.length;
  const last = Array<number>(n).fill(0);
  const dead = Array<number>(n).fill(0);
  const out: number[][] = [];
  for (let t = 0; t < steps; t++) {
    for (let i = 0; i < n; i++) {
      if (beats[i].includes(t)) {
        last[i] = t;
        if (dead[i] === 1) {
          dead[i] = 0;
        }
      } else if (dead[i] === 0 && t - last[i] > limit) {
        dead[i] = 1;
        out.push([i, t]);
      }
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<std::vector<int>> heartbeat(const std::vector<std::vector<int>>& beats, int steps, int limit) {
    int n = (int)beats.size();
    std::vector<int> last(n, 0);
    std::vector<int> dead(n, 0);
    std::vector<std::vector<int>> out;
    for (int t = 0; t < steps; t++) {
        for (int i = 0; i < n; i++) {
            if (std::find(beats[i].begin(), beats[i].end(), t) != beats[i].end()) {
                last[i] = t;
                if (dead[i] == 1) {
                    dead[i] = 0;
                }
            } else if (dead[i] == 0 && t - last[i] > limit) {
                dead[i] = 1;
                out.push_back(std::vector<int>{i, t});
            }
        }
    }
    return out;
}
```

```rust
fn heartbeat(beats: &[Vec<i32>], steps: i32, limit: i32) -> Vec<Vec<i32>> {
    let n = beats.len() as i32;
    let mut last = vec![0; n as usize];
    let mut dead = vec![0; n as usize];
    let mut out: Vec<Vec<i32>> = vec![];
    for t in 0..steps {
        for i in 0..n {
            if beats[i as usize].contains(&t) {
                last[i as usize] = t;
                if dead[i as usize] == 1 {
                    dead[i as usize] = 0;
                }
            } else if dead[i as usize] == 0 && t - last[i as usize] > limit {
                dead[i as usize] = 1;
                out.push(vec![i, t]);
            }
        }
    }
    out
}
```

```csharp
static List<List<int>> Heartbeat(List<List<int>> beats, int steps, int limit)
{
    int n = beats.Count;
    List<int> last = Enumerable.Repeat(0, n).ToList();
    List<int> dead = Enumerable.Repeat(0, n).ToList();
    var @out = new List<List<int>>();
    for (int t = 0; t < steps; t++)
    {
        for (int i = 0; i < n; i++)
        {
            if (beats[i].Contains(t))
            {
                last[i] = t;
                if (dead[i] == 1)
                {
                    dead[i] = 0;
                }
            }
            else if (dead[i] == 0 && t - last[i] > limit)
            {
                dead[i] = 1;
                @out.Add(new List<int> { i, t });
            }
        }
    }
    return @out;
}
```
