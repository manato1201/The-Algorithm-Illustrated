---
name: 後ろ向き帰納法
category: ゲーム
subcategory: 数理ゲーム理論
complexity: O(局面の数)
summary: 最後の人の選び方から決め、1 つずつ前へさかのぼって、全員が先を読んだときの行動を求める。
---

## 概要

順番に選んでいくゲームでは、最後の人が何をするかは簡単に分かる。それが分かれば、1 つ前の人の選び方も決まる。1913 年のツェルメロのチェスの論文以来の考え方。1981 年のムカデゲームでは、協力すれば大きく得なのに、先を読むと初手で終わるという、直観に反する結果になる。

## 仕組み

1. 最後の人が、得の多い方を選ぶ
2. その結果を前提に、1 つ前の人が選ぶ
3. 初めまでさかのぼる

## 特性・トレードオフ

- **計算量**: 局面を 1 回ずつ見るだけ
- **実験では**: 人は、しばらく協力してから裏切ることが多い

## 実装例

`centipede([[4,1],[2,8],[16,4],[8,32],[64,16]],[32,128])` の結果は `0`(図と同じ入力)。

```python
def centipede(stop: list[list[int]], last: list[int]) -> int:
    n = len(stop)
    after = last[:]
    end = n
    for i in range(n - 1, -1, -1):
        who = i % 2
        take = stop[i][who] >= after[who]
        if take:
            after = stop[i]
            end = i
    return end
```

```typescript
function centipede(stop: number[][], last: number[]): number {
  const n = stop.length;
  let after = [...last];
  let end = n;
  for (let i = n - 1; i >= 0; i--) {
    const who = i % 2;
    const take = stop[i][who] >= after[who];
    if (take) {
      after = stop[i];
      end = i;
    }
  }
  return end;
}
```

```cpp
#include <vector>

int centipede(const std::vector<std::vector<int>>& stop, const std::vector<int>& last) {
    int n = (int)stop.size();
    std::vector<int> after = last;
    int end = n;
    for (int i = n - 1; i >= 0; i--) {
        int who = i % 2;
        bool take = stop[i][who] >= after[who];
        if (take) {
            after = stop[i];
            end = i;
        }
    }
    return end;
}
```

```rust
fn centipede(stop: &[Vec<i32>], last: &[i32]) -> i32 {
    let n = stop.len() as i32;
    let mut after = last.to_vec();
    let mut end = n;
    for i in (0..=n - 1).rev() {
        let who = i % 2;
        let take = stop[i as usize][who as usize] >= after[who as usize];
        if take {
            after = stop[i as usize].clone();
            end = i;
        }
    }
    end
}
```

```csharp
static int Centipede(List<List<int>> stop, List<int> last)
{
    int n = stop.Count;
    var after = new List<int>(last);
    int end = n;
    for (int i = n - 1; i >= 0; i--)
    {
        int who = i % 2;
        bool take = stop[i][who] >= after[who];
        if (take)
        {
            after = stop[i];
            end = i;
        }
    }
    return end;
}
```
