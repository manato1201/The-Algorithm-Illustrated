---
name: TTAS ロック
category: 並行処理・並列アルゴリズム
subcategory: 同期・相互排他
complexity: 待つ間は自分のキャッシュだけ
summary: 鍵が空くまでは読むだけで待ち、空いたときだけ書きかえを試して、通信の量を減らす。
---

## 概要

何度も「書きかえ」を試して待つと、そのたびに全部の CPU のキャッシュが無効になり、鍵を持つ人まで遅くなる。1984 年、ルドルフとシーガルは「まず読むだけで待つ」ことを提案した。読むだけなら手元の写しで済み、通り道が空く。

## 仕組み

1. 鍵を読む。使用中なら、手元の写しを見ながら待つ
2. 空いたと分かったら、書きかえを試す
3. 失敗したら、また読むだけの待ちに戻る

## 特性・トレードオフ

- **長所**: 待つ間、通り道をふさがない
- **弱点**: 空いた瞬間に全員が一斉に書きかえを試す

## 実装例

`compareLocks(4,3)` の結果は `[26,8]`(図と同じ入力)。

```python
def spin(cpu: int, hold: int, read_first: bool) -> int:
    owner = -1
    left = 0
    bus = 0
    done = 0
    time = 0
    state = [0] * cpu
    while done < cpu:
        # 鍵を放す
        if owner >= 0:
            left -= 1
            if left == 0:
                state[owner] = 2
                owner = -1
                done += 1
                bus += 1
        for k in range(cpu):
            i = (k + time) % cpu
            if state[i] != 0:
                continue
            if read_first and owner >= 0:
                continue
            bus += 1
            if owner < 0:
                owner = i
                left = hold
                state[i] = 1
        time += 1
    return bus


def compare_locks(cpu: int, hold: int) -> list[int]:
    a = spin(cpu, hold, False)
    b = spin(cpu, hold, True)
    return [a, b]
```

```typescript
function spin(cpu: number, hold: number, readFirst: boolean): number {
  let owner = -1;
  let left = 0;
  let bus = 0;
  let done = 0;
  let time = 0;
  const state = Array<number>(cpu).fill(0);
  while (done < cpu) {
    // 鍵を放す
    if (owner >= 0) {
      left--;
      if (left === 0) {
        state[owner] = 2;
        owner = -1;
        done++;
        bus++;
      }
    }
    for (let k = 0; k < cpu; k++) {
      const i = (k + time) % cpu;
      if (state[i] !== 0) {
        continue;
      }
      if (readFirst && owner >= 0) {
        continue;
      }
      bus++;
      if (owner < 0) {
        owner = i;
        left = hold;
        state[i] = 1;
      }
    }
    time++;
  }
  return bus;
}

function compareLocks(cpu: number, hold: number): number[] {
  const a = spin(cpu, hold, false);
  const b = spin(cpu, hold, true);
  return [a, b];
}
```

```cpp
#include <vector>

int spin(int cpu, int hold, bool readFirst) {
    int owner = -1;
    int left = 0;
    int bus = 0;
    int done = 0;
    int time_ = 0;
    std::vector<int> state(cpu, 0);
    while (done < cpu) {
        // 鍵を放す
        if (owner >= 0) {
            left--;
            if (left == 0) {
                state[owner] = 2;
                owner = -1;
                done++;
                bus++;
            }
        }
        for (int k = 0; k < cpu; k++) {
            int i = (k + time_) % cpu;
            if (state[i] != 0) {
                continue;
            }
            if (readFirst && owner >= 0) {
                continue;
            }
            bus++;
            if (owner < 0) {
                owner = i;
                left = hold;
                state[i] = 1;
            }
        }
        time_++;
    }
    return bus;
}

std::vector<int> compareLocks(int cpu, int hold) {
    int a = spin(cpu, hold, false);
    int b = spin(cpu, hold, true);
    return std::vector<int>{a, b};
}
```

```rust
fn spin(cpu: i32, hold: i32, read_first: bool) -> i32 {
    let mut owner: i32 = -1;
    let mut left: i32 = 0;
    let mut bus: i32 = 0;
    let mut done: i32 = 0;
    let mut time: i32 = 0;
    let mut state = vec![0; cpu as usize];
    while done < cpu {
        // 鍵を放す
        if owner >= 0 {
            left -= 1;
            if left == 0 {
                state[owner as usize] = 2;
                owner = -1;
                done += 1;
                bus += 1;
            }
        }
        for k in 0..cpu {
            let i = (k + time) % cpu;
            if state[i as usize] != 0 {
                continue;
            }
            if read_first && owner >= 0 {
                continue;
            }
            bus += 1;
            if owner < 0 {
                owner = i;
                left = hold;
                state[i as usize] = 1;
            }
        }
        time += 1;
    }
    bus
}

fn compare_locks(cpu: i32, hold: i32) -> Vec<i32> {
    let a = spin(cpu, hold, false);
    let b = spin(cpu, hold, true);
    vec![a, b]
}
```

```csharp
static int Spin(int cpu, int hold, bool readFirst)
{
    int owner = -1;
    int left = 0;
    int bus = 0;
    int done = 0;
    int time = 0;
    List<int> state = Enumerable.Repeat(0, cpu).ToList();
    while (done < cpu)
    {
        // 鍵を放す
        if (owner >= 0)
        {
            left--;
            if (left == 0)
            {
                state[owner] = 2;
                owner = -1;
                done++;
                bus++;
            }
        }
        for (int k = 0; k < cpu; k++)
        {
            int i = (k + time) % cpu;
            if (state[i] != 0)
            {
                continue;
            }
            if (readFirst && owner >= 0)
            {
                continue;
            }
            bus++;
            if (owner < 0)
            {
                owner = i;
                left = hold;
                state[i] = 1;
            }
        }
        time++;
    }
    return bus;
}

static List<int> CompareLocks(int cpu, int hold)
{
    int a = Spin(cpu, hold, false);
    int b = Spin(cpu, hold, true);
    return new List<int> { a, b };
}
```
