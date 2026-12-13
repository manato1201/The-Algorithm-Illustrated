---
name: 雨水トラッピング
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)時間、O(1)追加メモリ
summary: 凹凸のある地形に溜まる雨水の量を、左右からポインタを寄せて1回の走査で求める。
---

## 概要

棒の高さで表された地形に雨が降ったとき、窪みにどれだけ水が溜まるかを求める問題である。各マスの水深は「左側の最大の壁」と「右側の最大の壁」の低い方で決まる。素朴に求めると左右の最大値を全マス分用意することになるが、両端からポインタを寄せる方法なら、低い方の壁が確定した側から水深を決めていけるため、追加メモリなしで1回走査で済む。

## 仕組み

1. 左ポインタと右ポインタを両端に置き、左側で見た最大の壁 leftMax と右側の rightMax を保持する
2. 両端の壁のうち低い方を見る。例えば左端の壁が右端以下なら、右側には少なくともその右端の壁があるため、左側の水位は左側で見た最大の壁leftMax(現在のマス自身を含む)で決まり、水深 = leftMax - 高さ で確定する
3. 確定した側のポインタを1つ内側へ進め、leftMax(またはrightMax)を更新する
4. ポインタが出会うまで繰り返し、水深を合計する

## 特性・トレードオフ

- **計算量**: O(n)時間、O(1)追加メモリ。左右の最大値を配列に持つ方法はO(n)メモリ、単調スタックを使う方法もO(n)メモリになる
- **考え方の核**: 「低い方の壁が水位の上限を決める」という観察により、反対側をまだ見ていなくても確定できる
- **端のマス**: 両端は外側に壁がないため水は溜まらない。実装ではポインタの初期位置の処理で自然に0になる。高さは非負を前提とする
- **応用**: ヒストグラム系の問題(最大長方形など)と並ぶ定番で、2ポインタの使い方の教材としてよく使われる

## 実装例

```python
def trapping_rain_water(height: list[int]) -> int:
    left, right = 0, len(height) - 1
    left_max = right_max = 0
    total = 0
    while left < right:
        if height[left] <= height[right]:
            # 左側の水位はleft_maxで決まる
            left_max = max(left_max, height[left])
            total += left_max - height[left]
            left += 1
        else:
            # 右側の水位はright_maxで決まる
            right_max = max(right_max, height[right])
            total += right_max - height[right]
            right -= 1
    return total
```

```typescript
function trappingRainWater(height: number[]): number {
  let left = 0;
  let right = height.length - 1;
  let leftMax = 0;
  let rightMax = 0;
  let total = 0;
  while (left < right) {
    if (height[left] <= height[right]) {
      // 左側の水位はleftMaxで決まる
      leftMax = Math.max(leftMax, height[left]);
      total += leftMax - height[left];
      left++;
    } else {
      // 右側の水位はrightMaxで決まる
      rightMax = Math.max(rightMax, height[right]);
      total += rightMax - height[right];
      right--;
    }
  }
  return total;
}
```

```cpp
#include <algorithm>
#include <vector>

int trappingRainWater(const std::vector<int>& height) {
    int left = 0, right = static_cast<int>(height.size()) - 1;
    int leftMax = 0, rightMax = 0;
    int total = 0;
    while (left < right) {
        if (height[left] <= height[right]) {
            // 左側の水位はleftMaxで決まる
            leftMax = std::max(leftMax, height[left]);
            total += leftMax - height[left];
            left++;
        } else {
            // 右側の水位はrightMaxで決まる
            rightMax = std::max(rightMax, height[right]);
            total += rightMax - height[right];
            right--;
        }
    }
    return total;
}
```

```rust
fn trapping_rain_water(height: &[i32]) -> i32 {
    let (mut left, mut right) = (0isize, height.len() as isize - 1);
    let (mut left_max, mut right_max) = (0, 0);
    let mut total = 0;
    while left < right {
        if height[left as usize] <= height[right as usize] {
            // 左側の水位はleft_maxで決まる
            left_max = left_max.max(height[left as usize]);
            total += left_max - height[left as usize];
            left += 1;
        } else {
            // 右側の水位はright_maxで決まる
            right_max = right_max.max(height[right as usize]);
            total += right_max - height[right as usize];
            right -= 1;
        }
    }
    total
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static int TrappingRainWater(int[] height)
{
    int left = 0, right = height.Length - 1;
    int leftMax = 0, rightMax = 0;
    int total = 0;
    while (left < right)
    {
        if (height[left] <= height[right])
        {
            // 左側の水位はleftMaxで決まる
            leftMax = Math.Max(leftMax, height[left]);
            total += leftMax - height[left];
            left++;
        }
        else
        {
            // 右側の水位はrightMaxで決まる
            rightMax = Math.Max(rightMax, height[right]);
            total += rightMax - height[right];
            right--;
        }
    }
    return total;
}
```
