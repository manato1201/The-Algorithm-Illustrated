---
name: 核サンプリング(top-p)
category: 自然言語処理
subcategory: 言語モデル・分散表現
complexity: O(語の種類 × log)
summary: 確率の高い順に語を足していき、合計が p に届いた所までの語だけから、次の語をくじで選ぶ。
---

## 概要

いつも最も確率の高い語を選ぶと、同じ言い回しをくり返す文になる。全部から選ぶと、まれな語が混ざって文が壊れる。決まった個数で切る方法は、答えがほぼ 1 つの場面でも余計な語を残してしまう。2019 年、ホルツマンたちは、合計の確率で切れば、場面に合わせて候補の数が伸び縮みすることを示した。

## 仕組み

1. 語を確率の高い順に並べる
2. 合計が p に届くまで取る
3. 残した語の確率を、合計が 1 になるように割り直す
4. くじで 1 つ選ぶ

## 特性・トレードオフ

- **自信のある場面**: 候補は 1〜2 語に減る
- **迷う場面**: 候補が多く残る

## 実装例

`nucleus([[62,25,6,4,2,1],[24,21,19,16,12,8],[90,5,2,1,1,1],[35,30,15,10,6,4]],80,77)` の結果は `[[2,0],[4,3],[1,0],[3,0]]`(図と同じ入力)。

```python
def nucleus(rows: list[list[int]], p: int, seed: int) -> list[list[int]]:
    out: list[list[int]] = []
    s = seed
    for row in rows:
        keep = 0
        all = 0
        while all < p:
            all += row[keep]
            keep += 1
        s = s * 16807 % 2147483647
        r = s // 64 % all
        pick = 0
        while r >= row[pick]:
            r -= row[pick]
            pick += 1
        out.append([keep, pick])
    return out
```

```typescript
function nucleus(rows: number[][], p: number, seed: number): number[][] {
  const out: number[][] = [];
  let s = seed;
  for (const row of rows) {
    let keep = 0;
    let all = 0;
    while (all < p) {
      all += row[keep];
      keep++;
    }
    s = (s * 16807) % 2147483647;
    let r = Math.floor(s / 64) % all;
    let pick = 0;
    while (r >= row[pick]) {
      r -= row[pick];
      pick++;
    }
    out.push([keep, pick]);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<long long>> nucleus(const std::vector<std::vector<long long>>& rows, long long p, long long seed) {
    std::vector<std::vector<long long>> out;
    long long s = seed;
    for (const std::vector<long long>& row : rows) {
        long long keep = 0;
        long long all = 0;
        while (all < p) {
            all += row[keep];
            keep++;
        }
        s = s * 16807 % 2147483647;
        long long r = s / 64 % all;
        long long pick = 0;
        while (r >= row[pick]) {
            r -= row[pick];
            pick++;
        }
        out.push_back(std::vector<long long>{keep, pick});
    }
    return out;
}
```

```rust
fn nucleus(rows: &[Vec<i64>], p: i64, seed: i64) -> Vec<Vec<i64>> {
    let mut out: Vec<Vec<i64>> = vec![];
    let mut s = seed;
    for row in rows {
        let mut keep: i64 = 0;
        let mut all: i64 = 0;
        while all < p {
            all += row[keep as usize];
            keep += 1;
        }
        s = s * 16807 % 2147483647;
        let mut r = s / 64 % all;
        let mut pick: i64 = 0;
        while r >= row[pick as usize] {
            r -= row[pick as usize];
            pick += 1;
        }
        out.push(vec![keep, pick]);
    }
    out
}
```

```csharp
static List<List<long>> Nucleus(List<List<long>> rows, long p, long seed)
{
    var @out = new List<List<long>>();
    long s = seed;
    foreach (List<long> row in rows)
    {
        long keep = 0;
        long all = 0;
        while (all < p)
        {
            all += row[(int)keep];
            keep++;
        }
        s = s * 16807 % 2147483647;
        long r = s / 64 % all;
        long pick = 0;
        while (r >= row[(int)pick])
        {
            r -= row[(int)pick];
            pick++;
        }
        @out.Add(new List<long> { keep, pick });
    }
    return @out;
}
```
