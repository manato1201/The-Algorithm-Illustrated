---
name: ラプラス平滑化
category: 自然言語処理
subcategory: 言語モデル・分散表現
complexity: O(語彙の数)
summary: どの言葉も 1 回多く見たことにして、見たことのない言葉の確率を 0 にしない。
---

## 概要

18 世紀、ラプラスは「太陽が明日も昇る確率」を考え、起きた回数に 1 を足して計算した。言葉の続き方を数えるときも、たまたま出てこなかった組み合わせを「絶対にない」とすると、文全体の確率が 0 になってしまう。1 を足すだけで、それを防げる。

## 仕組み

1. 言葉ごとに、続いた回数を数える
2. すべての回数に 1 を足す
3. 合計(もとの合計 + 語彙の数)で割って確率にする

## 特性・トレードオフ

- **弱点**: 語彙が多いと、見ていない言葉に確率を配りすぎる
- **改良**: 足す数を小さくする、ほかの平滑化を使う

## 実装例

`addOne([5,3,1,1,0,0])` の結果は `[0.375,0.25,0.125,0.125,0.0625,0.0625]`(図と同じ入力)。

```python
def add_one(count: list[int]) -> list[float]:
    total = 0
    for c in count:
        total += c
    out: list[float] = []
    for i in range(len(count)):
        out.append((count[i] + 1) / (total + len(count)))
    return out
```

```typescript
function addOne(count: number[]): number[] {
  let total = 0;
  for (const c of count) {
    total += c;
  }
  const out: number[] = [];
  for (let i = 0; i < count.length; i++) {
    out.push((count[i] + 1) / (total + count.length));
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> addOne(const std::vector<int>& count) {
    int total = 0;
    for (int c : count) {
        total += c;
    }
    std::vector<double> out;
    for (int i = 0; i < (int)count.size(); i++) {
        out.push_back((double)(count[i] + 1) / (total + (int)count.size()));
    }
    return out;
}
```

```rust
fn add_one(count: &[i32]) -> Vec<f64> {
    let mut total: i32 = 0;
    for &c in count {
        total += c;
    }
    let mut out: Vec<f64> = vec![];
    for i in 0..count.len() as i32 {
        out.push((count[i as usize] + 1) as f64 / (total + count.len() as i32) as f64);
    }
    out
}
```

```csharp
static List<double> AddOne(List<int> count)
{
    int total = 0;
    foreach (int c in count)
    {
        total += c;
    }
    var @out = new List<double>();
    for (int i = 0; i < count.Count; i++)
    {
        @out.Add((double)(count[i] + 1) / (total + count.Count));
    }
    return @out;
}
```
