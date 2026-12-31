---
name: マグレブハッシュ(割り当て表)
category: 分散システム
subcategory: データ分散・整合性
complexity: 表作りに O(表の大きさ × log)
summary: 台ごとの「好きな順番」で空いた席を交互に取らせ、均等で、台が減ってもほとんど変わらない表を作る。
---

## 概要

通信を何台ものサーバーに振り分ける装置が、途中で別の台へ送ってしまうと、つながりが切れる。2016 年、グーグルは、全部の振り分け装置が相談なしに同じ表を作り、台が減っても残りの割り当てをほとんど変えない方法を発表した。

## 仕組み

1. 台ごとに「初めの席」と「飛ばす数」をハッシュで決める
2. 順番に、自分の好きな順で空いた席を 1 つ取る
3. 席が全部埋まるまで回る
4. 届いた物は、ハッシュ % 席の数 の台へ送る

## 特性・トレードオフ

- **長所**: どの台もほぼ同じ数の席を持ち、調べるのは 1 回
- **決まり**: 席の数は素数にする(好きな順が全部の席を回る)

## 実装例

`maglev(13,[[3,4],[0,2],[3,1]],1)` の結果は `[4]`(図と同じ入力)。

```python
def maglev(size: int, like: list[list[int]], down: int) -> list[int]:
    n = len(like)
    before = [-1] * size
    changed = 0
    for gone in [-1, down]:
        seat = [-1] * size
        next_ = [0] * n
        full = 0
        while full < size:
            for i in range(n):
                if i == gone or full == size:
                    continue
                c = (like[i][0] + next_[i] * like[i][1]) % size
                while seat[c] >= 0:
                    next_[i] += 1
                    c = (like[i][0] + next_[i] * like[i][1]) % size
                seat[c] = i
                next_[i] += 1
                full += 1
        if gone < 0:
            before = seat
        else:
            for c in range(size):
                if seat[c] != before[c]:
                    changed += 1
    return [changed]
```

```typescript
function maglev(size: number, like: number[][], down: number): number[] {
  const n = like.length;
  let before = Array<number>(size).fill(-1);
  let changed = 0;
  for (const gone of [-1, down]) {
    const seat = Array<number>(size).fill(-1);
    const next = Array<number>(n).fill(0);
    let full = 0;
    while (full < size) {
      for (let i = 0; i < n; i++) {
        if (i === gone || full === size) {
          continue;
        }
        let c = (like[i][0] + next[i] * like[i][1]) % size;
        while (seat[c] >= 0) {
          next[i]++;
          c = (like[i][0] + next[i] * like[i][1]) % size;
        }
        seat[c] = i;
        next[i]++;
        full++;
      }
    }
    if (gone < 0) {
      before = seat;
    } else {
      for (let c = 0; c < size; c++) {
        if (seat[c] !== before[c]) {
          changed++;
        }
      }
    }
  }
  return [changed];
}
```

```cpp
#include <vector>

std::vector<int> maglev(int size, const std::vector<std::vector<int>>& like, int down) {
    int n = (int)like.size();
    std::vector<int> before(size, -1);
    int changed = 0;
    for (int gone : std::vector<int>{-1, down}) {
        std::vector<int> seat(size, -1);
        std::vector<int> next(n, 0);
        int full = 0;
        while (full < size) {
            for (int i = 0; i < n; i++) {
                if (i == gone || full == size) {
                    continue;
                }
                int c = (like[i][0] + next[i] * like[i][1]) % size;
                while (seat[c] >= 0) {
                    next[i]++;
                    c = (like[i][0] + next[i] * like[i][1]) % size;
                }
                seat[c] = i;
                next[i]++;
                full++;
            }
        }
        if (gone < 0) {
            before = seat;
        } else {
            for (int c = 0; c < size; c++) {
                if (seat[c] != before[c]) {
                    changed++;
                }
            }
        }
    }
    return std::vector<int>{changed};
}
```

```rust
fn maglev(size: i32, like: &[Vec<i32>], down: i32) -> Vec<i32> {
    let n = like.len() as i32;
    let mut before = vec![-1; size as usize];
    let mut changed: i32 = 0;
    for gone in vec![-1, down] {
        let mut seat = vec![-1; size as usize];
        let mut next = vec![0; n as usize];
        let mut full: i32 = 0;
        while full < size {
            for i in 0..n {
                if i == gone || full == size {
                    continue;
                }
                let mut c = (like[i as usize][0] + next[i as usize] * like[i as usize][1]) % size;
                while seat[c as usize] >= 0 {
                    next[i as usize] += 1;
                    c = (like[i as usize][0] + next[i as usize] * like[i as usize][1]) % size;
                }
                seat[c as usize] = i;
                next[i as usize] += 1;
                full += 1;
            }
        }
        if gone < 0 {
            before = seat.clone();
        } else {
            for c in 0..size {
                if seat[c as usize] != before[c as usize] {
                    changed += 1;
                }
            }
        }
    }
    vec![changed]
}
```

```csharp
static List<int> Maglev(int size, List<List<int>> like, int down)
{
    int n = like.Count;
    List<int> before = Enumerable.Repeat(-1, size).ToList();
    int changed = 0;
    foreach (int gone in new List<int> { -1, down }) {
        List<int> seat = Enumerable.Repeat(-1, size).ToList();
        List<int> next = Enumerable.Repeat(0, n).ToList();
        int full = 0;
        while (full < size)
        {
            for (int i = 0; i < n; i++)
            {
                if (i == gone || full == size)
                {
                    continue;
                }
                int c = (like[i][0] + next[i] * like[i][1]) % size;
                while (seat[c] >= 0)
                {
                    next[i]++;
                    c = (like[i][0] + next[i] * like[i][1]) % size;
                }
                seat[c] = i;
                next[i]++;
                full++;
            }
        }
        if (gone < 0)
        {
            before = seat;
        }
        else
        {
            for (int c = 0; c < size; c++)
            {
                if (seat[c] != before[c])
                {
                    changed++;
                }
            }
        }
    }
    return new List<int> { changed };
}
```
