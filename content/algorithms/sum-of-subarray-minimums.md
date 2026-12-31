---
name: 区間の最小値の合計(貢献度)
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)
summary: 区間ごとではなく「この数が最小になる区間はいくつか」と見方を変え、スタックで一気に数える。
---

## 概要

すべての区間の最小値を足したい。区間は n² 個もあるが、値は n 個しかない。それぞれの値が何回足されるか(貢献度)を考えれば、左右にどこまで伸ばせるかを掛けるだけで済む。「足す順番を入れ替える」という、数え上げでいちばん大切な見方の 1 つ。

## 仕組み

1. 左へ、自分より小さい数が現れるまでの長さを求める
2. 右へ、自分以下の数が現れるまでの長さを求める
3. 値 × 左の長さ × 右の長さ を、すべて足す

## 特性・トレードオフ

- **計算量**: 増える順のスタックで、両方とも O(n)
- **注意**: 同じ値の区間を 2 度数えないよう、片方だけ「以下」にする

## 実装例

`sumOfMins([3,1,4,2,5,2,6])` の結果は `54`(図と同じ入力)。

```python
def sum_of_mins(data: list[int]) -> int:
    n = len(data)
    left = [-1] * n
    right = [n] * n
    st: list[int] = []
    for i in range(n):
        while len(st) > 0 and data[st[len(st) - 1]] >= data[i]:
            j = st.pop()
            right[j] = i
        if len(st) > 0:
            left[i] = st[len(st) - 1]
        st.append(i)
    out = 0
    for i in range(n):
        ways = (i - left[i]) * (right[i] - i)
        out += data[i] * ways
    return out
```

```typescript
function sumOfMins(data: number[]): number {
  const n = data.length;
  const left = Array<number>(n).fill(-1);
  const right = Array<number>(n).fill(n);
  const st: number[] = [];
  for (let i = 0; i < n; i++) {
    while (st.length > 0 && data[st[st.length - 1]] >= data[i]) {
      const j = st.pop()!;
      right[j] = i;
    }
    if (st.length > 0) {
      left[i] = st[st.length - 1];
    }
    st.push(i);
  }
  let out = 0;
  for (let i = 0; i < n; i++) {
    const ways = (i - left[i]) * (right[i] - i);
    out += data[i] * ways;
  }
  return out;
}
```

```cpp
#include <vector>

int sumOfMins(const std::vector<int>& data) {
    int n = (int)data.size();
    std::vector<int> left(n, -1);
    std::vector<int> right(n, n);
    std::vector<int> st;
    for (int i = 0; i < n; i++) {
        while ((int)st.size() > 0 && data[st[(int)st.size() - 1]] >= data[i]) {
            int j = st.back();
            st.pop_back();
            right[j] = i;
        }
        if ((int)st.size() > 0) {
            left[i] = st[(int)st.size() - 1];
        }
        st.push_back(i);
    }
    int out = 0;
    for (int i = 0; i < n; i++) {
        int ways = (i - left[i]) * (right[i] - i);
        out += data[i] * ways;
    }
    return out;
}
```

```rust
fn sum_of_mins(data: &[i32]) -> i32 {
    let n = data.len() as i32;
    let mut left = vec![-1; n as usize];
    let mut right = vec![n; n as usize];
    let mut st: Vec<i32> = vec![];
    for i in 0..n {
        while st.len() as i32 > 0 && data[st[(st.len() as i32 - 1) as usize] as usize] >= data[i as usize] {
            let j = st.pop().unwrap();
            right[j as usize] = i;
        }
        if st.len() as i32 > 0 {
            left[i as usize] = st[(st.len() as i32 - 1) as usize];
        }
        st.push(i);
    }
    let mut out: i32 = 0;
    for i in 0..n {
        let ways = (i - left[i as usize]) * (right[i as usize] - i);
        out += data[i as usize] * ways;
    }
    out
}
```

```csharp
static int SumOfMins(List<int> data)
{
    int n = data.Count;
    List<int> left = Enumerable.Repeat(-1, n).ToList();
    List<int> right = Enumerable.Repeat(n, n).ToList();
    var st = new List<int>();
    for (int i = 0; i < n; i++)
    {
        while (st.Count > 0 && data[st[st.Count - 1]] >= data[i])
        {
            int j = st[^1];
            st.RemoveAt(st.Count - 1);
            right[j] = i;
        }
        if (st.Count > 0)
        {
            left[i] = st[st.Count - 1];
        }
        st.Add(i);
    }
    int @out = 0;
    for (int i = 0; i < n; i++)
    {
        int ways = (i - left[i]) * (right[i] - i);
        @out += data[i] * ways;
    }
    return @out;
}
```
