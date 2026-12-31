---
name: ダイクストラ・ショルテンの終わりの検出
category: 分散システム
subcategory: 障害検出・選出
complexity: 知らせの数に比例
summary: 仕事を頼んだ相手から「済んだ」が全部返ったら、自分も親へ返す。根に返ってきたとき、全体が終わったと分かる。
---

## 概要

あちこちの機械が互いに仕事を頼み合うと、「全部終わった」のがいつなのか、だれにも見えない。いま静かでも、途中の知らせが新しい仕事を起こすかもしれない。1980 年、ダイクストラとショルテンは、頼んだ順を木にして、葉から返事を返す方法を考えた。

## 仕組み

1. 初めて頼まれた相手を「親」として覚える
2. 2 度目からは、すぐに返事をする
3. 自分の仕事が済み、頼んだ分の返事が全部そろったら、親へ返す
4. 根の返事がそろったら、全体が終わり

## 特性・トレードオフ

- **知らせの数**: 頼んだ数と同じだけの返事が増える
- **長所**: 終わりを、早すぎず確実に知らせる

## 実装例

`termination(7,[[0,1],[0,2],[1,3],[1,4],[2,4],[4,5],[2,6]])` の結果は `[7,7]`(図と同じ入力)。

```python
def termination(n: int, calls: list[list[int]]) -> list[int]:
    parent = [-1] * n
    debt = [0] * n
    done = [0] * n
    parent[0] = 0
    sent = 0
    back = 0
    for a, b in calls:
        sent += 1
        debt[a] += 1
        if parent[b] < 0:
            parent[b] = a
        else:
            debt[a] -= 1
            back += 1
    while done[0] == 0:
        for v in range(n - 1, -1, -1):
            if done[v] == 1 or debt[v] > 0:
                continue
            done[v] = 1
            if v > 0:
                debt[parent[v]] -= 1
                back += 1
            break
    return [sum(done), back]
```

```typescript
function termination(n: number, calls: number[][]): number[] {
  const parent = Array<number>(n).fill(-1);
  const debt = Array<number>(n).fill(0);
  const done = Array<number>(n).fill(0);
  parent[0] = 0;
  let sent = 0;
  let back = 0;
  for (const [a, b] of calls) {
    sent++;
    debt[a]++;
    if (parent[b] < 0) {
      parent[b] = a;
    } else {
      debt[a]--;
      back++;
    }
  }
  while (done[0] === 0) {
    for (let v = n - 1; v >= 0; v--) {
      if (done[v] === 1 || debt[v] > 0) {
        continue;
      }
      done[v] = 1;
      if (v > 0) {
        debt[parent[v]]--;
        back++;
      }
      break;
    }
  }
  return [done.reduce((s, x) => s + x, 0), back];
}
```

```cpp
#include <numeric>
#include <vector>

std::vector<int> termination(int n, const std::vector<std::vector<int>>& calls) {
    std::vector<int> parent(n, -1);
    std::vector<int> debt(n, 0);
    std::vector<int> done(n, 0);
    parent[0] = 0;
    int sent = 0;
    int back = 0;
    for (const auto& item : calls) {
        int a = item[0], b = item[1];
        sent++;
        debt[a]++;
        if (parent[b] < 0) {
            parent[b] = a;
        } else {
            debt[a]--;
            back++;
        }
    }
    while (done[0] == 0) {
        for (int v = n - 1; v >= 0; v--) {
            if (done[v] == 1 || debt[v] > 0) {
                continue;
            }
            done[v] = 1;
            if (v > 0) {
                debt[parent[v]]--;
                back++;
            }
            break;
        }
    }
    return std::vector<int>{std::accumulate(done.begin(), done.end(), 0), back};
}
```

```rust
fn termination(n: i32, calls: &[Vec<i32>]) -> Vec<i32> {
    let mut parent = vec![-1; n as usize];
    let mut debt = vec![0; n as usize];
    let mut done = vec![0; n as usize];
    parent[0] = 0;
    let mut sent: i32 = 0;
    let mut back: i32 = 0;
    for item in calls {
        let (a, b) = (item[0], item[1]);
        sent += 1;
        debt[a as usize] += 1;
        if parent[b as usize] < 0 {
            parent[b as usize] = a;
        } else {
            debt[a as usize] -= 1;
            back += 1;
        }
    }
    while done[0] == 0 {
        for v in (0..=n - 1).rev() {
            if done[v as usize] == 1 || debt[v as usize] > 0 {
                continue;
            }
            done[v as usize] = 1;
            if v > 0 {
                debt[parent[v as usize] as usize] -= 1;
                back += 1;
            }
            break;
        }
    }
    vec![done.iter().sum::<i32>(), back]
}
```

```csharp
static List<int> Termination(int n, List<List<int>> calls)
{
    List<int> parent = Enumerable.Repeat(-1, n).ToList();
    List<int> debt = Enumerable.Repeat(0, n).ToList();
    List<int> done = Enumerable.Repeat(0, n).ToList();
    parent[0] = 0;
    int sent = 0;
    int back = 0;
    foreach (var item in calls)
    {
        int a = item[0], b = item[1];
        sent++;
        debt[a]++;
        if (parent[b] < 0)
        {
            parent[b] = a;
        }
        else
        {
            debt[a]--;
            back++;
        }
    }
    while (done[0] == 0)
    {
        for (int v = n - 1; v >= 0; v--)
        {
            if (done[v] == 1 || debt[v] > 0)
            {
                continue;
            }
            done[v] = 1;
            if (v > 0)
            {
                debt[parent[v]]--;
                back++;
            }
            break;
        }
    }
    return new List<int> { done.Sum(), back };
}
```
