---
name: フィボナッチ符号
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(log n)
summary: 数をフィボナッチ数の和で表し、「11」を終わりの印にする符号。
---

## 概要

どんな自然数も、となり合わないフィボナッチ数の和でただ 1 通りに書ける(ツェッケンドルフの定理)。となり合わないので 1 が 2 つ続くことはない。だから「11」が出たら終わりだと分かる。途中が壊れても、次の 11 で立て直せる。

## 仕組み

1. n 以下で最も大きいフィボナッチ数を引く、を繰り返す
2. 使ったフィボナッチ数の場所に 1 を書く
3. 小さい方から並べ、最後に 1 を足す

## 特性・トレードオフ

- **長さ**: 約 1.44 log₂ n
- **長所**: 1 ビット壊れても、影響が広がらない
- **仲間**: 終わりの印を持つ符号(ガンマ符号などは先に長さを書く)

## 実装例

`fibonacciCode(65)` の結果は `"0100100011"`(図と同じ入力)。

```python
def fibonacci_code(n: int) -> str:
    fib = [1, 2]
    while fib[len(fib) - 1] <= n:
        fib.append(fib[len(fib) - 1] + fib[len(fib) - 2])
    fib.pop()
    bit = [0] * len(fib)
    rest = n
    for i in range(len(fib) - 1, -1, -1):
        fits = fib[i] <= rest
        if fits:
            bit[i] = 1
            rest -= fib[i]
    out = ""
    for b in bit:
        out += "1" if b == 1 else "0"
    out += "1"
    return out
```

```typescript
function fibonacciCode(n: number): string {
  const fib: number[] = [1, 2];
  while (fib[fib.length - 1] <= n) {
    fib.push(fib[fib.length - 1] + fib[fib.length - 2]);
  }
  fib.pop()!;
  const bit = Array<number>(fib.length).fill(0);
  let rest = n;
  for (let i = fib.length - 1; i >= 0; i--) {
    const fits = fib[i] <= rest;
    if (fits) {
      bit[i] = 1;
      rest -= fib[i];
    }
  }
  let out = "";
  for (const b of bit) {
    out += b === 1 ? "1" : "0";
  }
  out += "1";
  return out;
}
```

```cpp
#include <string>
#include <vector>

std::string fibonacciCode(int n) {
    std::vector<int> fib = {1, 2};
    while (fib[(int)fib.size() - 1] <= n) {
        fib.push_back(fib[(int)fib.size() - 1] + fib[(int)fib.size() - 2]);
    }
    fib.pop_back();
    std::vector<int> bit((int)fib.size(), 0);
    int rest = n;
    for (int i = (int)fib.size() - 1; i >= 0; i--) {
        bool fits = fib[i] <= rest;
        if (fits) {
            bit[i] = 1;
            rest -= fib[i];
        }
    }
    std::string out = "";
    for (int b : bit) {
        out += b == 1 ? "1" : "0";
    }
    out += "1";
    return out;
}
```

```rust
fn fibonacci_code(n: i32) -> String {
    let mut fib = vec![1, 2];
    while fib[(fib.len() as i32 - 1) as usize] <= n {
        fib.push(fib[(fib.len() as i32 - 1) as usize] + fib[(fib.len() as i32 - 2) as usize]);
    }
    fib.pop().unwrap();
    let mut bit = vec![0; (fib.len() as i32) as usize];
    let mut rest = n;
    for i in (0..=fib.len() as i32 - 1).rev() {
        let fits = fib[i as usize] <= rest;
        if fits {
            bit[i as usize] = 1;
            rest -= fib[i as usize];
        }
    }
    let mut out = "".to_string();
    for &b in &bit {
        out.push_str(&(if b == 1 { "1".to_string() } else { "0".to_string() }));
    }
    out.push_str("1");
    out
}
```

```csharp
static string FibonacciCode(int n)
{
    var fib = new List<int> { 1, 2 };
    while (fib[fib.Count - 1] <= n)
    {
        fib.Add(fib[fib.Count - 1] + fib[fib.Count - 2]);
    }
    fib.RemoveAt(fib.Count - 1);
    List<int> bit = Enumerable.Repeat(0, fib.Count).ToList();
    int rest = n;
    for (int i = fib.Count - 1; i >= 0; i--)
    {
        bool fits = fib[i] <= rest;
        if (fits)
        {
            bit[i] = 1;
            rest -= fib[i];
        }
    }
    string @out = "";
    foreach (int b in bit)
    {
        @out += b == 1 ? "1" : "0";
    }
    @out += "1";
    return @out;
}
```
