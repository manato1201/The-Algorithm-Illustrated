---
name: いっしょに出やすい語の組を見つける
category: 自然言語処理
subcategory: 言語モデル・分散表現
complexity: O(語の数)
summary: "2 語が続けて出る回数を、「たまたま続いた」と考えたときの確率と比べ、偶然とは言えない組を取り出す。"
---

## 概要

「強い雨」とは言うが「強力な雨」とは言わない。こうした決まった組は、翻訳や言葉の学習で大切になる。回数だけで選ぶと「の は」のようなありふれた組ばかりになり、割合だけで選ぶと 1 回しか出ない組が上に来る。1993 年、ダニングは、まれな語でも信頼できる尤度比の検定を持ち込んだ。

## 仕組み

1. 語の回数と、続けて出た組の回数を数える
2. 2 語が無関係なときの見込みの回数を出す
3. 見込みとのずれを、尤度比の点数にする
4. 点数の高い順に並べる

## 特性・トレードオフ

- **目安**: 点数が 10.8 を超えると、偶然の見込みは 1000 回に 1 回以下

## 実装例

`collocation(1000,[[60,30,20],[60,40,3],[8,5,4],[50,50,2],[12,30,6]])` の結果は `[82.3435,0.1552,36.0693,0.1182,26.9904]`(図と同じ入力)。

```python
import math

def collocation(n: int, rows: list[list[int]]) -> list[float]:
    out: list[float] = []
    for a, b, ab in rows:
        # 2 × 2 の表: 実際の回数と、無関係なときの見込み
        seen = [ab, a - ab, b - ab, n - a - b + ab]
        row = [a, a, n - a, n - a]
        col = [b, n - b, b, n - b]
        g = 0.0
        for k in range(4):
            hope = row[k] * col[k] / n
            if seen[k] > 0:
                g += 2 * seen[k] * math.log(seen[k] / hope)
        out.append(g)
    return out
```

```typescript
function collocation(n: number, rows: number[][]): number[] {
  const out: number[] = [];
  for (const [a, b, ab] of rows) {
    // 2 × 2 の表: 実際の回数と、無関係なときの見込み
    const seen = [ab, a - ab, b - ab, n - a - b + ab];
    const row = [a, a, n - a, n - a];
    const col = [b, n - b, b, n - b];
    let g = 0.0;
    for (let k = 0; k < 4; k++) {
      const hope = row[k] * col[k] / n;
      if (seen[k] > 0) {
        g += 2 * seen[k] * Math.log(seen[k] / hope);
      }
    }
    out.push(g);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> collocation(int n, const std::vector<std::vector<int>>& rows) {
    std::vector<double> out;
    for (const auto& item : rows) {
        int a = item[0], b = item[1], ab = item[2];
        // 2 × 2 の表: 実際の回数と、無関係なときの見込み
        std::vector<int> seen = {ab, a - ab, b - ab, n - a - b + ab};
        std::vector<int> row = {a, a, n - a, n - a};
        std::vector<int> col = {b, n - b, b, n - b};
        double g = 0.0;
        for (int k = 0; k < 4; k++) {
            double hope = (double)(row[k] * col[k]) / n;
            if (seen[k] > 0) {
                g += 2 * seen[k] * std::log(seen[k] / hope);
            }
        }
        out.push_back(g);
    }
    return out;
}
```

```rust
fn collocation(n: i32, rows: &[Vec<i32>]) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for item in rows {
        let (a, b, ab) = (item[0], item[1], item[2]);
        // 2 × 2 の表: 実際の回数と、無関係なときの見込み
        let seen = vec![ab, a - ab, b - ab, n - a - b + ab];
        let row = vec![a, a, n - a, n - a];
        let col = vec![b, n - b, b, n - b];
        let mut g: f64 = 0.0;
        for k in 0..4 {
            let hope = (row[k as usize] * col[k as usize]) as f64 / n as f64;
            if seen[k as usize] > 0 {
                g += (2 * seen[k as usize]) as f64 * (seen[k as usize] as f64 / hope).ln();
            }
        }
        out.push(g);
    }
    out
}
```

```csharp
static List<double> Collocation(int n, List<List<int>> rows)
{
    var @out = new List<double>();
    foreach (var item in rows)
    {
        int a = item[0], b = item[1], ab = item[2];
        // 2 × 2 の表: 実際の回数と、無関係なときの見込み
        var seen = new List<int> { ab, a - ab, b - ab, n - a - b + ab };
        var row = new List<int> { a, a, n - a, n - a };
        var col = new List<int> { b, n - b, b, n - b };
        double g = 0.0;
        for (int k = 0; k < 4; k++)
        {
            double hope = (double)(row[k] * col[k]) / n;
            if (seen[k] > 0)
            {
                g += 2 * seen[k] * Math.Log(seen[k] / hope);
            }
        }
        @out.Add(g);
    }
    return @out;
}
```
