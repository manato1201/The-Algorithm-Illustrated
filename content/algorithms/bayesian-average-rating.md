---
name: ベイズ平均(少ない評価を割り引く)
category: 情報検索・ランキング
subcategory: スコアリング
complexity: "1 件が O(1)"
summary: 「平均的な評価が C 件すでにある」とみなして足し、評価 1 件で満点の品が、いきなり 1 位になるのを防ぐ。
---

## 概要

星 5 が 1 件だけの店と、星 4.7 が 300 件の店では、後の方が信用できる。だが、ただの平均では前者が上に来てしまう。前もっての見込みを少し混ぜておけば、評価が少ない間は全体の平均に近く、増えるにつれて本当の平均へ移っていく。映画の順位表などで使われる。

## 仕組み

1. 全体の平均 m を出す
2. (C × m + 評価の合計) ÷ (C + 件数) を点数にする
3. 点数の順に並べる

## 特性・トレードオフ

- **C の決め方**: 「何件あれば信用するか」の件数
- **仲間**: 良い・悪いの 2 択なら、ウィルソンの信頼区間も使われる

## 実装例

`bayesian([[1,5],[300,1410],[12,57],[3,14],[80,336],[2,4]],10)` の結果は `[1,2,0,3,4,5]`(図と同じ入力)。

```python
def bayesian(items: list[list[int]], c: int) -> list[int]:
    # [件数, 星の合計]
    many = 0
    stars = 0
    for n, s in items:
        many += n
        stars += s
    mean = stars / many
    score: list[float] = []
    for n, s in items:
        score.append((c * mean + s) / (c + n))
    order = list(range(len(items)))
    order.sort(key=lambda i: -score[i])
    return order
```

```typescript
function bayesian(items: number[][], c: number): number[] {
  // [件数, 星の合計]
  let many = 0;
  let stars = 0;
  for (const [n, s] of items) {
    many += n;
    stars += s;
  }
  const mean = stars / many;
  const score: number[] = [];
  for (const [n, s] of items) {
    score.push((c * mean + s) / (c + n));
  }
  const order = Array.from({ length: items.length }, (_, i) => i);
  order.sort((x, y) => -score[x] - -score[y]);
  return order;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

std::vector<int> bayesian(const std::vector<std::vector<int>>& items, int c) {
    // [件数, 星の合計]
    int many = 0;
    int stars = 0;
    for (const auto& item : items) {
        int n = item[0], s = item[1];
        many += n;
        stars += s;
    }
    double mean = (double)stars / many;
    std::vector<double> score;
    for (const auto& item2 : items) {
        int n = item2[0], s = item2[1];
        score.push_back((c * mean + s) / (c + n));
    }
    std::vector<int> order = range((int)items.size());
    std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return -score[x] < -score[y]; });
    return order;
}
```

```rust
fn bayesian(items: &[Vec<i32>], c: i32) -> Vec<i32> {
    // [件数, 星の合計]
    let mut many: i32 = 0;
    let mut stars: i32 = 0;
    for item in items {
        let (n, s) = (item[0], item[1]);
        many += n;
        stars += s;
    }
    let mean = stars as f64 / many as f64;
    let mut score: Vec<f64> = vec![];
    for item in items {
        let (n, s) = (item[0], item[1]);
        score.push((c as f64 * mean + s as f64) / (c + n) as f64);
    }
    let mut order = (0..items.len() as i32).collect::<Vec<i32>>();
    order.sort_by(|&x, &y| (-score[x as usize]).partial_cmp(&(-score[y as usize])).unwrap());
    order
}
```

```csharp
static List<int> Bayesian(List<List<int>> items, int c)
{
    // [件数, 星の合計]
    int many = 0;
    int stars = 0;
    foreach (var item in items)
    {
        int n = item[0], s = item[1];
        many += n;
        stars += s;
    }
    double mean = (double)stars / many;
    var score = new List<double>();
    foreach (var item2 in items)
    {
        int n = item2[0], s = item2[1];
        score.Add((c * mean + s) / (c + n));
    }
    List<int> order = Enumerable.Range(0, items.Count).ToList();
    order = order.OrderBy(i => -score[i]).ToList();
    return order;
}
```
