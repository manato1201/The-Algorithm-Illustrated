---
name: 質問の平方分割(ためて作り直す)
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: "1 回が O(√n)"
summary: 変更をしばらくためておき、√ 個たまったら表を作り直すことで、変更と質問の両方をほどよく速くする。
---

## 概要

累積和は質問が速いが、1 か所変えるだけで作り直しになる。毎回作り直すのも、変更を全部ためるのも遅い。間を取って「少しだけためる」のが平方分割の考え方。難しい木を書かなくても、たいていのデータ構造を「変更できる」ものに変えられる。

## 仕組み

1. 変更は、すぐに表へ入れず、ためておく
2. 質問には、表の答えに、ためた変更の分を足して答える
3. √ 個たまったら、表を作り直して空にする

## 特性・トレードオフ

- **計算量**: 作り直し n を √ 回に 1 度、ためた分の確認が √
- **使いどころ**: 木の質問や、動かせない構造に変更を加えたいとき

## 実装例

`bufferedSum([3,1,4,1,5,9,2,6],[[0,2,5],[1,0,4],[0,6,1],[1,3,8],[0,1,2],[0,7,3],[1,0,8],[1,5,8]],3)` の結果は `[14,24,42,21]`(図と同じ入力)。

```python
def buffered_sum(data: list[int], ops: list[list[int]], size: int) -> list[int]:
    a = data[:]
    n = len(a)
    pre = [0] * (n + 1)
    out: list[int] = []
    late: list[list[int]] = []
    for i in range(n):
        pre[i + 1] = pre[i] + a[i]
    for kind, x, y in ops:
        if kind == 0:
            a[x] += y
            late.append([x, y])
            if len(late) == size:
                for i in range(n):
                    pre[i + 1] = pre[i] + a[i]
                late = []
        else:
            s = pre[y] - pre[x]
            for i, v in late:
                if x <= i and i < y:
                    s += v
            out.append(s)
    return out
```

```typescript
function bufferedSum(data: number[], ops: number[][], size: number): number[] {
  const a = [...data];
  const n = a.length;
  const pre = Array<number>(n + 1).fill(0);
  const out: number[] = [];
  let late: number[][] = [];
  for (let i = 0; i < n; i++) {
    pre[i + 1] = pre[i] + a[i];
  }
  for (const [kind, x, y] of ops) {
    if (kind === 0) {
      a[x] += y;
      late.push([x, y]);
      if (late.length === size) {
        for (let i = 0; i < n; i++) {
          pre[i + 1] = pre[i] + a[i];
        }
        late = [];
      }
    } else {
      let s = pre[y] - pre[x];
      for (const [i, v] of late) {
        if (x <= i && i < y) {
          s += v;
        }
      }
      out.push(s);
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> bufferedSum(const std::vector<int>& data, const std::vector<std::vector<int>>& ops, int size) {
    std::vector<int> a = data;
    int n = (int)a.size();
    std::vector<int> pre(n + 1, 0);
    std::vector<int> out;
    std::vector<std::vector<int>> late;
    for (int i = 0; i < n; i++) {
        pre[i + 1] = pre[i] + a[i];
    }
    for (const auto& item : ops) {
        int kind = item[0], x = item[1], y = item[2];
        if (kind == 0) {
            a[x] += y;
            late.push_back(std::vector<int>{x, y});
            if ((int)late.size() == size) {
                for (int i = 0; i < n; i++) {
                    pre[i + 1] = pre[i] + a[i];
                }
                late = std::vector<std::vector<int>>{};
            }
        } else {
            int s = pre[y] - pre[x];
            for (const auto& item2 : late) {
                int i = item2[0], v = item2[1];
                if (x <= i && i < y) {
                    s += v;
                }
            }
            out.push_back(s);
        }
    }
    return out;
}
```

```rust
fn buffered_sum(data: &[i32], ops: &[Vec<i32>], size: i32) -> Vec<i32> {
    let mut a = data.to_vec();
    let n = a.len() as i32;
    let mut pre = vec![0; (n + 1) as usize];
    let mut out: Vec<i32> = vec![];
    let mut late: Vec<Vec<i32>> = vec![];
    for i in 0..n {
        pre[(i + 1) as usize] = pre[i as usize] + a[i as usize];
    }
    for item in ops {
        let (kind, x, y) = (item[0], item[1], item[2]);
        if kind == 0 {
            a[x as usize] += y;
            late.push(vec![x, y]);
            if late.len() as i32 == size {
                for i in 0..n {
                    pre[(i + 1) as usize] = pre[i as usize] + a[i as usize];
                }
                late = vec![];
            }
        } else {
            let mut s = pre[y as usize] - pre[x as usize];
            for item in &late {
                let (i, v) = (item[0], item[1]);
                if x <= i && i < y {
                    s += v;
                }
            }
            out.push(s);
        }
    }
    out
}
```

```csharp
static List<int> BufferedSum(List<int> data, List<List<int>> ops, int size)
{
    var a = new List<int>(data);
    int n = a.Count;
    List<int> pre = Enumerable.Repeat(0, n + 1).ToList();
    var @out = new List<int>();
    var late = new List<List<int>>();
    for (int i = 0; i < n; i++)
    {
        pre[i + 1] = pre[i] + a[i];
    }
    foreach (var item in ops)
    {
        int kind = item[0], x = item[1], y = item[2];
        if (kind == 0)
        {
            a[x] += y;
            late.Add(new List<int> { x, y });
            if (late.Count == size)
            {
                for (int i = 0; i < n; i++)
                {
                    pre[i + 1] = pre[i] + a[i];
                }
                late = new List<List<int>>();
            }
        }
        else
        {
            int s = pre[y] - pre[x];
            foreach (var item2 in late)
            {
                int i = item2[0], v = item2[1];
                if (x <= i && i < y)
                {
                    s += v;
                }
            }
            @out.Add(s);
        }
    }
    return @out;
}
```
