---
name: チャイキンの角切り
category: CG・3Dレンダリング
subcategory: ジオメトリ処理
complexity: "1 回が O(点の数)"
summary: それぞれの辺の 4 分の 1 と 4 分の 3 の点をつなぎ直すことをくり返し、折れ線をなめらかな曲線にする。
---

## 概要

1974 年、チャイキンは、曲線を速く描く方法として「角を切り落とし続ける」だけの手順を発表した。のちに、できる曲線が 2 次の B スプラインとぴったり同じだと分かった。式を知らなくても、足し算と 4 で割ることだけで、何度でも細かくできる。立体の面を細かくする方法の原形。

## 仕組み

1. となり合う 2 点の間に、1:3 と 3:1 の点を作る
2. もとの点を捨て、新しい点をつなぐ
3. ほしい細かさまでくり返す

## 特性・トレードオフ

- **点の数**: 1 回で約 2 倍
- **性質**: もとの折れ線の内側に収まる

## 実装例

`chaikin([[0,0],[1,5],[4,6],[6,1],[9,2],[9,6]],4)` の結果は `[[0.4688,2.3438],[0.5313,2.6563],[0.6016,2.9531],[0.6797,3.2344],[0.7656,3.5],[0.8594,3.75],[0.9609,3.9844],[1.0703,4.2031],[1.1875,4.4063],[1.3125,4.…`(図と同じ入力)。

```python
def chaikin(p: list[list[float]], rounds: int) -> list[list[float]]:
    now: list[list[float]] = []
    for q in p:
        now.append(q[:])
    for t in range(1, rounds + 1):
        next_: list[list[float]] = []
        i = 0
        while i + 1 < len(now):
            a = now[i]
            b = now[i + 1]
            next_.append([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25])
            next_.append([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75])
            i += 1
        now = next_
    return now
```

```typescript
function chaikin(p: number[][], rounds: number): number[][] {
  let now: number[][] = [];
  for (const q of p) {
    now.push([...q]);
  }
  for (let t = 1; t <= rounds; t++) {
    const next: number[][] = [];
    for (let i = 0; i + 1 < now.length; i++) {
      const a = now[i];
      const b = now[i + 1];
      next.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      next.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    now = next;
  }
  return now;
}
```

```cpp
#include <vector>

std::vector<std::vector<double>> chaikin(const std::vector<std::vector<double>>& p, int rounds) {
    std::vector<std::vector<double>> now;
    for (const std::vector<double>& q : p) {
        now.push_back(q);
    }
    for (int t = 1; t <= rounds; t++) {
        std::vector<std::vector<double>> next;
        for (int i = 0; i + 1 < (int)now.size(); i++) {
            std::vector<double> a = now[i];
            std::vector<double> b = now[i + 1];
            next.push_back(std::vector<double>{a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25});
            next.push_back(std::vector<double>{a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75});
        }
        now = next;
    }
    return now;
}
```

```rust
fn chaikin(p: &[Vec<f64>], rounds: i32) -> Vec<Vec<f64>> {
    let mut now: Vec<Vec<f64>> = vec![];
    for q in p {
        now.push(q.clone());
    }
    for t in 1..=rounds {
        let mut next: Vec<Vec<f64>> = vec![];
        let mut i: i32 = 0;
        while i + 1 < now.len() as i32 {
            let a = now[i as usize].clone();
            let b = now[(i + 1) as usize].clone();
            next.push(vec![a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
            next.push(vec![a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
            i += 1;
        }
        now = next.clone();
    }
    now
}
```

```csharp
static List<List<double>> Chaikin(List<List<double>> p, int rounds)
{
    var now = new List<List<double>>();
    foreach (List<double> q in p)
    {
        now.Add(new List<double>(q));
    }
    for (int t = 1; t <= rounds; t++)
    {
        var next = new List<List<double>>();
        for (int i = 0; i + 1 < now.Count; i++)
        {
            List<double> a = now[i];
            List<double> b = now[i + 1];
            next.Add(new List<double> { a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25 });
            next.Add(new List<double> { a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75 });
        }
        now = next;
    }
    return now;
}
```
