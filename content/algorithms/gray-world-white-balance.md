---
name: 灰色仮説(ホワイトバランス)
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(画素数)
summary: 写真の色を全部平均すれば灰色になるはず、と考えて、赤・緑・青の強さを直し、照明の色かぶりを取る。
---

## 概要

人の目は、夕日や電球の下でも白い紙を白く感じるが、カメラは照明の色をそのまま写す。1980 年、ブックスバウムは「世の中の色の平均は灰色」という大胆な仮定だけで、照明の色を見積もれることを示した。とても簡単なのに、よく当たる。

## 仕組み

1. 赤・緑・青の平均を、それぞれ求める
2. 3 つの平均の平均を、灰色の目標にする
3. 色ごとに 目標 ÷ 平均 を掛ける
4. 255 を超えたら、255 にする

## 特性・トレードオフ

- **苦手**: 一面の芝生や海のように、本当に色がかたよった写真

## 実装例

`grayWorld([[200,120,60],[240,170,90],[150,90,50],[220,140,85],[90,60,30],[180,110,75]])` の結果は `[[133,125,111],[160,177,166],[100,94,92],[147,146,157],[60,63,55],[120,115,138]]`(図と同じ入力)。

```python
import math

def gray_world(px: list[list[int]]) -> list[list[int]]:
    out = [row[:] for row in px]
    n = len(px)
    mean = [0.0, 0.0, 0.0]
    for p in px:
        for c in range(3):
            mean[c] += p[c] / n
    goal = (mean[0] + mean[1] + mean[2]) / 3
    for c in range(3):
        gain = goal / mean[c]
        for i in range(n):
            out[i][c] = min(255, math.floor(out[i][c] * gain + 0.5))
    return out
```

```typescript
function grayWorld(px: number[][]): number[][] {
  const out = px.map((row) => [...row]);
  const n = px.length;
  const mean = [0.0, 0.0, 0.0];
  for (const p of px) {
    for (let c = 0; c < 3; c++) {
      mean[c] += p[c] / n;
    }
  }
  const goal = (mean[0] + mean[1] + mean[2]) / 3;
  for (let c = 0; c < 3; c++) {
    const gain = goal / mean[c];
    for (let i = 0; i < n; i++) {
      out[i][c] = Math.min(255, Math.round(out[i][c] * gain));
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<std::vector<int>> grayWorld(const std::vector<std::vector<int>>& px) {
    std::vector<std::vector<int>> out = px;
    int n = (int)px.size();
    std::vector<double> mean = {0.0, 0.0, 0.0};
    for (const std::vector<int>& p : px) {
        for (int c = 0; c < 3; c++) {
            mean[c] += (double)p[c] / n;
        }
    }
    double goal = (mean[0] + mean[1] + mean[2]) / 3;
    for (int c = 0; c < 3; c++) {
        double gain = goal / mean[c];
        for (int i = 0; i < n; i++) {
            out[i][c] = std::min(255, (int)std::floor(out[i][c] * gain + 0.5));
        }
    }
    return out;
}
```

```rust
fn gray_world(px: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let mut out = px.to_vec();
    let n = px.len() as i32;
    let mut mean = vec![0.0, 0.0, 0.0];
    for p in px {
        for c in 0..3 {
            mean[c as usize] += p[c as usize] as f64 / n as f64;
        }
    }
    let goal = (mean[0] + mean[1] + mean[2]) / 3.0;
    for c in 0..3 {
        let gain = goal / mean[c as usize];
        for i in 0..n {
            out[i as usize][c as usize] = 255_i32.min((out[i as usize][c as usize] as f64 * gain + 0.5).floor() as i32);
        }
    }
    out
}
```

```csharp
static List<List<int>> GrayWorld(List<List<int>> px)
{
    List<List<int>> @out = px.Select(row => new List<int>(row)).ToList();
    int n = px.Count;
    var mean = new List<double> { 0.0, 0.0, 0.0 };
    foreach (List<int> p in px)
    {
        for (int c = 0; c < 3; c++)
        {
            mean[c] += (double)p[c] / n;
        }
    }
    double goal = (mean[0] + mean[1] + mean[2]) / 3;
    for (int c = 0; c < 3; c++)
    {
        double gain = goal / mean[c];
        for (int i = 0; i < n; i++)
        {
            @out[i][c] = Math.Min(255, (int)Math.Floor(@out[i][c] * gain + 0.5));
        }
    }
    return @out;
}
```
