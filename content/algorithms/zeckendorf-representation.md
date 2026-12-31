---
name: ゼッケンドルフ表現
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(log n)
summary: どんな数も「となり合わないフィボナッチ数」の和として、ただ 1 通りに書ける。大きい方から引くだけで求まる。
---

## 概要

1972 年、ベルギーの医師で数学好きのゼッケンドルフが発表した。となり合う 2 つは足すと次の数になるので、使わなくてよい。すると、書き方が 1 通りに決まる。「1 が 2 つ続いたら終わり」と読めるので、途中が壊れても立ち直れる、数の書き方にも使われる。

## 仕組み

1. n 以下のフィボナッチ数を並べる
2. いちばん大きい物から見て、引けるなら引く
3. 引いた次の数は、必ず引けない
4. 0 になるまで続ける

## 特性・トレードオフ

- **符号**: 使った所を 1、使わない所を 0 と書き、最後に 1 を足す
- **ゲーム**: 石取りの「フィボナッチ・ニム」の必勝法になる

## 実装例

`zeckendorf(100)` の結果は `[89,8,3]`(図と同じ入力)。

```python
def zeckendorf(n: int) -> list[int]:
    fib = [1, 2]
    out: list[int] = []
    while fib[len(fib) - 1] + fib[len(fib) - 2] <= n:
        fib.append(fib[len(fib) - 1] + fib[len(fib) - 2])
    left = n
    for i in range(len(fib) - 1, -1, -1):
        use = fib[i] <= left
        if use:
            left -= fib[i]
            out.append(fib[i])
        if left == 0:
            break
    return out
```

```typescript
function zeckendorf(n: number): number[] {
  const fib = [1, 2];
  const out: number[] = [];
  while (fib[fib.length - 1] + fib[fib.length - 2] <= n) {
    fib.push(fib[fib.length - 1] + fib[fib.length - 2]);
  }
  let left = n;
  for (let i = fib.length - 1; i >= 0; i--) {
    const use = fib[i] <= left;
    if (use) {
      left -= fib[i];
      out.push(fib[i]);
    }
    if (left === 0) {
      break;
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> zeckendorf(int n) {
    std::vector<int> fib = {1, 2};
    std::vector<int> out;
    while (fib[(int)fib.size() - 1] + fib[(int)fib.size() - 2] <= n) {
        fib.push_back(fib[(int)fib.size() - 1] + fib[(int)fib.size() - 2]);
    }
    int left = n;
    for (int i = (int)fib.size() - 1; i >= 0; i--) {
        bool use = fib[i] <= left;
        if (use) {
            left -= fib[i];
            out.push_back(fib[i]);
        }
        if (left == 0) {
            break;
        }
    }
    return out;
}
```

```rust
fn zeckendorf(n: i32) -> Vec<i32> {
    let mut fib = vec![1, 2];
    let mut out: Vec<i32> = vec![];
    while fib[(fib.len() as i32 - 1) as usize] + fib[(fib.len() as i32 - 2) as usize] <= n {
        fib.push(fib[(fib.len() as i32 - 1) as usize] + fib[(fib.len() as i32 - 2) as usize]);
    }
    let mut left = n;
    for i in (0..=fib.len() as i32 - 1).rev() {
        let use_ = fib[i as usize] <= left;
        if use_ {
            left -= fib[i as usize];
            out.push(fib[i as usize]);
        }
        if left == 0 {
            break;
        }
    }
    out
}
```

```csharp
static List<int> Zeckendorf(int n)
{
    var fib = new List<int> { 1, 2 };
    var @out = new List<int>();
    while (fib[fib.Count - 1] + fib[fib.Count - 2] <= n)
    {
        fib.Add(fib[fib.Count - 1] + fib[fib.Count - 2]);
    }
    int left = n;
    for (int i = fib.Count - 1; i >= 0; i--)
    {
        bool use = fib[i] <= left;
        if (use)
        {
            left -= fib[i];
            @out.Add(fib[i]);
        }
        if (left == 0)
        {
            break;
        }
    }
    return @out;
}
```
