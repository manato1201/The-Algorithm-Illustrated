---
name: 復活祭の日付の計算
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(1)
summary: 「春分の後の満月の、次の日曜日」という決まりを、割り算の余りだけで日付にする。
---

## 概要

復活祭の日は、太陽の暦と月の満ち欠けと曜日の 3 つで決まり、昔は教会が長い表を作っていた。1800 年、ガウスが余りの計算だけの式を発表し、1876 年には、例外のない形が雑誌に匿名で載った。19 年で月の満ち欠けがほぼ元に戻ることを使っている。

## 仕組み

1. 年を 19 で割り、月の満ち欠けの周期のどこかを出す
2. 百年ごとのずれを直す
3. 春分の後の満月までの日数 h を出す
4. そこから、次の日曜日までの日数 l を足す

## 特性・トレードオフ

- **幅**: 3 月 22 日から 4 月 25 日の間
- **19 年**: 19 年と 235 回の満月が、2 時間しか違わない

## 実装例

`easter(2025)` の結果は `[4,20]`(図と同じ入力)。

```python
def easter(y: int) -> list[int]:
    a = y % 19
    b = y // 100
    c = y % 100
    skip = b - b // 4
    moon = (b - (b + 8) // 25 + 1) // 3
    h = (19 * a + skip - moon + 15) % 30
    l = (32 + 2 * (b % 4) + 2 * (c // 4) - h - c % 4) % 7
    m = (a + 11 * h + 22 * l) // 451
    t = h + l - 7 * m + 114
    month = t // 31
    day = t % 31 + 1
    return [month, day]
```

```typescript
function easter(y: number): number[] {
  const a = y % 19;
  const b = Math.floor(y / 100);
  const c = y % 100;
  const skip = b - Math.floor(b / 4);
  const moon = Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3);
  const h = (19 * a + skip - moon + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const t = h + l - 7 * m + 114;
  const month = Math.floor(t / 31);
  const day = t % 31 + 1;
  return [month, day];
}
```

```cpp
#include <vector>

std::vector<int> easter(int y) {
    int a = y % 19;
    int b = y / 100;
    int c = y % 100;
    int skip = b - b / 4;
    int moon = (b - (b + 8) / 25 + 1) / 3;
    int h = (19 * a + skip - moon + 15) % 30;
    int l = (32 + 2 * (b % 4) + 2 * (c / 4) - h - c % 4) % 7;
    int m = (a + 11 * h + 22 * l) / 451;
    int t = h + l - 7 * m + 114;
    int month = t / 31;
    int day = t % 31 + 1;
    return std::vector<int>{month, day};
}
```

```rust
fn easter(y: i32) -> Vec<i32> {
    let a = y % 19;
    let b = y / 100;
    let c = y % 100;
    let skip = b - b / 4;
    let moon = (b - (b + 8) / 25 + 1) / 3;
    let h = (19 * a + skip - moon + 15) % 30;
    let l = (32 + 2 * (b % 4) + 2 * (c / 4) - h - c % 4) % 7;
    let m = (a + 11 * h + 22 * l) / 451;
    let t = h + l - 7 * m + 114;
    let month = t / 31;
    let day = t % 31 + 1;
    vec![month, day]
}
```

```csharp
static List<int> Easter(int y)
{
    int a = y % 19;
    int b = y / 100;
    int c = y % 100;
    int skip = b - b / 4;
    int moon = (b - (b + 8) / 25 + 1) / 3;
    int h = (19 * a + skip - moon + 15) % 30;
    int l = (32 + 2 * (b % 4) + 2 * (c / 4) - h - c % 4) % 7;
    int m = (a + 11 * h + 22 * l) / 451;
    int t = h + l - 7 * m + 114;
    int month = t / 31;
    int day = t % 31 + 1;
    return new List<int> { month, day };
}
```
