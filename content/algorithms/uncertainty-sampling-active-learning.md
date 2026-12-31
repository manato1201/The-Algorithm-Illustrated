---
name: 能動学習(自信のない所を聞く)
category: 機械学習
subcategory: 教師あり学習
complexity: "1 回が O(候補の数)"
summary: 正解を付けてもらう点を、いちばん自信のない所から選び、少ない質問で境目を見つける。
---

## 概要

写真に正解を付ける仕事は人の手間がかかる。でたらめに選んで聞くと、分かりきった点ばかり聞いてしまう。1994 年、ルイスとゲイルは、いまのモデルが最も迷っている点を人に聞くと、同じ成績に必要な数が大きく減ることを、文章の分類で示した。

## 仕組み

1. いまの正解だけで学ぶ
2. いちばん自信のない点を選び、人に聞く
3. 答えを足して学び直す

## 特性・トレードオフ

- **長所**: 質問の数が大きく減る(境目が 1 つなら二分探索と同じ速さ)
- **弱点**: 境目の近くばかり聞くので、離れた所の別のかたまりに気付きにくい

## 実装例

`activeLearning(32,21,6)` の結果は `[21,5]`(図と同じ入力)。

```python
def active_learning(n: int, truth: int, most: int) -> list[int]:
    # 点 0〜n-1。truth より小さければ A、以上なら B
    lo = 0
    hi = n - 1
    asked = 0
    while hi - lo > 1 and asked < most:
        mid = (lo + hi) // 2
        asked += 1
        if mid < truth:
            lo = mid
        else:
            hi = mid
    return [hi, asked]
```

```typescript
function activeLearning(n: number, truth: number, most: number): number[] {
  // 点 0〜n-1。truth より小さければ A、以上なら B
  let lo = 0;
  let hi = n - 1;
  let asked = 0;
  while (hi - lo > 1 && asked < most) {
    const mid = Math.floor((lo + hi) / 2);
    asked++;
    if (mid < truth) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return [hi, asked];
}
```

```cpp
#include <vector>

std::vector<int> activeLearning(int n, int truth, int most) {
    // 点 0〜n-1。truth より小さければ A、以上なら B
    int lo = 0;
    int hi = n - 1;
    int asked = 0;
    while (hi - lo > 1 && asked < most) {
        int mid = (lo + hi) / 2;
        asked++;
        if (mid < truth) {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    return std::vector<int>{hi, asked};
}
```

```rust
fn active_learning(n: i32, truth: i32, most: i32) -> Vec<i32> {
    // 点 0〜n-1。truth より小さければ A、以上なら B
    let mut lo: i32 = 0;
    let mut hi = n - 1;
    let mut asked: i32 = 0;
    while hi - lo > 1 && asked < most {
        let mid = (lo + hi) / 2;
        asked += 1;
        if mid < truth {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    vec![hi, asked]
}
```

```csharp
static List<int> ActiveLearning(int n, int truth, int most)
{
    // 点 0〜n-1。truth より小さければ A、以上なら B
    int lo = 0;
    int hi = n - 1;
    int asked = 0;
    while (hi - lo > 1 && asked < most)
    {
        int mid = (lo + hi) / 2;
        asked++;
        if (mid < truth)
        {
            lo = mid;
        }
        else
        {
            hi = mid;
        }
    }
    return new List<int> { hi, asked };
}
```
