---
name: 熱による浸食(安息角)
category: ゲーム
subcategory: 手続き型コンテンツ生成
complexity: "1 回が O(マスの数)"
summary: となりとの高さの差が崩れない角度を超えたら土を落とし、砂山のような自然な坂にそろえる。
---

## 概要

砂を盛ると、どんなに積んでも決まった角度より急にはならない。岩が暑さと寒さで割れて崩れ、ふもとにたまる様子も同じ。となりのマスと比べて余った分を落とすだけなので、水の計算よりずっと軽く、とがりすぎた地形を落ち着かせる仕上げによく使われる。

## 仕組み

1. となりとの高さの差を調べる
2. 決めた差より大きければ、余りの一部を低い方へ落とす
3. 動かなくなるまでくり返す

## 特性・トレードオフ

- **計算量**: 1 回でマスを 1 度ずつ見る
- **性質**: 土の合計は変わらない

## 実装例

`talus([1,1,2,14,15,3,2,2,9,1,1,1],3,30)` の結果は `[1,2.6661,5.6667,8.6672,9.6672,6.6667,3.6661,3.1875,5.9063,2.9062,1,1]`(図と同じ入力)。

```python
def talus(ground: list[int], limit: int, times: int) -> list[float]:
    h: list[float] = []
    for v in ground:
        h.append(v + 0.0)
    n = len(h)
    for t in range(times):
        next_ = h[:]
        moved = 0.0
        for i in range(n):
            for j in [i - 1, i + 1]:
                if j < 0 or j >= n:
                    continue
                over = h[i] - h[j] - limit
                if over > 0:
                    next_[i] -= over * 0.25
                    next_[j] += over * 0.25
                    moved += over
        h = next_
    return h
```

```typescript
function talus(ground: number[], limit: number, times: number): number[] {
  let h: number[] = [];
  for (const v of ground) {
    h.push(v + 0.0);
  }
  const n = h.length;
  for (let t = 0; t < times; t++) {
    const next = [...h];
    let moved = 0.0;
    for (let i = 0; i < n; i++) {
      for (const j of [i - 1, i + 1]) {
        if (j < 0 || j >= n) {
          continue;
        }
        const over = h[i] - h[j] - limit;
        if (over > 0) {
          next[i] -= over * 0.25;
          next[j] += over * 0.25;
          moved += over;
        }
      }
    }
    h = next;
  }
  return h;
}
```

```cpp
#include <vector>

std::vector<double> talus(const std::vector<int>& ground, int limit, int times) {
    std::vector<double> h;
    for (int v : ground) {
        h.push_back(v + 0.0);
    }
    int n = (int)h.size();
    for (int t = 0; t < times; t++) {
        std::vector<double> next = h;
        double moved = 0.0;
        for (int i = 0; i < n; i++) {
            for (int j : std::vector<int>{i - 1, i + 1}) {
                if (j < 0 || j >= n) {
                    continue;
                }
                double over = h[i] - h[j] - limit;
                if (over > 0) {
                    next[i] -= over * 0.25;
                    next[j] += over * 0.25;
                    moved += over;
                }
            }
        }
        h = next;
    }
    return h;
}
```

```rust
fn talus(ground: &[i32], limit: i32, times: i32) -> Vec<f64> {
    let mut h: Vec<f64> = vec![];
    for &v in ground {
        h.push(v as f64 + 0.0);
    }
    let n = h.len() as i32;
    for t in 0..times {
        let mut next = h.clone();
        let mut moved: f64 = 0.0;
        for i in 0..n {
            for j in vec![i - 1, i + 1] {
                if j < 0 || j >= n {
                    continue;
                }
                let over = h[i as usize] - h[j as usize] - limit as f64;
                if over > 0.0 {
                    next[i as usize] -= over * 0.25;
                    next[j as usize] += over * 0.25;
                    moved += over;
                }
            }
        }
        h = next.clone();
    }
    h
}
```

```csharp
static List<double> Talus(List<int> ground, int limit, int times)
{
    var h = new List<double>();
    foreach (int v in ground)
    {
        h.Add(v + 0.0);
    }
    int n = h.Count;
    for (int t = 0; t < times; t++)
    {
        var next = new List<double>(h);
        double moved = 0.0;
        for (int i = 0; i < n; i++)
        {
            foreach (int j in new List<int> { i - 1, i + 1 }) {
                if (j < 0 || j >= n)
                {
                    continue;
                }
                double over = h[i] - h[j] - limit;
                if (over > 0)
                {
                    next[i] -= over * 0.25;
                    next[j] += over * 0.25;
                    moved += over;
                }
            }
        }
        h = next;
    }
    return h;
}
```
