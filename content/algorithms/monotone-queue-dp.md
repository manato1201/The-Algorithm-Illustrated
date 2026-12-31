---
name: 単調な列で速くする DP
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n)
summary: 「直前の k 個の中の最大」を何度も使う計算で、役に立たない候補を捨てた列を持ち、毎回の探し直しをなくす。
---

## 概要

「最大 k 歩まで飛べる」ような問題では、1 か所ごとに k 個の候補を見るので、n × k の手間がかかる。だが、後から来て、しかも値の大きい候補があれば、前の小さい候補はもう使われない。それを捨てておけば、いつも列の先頭が答えになる。

## 仕組み

1. 先頭が範囲の外なら捨てる
2. 先頭の値に、いまのマスの点を足す
3. いまの値以下の候補を、後ろから捨てる
4. いまの位置を後ろに入れる

## 特性・トレードオフ

- **合計の手間**: どの位置も、入るのは 1 回、出るのも 1 回
- **仲間**: スライドする窓の最大と同じ仕組み

## 実装例

`bestJump([2,-3,-5,4,-6,-2,-4,7,-1,3],3)` の結果は `14`(図と同じ入力)。

```python
def best_jump(score: list[int], k: int) -> int:
    n = len(score)
    best = [0] * n
    line = [0]
    best[0] = score[0]
    for i in range(1, n):
        if line[0] < i - k:
            line.pop(0)
        from_ = line[0]
        best[i] = best[from_] + score[i]
        while len(line) > 0 and best[line[len(line) - 1]] <= best[i]:
            gone = line.pop()
        line.append(i)
    return best[n - 1]
```

```typescript
function bestJump(score: number[], k: number): number {
  const n = score.length;
  const best = Array<number>(n).fill(0);
  const line: number[] = [0];
  best[0] = score[0];
  for (let i = 1; i < n; i++) {
    if (line[0] < i - k) {
      line.shift()!;
    }
    const from = line[0];
    best[i] = best[from] + score[i];
    while (line.length > 0 && best[line[line.length - 1]] <= best[i]) {
      const gone = line.pop()!;
    }
    line.push(i);
  }
  return best[n - 1];
}
```

```cpp
#include <vector>

int bestJump(const std::vector<int>& score, int k) {
    int n = (int)score.size();
    std::vector<int> best(n, 0);
    std::vector<int> line = {0};
    best[0] = score[0];
    for (int i = 1; i < n; i++) {
        if (line[0] < i - k) {
            line.erase(line.begin());
        }
        int from = line[0];
        best[i] = best[from] + score[i];
        while ((int)line.size() > 0 && best[line[(int)line.size() - 1]] <= best[i]) {
            int gone = line.back();
            line.pop_back();
        }
        line.push_back(i);
    }
    return best[n - 1];
}
```

```rust
fn best_jump(score: &[i32], k: i32) -> i32 {
    let n = score.len() as i32;
    let mut best = vec![0; n as usize];
    let mut line = vec![0];
    best[0] = score[0];
    for i in 1..n {
        if line[0] < i - k {
            line.remove(0);
        }
        let from = line[0];
        best[i as usize] = best[from as usize] + score[i as usize];
        while line.len() as i32 > 0 && best[line[(line.len() as i32 - 1) as usize] as usize] <= best[i as usize] {
            let gone = line.pop().unwrap();
        }
        line.push(i);
    }
    best[(n - 1) as usize]
}
```

```csharp
static int BestJump(List<int> score, int k)
{
    int n = score.Count;
    List<int> best = Enumerable.Repeat(0, n).ToList();
    var line = new List<int> { 0 };
    best[0] = score[0];
    for (int i = 1; i < n; i++)
    {
        if (line[0] < i - k)
        {
            line.RemoveAt(0);
        }
        int from = line[0];
        best[i] = best[from] + score[i];
        while (line.Count > 0 && best[line[line.Count - 1]] <= best[i])
        {
            int gone = line[^1];
            line.RemoveAt(line.Count - 1);
        }
        line.Add(i);
    }
    return best[n - 1];
}
```
