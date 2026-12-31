---
name: 行列のその場回転
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n²)
summary: 斜めに折り返してから左右を裏返すと、余分な場所を使わずに表を右へ 90 度回せる。
---

## 概要

画像を回すとき、同じ大きさの場所をもう 1 つ用意できないことがある。4 つのマスを順にずらす方法もあるが、添え字を間違えやすい。「折り返し」と「裏返し」という簡単な動きを 2 回重ねれば、回転になるという幾何の性質を使うと、短く正しく書ける。

## 仕組み

1. 左上と右下を結ぶ線で折り返す(行と列を入れ替える)
2. 各行を左右に裏返す
3. 左へ回すなら、上下に裏返す

## 特性・トレードオフ

- **計算量**: 全部のマスを 2 回さわる
- **なぜ回転か**: 折り返しを 2 回行うと、2 本の線の角度の 2 倍だけ回る

## 実装例

`rotateMatrix([[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16]])` の結果は `[[13,9,5,1],[14,10,6,2],[15,11,7,3],[16,12,8,4]]`(図と同じ入力)。

```python
def rotate_matrix(m: list[list[int]]) -> list[list[int]]:
    a = [row[:] for row in m]
    n = len(a)
    for i in range(n - 1):
        for j in range(i + 1, n):
            a[i][j], a[j][i] = a[j][i], a[i][j]
    for i in range(n):
        for j in range(n // 2):
            a[i][j], a[i][n - 1 - j] = a[i][n - 1 - j], a[i][j]
    return a
```

```typescript
function rotateMatrix(m: number[][]): number[][] {
  const a = m.map((row) => [...row]);
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = i + 1; j < n; j++) {
      [a[i][j], a[j][i]] = [a[j][i], a[i][j]];
    }
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < Math.floor(n / 2); j++) {
      [a[i][j], a[i][n - 1 - j]] = [a[i][n - 1 - j], a[i][j]];
    }
  }
  return a;
}
```

```cpp
#include <utility>
#include <vector>

std::vector<std::vector<int>> rotateMatrix(const std::vector<std::vector<int>>& m) {
    std::vector<std::vector<int>> a = m;
    int n = (int)a.size();
    for (int i = 0; i < n - 1; i++) {
        for (int j = i + 1; j < n; j++) {
            std::swap(a[i][j], a[j][i]);
        }
    }
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n / 2; j++) {
            std::swap(a[i][j], a[i][n - 1 - j]);
        }
    }
    return a;
}
```

```rust
fn rotate_matrix(m: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let mut a = m.to_vec();
    let n = a.len() as i32;
    for i in 0..n - 1 {
        for j in i + 1..n {
            let held = a[i as usize][j as usize];
            a[i as usize][j as usize] = a[j as usize][i as usize];
            a[j as usize][i as usize] = held;
        }
    }
    for i in 0..n {
        for j in 0..n / 2 {
            a[i as usize].swap(j as usize, (n - 1 - j) as usize);
        }
    }
    a
}
```

```csharp
static List<List<int>> RotateMatrix(List<List<int>> m)
{
    List<List<int>> a = m.Select(row => new List<int>(row)).ToList();
    int n = a.Count;
    for (int i = 0; i < n - 1; i++)
    {
        for (int j = i + 1; j < n; j++)
        {
            (a[i][j], a[j][i]) = (a[j][i], a[i][j]);
        }
    }
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < n / 2; j++)
        {
            (a[i][j], a[i][n - 1 - j]) = (a[i][n - 1 - j], a[i][j]);
        }
    }
    return a;
}
```
