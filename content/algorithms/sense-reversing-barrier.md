---
name: 向きを変える待ち合わせ
category: 並行処理・並列アルゴリズム
subcategory: 同期・相互排他
complexity: "1 回に 人数分の知らせ"
summary: 全員がそろうまで待つ場所を、旗の向きを毎回裏返すことで、何回でも続けて安全に使えるようにする。
---

## 概要

人数を数えて 0 に戻すだけの待ち合わせでは、足の速い人が次の回に入ってしまい、遅い人が前の回から出られなくなることがある。1988 年ごろ、待つ合図を「0 か 1 か」ではなく「前と逆の向きか」にすれば、戻す手間もなく、回どうしが混ざらないことが示された。

## 仕組み

1. 自分の向きを裏返す
2. 着いた人数を 1 増やす
3. 最後の人なら、人数を 0 に戻し、みんなの旗を自分の向きにする
4. 最後でなければ、旗が自分の向きになるまで待つ

## 特性・トレードオフ

- **長所**: 旗を元に戻す時間が要らない
- **人数が多いとき**: 木の形に集めると、取り合いが減る

## 実装例

`senseBarrier(4,3,9)` の結果は `3`(図と同じ入力)。

```python
def sense_barrier(people: int, rounds: int, seed: int) -> int:
    mine = [0] * people
    wait = [0] * people
    done = [0] * people
    flag = 0
    count = 0
    open = 0
    s = seed
    while open < rounds:
        s = s * 16807 % 2147483647 * 16807 % 2147483647
        who = s % people
        if wait[who] == 1:
            # 旗が自分の向きになったかを見る
            if flag != mine[who]:
                continue
            wait[who] = 0
        mine[who] = 1 - mine[who]
        done[who] += 1
        count += 1
        if count == people:
            count = 0
            flag = mine[who]
            open += 1
            for k in range(people):
                wait[k] = 0
        else:
            wait[who] = 1
    return open
```

```typescript
function senseBarrier(people: number, rounds: number, seed: number): number {
  const mine = Array<number>(people).fill(0);
  const wait = Array<number>(people).fill(0);
  const done = Array<number>(people).fill(0);
  let flag = 0;
  let count = 0;
  let open = 0;
  let s = seed;
  while (open < rounds) {
    s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
    const who = s % people;
    if (wait[who] === 1) {
      // 旗が自分の向きになったかを見る
      if (flag !== mine[who]) {
        continue;
      }
      wait[who] = 0;
    }
    mine[who] = 1 - mine[who];
    done[who]++;
    count++;
    if (count === people) {
      count = 0;
      flag = mine[who];
      open++;
      for (let k = 0; k < people; k++) {
        wait[k] = 0;
      }
    } else {
      wait[who] = 1;
    }
  }
  return open;
}
```

```cpp
#include <vector>

long long senseBarrier(long long people, long long rounds, long long seed) {
    std::vector<long long> mine(people, 0);
    std::vector<long long> wait(people, 0);
    std::vector<long long> done(people, 0);
    long long flag = 0;
    long long count = 0;
    long long open = 0;
    long long s = seed;
    while (open < rounds) {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        long long who = s % people;
        if (wait[who] == 1) {
            // 旗が自分の向きになったかを見る
            if (flag != mine[who]) {
                continue;
            }
            wait[who] = 0;
        }
        mine[who] = 1 - mine[who];
        done[who]++;
        count++;
        if (count == people) {
            count = 0;
            flag = mine[who];
            open++;
            for (long long k = 0; k < people; k++) {
                wait[k] = 0;
            }
        } else {
            wait[who] = 1;
        }
    }
    return open;
}
```

```rust
fn sense_barrier(people: i64, rounds: i64, seed: i64) -> i64 {
    let mut mine = vec![0; people as usize];
    let mut wait = vec![0; people as usize];
    let mut done = vec![0; people as usize];
    let mut flag: i64 = 0;
    let mut count: i64 = 0;
    let mut open: i64 = 0;
    let mut s = seed;
    while open < rounds {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        let who = s % people;
        if wait[who as usize] == 1 {
            // 旗が自分の向きになったかを見る
            if flag != mine[who as usize] {
                continue;
            }
            wait[who as usize] = 0;
        }
        mine[who as usize] = 1 - mine[who as usize];
        done[who as usize] += 1;
        count += 1;
        if count == people {
            count = 0;
            flag = mine[who as usize];
            open += 1;
            for k in 0..people {
                wait[k as usize] = 0;
            }
        } else {
            wait[who as usize] = 1;
        }
    }
    open
}
```

```csharp
static long SenseBarrier(long people, long rounds, long seed)
{
    List<long> mine = Enumerable.Repeat((long)0, (int)people).ToList();
    List<long> wait = Enumerable.Repeat((long)0, (int)people).ToList();
    List<long> done = Enumerable.Repeat((long)0, (int)people).ToList();
    long flag = 0;
    long count = 0;
    long open = 0;
    long s = seed;
    while (open < rounds)
    {
        s = s * 16807 % 2147483647 * 16807 % 2147483647;
        long who = s % people;
        if (wait[(int)who] == 1)
        {
            // 旗が自分の向きになったかを見る
            if (flag != mine[(int)who])
            {
                continue;
            }
            wait[(int)who] = 0;
        }
        mine[(int)who] = 1 - mine[(int)who];
        done[(int)who]++;
        count++;
        if (count == people)
        {
            count = 0;
            flag = mine[(int)who];
            open++;
            for (long k = 0; k < people; k++)
            {
                wait[(int)k] = 0;
            }
        }
        else
        {
            wait[(int)who] = 1;
        }
    }
    return open;
}
```
