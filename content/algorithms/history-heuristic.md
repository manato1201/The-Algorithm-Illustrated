---
name: ヒストリーヒューリスティック
category: ゲーム
subcategory: ゲームAI・意思決定
complexity: "1 手が O(1)"
summary: ほかの局面で枝を切れた手に点を付け、点の高い手から調べることで、枝刈りをよく効かせる。
---

## 概要

アルファベータ法は、よい手から調べるほど多くの枝を切れる。しかし「よい手」を知るには調べなければならない。1983 年、シェーファーは、少し違う局面でもよい手は似ていることに注目し、枝を切れた手を盤面と関係なく点数表に覚えておくだけで、大きく速くなることを示した。

## 仕組み

1. 点の高い手から順に調べる
2. 枝が切れたら、その手の点に「残りの深さの 2 乗」を足す
3. 次の局面でも、同じ表で並べる

## 特性・トレードオフ

- **計算量**: 表を 1 回引くだけ
- **仲間**: 同じ深さで最後に切れた 2 手だけを覚えるキラー手

## 実装例

`historyOrder([[0,0,1,0],[0,0,1,1],[0,0,1,0],[1,0,0,0],[0,0,1,0]],[3,2,3,2,3])` の結果は `[13,8]`(図と同じ入力)。

```python
def history_order(cuts: list[list[int]], depth: list[int]) -> list[int]:
    score = [0] * 4
    plain = 0
    sorted_ = 0
    for t in range(len(cuts)):
        i = 0
        while cuts[t][i] == 0:
            i += 1
        plain += i + 1
        order = list(range(4))
        order.sort(key=lambda m: -score[m])
        k = 0
        while cuts[t][order[k]] == 0:
            sorted_ += 1
            k += 1
        sorted_ += 1
        score[order[k]] += depth[t] * depth[t]
    return [plain, sorted_]
```

```typescript
function historyOrder(cuts: number[][], depth: number[]): number[] {
  const score = Array<number>(4).fill(0);
  let plain = 0;
  let sorted = 0;
  for (let t = 0; t < cuts.length; t++) {
    let i = 0;
    while (cuts[t][i] === 0) {
      i++;
    }
    plain += i + 1;
    const order = Array.from({ length: 4 }, (_, i) => i);
    order.sort((x, y) => -score[x] - -score[y]);
    let k = 0;
    while (cuts[t][order[k]] === 0) {
      sorted++;
      k++;
    }
    sorted++;
    score[order[k]] += depth[t] * depth[t];
  }
  return [plain, sorted];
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

std::vector<int> historyOrder(const std::vector<std::vector<int>>& cuts, const std::vector<int>& depth) {
    std::vector<int> score(4, 0);
    int plain = 0;
    int sorted = 0;
    for (int t = 0; t < (int)cuts.size(); t++) {
        int i = 0;
        while (cuts[t][i] == 0) {
            i++;
        }
        plain += i + 1;
        std::vector<int> order = range(4);
        std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return -score[x] < -score[y]; });
        int k = 0;
        while (cuts[t][order[k]] == 0) {
            sorted++;
            k++;
        }
        sorted++;
        score[order[k]] += depth[t] * depth[t];
    }
    return std::vector<int>{plain, sorted};
}
```

```rust
fn history_order(cuts: &[Vec<i32>], depth: &[i32]) -> Vec<i32> {
    let mut score = vec![0; 4];
    let mut plain: i32 = 0;
    let mut sorted: i32 = 0;
    for t in 0..cuts.len() as i32 {
        let mut i: i32 = 0;
        while cuts[t as usize][i as usize] == 0 {
            i += 1;
        }
        plain += i + 1;
        let mut order = (0..4).collect::<Vec<i32>>();
        order.sort_by_key(|&m| -score[m as usize]);
        let mut k: i32 = 0;
        while cuts[t as usize][order[k as usize] as usize] == 0 {
            sorted += 1;
            k += 1;
        }
        sorted += 1;
        score[order[k as usize] as usize] += depth[t as usize] * depth[t as usize];
    }
    vec![plain, sorted]
}
```

```csharp
static List<int> HistoryOrder(List<List<int>> cuts, List<int> depth)
{
    List<int> score = Enumerable.Repeat(0, 4).ToList();
    int plain = 0;
    int sorted = 0;
    for (int t = 0; t < cuts.Count; t++)
    {
        int i = 0;
        while (cuts[t][i] == 0)
        {
            i++;
        }
        plain += i + 1;
        List<int> order = Enumerable.Range(0, 4).ToList();
        order = order.OrderBy(m => -score[m]).ToList();
        int k = 0;
        while (cuts[t][order[k]] == 0)
        {
            sorted++;
            k++;
        }
        sorted++;
        score[order[k]] += depth[t] * depth[t];
    }
    return new List<int> { plain, sorted };
}
```
