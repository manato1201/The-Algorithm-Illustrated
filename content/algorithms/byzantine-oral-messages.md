---
name: ビザンチン将軍問題(口頭の知らせ)
category: 分散システム
subcategory: 合意形成
complexity: 知らせは O(人数²)(裏切り 1 人)
summary: うそをつく仲間が混じっていても、聞いた命令を互いに伝え合って多数決を取れば、正直な者どうしは同じ決定になる。
---

## 概要

1982 年、ランポートたちは、裏切り者のいる将軍たちの話として、こわれた機械がでたらめを言う場合の合意を考えた。3 人のうち 1 人がうそをつくと決められないが、4 人いれば決められる。一般に、うそつきの 3 倍より多くの人数が必要になる。飛行機の制御や、暗号資産の仕組みにもつながった。

## 仕組み

1. 司令官が、全員に命令を送る
2. 受けた者どうしが「自分はこう聞いた」と伝え合う
3. 自分が聞いた分も入れて、多数決で決める

## 特性・トレードオフ

- **必要な人数**: うそつき f 人に対して 3f + 1 人
- **署名を使えば**: うそを見破れるので、少ない人数で済む

## 実装例

`oral(4,1,[0,2])` の結果は `[[1,1,1],[1,1,1]]`(図と同じ入力)。

```python
def oral(n: int, order: int, liars: list[int]) -> list[list[int]]:
    # liar = 0 なら司令官がうそつき。ほかは、その副官がうそつき
    out: list[list[int]] = []
    for liar in liars:
        heard = [0] * n
        said = [[-1] * n for _ in range(n)]
        for i in range(1, n):
            heard[i] = 1 - order if liar == 0 and i == 2 else order
            said[i][0] = heard[i]
        for j in range(1, n):
            for i in range(1, n):
                if i == j:
                    continue
                said[i][j] = 1 - heard[j] if j == liar else heard[j]
        plan: list[int] = []
        for i in range(1, n):
            yes = 0
            for j in range(n):
                if said[i][j] == 1:
                    yes += 1
            plan.append(1 if yes * 2 > n - 1 else 0)
        out.append(plan)
    return out
```

```typescript
function oral(n: number, order: number, liars: number[]): number[][] {
  // liar = 0 なら司令官がうそつき。ほかは、その副官がうそつき
  const out: number[][] = [];
  for (const liar of liars) {
    const heard = Array<number>(n).fill(0);
    const said = Array.from({ length: n }, () => Array<number>(n).fill(-1));
    for (let i = 1; i < n; i++) {
      heard[i] = liar === 0 && i === 2 ? 1 - order : order;
      said[i][0] = heard[i];
    }
    for (let j = 1; j < n; j++) {
      for (let i = 1; i < n; i++) {
        if (i === j) {
          continue;
        }
        said[i][j] = j === liar ? 1 - heard[j] : heard[j];
      }
    }
    const plan: number[] = [];
    for (let i = 1; i < n; i++) {
      let yes = 0;
      for (let j = 0; j < n; j++) {
        if (said[i][j] === 1) {
          yes++;
        }
      }
      plan.push(yes * 2 > n - 1 ? 1 : 0);
    }
    out.push(plan);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> oral(int n, int order, const std::vector<int>& liars) {
    // liar = 0 なら司令官がうそつき。ほかは、その副官がうそつき
    std::vector<std::vector<int>> out;
    for (int liar : liars) {
        std::vector<int> heard(n, 0);
        std::vector<std::vector<int>> said(n, std::vector<int>(n, -1));
        for (int i = 1; i < n; i++) {
            heard[i] = liar == 0 && i == 2 ? 1 - order : order;
            said[i][0] = heard[i];
        }
        for (int j = 1; j < n; j++) {
            for (int i = 1; i < n; i++) {
                if (i == j) {
                    continue;
                }
                said[i][j] = j == liar ? 1 - heard[j] : heard[j];
            }
        }
        std::vector<int> plan;
        for (int i = 1; i < n; i++) {
            int yes = 0;
            for (int j = 0; j < n; j++) {
                if (said[i][j] == 1) {
                    yes++;
                }
            }
            plan.push_back(yes * 2 > n - 1 ? 1 : 0);
        }
        out.push_back(plan);
    }
    return out;
}
```

```rust
fn oral(n: i32, order: i32, liars: &[i32]) -> Vec<Vec<i32>> {
    // liar = 0 なら司令官がうそつき。ほかは、その副官がうそつき
    let mut out: Vec<Vec<i32>> = vec![];
    for &liar in liars {
        let mut heard = vec![0; n as usize];
        let mut said = vec![vec![-1; n as usize]; n as usize];
        for i in 1..n {
            heard[i as usize] = if liar == 0 && i == 2 { 1 - order } else { order };
            said[i as usize][0] = heard[i as usize];
        }
        for j in 1..n {
            for i in 1..n {
                if i == j {
                    continue;
                }
                said[i as usize][j as usize] = if j == liar { 1 - heard[j as usize] } else { heard[j as usize] };
            }
        }
        let mut plan: Vec<i32> = vec![];
        for i in 1..n {
            let mut yes: i32 = 0;
            for j in 0..n {
                if said[i as usize][j as usize] == 1 {
                    yes += 1;
                }
            }
            plan.push(if yes * 2 > n - 1 { 1 } else { 0 });
        }
        out.push(plan.clone());
    }
    out
}
```

```csharp
static List<List<int>> Oral(int n, int order, List<int> liars)
{
    // liar = 0 なら司令官がうそつき。ほかは、その副官がうそつき
    var @out = new List<List<int>>();
    foreach (int liar in liars)
    {
        List<int> heard = Enumerable.Repeat(0, n).ToList();
        List<List<int>> said = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(-1, n).ToList()).ToList();
        for (int i = 1; i < n; i++)
        {
            heard[i] = liar == 0 && i == 2 ? 1 - order : order;
            said[i][0] = heard[i];
        }
        for (int j = 1; j < n; j++)
        {
            for (int i = 1; i < n; i++)
            {
                if (i == j)
                {
                    continue;
                }
                said[i][j] = j == liar ? 1 - heard[j] : heard[j];
            }
        }
        var plan = new List<int>();
        for (int i = 1; i < n; i++)
        {
            int yes = 0;
            for (int j = 0; j < n; j++)
            {
                if (said[i][j] == 1)
                {
                    yes++;
                }
            }
            plan.Add(yes * 2 > n - 1 ? 1 : 0);
        }
        @out.Add(plan);
    }
    return @out;
}
```
