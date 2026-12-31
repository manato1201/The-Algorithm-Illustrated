---
name: ルーエンバーガー観測器
category: 制御・ロボティクス
subcategory: 状態推定
complexity: "1 回が O(1)"
summary: 見えない値を、手元の模型で計算しながら、見える値のずれで直し続けて当てる。
---

## 概要

位置は測れても、速さは直接測れないことが多い。1964 年、ルーエンバーガーは、相手と同じ動きをする模型を計算機の中で走らせ、測れた値との差で模型を引き寄せれば、見えない値まで自然に合ってくることを示した。カルマンフィルタは、引き寄せる強さをゆれから決めるものとみなせる。

## 仕組み

1. 模型を 1 歩進め、測れるはずの値を予想する
2. 実際に測った値との差を求める
3. 差に決まった強さを掛けて、模型の全部の値を直す

## 特性・トレードオフ

- **強さの決め方**: 速く合わせるほど、測った値のゆれも拾ってしまう
- **条件**: 見える値から、残りが分かる仕組みであること(可観測)

## 実装例

`observer(30)` の結果は `[-1.4,-2.1,-2.254,-2.037,-1.6129,-1.1157,-0.6413,-0.2479,0.0386,0.2165,0.3001,0.3116,0.2753,0.2135,0.1441,0.0795,0.027,-0.0103,-0.0328,-0.0426,-0.0429…`(図と同じ入力)。

```python
def observer(steps: int) -> list[float]:
    # 振り子: 位置は見えるが、速さは見えない
    x = 2.0
    v = 0.0
    ex = 0.0
    ev = 0.0
    gap: list[float] = []
    for t in range(steps):
        e = x - ex
        nx = ex + 0.2 * ev + 0.5 * e
        nv = ev - 0.2 * ex + 0.5 * e
        ex = nx
        ev = nv
        px = x + 0.2 * v
        v -= 0.2 * x
        x = px
        gap.append(v - ev)
    return gap
```

```typescript
function observer(steps: number): number[] {
  // 振り子: 位置は見えるが、速さは見えない
  let x = 2.0;
  let v = 0.0;
  let ex = 0.0;
  let ev = 0.0;
  const gap: number[] = [];
  for (let t = 0; t < steps; t++) {
    const e = x - ex;
    const nx = ex + 0.2 * ev + 0.5 * e;
    const nv = ev - 0.2 * ex + 0.5 * e;
    ex = nx;
    ev = nv;
    const px = x + 0.2 * v;
    v -= 0.2 * x;
    x = px;
    gap.push(v - ev);
  }
  return gap;
}
```

```cpp
#include <vector>

std::vector<double> observer(int steps) {
    // 振り子: 位置は見えるが、速さは見えない
    double x = 2.0;
    double v = 0.0;
    double ex = 0.0;
    double ev = 0.0;
    std::vector<double> gap;
    for (int t = 0; t < steps; t++) {
        double e = x - ex;
        double nx = ex + 0.2 * ev + 0.5 * e;
        double nv = ev - 0.2 * ex + 0.5 * e;
        ex = nx;
        ev = nv;
        double px = x + 0.2 * v;
        v -= 0.2 * x;
        x = px;
        gap.push_back(v - ev);
    }
    return gap;
}
```

```rust
fn observer(steps: i32) -> Vec<f64> {
    // 振り子: 位置は見えるが、速さは見えない
    let mut x: f64 = 2.0;
    let mut v: f64 = 0.0;
    let mut ex: f64 = 0.0;
    let mut ev: f64 = 0.0;
    let mut gap: Vec<f64> = vec![];
    for t in 0..steps {
        let e = x - ex;
        let nx = ex + 0.2 * ev + 0.5 * e;
        let nv = ev - 0.2 * ex + 0.5 * e;
        ex = nx;
        ev = nv;
        let px = x + 0.2 * v;
        v -= 0.2 * x;
        x = px;
        gap.push(v - ev);
    }
    gap
}
```

```csharp
static List<double> Observer(int steps)
{
    // 振り子: 位置は見えるが、速さは見えない
    double x = 2.0;
    double v = 0.0;
    double ex = 0.0;
    double ev = 0.0;
    var gap = new List<double>();
    for (int t = 0; t < steps; t++)
    {
        double e = x - ex;
        double nx = ex + 0.2 * ev + 0.5 * e;
        double nv = ev - 0.2 * ex + 0.5 * e;
        ex = nx;
        ev = nv;
        double px = x + 0.2 * v;
        v -= 0.2 * x;
        x = px;
        gap.Add(v - ev);
    }
    return gap;
}
```
