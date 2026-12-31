---
name: アリの二股の橋
category: シミュレーション・群知能
subcategory: 群れ行動シミュレーション
complexity: "1 匹が O(1)"
summary: 匂いの濃い方を選ぶ決まりだけで、だれも長さを測らないのに、群れ全体が短い橋を選ぶ。
---

## 概要

1989 年、ゴスたちは、巣とえさの間に長さの違う 2 本の橋をかけた。初めは半々に分かれるが、短い橋のアリは早く戻るので、匂いが早く濃くなる。すると次のアリも短い方を選び、差がどんどん開く。蟻コロニー最適化は、この実験から生まれた。

## 仕組み

1. 分かれ道で、匂いの濃さの割合に応じてくじで選ぶ
2. 着いたら、通った橋に匂いを付ける
3. 短い橋ほど、早く匂いが付く

## 特性・トレードオフ

- **式**: (20 + 濃さ)² の割合で選ぶ
- **弱点**: 一度長い方に決まると、後から短い橋ができても変わりにくい

## 実装例

`doubleBridge(120,9)` の結果は `[116,4]`(図と同じ入力)。

```python
def double_bridge(ants: int, seed: int) -> list[int]:
    smell = [0.0, 0.0]
    out = [0, 0]
    length = [4, 10]
    # 橋を渡り終わる時刻と、どちらの橋か
    back: list[list[int]] = []
    s = seed
    for t in range(1, ants + 1):
        for at, k in back:
            if at == t:
                smell[k] += 4
        a = (8 + smell[0]) * (8 + smell[0])
        b = (8 + smell[1]) * (8 + smell[1])
        s = s * 16807 % 2147483647
        k = 0 if s / 2147483647 < a / (a + b) else 1
        out[k] += 1
        back.append([t + length[k], k])
    return out
```

```typescript
function doubleBridge(ants: number, seed: number): number[] {
  const smell = [0.0, 0.0];
  const out = [0, 0];
  const length = [4, 10];
  // 橋を渡り終わる時刻と、どちらの橋か
  const back: number[][] = [];
  let s = seed;
  for (let t = 1; t <= ants; t++) {
    for (const [at, k] of back) {
      if (at === t) {
        smell[k] += 4;
      }
    }
    const a = (8 + smell[0]) * (8 + smell[0]);
    const b = (8 + smell[1]) * (8 + smell[1]);
    s = (s * 16807) % 2147483647;
    const k = s / 2147483647 < a / (a + b) ? 0 : 1;
    out[k]++;
    back.push([t + length[k], k]);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<long long> doubleBridge(long long ants, long long seed) {
    std::vector<double> smell = {0.0, 0.0};
    std::vector<long long> out = {0, 0};
    std::vector<long long> length = {4, 10};
    // 橋を渡り終わる時刻と、どちらの橋か
    std::vector<std::vector<long long>> back;
    long long s = seed;
    for (long long t = 1; t <= ants; t++) {
        for (const auto& item : back) {
            long long at = item[0], k = item[1];
            if (at == t) {
                smell[k] += 4.0;
            }
        }
        double a = (8 + smell[0]) * (8 + smell[0]);
        double b = (8 + smell[1]) * (8 + smell[1]);
        s = s * 16807 % 2147483647;
        long long k = s / 2147483647.0 < a / (a + b) ? 0 : 1;
        out[k]++;
        back.push_back(std::vector<long long>{t + length[k], k});
    }
    return out;
}
```

```rust
fn double_bridge(ants: i64, seed: i64) -> Vec<i64> {
    let mut smell = vec![0.0, 0.0];
    let mut out = vec![0, 0];
    let length = vec![4, 10];
    // 橋を渡り終わる時刻と、どちらの橋か
    let mut back: Vec<Vec<i64>> = vec![];
    let mut s = seed;
    for t in 1..=ants {
        for item in &back {
            let (at, k) = (item[0], item[1]);
            if at == t {
                smell[k as usize] += 4.0;
            }
        }
        let a = (8.0 + smell[0]) * (8.0 + smell[0]);
        let b = (8.0 + smell[1]) * (8.0 + smell[1]);
        s = s * 16807 % 2147483647;
        let k = if s as f64 / 2147483647.0 < a / (a + b) { 0 } else { 1 };
        out[k as usize] += 1;
        back.push(vec![t + length[k as usize], k]);
    }
    out
}
```

```csharp
static List<long> DoubleBridge(long ants, long seed)
{
    var smell = new List<double> { 0.0, 0.0 };
    var @out = new List<long> { 0, 0 };
    var length = new List<long> { 4, 10 };
    // 橋を渡り終わる時刻と、どちらの橋か
    var back = new List<List<long>>();
    long s = seed;
    for (long t = 1; t <= ants; t++)
    {
        foreach (var item in back)
        {
            long at = item[0], k2 = item[1];
            if (at == t)
            {
                smell[(int)k2] += 4.0;
            }
        }
        double a = (8 + smell[0]) * (8 + smell[0]);
        double b = (8 + smell[1]) * (8 + smell[1]);
        s = s * 16807 % 2147483647;
        long k = s / 2147483647.0 < a / (a + b) ? 0 : 1;
        @out[(int)k]++;
        back.Add(new List<long> { t + length[(int)k], k });
    }
    return @out;
}
```
