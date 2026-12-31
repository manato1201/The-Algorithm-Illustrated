---
name: 永続スタック
category: データ構造
subcategory: 区間・累積クエリ構造
complexity: O(1)
summary: 積む・取り出すをしても前の状態が消えず、どの時点にでも戻って、そこから別の続きを作れるスタック。
---

## 概要

やり直しの機能や、いくつもの先読みでは、前の状態を残したまま先へ進みたい。毎回まるごと写すと、場所も時間もかかる。「自分の下は誰か」を指す矢印だけで作れば、新しい 1 つを足すだけで済み、下の部分はみんなで分け合える。変えない、というのが鍵になる。

## 仕組み

1. 積む: 新しい点を作り、下に「いまの上」を指す
2. 取り出す: 「上」を、その下の点に替えるだけ
3. 時点ごとに、どの点が上だったかを覚える
4. 前の時点の「上」から、また積める

## 特性・トレードオフ

- **長所**: 前の状態を写さない
- **仲間**: 関数型の言語の、つながったリスト

## 実装例

`persistent([[0,4],[1,7],[2,2],[2,-1],[4,9],[1,5],[6,3]])` の結果は `[3,5,4]`(図と同じ入力)。

```python
def persistent(ops: list[list[int]]) -> list[int]:
    # [元にする時点, 値(-1 は取り出し)]
    val = [0]
    below = [-1]
    top = [0]
    for from_, v in ops:
        if v < 0:
            top.append(below[top[from_]])
        else:
            val.append(v)
            below.append(top[from_])
            top.append(len(val) - 1)
    out: list[int] = []
    x = top[len(top) - 1]
    while x > 0:
        out.append(val[x])
        x = below[x]
    return out
```

```typescript
function persistent(ops: number[][]): number[] {
  // [元にする時点, 値(-1 は取り出し)]
  const val = [0];
  const below = [-1];
  const top = [0];
  for (const [from, v] of ops) {
    if (v < 0) {
      top.push(below[top[from]]);
    } else {
      val.push(v);
      below.push(top[from]);
      top.push(val.length - 1);
    }
  }
  const out: number[] = [];
  let x = top[top.length - 1];
  while (x > 0) {
    out.push(val[x]);
    x = below[x];
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> persistent(const std::vector<std::vector<int>>& ops) {
    // [元にする時点, 値(-1 は取り出し)]
    std::vector<int> val = {0};
    std::vector<int> below = {-1};
    std::vector<int> top = {0};
    for (const auto& item : ops) {
        int from = item[0], v = item[1];
        if (v < 0) {
            top.push_back(below[top[from]]);
        } else {
            val.push_back(v);
            below.push_back(top[from]);
            top.push_back((int)val.size() - 1);
        }
    }
    std::vector<int> out;
    int x = top[(int)top.size() - 1];
    while (x > 0) {
        out.push_back(val[x]);
        x = below[x];
    }
    return out;
}
```

```rust
fn persistent(ops: &[Vec<i32>]) -> Vec<i32> {
    // [元にする時点, 値(-1 は取り出し)]
    let mut val = vec![0];
    let mut below = vec![-1];
    let mut top = vec![0];
    for item in ops {
        let (from, v) = (item[0], item[1]);
        if v < 0 {
            top.push(below[top[from as usize] as usize]);
        } else {
            val.push(v);
            below.push(top[from as usize]);
            top.push(val.len() as i32 - 1);
        }
    }
    let mut out: Vec<i32> = vec![];
    let mut x = top[(top.len() as i32 - 1) as usize];
    while x > 0 {
        out.push(val[x as usize]);
        x = below[x as usize];
    }
    out
}
```

```csharp
static List<int> Persistent(List<List<int>> ops)
{
    // [元にする時点, 値(-1 は取り出し)]
    var val = new List<int> { 0 };
    var below = new List<int> { -1 };
    var top = new List<int> { 0 };
    foreach (var item in ops)
    {
        int from = item[0], v = item[1];
        if (v < 0)
        {
            top.Add(below[top[from]]);
        }
        else
        {
            val.Add(v);
            below.Add(top[from]);
            top.Add(val.Count - 1);
        }
    }
    var @out = new List<int>();
    int x = top[top.Count - 1];
    while (x > 0)
    {
        @out.Add(val[x]);
        x = below[x];
    }
    return @out;
}
```
