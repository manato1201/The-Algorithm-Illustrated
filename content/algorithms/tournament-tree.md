---
name: トーナメント木
category: データ構造
subcategory: 木構造
complexity: 作成 O(n)、更新 O(log n)
summary: 勝ち抜き戦の表のように、2 つずつ比べた結果を上に積み上げる木。
---

## 概要

優勝者が抜けた後の 2 位を決めるとき、全部やり直す必要はない。優勝者が戦った道だけをやり直せばよい。たくさんの列を同時に合わせる外部ソートで、次に小さいものを選ぶ道具として使われてきた。

## 仕組み

1. 葉に値を並べ、2 つずつ比べて小さい方を上へ送る
2. 根がいちばん小さい値
3. 取り出したら葉を無限大にし、その葉から根までだけを比べ直す

## 特性・トレードオフ

- **計算量**: 作るのに n − 1 回、取り出しごとに log n 回の比較
- **負けた方を残す形**: 比べる相手を探す手間が半分になる(敗者木)

## 実装例

`tournament([6,3,8,5,9,1,7,4])` の結果は `[1,3,4,5]`(図と同じ入力)。

```python
def tournament(a: list[int]) -> list[int]:
    n = len(a)
    win = [10**9] * (2 * n)
    out: list[int] = []
    for i in range(n):
        win[n + i] = a[i]
    for v in range(n - 1, 0, -1):
        win[v] = min(win[2 * v], win[2 * v + 1])
    for t in range(4):
        out.append(win[1])
        v = 1
        while v < n:
            v = 2 * v if win[2 * v] == win[1] else 2 * v + 1
        win[v] = 10**9
        v = v // 2
        while v > 0:
            win[v] = min(win[2 * v], win[2 * v + 1])
            v = v // 2
    return out
```

```typescript
function tournament(a: number[]): number[] {
  const n = a.length;
  const win = Array<number>(2 * n).fill(1e9);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    win[n + i] = a[i];
  }
  for (let v = n - 1; v > 0; v--) {
    win[v] = Math.min(win[2 * v], win[2 * v + 1]);
  }
  for (let t = 0; t < 4; t++) {
    out.push(win[1]);
    let v = 1;
    while (v < n) {
      v = win[2 * v] === win[1] ? 2 * v : 2 * v + 1;
    }
    win[v] = 1e9;
    v = Math.floor(v / 2);
    while (v > 0) {
      win[v] = Math.min(win[2 * v], win[2 * v + 1]);
      v = Math.floor(v / 2);
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> tournament(const std::vector<int>& a) {
    int n = (int)a.size();
    std::vector<int> win(2 * n, 1000000000);
    std::vector<int> out;
    for (int i = 0; i < n; i++) {
        win[n + i] = a[i];
    }
    for (int v = n - 1; v > 0; v--) {
        win[v] = std::min(win[2 * v], win[2 * v + 1]);
    }
    for (int t = 0; t < 4; t++) {
        out.push_back(win[1]);
        int v = 1;
        while (v < n) {
            v = win[2 * v] == win[1] ? 2 * v : 2 * v + 1;
        }
        win[v] = 1000000000;
        v = v / 2;
        while (v > 0) {
            win[v] = std::min(win[2 * v], win[2 * v + 1]);
            v = v / 2;
        }
    }
    return out;
}
```

```rust
fn tournament(a: &[i32]) -> Vec<i32> {
    let n = a.len() as i32;
    let mut win = vec![1_000_000_000; (2 * n) as usize];
    let mut out: Vec<i32> = vec![];
    for i in 0..n {
        win[(n + i) as usize] = a[i as usize];
    }
    for v in (1..=n - 1).rev() {
        win[v as usize] = win[(2 * v) as usize].min(win[(2 * v + 1) as usize]);
    }
    for t in 0..4 {
        out.push(win[1]);
        let mut v: i32 = 1;
        while v < n {
            v = if win[(2 * v) as usize] == win[1] { 2 * v } else { 2 * v + 1 };
        }
        win[v as usize] = 1_000_000_000;
        v = v / 2;
        while v > 0 {
            win[v as usize] = win[(2 * v) as usize].min(win[(2 * v + 1) as usize]);
            v = v / 2;
        }
    }
    out
}
```

```csharp
static List<int> Tournament(List<int> a)
{
    int n = a.Count;
    List<int> win = Enumerable.Repeat(1_000_000_000, 2 * n).ToList();
    var @out = new List<int>();
    for (int i = 0; i < n; i++)
    {
        win[n + i] = a[i];
    }
    for (int v = n - 1; v > 0; v--)
    {
        win[v] = Math.Min(win[2 * v], win[2 * v + 1]);
    }
    for (int t = 0; t < 4; t++)
    {
        @out.Add(win[1]);
        int v = 1;
        while (v < n)
        {
            v = win[2 * v] == win[1] ? 2 * v : 2 * v + 1;
        }
        win[v] = 1_000_000_000;
        v = v / 2;
        while (v > 0)
        {
            win[v] = Math.Min(win[2 * v], win[2 * v + 1]);
            v = v / 2;
        }
    }
    return @out;
}
```
