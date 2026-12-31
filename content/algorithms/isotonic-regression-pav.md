---
name: 単調回帰(PAV 法)
category: 機械学習
subcategory: 教師あり学習
complexity: O(点の数)
summary: 「右へ行くほど下がらない」という約束だけを守って値を当てはめる。順番が逆になった所を、平均でまとめていく。
---

## 概要

薬の量と効き目のように、形は分からないが「増えれば下がらない」とだけ分かる場面は多い。1955 年、アイヤーたちは、逆転したとなりどうしを平均に置きかえていけば、最も近い単調な答えになることを示した。いまは、機械学習の「自信の度合い」を本当の確率に直すのにも使われる。

## 仕組み

1. 左から 1 つずつ、かたまりとして置く
2. 前のかたまりより低ければ、まとめて平均にする
3. まとめて低くなったら、さらに前ともまとめる

## 特性・トレードオフ

- **計算量**: まとめる回数は点の数より少ないので O(n)
- **結果の形**: 階段のようになる

## 実装例

`isotonic([1,3,2,4,3,2,6,5,8,7,9,8])` の結果は `[1,2.5,2.5,3,3,3,5.5,5.5,7.5,7.5,8.5,8.5]`(図と同じ入力)。

```python
def isotonic(a: list[int]) -> list[float]:
    # かたまりの合計と個数
    total: list[int] = []
    many: list[int] = []
    for v in a:
        total.append(v)
        many.append(1)
        while len(total) > 1:
            k = len(total) - 1
            if total[k - 1] * many[k] <= total[k] * many[k - 1]:
                break
            t = total.pop()
            m = many.pop()
            total[k - 1] += t
            many[k - 1] += m
    out: list[float] = []
    for k in range(len(total)):
        for i in range(many[k]):
            out.append(total[k] / many[k])
    return out
```

```typescript
function isotonic(a: number[]): number[] {
  // かたまりの合計と個数
  const total: number[] = [];
  const many: number[] = [];
  for (const v of a) {
    total.push(v);
    many.push(1);
    while (total.length > 1) {
      const k = total.length - 1;
      if (total[k - 1] * many[k] <= total[k] * many[k - 1]) {
        break;
      }
      const t = total.pop()!;
      const m = many.pop()!;
      total[k - 1] += t;
      many[k - 1] += m;
    }
  }
  const out: number[] = [];
  for (let k = 0; k < total.length; k++) {
    for (let i = 0; i < many[k]; i++) {
      out.push(total[k] / many[k]);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> isotonic(const std::vector<int>& a) {
    // かたまりの合計と個数
    std::vector<int> total;
    std::vector<int> many;
    for (int v : a) {
        total.push_back(v);
        many.push_back(1);
        while ((int)total.size() > 1) {
            int k = (int)total.size() - 1;
            if (total[k - 1] * many[k] <= total[k] * many[k - 1]) {
                break;
            }
            int t = total.back();
            total.pop_back();
            int m = many.back();
            many.pop_back();
            total[k - 1] += t;
            many[k - 1] += m;
        }
    }
    std::vector<double> out;
    for (int k = 0; k < (int)total.size(); k++) {
        for (int i = 0; i < many[k]; i++) {
            out.push_back((double)total[k] / many[k]);
        }
    }
    return out;
}
```

```rust
fn isotonic(a: &[i32]) -> Vec<f64> {
    // かたまりの合計と個数
    let mut total: Vec<i32> = vec![];
    let mut many: Vec<i32> = vec![];
    for &v in a {
        total.push(v);
        many.push(1);
        while total.len() as i32 > 1 {
            let mut k = total.len() as i32 - 1;
            if total[(k - 1) as usize] * many[k as usize] <= total[k as usize] * many[(k - 1) as usize] {
                break;
            }
            let t = total.pop().unwrap();
            let m = many.pop().unwrap();
            total[(k - 1) as usize] += t;
            many[(k - 1) as usize] += m;
        }
    }
    let mut out: Vec<f64> = vec![];
    for k in 0..total.len() as i32 {
        for i in 0..many[k as usize] {
            out.push(total[k as usize] as f64 / many[k as usize] as f64);
        }
    }
    out
}
```

```csharp
static List<double> Isotonic(List<int> a)
{
    // かたまりの合計と個数
    var total = new List<int>();
    var many = new List<int>();
    foreach (int v in a)
    {
        total.Add(v);
        many.Add(1);
        while (total.Count > 1)
        {
            int k = total.Count - 1;
            if (total[k - 1] * many[k] <= total[k] * many[k - 1])
            {
                break;
            }
            int t = total[^1];
            total.RemoveAt(total.Count - 1);
            int m = many[^1];
            many.RemoveAt(many.Count - 1);
            total[k - 1] += t;
            many[k - 1] += m;
        }
    }
    var @out = new List<double>();
    for (int k = 0; k < total.Count; k++)
    {
        for (int i = 0; i < many[k]; i++)
        {
            @out.Add((double)total[k] / many[k]);
        }
    }
    return @out;
}
```
