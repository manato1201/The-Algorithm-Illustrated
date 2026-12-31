---
name: 先回りの頼み直し(ヘッジリクエスト)
category: 分散システム
subcategory: データ分散・整合性
complexity: 頼みが数 % 増えるだけ
summary: 返事が少し遅いと感じたら、もう 1 台にも同じ頼みを送り、先に返った方を使う。たまに起きる大きな遅れを、わずかな追加で消せる。
---

## 概要

1 台ずつはたいてい速くても、100 台に頼んで全部を待つと、どれか 1 台の遅れで全体が遅くなる。2013 年、グーグルのディーンとバローゾは、はじめから 2 台に頼むのではなく、「いつもなら返っている時刻」を過ぎたときだけ頼み直せば、頼みを数 % 増やすだけで、遅い場合の時間が大きく縮むことを示した。

## 仕組み

1. いつもの 95% が返ってくる時間を、しきい値にする
2. 1 台目に頼む
3. しきい値を過ぎても返らなければ、2 台目にも頼む
4. 先に返った方を使い、もう片方は取り消す

## 特性・トレードオフ

- **向かない物**: 2 回実行すると困る頼み(支払いなど)

## 実装例

`hedge([[8,9],[10,7],[60,9],[9,12],[7,8],[48,11],[11,9],[8,40]],15)` の結果は `[8,10,24,9,7,26,11,8]`(図と同じ入力)。

```python
def hedge(time: list[list[int]], limit: int) -> list[int]:
    out: list[int] = []
    extra = 0
    for a, b in time:
        t = a
        if a > limit:
            extra += 1
            t = min(a, limit + b)
        out.append(t)
    return out
```

```typescript
function hedge(time: number[][], limit: number): number[] {
  const out: number[] = [];
  let extra = 0;
  for (const [a, b] of time) {
    let t = a;
    if (a > limit) {
      extra++;
      t = Math.min(a, limit + b);
    }
    out.push(t);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> hedge(const std::vector<std::vector<int>>& time_, int limit) {
    std::vector<int> out;
    int extra = 0;
    for (const auto& item : time_) {
        int a = item[0], b = item[1];
        int t = a;
        if (a > limit) {
            extra++;
            t = std::min(a, limit + b);
        }
        out.push_back(t);
    }
    return out;
}
```

```rust
fn hedge(time: &[Vec<i32>], limit: i32) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    let mut extra: i32 = 0;
    for item in time {
        let (a, b) = (item[0], item[1]);
        let mut t = a;
        if a > limit {
            extra += 1;
            t = a.min(limit + b);
        }
        out.push(t);
    }
    out
}
```

```csharp
static List<int> Hedge(List<List<int>> time, int limit)
{
    var @out = new List<int>();
    int extra = 0;
    foreach (var item in time)
    {
        int a = item[0], b = item[1];
        int t = a;
        if (a > limit)
        {
            extra++;
            t = Math.Min(a, limit + b);
        }
        @out.Add(t);
    }
    return @out;
}
```
