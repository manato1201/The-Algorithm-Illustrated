---
name: 次に大きい要素(Next Greater Element)
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)時間、O(n)追加メモリ
summary: 各要素について右側で最初に自分より大きくなる値を、単調スタックでまとめて確定させる。
---

## 概要

各要素について「右側で最初に自分より大きくなる値」を求める問題である。素朴に右へ探すと最悪O(n²)かかるが、答えが未確定の要素を単調非増加スタック(等しい値は積んだままにする)に積んでおくと、大きい値が現れた瞬間に、その値より小さい待機中の要素すべての答えが一斉に確定する。単調スタックの最も基本的な応用として知られる。

## 仕組み

1. 要素を左から見る。答えが未確定の位置をスタックに積んでおく(スタック内の値は単調非増加に保たれる)
2. 今の値がスタック頂点の値より大きければ、頂点の要素にとって「次に大きい要素」は今の値で確定するので、取り出して答えを記録する
3. 取り出せるだけ取り出したら、今の位置をスタックに積む
4. 最後までスタックに残った要素は、右に大きい要素がないので答えは-1

## 特性・トレードオフ

- **計算量**: 各要素は積む・取り出すが1回ずつなのでO(n)時間、スタックにO(n)メモリ
- **変種**: 「次に小さい要素」「左側で最初に大きい要素」「循環配列版」など、比較の向きと走査方向を変えるだけで多くの変種に対応できる
- **等しい値の扱い**: 「より大きい」を厳密に取るか「以上」にするかで、等しい値が答えになるかどうかが変わる。問題文の定義に合わせる。なお答えの-1は「なし」の印であり、-1自体が次の大きい要素になる入力([-2, -1]など)とは区別できない
- **応用**: 株価の「何日後に高値を更新するか」、ヒストグラムの最大長方形など、境界を求める問題の部品になる

## 実装例

```python
def next_greater_element(arr: list[int]) -> list[int]:
    answer = [-1] * len(arr)
    stack: list[int] = []  # 答え待ちの位置(値は単調非増加)
    for i, v in enumerate(arr):
        while stack and arr[stack[-1]] < v:
            answer[stack.pop()] = v
        stack.append(i)
    return answer
```

```typescript
function nextGreaterElement(arr: number[]): number[] {
  const answer = new Array<number>(arr.length).fill(-1);
  const stack: number[] = []; // 答え待ちの位置(値は単調非増加)
  for (let i = 0; i < arr.length; i++) {
    while (stack.length > 0 && arr[stack[stack.length - 1]] < arr[i]) {
      answer[stack.pop() as number] = arr[i];
    }
    stack.push(i);
  }
  return answer;
}
```

```cpp
#include <vector>

std::vector<int> nextGreaterElement(const std::vector<int>& arr) {
    std::vector<int> answer(arr.size(), -1);
    std::vector<int> stack;  // 答え待ちの位置(値は単調非増加)
    for (int i = 0; i < static_cast<int>(arr.size()); i++) {
        while (!stack.empty() && arr[stack.back()] < arr[i]) {
            answer[stack.back()] = arr[i];
            stack.pop_back();
        }
        stack.push_back(i);
    }
    return answer;
}
```

```rust
fn next_greater_element(arr: &[i32]) -> Vec<i32> {
    let mut answer = vec![-1; arr.len()];
    let mut stack: Vec<usize> = Vec::new(); // 答え待ちの位置(値は単調非増加)
    for i in 0..arr.len() {
        while let Some(&top) = stack.last() {
            if arr[top] >= arr[i] {
                break;
            }
            answer[top] = arr[i];
            stack.pop();
        }
        stack.push(i);
    }
    answer
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static int[] NextGreaterElement(int[] arr)
{
    var answer = new int[arr.Length];
    Array.Fill(answer, -1);
    var stack = new List<int>(); // 答え待ちの位置(値は単調非増加)
    for (int i = 0; i < arr.Length; i++)
    {
        while (stack.Count > 0 && arr[stack[stack.Count - 1]] < arr[i])
        {
            answer[stack[stack.Count - 1]] = arr[i];
            stack.RemoveAt(stack.Count - 1);
        }
        stack.Add(i);
    }
    return answer;
}
```
