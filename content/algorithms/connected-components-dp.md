---
name: 連結成分 DP(箱根駅伝 DP)
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(n³)
summary: 前後の順位の表に「まだ決まっていない人が何組あるか」だけを覚えて、順位が上がった・下がったの条件に合う並べ方を数える。
---

## 概要

「上がった人・下がった人・同じ人」の数だけが分かっているとき、前の順位が何通りあるか。だれがどこかを覚えると多すぎる。順位を上から見て、保留にしている人数だけを覚えれば、相手はその中から選ぶだけになる。日本の競技プログラミングで、駅伝の問題から名前が付いた。

## 仕組み

1. 順位を上から 1 つずつ見る
2. 同じ順位の人は、そのまま組にする
3. 上がった人が今の順位にいれば、前の順位は下にある。前の順位の空きは後で埋める
4. 下がった人の前の順位は上にある。保留の空きから 1 つ選ぶ

## 特性・トレードオフ

- **覚える数**: 保留の数 1 つだけ
- **広げると**: 順位の差の合計なども、一緒に覚えられる

## 実装例

`countBefore("-UDUD")` の結果は `2`(図と同じ入力)。

```python
def count_before(mark: str) -> int:
    n = len(mark)
    ways = [[0] * (n + 1) for _ in range(n + 1)]
    ways[0][0] = 1
    for i in range(n):
        for j in range(n):
            if ways[i][j] == 0:
                continue
            v = ways[i][j]
            if mark[i] == "-":
                ways[i + 1][j] += v
            if mark[i] == "U":
                # 今年の人は保留。去年のこの順位は、保留の人が使うか、後の人のために空ける
                ways[i + 1][j] += v * j
                ways[i + 1][j + 1] += v
            if mark[i] == "D":
                # 今年の人は、上の空きから選ぶ。去年のこの順位は、保留の人が使うか、空ける
                ways[i + 1][j] += v * j
                if j > 0:
                    ways[i + 1][j - 1] += v * j * j
    return ways[n][0]
```

```typescript
function countBefore(mark: string): number {
  const n = mark.length;
  const ways = Array.from({ length: n + 1 }, () => Array<number>(n + 1).fill(0));
  ways[0][0] = 1;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (ways[i][j] === 0) {
        continue;
      }
      const v = ways[i][j];
      if (mark[i] === "-") {
        ways[i + 1][j] += v;
      }
      if (mark[i] === "U") {
        // 今年の人は保留。去年のこの順位は、保留の人が使うか、後の人のために空ける
        ways[i + 1][j] += v * j;
        ways[i + 1][j + 1] += v;
      }
      if (mark[i] === "D") {
        // 今年の人は、上の空きから選ぶ。去年のこの順位は、保留の人が使うか、空ける
        ways[i + 1][j] += v * j;
        if (j > 0) {
          ways[i + 1][j - 1] += v * j * j;
        }
      }
    }
  }
  return ways[n][0];
}
```

```cpp
#include <string>
#include <vector>

int countBefore(const std::string& mark) {
    int n = (int)mark.size();
    std::vector<std::vector<int>> ways(n + 1, std::vector<int>(n + 1, 0));
    ways[0][0] = 1;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            if (ways[i][j] == 0) {
                continue;
            }
            int v = ways[i][j];
            if (mark[i] == '-') {
                ways[i + 1][j] += v;
            }
            if (mark[i] == 'U') {
                // 今年の人は保留。去年のこの順位は、保留の人が使うか、後の人のために空ける
                ways[i + 1][j] += v * j;
                ways[i + 1][j + 1] += v;
            }
            if (mark[i] == 'D') {
                // 今年の人は、上の空きから選ぶ。去年のこの順位は、保留の人が使うか、空ける
                ways[i + 1][j] += v * j;
                if (j > 0) {
                    ways[i + 1][j - 1] += v * j * j;
                }
            }
        }
    }
    return ways[n][0];
}
```

```rust
fn count_before(mark: &str) -> i32 {
    let n = mark.len() as i32;
    let mut ways = vec![vec![0; (n + 1) as usize]; (n + 1) as usize];
    ways[0][0] = 1;
    for i in 0..n {
        for j in 0..n {
            if ways[i as usize][j as usize] == 0 {
                continue;
            }
            let v = ways[i as usize][j as usize];
            if mark.as_bytes()[i as usize] as char == '-' {
                ways[(i + 1) as usize][j as usize] += v;
            }
            if mark.as_bytes()[i as usize] as char == 'U' {
                // 今年の人は保留。去年のこの順位は、保留の人が使うか、後の人のために空ける
                ways[(i + 1) as usize][j as usize] += v * j;
                ways[(i + 1) as usize][(j + 1) as usize] += v;
            }
            if mark.as_bytes()[i as usize] as char == 'D' {
                // 今年の人は、上の空きから選ぶ。去年のこの順位は、保留の人が使うか、空ける
                ways[(i + 1) as usize][j as usize] += v * j;
                if j > 0 {
                    ways[(i + 1) as usize][(j - 1) as usize] += v * j * j;
                }
            }
        }
    }
    ways[n as usize][0]
}
```

```csharp
static int CountBefore(string mark)
{
    int n = mark.Length;
    List<List<int>> ways = Enumerable.Range(0, n + 1).Select(_ => Enumerable.Repeat(0, n + 1).ToList()).ToList();
    ways[0][0] = 1;
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < n; j++)
        {
            if (ways[i][j] == 0)
            {
                continue;
            }
            int v = ways[i][j];
            if (mark[i] == '-')
            {
                ways[i + 1][j] += v;
            }
            if (mark[i] == 'U')
            {
                // 今年の人は保留。去年のこの順位は、保留の人が使うか、後の人のために空ける
                ways[i + 1][j] += v * j;
                ways[i + 1][j + 1] += v;
            }
            if (mark[i] == 'D')
            {
                // 今年の人は、上の空きから選ぶ。去年のこの順位は、保留の人が使うか、空ける
                ways[i + 1][j] += v * j;
                if (j > 0)
                {
                    ways[i + 1][j - 1] += v * j * j;
                }
            }
        }
    }
    return ways[n][0];
}
```
