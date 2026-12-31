---
name: 移動窓の箱型ぼかし
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(画素数)
summary: 窓の合計を「入る 1 つを足し、出る 1 つを引く」で更新し、幅が広くても同じ速さでぼかす。
---

## 概要

大きくぼかすほど遅くなるのは困る。となりへ窓を動かすとき、変わるのは両端の 1 つずつだけなので、合計を足し引きで更新すればよい。箱型のぼかしを 3 回重ねると釣りがね形にとても近くなり、映像の速いぼかしによく使われる。

## 仕組み

1. 最初の窓の合計を求める
2. 窓を 1 つ動かし、入る値を足して出る値を引く
3. 合計を幅で割って書く。これを数回重ねる

## 特性・トレードオフ

- **計算量**: 窓の幅によらず、1 画素に足し引き 1 回ずつ
- **3 回重ねると**: 釣りがね形(ガウス)とほとんど見分けがつかない

## 実装例

`boxBlur([0,0,0,0,9,9,9,0,0,0,0,0,27,0,0,0],3)` の結果は `[0,0,0,3,6,9,6,3,0,0,0,9,9,9,0,0]`(図と同じ入力)。

```python
def box_blur(a: list[int], size: int) -> list[float]:
    n = len(a)
    half = size // 2
    out: list[float] = []
    total = 0
    for i in range(half):
        total += a[i]
    for i in range(n):
        come = i + half
        go = i - half - 1
        if come < n:
            total += a[come]
        if go >= 0:
            total -= a[go]
        out.append(total / size)
    return out
```

```typescript
function boxBlur(a: number[], size: number): number[] {
  const n = a.length;
  const half = Math.floor(size / 2);
  const out: number[] = [];
  let total = 0;
  for (let i = 0; i < half; i++) {
    total += a[i];
  }
  for (let i = 0; i < n; i++) {
    const come = i + half;
    const go = i - half - 1;
    if (come < n) {
      total += a[come];
    }
    if (go >= 0) {
      total -= a[go];
    }
    out.push(total / size);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> boxBlur(const std::vector<int>& a, int size) {
    int n = (int)a.size();
    int half = size / 2;
    std::vector<double> out;
    int total = 0;
    for (int i = 0; i < half; i++) {
        total += a[i];
    }
    for (int i = 0; i < n; i++) {
        int come = i + half;
        int go = i - half - 1;
        if (come < n) {
            total += a[come];
        }
        if (go >= 0) {
            total -= a[go];
        }
        out.push_back((double)total / size);
    }
    return out;
}
```

```rust
fn box_blur(a: &[i32], size: i32) -> Vec<f64> {
    let n = a.len() as i32;
    let half = size / 2;
    let mut out: Vec<f64> = vec![];
    let mut total: i32 = 0;
    for i in 0..half {
        total += a[i as usize];
    }
    for i in 0..n {
        let come = i + half;
        let go = i - half - 1;
        if come < n {
            total += a[come as usize];
        }
        if go >= 0 {
            total -= a[go as usize];
        }
        out.push(total as f64 / size as f64);
    }
    out
}
```

```csharp
static List<double> BoxBlur(List<int> a, int size)
{
    int n = a.Count;
    int half = size / 2;
    var @out = new List<double>();
    int total = 0;
    for (int i = 0; i < half; i++)
    {
        total += a[i];
    }
    for (int i = 0; i < n; i++)
    {
        int come = i + half;
        int go = i - half - 1;
        if (come < n)
        {
            total += a[come];
        }
        if (go >= 0)
        {
            total -= a[go];
        }
        @out.Add((double)total / size);
    }
    return @out;
}
```
