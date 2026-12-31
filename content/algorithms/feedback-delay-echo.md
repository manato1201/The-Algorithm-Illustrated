---
name: ディレイ(やまびこ)
category: 音響・信号処理
subcategory: 音響効果・DSP
complexity: "1 標本が O(1)"
summary: 少し前の音を小さくして足し戻すだけで、だんだん小さくなってくり返すやまびこを作る。
---

## 概要

1950 年代、録音テープの録る所と読む所の距離を使うと、遅れて聞こえることに音楽家が気づき、音を戻してくり返すやまびこを作った。計算機では、輪の形の箱に音を書き、一周前の値を読むだけ。残響やコーラスなど、多くの効果の土台になっている。

## 仕組み

1. いまの場所から、一周前に書いた音を読む
2. 入力に、読んだ音を少し小さくして足し、出力する
3. その出力を箱に書き、場所を 1 つ進める

## 特性・トレードオフ

- **計算量**: 1 標本につき、読みと書きが 1 回ずつ
- **注意**: 戻す割合を 1 以上にすると、音が限りなく大きくなる

## 実装例

`echo([10,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],4,60)` の結果は `[10,0,0,0,6,0,0,0,3.6,0,0,0,2.16,0,0,0]`(図と同じ入力)。

```python
def echo(x: list[int], size: int, back: int) -> list[float]:
    box = [0.0] * size
    out: list[float] = []
    at = 0
    for i in range(len(x)):
        old = box[at]
        v = x[i] + old * back / 100
        out.append(v)
        box[at] = v
        at = (at + 1) % size
    return out
```

```typescript
function echo(x: number[], size: number, back: number): number[] {
  const box = Array<number>(size).fill(0.0);
  const out: number[] = [];
  let at = 0;
  for (let i = 0; i < x.length; i++) {
    const old = box[at];
    const v = x[i] + old * back / 100;
    out.push(v);
    box[at] = v;
    at = (at + 1) % size;
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> echo(const std::vector<int>& x, int size, int back) {
    std::vector<double> box(size, 0.0);
    std::vector<double> out;
    int at = 0;
    for (int i = 0; i < (int)x.size(); i++) {
        double old = box[at];
        double v = x[i] + old * back / 100;
        out.push_back(v);
        box[at] = v;
        at = (at + 1) % size;
    }
    return out;
}
```

```rust
fn echo(x: &[i32], size: i32, back: i32) -> Vec<f64> {
    let mut box_ = vec![0.0_f64; size as usize];
    let mut out: Vec<f64> = vec![];
    let mut at: i32 = 0;
    for i in 0..x.len() as i32 {
        let old = box_[at as usize];
        let v = x[i as usize] as f64 + old * back as f64 / 100.0;
        out.push(v);
        box_[at as usize] = v;
        at = (at + 1) % size;
    }
    out
}
```

```csharp
static List<double> Echo(List<int> x, int size, int back)
{
    List<double> box = Enumerable.Repeat(0.0, size).ToList();
    var @out = new List<double>();
    int at = 0;
    for (int i = 0; i < x.Count; i++)
    {
        double old = box[at];
        double v = x[i] + old * back / 100;
        @out.Add(v);
        box[at] = v;
        at = (at + 1) % size;
    }
    return @out;
}
```
