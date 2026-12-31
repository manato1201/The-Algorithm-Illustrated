---
name: トーマス法
category: 数値計算
subcategory: 線形代数計算
complexity: O(n)
summary: 対角とその両どなりだけに数がある連立方程式を、行って帰るだけで解く。
---

## 概要

熱の伝わりや曲線の補間では、となりとしか関係のない連立方程式がよく出てくる。ふつうの消去法だと n³ かかるが、0 の所を飛ばせば、上から下へ 1 回消し、下から上へ 1 回代入するだけで終わる。

## 仕組み

1. 上の行を使って、対角の左の値を消していく
2. 最後の行では、変数が 1 つになる
3. 下から上へ、順に代入する

## 特性・トレードオフ

- **計算量**: O(n)。覚えるのも 3 本の列だけ
- **条件**: 対角が十分に大きいこと(入れ替えをしないため)

## 実装例

`thomas([0,1,1,1,1,1],[4,4,4,4,4,4],[1,1,1,1,1,0],[6,12,18,24,30,29])` の結果は `[1,2,3,4,5,6]`(図と同じ入力)。

```python
def thomas(low: list[int], mid: list[int], up: list[int], right: list[int]) -> list[float]:
    n = len(mid)
    u: list[float] = []
    d: list[float] = []
    for i in range(n):
        base = mid[0] if i == 0 else mid[i] - low[i] * u[i - 1]
        u.append(up[i] / base)
        d.append(right[0] / base if i == 0 else (right[i] - low[i] * d[i - 1]) / base)
    x = [0.0] * n
    x[n - 1] = d[n - 1]
    for i in range(n - 2, -1, -1):
        x[i] = d[i] - u[i] * x[i + 1]
    return x
```

```typescript
function thomas(low: number[], mid: number[], up: number[], right: number[]): number[] {
  const n = mid.length;
  const u: number[] = [];
  const d: number[] = [];
  for (let i = 0; i < n; i++) {
    const base = i === 0 ? mid[0] : mid[i] - low[i] * u[i - 1];
    u.push(up[i] / base);
    d.push(i === 0 ? right[0] / base : (right[i] - low[i] * d[i - 1]) / base);
  }
  const x: number[] = Array<number>(n).fill(0.0);
  x[n - 1] = d[n - 1];
  for (let i = n - 2; i >= 0; i--) {
    x[i] = d[i] - u[i] * x[i + 1];
  }
  return x;
}
```

```cpp
#include <vector>

std::vector<double> thomas(const std::vector<int>& low, const std::vector<int>& mid, const std::vector<int>& up, const std::vector<int>& right) {
    int n = (int)mid.size();
    std::vector<double> u;
    std::vector<double> d;
    for (int i = 0; i < n; i++) {
        double base = i == 0 ? mid[0] : mid[i] - low[i] * u[i - 1];
        u.push_back(up[i] / base);
        d.push_back(i == 0 ? right[0] / base : (right[i] - low[i] * d[i - 1]) / base);
    }
    std::vector<double> x(n, 0.0);
    x[n - 1] = d[n - 1];
    for (int i = n - 2; i >= 0; i--) {
        x[i] = d[i] - u[i] * x[i + 1];
    }
    return x;
}
```

```rust
fn thomas(low: &[i32], mid: &[i32], up: &[i32], right: &[i32]) -> Vec<f64> {
    let n = mid.len() as i32;
    let mut u: Vec<f64> = vec![];
    let mut d: Vec<f64> = vec![];
    for i in 0..n {
        let base = if i == 0 { mid[0] as f64 } else { mid[i as usize] as f64 - low[i as usize] as f64 * u[(i - 1) as usize] };
        u.push(up[i as usize] as f64 / base);
        d.push(if i == 0 { right[0] as f64 / base } else { (right[i as usize] as f64 - low[i as usize] as f64 * d[(i - 1) as usize]) / base });
    }
    let mut x = vec![0.0_f64; n as usize];
    x[(n - 1) as usize] = d[(n - 1) as usize];
    for i in (0..=n - 2).rev() {
        x[i as usize] = d[i as usize] - u[i as usize] * x[(i + 1) as usize];
    }
    x
}
```

```csharp
static List<double> Thomas(List<int> low, List<int> mid, List<int> up, List<int> right)
{
    int n = mid.Count;
    var u = new List<double>();
    var d = new List<double>();
    for (int i = 0; i < n; i++)
    {
        double @base = i == 0 ? mid[0] : mid[i] - low[i] * u[i - 1];
        u.Add(up[i] / @base);
        d.Add(i == 0 ? right[0] / @base : (right[i] - low[i] * d[i - 1]) / @base);
    }
    List<double> x = Enumerable.Repeat(0.0, n).ToList();
    x[n - 1] = d[n - 1];
    for (int i = n - 2; i >= 0; i--)
    {
        x[i] = d[i] - u[i] * x[i + 1];
    }
    return x;
}
```
