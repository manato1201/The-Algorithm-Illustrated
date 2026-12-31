---
name: 位相のつなぎ直し
category: 数値計算
subcategory: 信号処理
complexity: O(長さ)
summary: −180 度から 180 度の間に折りたたまれた角度を、急に飛んだ所で 360 度ずつ足し引きして、元の続いた値に戻す。
---

## 概要

レーダーで地面の動きを測ったり、MRI で体の中を撮ったりすると、答えは「角度」で出てくる。角度は 1 周すると 0 に戻るので、本当は少しずつ増えているのに、ギザギザに見える。となりとの差が半周より大きければ折り返しだ、と考えてつなぎ直す。

## 仕組み

1. となりとの差を見る
2. 差が 180 度より大きければ 360 度を引き、−180 度より小さければ足す
3. 直した分は、その先の全部に加える

## 特性・トレードオフ

- **条件**: 本当の変化が、となりどうしで半周より小さいこと
- **2 次元では**: 道順で答えが変わるので、良い所から順につなぐ

## 実装例

`unwrap([0,70,150,-130,-50,40,130,-140,-60,10,60,80,60,10,-60,-140,130,50])` の結果は `[0,70,150,230,310,400,490,580,660,730,780,800,780,730,660,580,490,410]`(図と同じ入力)。

```python
def unwrap(a: list[int]) -> list[int]:
    out = [a[0]]
    turn = 0
    for i in range(1, len(a)):
        d = a[i] - a[i - 1]
        if d > 180:
            turn -= 360
        elif d < -180:
            turn += 360
        out.append(a[i] + turn)
    return out
```

```typescript
function unwrap(a: number[]): number[] {
  const out = [a[0]];
  let turn = 0;
  for (let i = 1; i < a.length; i++) {
    const d = a[i] - a[i - 1];
    if (d > 180) {
      turn -= 360;
    } else if (d < -180) {
      turn += 360;
    }
    out.push(a[i] + turn);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> unwrap(const std::vector<int>& a) {
    std::vector<int> out = {a[0]};
    int turn = 0;
    for (int i = 1; i < (int)a.size(); i++) {
        int d = a[i] - a[i - 1];
        if (d > 180) {
            turn -= 360;
        } else if (d < -180) {
            turn += 360;
        }
        out.push_back(a[i] + turn);
    }
    return out;
}
```

```rust
fn unwrap(a: &[i32]) -> Vec<i32> {
    let mut out = vec![a[0]];
    let mut turn: i32 = 0;
    for i in 1..a.len() as i32 {
        let d = a[i as usize] - a[(i - 1) as usize];
        if d > 180 {
            turn -= 360;
        } else if d < -180 {
            turn += 360;
        }
        out.push(a[i as usize] + turn);
    }
    out
}
```

```csharp
static List<int> Unwrap(List<int> a)
{
    var @out = new List<int> { a[0] };
    int turn = 0;
    for (int i = 1; i < a.Count; i++)
    {
        int d = a[i] - a[i - 1];
        if (d > 180)
        {
            turn -= 360;
        }
        else if (d < -180)
        {
            turn += 360;
        }
        @out.Add(a[i] + turn);
    }
    return @out;
}
```
