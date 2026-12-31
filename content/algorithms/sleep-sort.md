---
name: スリープソート
category: ソート
subcategory: 非比較ベース
complexity: O(max + n log n)(見かけ上)
summary: 値の大きさだけ眠らせて、起きた順に並べる冗談から生まれたソート。
---

## 概要

2011 年に掲示板で広まった冗談のソート。値ごとに処理を 1 つ作り、値の長さだけ眠らせると、小さい値から起きてくる。比べていないように見えるが、起こす順番を管理する OS の中で、優先度つきキューが整列をしている。

## 仕組み

1. 値ごとに「時刻 0 から値の長さだけ眠る」処理を作る
2. 時刻を進め、起きた処理から値を書き出す
3. 全員が起きたら、書き出した順に整列している

## 特性・トレードオフ

- **計算量**: 待ち時間は最大値に比例する。大きい値が 1 つあるだけで遅い
- **正しさ**: 近い値は、起きる順番が入れ替わることがある
- **学べること**: 仕事が消えたのではなく、OS の予定表に移っただけ

## 実装例

`sleepSort([5,2,7,3,1])` の結果は `[1,2,3,5,7]`(図と同じ入力)。

```python
def sleep_sort(a: list[int]) -> list[int]:
    n = len(a)
    out: list[int] = []
    time = 0
    while len(out) < n:
        time += 1
        for i in range(n):
            if a[i] == time:
                out.append(a[i])
    return out
```

```typescript
function sleepSort(a: number[]): number[] {
  const n = a.length;
  const out: number[] = [];
  let time = 0;
  while (out.length < n) {
    time++;
    for (let i = 0; i < n; i++) {
      if (a[i] === time) {
        out.push(a[i]);
      }
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> sleepSort(const std::vector<int>& a) {
    int n = (int)a.size();
    std::vector<int> out;
    int time_ = 0;
    while ((int)out.size() < n) {
        time_++;
        for (int i = 0; i < n; i++) {
            if (a[i] == time_) {
                out.push_back(a[i]);
            }
        }
    }
    return out;
}
```

```rust
fn sleep_sort(a: &[i32]) -> Vec<i32> {
    let n = a.len() as i32;
    let mut out: Vec<i32> = vec![];
    let mut time: i32 = 0;
    while (out.len() as i32) < n {
        time += 1;
        for i in 0..n {
            if a[i as usize] == time {
                out.push(a[i as usize]);
            }
        }
    }
    out
}
```

```csharp
static List<int> SleepSort(List<int> a)
{
    int n = a.Count;
    var @out = new List<int>();
    int time = 0;
    while (@out.Count < n)
    {
        time++;
        for (int i = 0; i < n; i++)
        {
            if (a[i] == time)
            {
                @out.Add(a[i]);
            }
        }
    }
    return @out;
}
```
