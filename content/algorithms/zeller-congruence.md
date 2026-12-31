---
name: ツェラーの公式(曜日の計算)
category: 数論・暗号
subcategory: 合同算術・剰余系
complexity: O(1)
summary: 年月日を式に入れるだけで、暦を見ずに曜日を出す。3 月を年の初めと考えるのがこつ。
---

## 概要

1882 年、牧師のツェラーが、どんな日付の曜日も 1 つの式で出せることを発表した。面倒なのは、うるう年の 2 月 29 日と、月ごとに違う日数。1 月と 2 月を前の年の 13 月と 14 月にすれば、うるう日は年の終わりに来る。月の日数の並びも、割り算の切り捨てで作れる。

## 仕組み

1. 1 月・2 月は、前の年の 13 月・14 月とみなす
2. 月の分: 13 × (月 + 1) ÷ 5 の切り捨て
3. 年の分: 年 + 年 ÷ 4 − 年 ÷ 100 + 年 ÷ 400
4. 全部を足して 7 で割った余り。0 が土曜日

## 特性・トレードオフ

- **なぜ 13/5**: 3 月からの日数の並び 31, 30, 31, 30, 31 が 5 か月で 153 日になるから
- **注意**: いまの暦(グレゴリオ暦)だけで使える

## 実装例

`weekday(2024,2,29)` の結果は `5`(図と同じ入力)。

```python
def weekday(y: int, m: int, d: int) -> int:
    year = y
    month = m
    if month < 3:
        month += 12
        year -= 1
    sum_ = d
    a = 13 * (month + 1) // 5
    sum_ += a
    sum_ += year
    leap = year // 4 - year // 100 + year // 400
    sum_ += leap
    return sum_ % 7
```

```typescript
function weekday(y: number, m: number, d: number): number {
  let year = y;
  let month = m;
  if (month < 3) {
    month += 12;
    year--;
  }
  let sum = d;
  const a = Math.floor(13 * (month + 1) / 5);
  sum += a;
  sum += year;
  const leap = Math.floor(year / 4) - Math.floor(year / 100) + Math.floor(year / 400);
  sum += leap;
  return sum % 7;
}
```

```cpp
int weekday(int y, int m, int d) {
    int year = y;
    int month = m;
    if (month < 3) {
        month += 12;
        year--;
    }
    int sum = d;
    int a = 13 * (month + 1) / 5;
    sum += a;
    sum += year;
    int leap = year / 4 - year / 100 + year / 400;
    sum += leap;
    return sum % 7;
}
```

```rust
fn weekday(y: i32, m: i32, d: i32) -> i32 {
    let mut year = y;
    let mut month = m;
    if month < 3 {
        month += 12;
        year -= 1;
    }
    let mut sum = d;
    let a = 13 * (month + 1) / 5;
    sum += a;
    sum += year;
    let leap = year / 4 - year / 100 + year / 400;
    sum += leap;
    sum % 7
}
```

```csharp
static int Weekday(int y, int m, int d)
{
    int year = y;
    int month = m;
    if (month < 3)
    {
        month += 12;
        year--;
    }
    int sum = d;
    int a = 13 * (month + 1) / 5;
    sum += a;
    sum += year;
    int leap = year / 4 - year / 100 + year / 400;
    sum += leap;
    return sum % 7;
}
```
