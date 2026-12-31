---
name: 優先度継承プロトコル
category: スケジューリング
subcategory: CPUスケジューリング
complexity: O(1)
summary: 鍵を持つ低い優先度の仕事を、待っている仕事と同じ優先度に引き上げ、早く手放させる。
---

## 概要

1997 年、火星に着いた探査機が何度も再起動した。大事な仕事が、低い優先度の仕事の持つ鍵を待っている間に、関係のない中くらいの仕事が割りこみ続けたためだった(優先度の逆転)。地球から「継承」の設定を入れて直した話は、とても有名。

## 仕組み

1. 高い仕事が、低い仕事の持つ鍵を待ち始める
2. 低い仕事の優先度を、一時的に高い仕事と同じにする
3. 鍵を手放したら、もとの優先度に戻す

## 特性・トレードオフ

- **計算量**: 優先度を書きかえるだけ
- **別の方法**: 鍵ごとに決めた高さまで、初めから上げておく(上限プロトコル)

## 実装例

`inversion(false,true)` の結果は `[11,6]`(図と同じ入力)。

```python
def finish(inherit: bool) -> int:
    # 低: 鍵を取って 4 の仕事。高: 時刻 1 に来て鍵がいる 2 の仕事。中: 時刻 2 に来る 5 の仕事
    low = 4
    mid = 5
    high = 2
    time = 0
    while high > 0:
        locked = low > 0
        if time >= 1 and not locked:
            high -= 1
        elif time >= 2 and mid > 0 and not inherit:
            mid -= 1
        else:
            low -= 1
        time += 1
    return time


def inversion(first: bool, second: bool) -> list[int]:
    a = finish(first)
    b = finish(second)
    return [a, b]
```

```typescript
function finish(inherit: boolean): number {
  // 低: 鍵を取って 4 の仕事。高: 時刻 1 に来て鍵がいる 2 の仕事。中: 時刻 2 に来る 5 の仕事
  let low = 4;
  let mid = 5;
  let high = 2;
  let time = 0;
  while (high > 0) {
    const locked = low > 0;
    if (time >= 1 && !locked) {
      high--;
    } else if (time >= 2 && mid > 0 && !inherit) {
      mid--;
    } else {
      low--;
    }
    time++;
  }
  return time;
}

function inversion(first: boolean, second: boolean): number[] {
  const a = finish(first);
  const b = finish(second);
  return [a, b];
}
```

```cpp
#include <vector>

int finish(bool inherit) {
    // 低: 鍵を取って 4 の仕事。高: 時刻 1 に来て鍵がいる 2 の仕事。中: 時刻 2 に来る 5 の仕事
    int low = 4;
    int mid = 5;
    int high = 2;
    int time_ = 0;
    while (high > 0) {
        bool locked = low > 0;
        if (time_ >= 1 && !locked) {
            high--;
        } else if (time_ >= 2 && mid > 0 && !inherit) {
            mid--;
        } else {
            low--;
        }
        time_++;
    }
    return time_;
}

std::vector<int> inversion(bool first, bool second) {
    int a = finish(first);
    int b = finish(second);
    return std::vector<int>{a, b};
}
```

```rust
fn finish(inherit: bool) -> i32 {
    // 低: 鍵を取って 4 の仕事。高: 時刻 1 に来て鍵がいる 2 の仕事。中: 時刻 2 に来る 5 の仕事
    let mut low: i32 = 4;
    let mut mid: i32 = 5;
    let mut high: i32 = 2;
    let mut time: i32 = 0;
    while high > 0 {
        let locked = low > 0;
        if time >= 1 && !locked {
            high -= 1;
        } else if time >= 2 && mid > 0 && !inherit {
            mid -= 1;
        } else {
            low -= 1;
        }
        time += 1;
    }
    time
}

fn inversion(first: bool, second: bool) -> Vec<i32> {
    let a = finish(first);
    let b = finish(second);
    vec![a, b]
}
```

```csharp
static int Finish(bool inherit)
{
    // 低: 鍵を取って 4 の仕事。高: 時刻 1 に来て鍵がいる 2 の仕事。中: 時刻 2 に来る 5 の仕事
    int low = 4;
    int mid = 5;
    int high = 2;
    int time = 0;
    while (high > 0)
    {
        bool locked = low > 0;
        if (time >= 1 && !locked)
        {
            high--;
        }
        else if (time >= 2 && mid > 0 && !inherit)
        {
            mid--;
        }
        else
        {
            low--;
        }
        time++;
    }
    return time;
}

static List<int> Inversion(bool first, bool second)
{
    int a = Finish(first);
    int b = Finish(second);
    return new List<int> { a, b };
}
```
