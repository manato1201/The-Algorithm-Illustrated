---
name: タイミングホイール
category: スケジューリング
subcategory: タスク・ジョブスケジューリング
complexity: "1 回が O(1)"
summary: 時計の文字盤のような輪に予定を入れ、針が指した所だけを見て、何万ものタイマーをさばく。
---

## 概要

通信のたびに「1 秒返事がなければやり直す」というタイマーが動く。何万個もあると、並べておくだけでも重い。1987 年、ヴァルギーズとローックは、輪の「時刻 ÷ 大きさ の余り」の所に入れておけば、足すのも消すのも一瞬で済むことを示した。

## 仕組み

1. 輪の「いま + 待つ時間」を大きさで割った余りの所に入れる
2. 1 周より長いものには、残りの周の数を書いておく
3. 針を 1 つ進め、そこにある周が 0 の予定を実行する

## 特性・トレードオフ

- **計算量**: 足す・消す・進めるが、どれも一定
- **使いどころ**: OS のタイマー、通信のやり直し、Kafka

## 実装例

`timingWheel([3,5,11,8,3],8,12)` の結果は `[3,3,5,8,11]`(図と同じ入力)。

```python
def timing_wheel(wait: list[int], size: int, until: int) -> list[int]:
    slot = [[] for _ in range(size)]
    out: list[int] = []
    for i in range(len(wait)):
        at = wait[i] % size
        turn = (wait[i] - 1) // size
        slot[at].append([i, turn])
    for now in range(1, until + 1):
        at = now % size
        stay: list[list[int]] = []
        for p in slot[at]:
            if p[1] == 0:
                out.append(now)
            else:
                stay.append([p[0], p[1] - 1])
        slot[at] = stay
    return out
```

```typescript
function timingWheel(wait: number[], size: number, until: number): number[] {
  const slot: number[][][] = Array.from({ length: size }, () => []);
  const out: number[] = [];
  for (let i = 0; i < wait.length; i++) {
    const at = wait[i] % size;
    const turn = Math.floor((wait[i] - 1) / size);
    slot[at].push([i, turn]);
  }
  for (let now = 1; now <= until; now++) {
    const at = now % size;
    const stay: number[][] = [];
    for (const p of slot[at]) {
      if (p[1] === 0) {
        out.push(now);
      } else {
        stay.push([p[0], p[1] - 1]);
      }
    }
    slot[at] = stay;
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> timingWheel(const std::vector<int>& wait, int size, int until) {
    std::vector<std::vector<std::vector<int>>> slot(size);
    std::vector<int> out;
    for (int i = 0; i < (int)wait.size(); i++) {
        int at = wait[i] % size;
        int turn = (wait[i] - 1) / size;
        slot[at].push_back(std::vector<int>{i, turn});
    }
    for (int now = 1; now <= until; now++) {
        int at = now % size;
        std::vector<std::vector<int>> stay;
        for (const std::vector<int>& p : slot[at]) {
            if (p[1] == 0) {
                out.push_back(now);
            } else {
                stay.push_back(std::vector<int>{p[0], p[1] - 1});
            }
        }
        slot[at] = stay;
    }
    return out;
}
```

```rust
fn timing_wheel(wait: &[i32], size: i32, until: i32) -> Vec<i32> {
    let mut slot: Vec<Vec<Vec<i32>>> = vec![Vec::new(); size as usize];
    let mut out: Vec<i32> = vec![];
    for i in 0..wait.len() as i32 {
        let at = wait[i as usize] % size;
        let turn = (wait[i as usize] - 1) / size;
        slot[at as usize].push(vec![i, turn]);
    }
    for now in 1..=until {
        let at = now % size;
        let mut stay: Vec<Vec<i32>> = vec![];
        for p in &slot[at as usize] {
            if p[1] == 0 {
                out.push(now);
            } else {
                stay.push(vec![p[0], p[1] - 1]);
            }
        }
        slot[at as usize] = stay.clone();
    }
    out
}
```

```csharp
static List<int> TimingWheel(List<int> wait, int size, int until)
{
    List<List<List<int>>> slot = Enumerable.Range(0, size).Select(_ => new List<List<int>>()).ToList();
    var @out = new List<int>();
    for (int i = 0; i < wait.Count; i++)
    {
        int at = wait[i] % size;
        int turn = (wait[i] - 1) / size;
        slot[at].Add(new List<int> { i, turn });
    }
    for (int now = 1; now <= until; now++)
    {
        int at = now % size;
        var stay = new List<List<int>>();
        foreach (List<int> p in slot[at])
        {
            if (p[1] == 0)
            {
                @out.Add(now);
            }
            else
            {
                stay.Add(new List<int> { p[0], p[1] - 1 });
            }
        }
        slot[at] = stay;
    }
    return @out;
}
```
