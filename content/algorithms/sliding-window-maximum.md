---
name: スライディングウィンドウ最大値
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)時間、O(k)追加メモリ
summary: 幅kの窓をずらしながら最大値を求める。候補を単調減少デックに保つと最大値が常に先頭に来る。
---

## 概要

配列の上を幅kの窓を1つずつずらしながら、各窓の最大値を求める問題である。窓ごとに走査するとO(nk)かかる。候補となる位置を単調減少のデック(両端キュー)に保持すると、窓の最大値は常にデックの先頭にあり、全体をO(n)で処理できる。時系列データの移動最大値など、実務でも使われる考え方である。

## 仕組み

1. 要素を左から取り込む。デックには「最大値の候補」となる位置だけを、値が単調減少になるよう保持する
2. 新しい要素以下の古い候補は、今後どの窓でも最大値になれない(新しい要素が同等以上で、しかも長く窓に残る)ため、デックの末尾から捨てる
3. 窓から外れた位置がデックの先頭にあれば、先頭から捨てる
4. 窓が幅kに満ちたら、デックの先頭の値がその窓の最大値

## 特性・トレードオフ

- **計算量**: 各要素はデックに入る・出るが1回ずつなのでO(n)時間。デックは最大で窓幅k程度の大きさ(ただしTypeScript・C#版は先頭を添字で管理するため配列自体はO(n)まで伸びる)。窓幅は1≦k≦nを前提とする
- **考え方の核**: 「自分より大きくて新しい要素が来たら、古い候補は二度と最大値になれない」という支配関係による候補の剪定
- **変種**: 比較を逆にすれば窓の最小値、両方保持すれば窓の最大値と最小値の差なども求められる
- **注意**: デックには値ではなく位置を入れること。窓から外れたかどうかの判定に位置が必要になる

## 実装例

```python
from collections import deque

def sliding_window_maximum(arr: list[int], k: int) -> list[int]:
    dq: deque[int] = deque()  # 最大値候補の位置(値は単調減少)
    result = []
    for i, v in enumerate(arr):
        while dq and dq[0] <= i - k:
            dq.popleft()  # 窓から外れた候補を捨てる
        while dq and arr[dq[-1]] <= v:
            dq.pop()  # もう最大値になれない候補を捨てる
        dq.append(i)
        if i >= k - 1:
            result.append(arr[dq[0]])
    return result
```

```typescript
function slidingWindowMaximum(arr: number[], k: number): number[] {
  const deque: number[] = []; // 最大値候補の位置(値は単調減少)
  let head = 0; // 先頭の取り出しは添字を進めて済ませる
  const result: number[] = [];
  for (let i = 0; i < arr.length; i++) {
    while (head < deque.length && deque[head] <= i - k) head++;
    while (deque.length > head && arr[deque[deque.length - 1]] <= arr[i]) {
      deque.pop(); // もう最大値になれない候補を捨てる
    }
    deque.push(i);
    if (i >= k - 1) result.push(arr[deque[head]]);
  }
  return result;
}
```

```cpp
#include <deque>
#include <vector>

std::vector<int> slidingWindowMaximum(const std::vector<int>& arr, int k) {
    std::deque<int> dq;  // 最大値候補の位置(値は単調減少)
    std::vector<int> result;
    for (int i = 0; i < static_cast<int>(arr.size()); i++) {
        while (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && arr[dq.back()] <= arr[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) result.push_back(arr[dq.front()]);
    }
    return result;
}
```

```rust
use std::collections::VecDeque;

fn sliding_window_maximum(arr: &[i32], k: usize) -> Vec<i32> {
    let mut dq: VecDeque<usize> = VecDeque::new(); // 最大値候補の位置(値は単調減少)
    let mut result = Vec::new();
    for i in 0..arr.len() {
        while let Some(&front) = dq.front() {
            if front + k > i {
                break;
            }
            dq.pop_front(); // 窓から外れた候補を捨てる
        }
        while let Some(&back) = dq.back() {
            if arr[back] > arr[i] {
                break;
            }
            dq.pop_back(); // もう最大値になれない候補を捨てる
        }
        dq.push_back(i);
        if i + 1 >= k {
            result.push(arr[*dq.front().unwrap()]);
        }
    }
    result
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static int[] SlidingWindowMaximum(int[] arr, int k)
{
    // 最大値候補の位置(値は単調減少)。先頭の取り出しは添字で管理する
    var deque = new List<int>();
    int head = 0;
    var result = new List<int>();
    for (int i = 0; i < arr.Length; i++)
    {
        while (head < deque.Count && deque[head] <= i - k) head++;
        while (deque.Count > head && arr[deque[deque.Count - 1]] <= arr[i])
        {
            deque.RemoveAt(deque.Count - 1); // もう最大値になれない候補を捨てる
        }
        deque.Add(i);
        if (i >= k - 1) result.Add(arr[deque[head]]);
    }
    return result.ToArray();
}
```
