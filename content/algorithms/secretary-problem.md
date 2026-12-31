---
name: 秘書問題(いつ決めるか)
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(n²)
summary: "1 人ずつ会って、その場で決めるしかないとき、初めの約 37% は見送り、その後で今までの最高を超えた人に決めるのが最良。"
---

## 概要

1950 年代に広まり、1960 年に雑誌の数学パズルとして知られた。後戻りできない決め方の代表で、家探しや駐車場にもたとえられる。後ろから順に「ここで決めた場合」と「先へ進んだ場合」の見込みを比べると、見送る人数が全体の 1/e に近づくことが分かる。

## 仕組み

1. 最後の人から逆に、勝つ見込みを計算する
2. i 番目が今までの最高なら、本当の最高である見込みは i ÷ n
3. 先へ進んだときの見込みより大きければ、決める
4. 決めてよくなる最初の i の手前までを見送る

## 特性・トレードオフ

- **勝つ見込み**: 人数が多くても、約 37% ある

## 実装例

`secretary(12)` の結果は `4`(図と同じ入力)。

```python
def secretary(n: int) -> int:
    go = [0.0] * (n + 2)
    skip = 0
    for i in range(n, 0, -1):
        # i 番目が今までの最高になる確率は 1/i
        take = i / n
        go[i] = max(take, go[i + 1]) / i + go[i + 1] * (i - 1) / i
        if take < go[i + 1]:
            skip = max(skip, i)
    return skip
```

```typescript
function secretary(n: number): number {
  const go = Array<number>(n + 2).fill(0.0);
  let skip = 0;
  for (let i = n; i >= 1; i--) {
    // i 番目が今までの最高になる確率は 1/i
    const take = i / n;
    go[i] = Math.max(take, go[i + 1]) / i + go[i + 1] * (i - 1) / i;
    if (take < go[i + 1]) {
      skip = Math.max(skip, i);
    }
  }
  return skip;
}
```

```cpp
#include <algorithm>
#include <vector>

int secretary(int n) {
    std::vector<double> go(n + 2, 0.0);
    int skip = 0;
    for (int i = n; i >= 1; i--) {
        // i 番目が今までの最高になる確率は 1/i
        double take = (double)i / n;
        go[i] = std::max(take, go[i + 1]) / i + go[i + 1] * (i - 1) / i;
        if (take < go[i + 1]) {
            skip = std::max(skip, i);
        }
    }
    return skip;
}
```

```rust
fn secretary(n: i32) -> i32 {
    let mut go = vec![0.0_f64; (n + 2) as usize];
    let mut skip: i32 = 0;
    for i in (1..=n).rev() {
        // i 番目が今までの最高になる確率は 1/i
        let take = i as f64 / n as f64;
        go[i as usize] = take.max(go[(i + 1) as usize]) / i as f64 + go[(i + 1) as usize] * (i - 1) as f64 / i as f64;
        if take < go[(i + 1) as usize] {
            skip = skip.max(i);
        }
    }
    skip
}
```

```csharp
static int Secretary(int n)
{
    List<double> go = Enumerable.Repeat(0.0, n + 2).ToList();
    int skip = 0;
    for (int i = n; i >= 1; i--)
    {
        // i 番目が今までの最高になる確率は 1/i
        double take = (double)i / n;
        go[i] = Math.Max(take, go[i + 1]) / i + go[i + 1] * (i - 1) / i;
        if (take < go[i + 1])
        {
            skip = Math.Max(skip, i);
        }
    }
    return skip;
}
```
