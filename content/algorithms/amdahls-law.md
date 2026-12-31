---
name: アムダールの法則
category: 並行処理・並列アルゴリズム
subcategory: 並列計算パターン
complexity: O(1)
summary: 分けられない仕事が少しでもあると、計算機を何台に増やしても、速さには上限があることを表す。
---

## 概要

1967 年、小さな計算機をたくさん並べれば大型機に勝てる、という主張に対して、アムダールは「1 人でしかできない部分」が残ることを指摘した。5% でも残れば、何万台使っても 20 倍までしか速くならない。並列化の前に、まず確かめる計算として知られる。

## 仕組み

1. 全体を、分けられる部分とそうでない部分に分ける
2. 分けられる部分だけが、台数で割った時間になる
3. 速さの倍率は 1 ÷ (残り + 分けられる部分 ÷ 台数)

## 特性・トレードオフ

- **上限**: 1 ÷ 分けられない割合
- **反対の見方**: 問題も大きくすれば効く(グスタフソンの法則)

## 実装例

`amdahl(10,90,[1,2,4,8,16,64])` の結果は `[1,1.8182,3.0769,4.7059,6.4,8.7671]`(図と同じ入力)。

```python
def amdahl(serial: int, shared: int, cpu: list[int]) -> list[float]:
    out: list[float] = []
    for p in cpu:
        time = serial + shared / p
        out.append((serial + shared) / time)
    return out
```

```typescript
function amdahl(serial: number, shared: number, cpu: number[]): number[] {
  const out: number[] = [];
  for (const p of cpu) {
    const time = serial + shared / p;
    out.push((serial + shared) / time);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> amdahl(int serial, int shared, const std::vector<int>& cpu) {
    std::vector<double> out;
    for (int p : cpu) {
        double time_ = serial + (double)shared / p;
        out.push_back((serial + shared) / time_);
    }
    return out;
}
```

```rust
fn amdahl(serial: i32, shared: i32, cpu: &[i32]) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for &p in cpu {
        let time = serial as f64 + shared as f64 / p as f64;
        out.push((serial + shared) as f64 / time);
    }
    out
}
```

```csharp
static List<double> Amdahl(int serial, int shared, List<int> cpu)
{
    var @out = new List<double>();
    foreach (int p in cpu)
    {
        double time = serial + (double)shared / p;
        @out.Add((serial + shared) / time);
    }
    return @out;
}
```
