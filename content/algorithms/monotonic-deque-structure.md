---
name: 単調両端キュー
category: データ構造
subcategory: 区間・累積クエリ構造
complexity: ならし O(1)
summary: もう答えになれない値を捨てながら、窓の中の最大をいつも先頭に保つ。
---

## 概要

後から来た値の方が大きければ、前の小さい値は「先に出ていく上に小さい」ので、二度と最大になれない。それを捨て続けると、列はいつも大きい順に並び、先頭が最大になる。捨てても困らないものを捨てる、という考えの手本。

## 仕組み

1. 新しい値より小さいものを、後ろから捨てる
2. 新しい値を後ろに入れる
3. 窓から外れた先頭を捨てる。先頭が最大

## 特性・トレードオフ

- **計算量**: どの値も 1 回入って 1 回出るだけ
- **持つもの**: 値ではなく番号。窓から外れたかどうかが分かる
- **使いどころ**: 窓の最大、動的計画法の高速化

## 実装例

`windowMax([4,2,12,3,8,6,5,9],3)` の結果は `[12,12,12,8,8,9]`(図と同じ入力)。

```python
def window_max(a: list[int], w: int) -> list[int]:
    line: list[int] = []
    out: list[int] = []
    for i in range(len(a)):
        while len(line) > 0 and a[line[len(line) - 1]] <= a[i]:
            line.pop()
        line.append(i)
        if line[0] <= i - w:
            line = line[1:]
        if i >= w - 1:
            out.append(a[line[0]])
    return out
```

```typescript
function windowMax(a: number[], w: number): number[] {
  let line: number[] = [];
  const out: number[] = [];
  for (let i = 0; i < a.length; i++) {
    while (line.length > 0 && a[line[line.length - 1]] <= a[i]) {
      line.pop()!;
    }
    line.push(i);
    if (line[0] <= i - w) {
      line = line.slice(1);
    }
    if (i >= w - 1) {
      out.push(a[line[0]]);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> windowMax(const std::vector<int>& a, int w) {
    std::vector<int> line;
    std::vector<int> out;
    for (int i = 0; i < (int)a.size(); i++) {
        while ((int)line.size() > 0 && a[line[(int)line.size() - 1]] <= a[i]) {
            line.pop_back();
        }
        line.push_back(i);
        if (line[0] <= i - w) {
            line = std::vector<int>(line.begin() + 1, line.end());
        }
        if (i >= w - 1) {
            out.push_back(a[line[0]]);
        }
    }
    return out;
}
```

```rust
fn window_max(a: &[i32], w: i32) -> Vec<i32> {
    let mut line: Vec<i32> = vec![];
    let mut out: Vec<i32> = vec![];
    for i in 0..a.len() as i32 {
        while line.len() as i32 > 0 && a[line[(line.len() as i32 - 1) as usize] as usize] <= a[i as usize] {
            line.pop().unwrap();
        }
        line.push(i);
        if line[0] <= i - w {
            line = line[1..].to_vec();
        }
        if i >= w - 1 {
            out.push(a[line[0] as usize]);
        }
    }
    out
}
```

```csharp
static List<int> WindowMax(List<int> a, int w)
{
    var line = new List<int>();
    var @out = new List<int>();
    for (int i = 0; i < a.Count; i++)
    {
        while (line.Count > 0 && a[line[line.Count - 1]] <= a[i])
        {
            line.RemoveAt(line.Count - 1);
        }
        line.Add(i);
        if (line[0] <= i - w)
        {
            line = line.GetRange(1, line.Count - 1);
        }
        if (i >= w - 1)
        {
            @out.Add(a[line[0]]);
        }
    }
    return @out;
}
```
