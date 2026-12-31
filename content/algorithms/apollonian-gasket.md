---
name: アポロニウスの詰め物
category: 計算幾何
subcategory: 分割統治・走査
complexity: O(円の数)
summary: "3 つの円のすき間に、ちょうど接する円を詰め続ける。デカルトの式を使うと、次の円の大きさが足し算と平方根で出る。"
---

## 概要

1643 年、デカルトは、王女エリーザベトとの手紙の中で、互いに接する 4 つの円の「曲がり具合」の間の美しい関係を示した。1936 年にはノーベル賞の化学者ソディが、これを詩にして雑誌に載せた。初めの 4 つの曲がり具合が整数なら、詰めた円も全部整数になる。

## 仕組み

1. 曲がり具合 k = 1 ÷ 半径(外側の円は負)
2. 4 つ目は k = a + b + c ± 2√(ab + bc + ca)
3. もう分かっている 1 つがあれば、2(a + b + c) − k で済む
4. 中心も、曲がり具合を掛けた形で同じ式が使える

## 特性・トレードオフ

- **大きさ**: 円の列の細かさは、約 1.31 次元のフラクタルになる
- **関係**: ファレイ数列の円も、この仲間

## 実装例

`gasket(4)` の結果は `[[0,0,-1],[-1,0,2],[1,0,2],[0,2,3],[0,-2,3],[-3,4,6],[3,4,6],[0,4,15],[-3,-4,6],[3,-4,6],[0,-4,15],[-8,6,11],[-8,12,23],[-5,12,14],[8,6,11],[8,12,23],…`(図と同じ入力)。

```python
def gasket(deep: int) -> list[list[float]]:
    # 円 = [k × 中心 x, k × 中心 y, 曲がり具合 k]
    out = [[0.0, 0.0, -1.0], [-1.0, 0.0, 2.0], [1.0, 0.0, 2.0], [0.0, 2.0, 3.0], [0.0, -2.0, 3.0]]
    jobs = [[0, 1, 2, 3], [0, 1, 2, 4], [0, 1, 3, 2], [0, 2, 3, 1], [1, 2, 3, 0], [0, 1, 4, 2], [0, 2, 4, 1], [1, 2, 4, 0]]
    level = [0] * 8
    j = 2
    while j < len(jobs):
        a = jobs[j][0]
        b = jobs[j][1]
        c = jobs[j][2]
        old = jobs[j][3]
        v: list[float] = []
        for m in range(3):
            v.append(2 * (out[a][m] + out[b][m] + out[c][m]) - out[old][m])
        k = len(out)
        out.append(v)
        if level[j] + 1 < deep:
            jobs.append([a, b, k, c])
            jobs.append([b, c, k, a])
            jobs.append([a, c, k, b])
            for q in range(3):
                level.append(level[j] + 1)
        if len(out) > 60:
            break
        j += 1
    return out
```

```typescript
function gasket(deep: number): number[][] {
  // 円 = [k × 中心 x, k × 中心 y, 曲がり具合 k]
  const out = [[0.0, 0.0, -1.0], [-1.0, 0.0, 2.0], [1.0, 0.0, 2.0], [0.0, 2.0, 3.0], [0.0, -2.0, 3.0]];
  const jobs = [[0, 1, 2, 3], [0, 1, 2, 4], [0, 1, 3, 2], [0, 2, 3, 1], [1, 2, 3, 0], [0, 1, 4, 2], [0, 2, 4, 1], [1, 2, 4, 0]];
  const level = Array<number>(8).fill(0);
  for (let j = 2; j < jobs.length; j++) {
    const a = jobs[j][0];
    const b = jobs[j][1];
    const c = jobs[j][2];
    const old = jobs[j][3];
    const v: number[] = [];
    for (let m = 0; m < 3; m++) {
      v.push(2 * (out[a][m] + out[b][m] + out[c][m]) - out[old][m]);
    }
    const k = out.length;
    out.push(v);
    if (level[j] + 1 < deep) {
      jobs.push([a, b, k, c]);
      jobs.push([b, c, k, a]);
      jobs.push([a, c, k, b]);
      for (let q = 0; q < 3; q++) {
        level.push(level[j] + 1);
      }
    }
    if (out.length > 60) {
      break;
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<std::vector<double>> gasket(int deep) {
    // 円 = [k × 中心 x, k × 中心 y, 曲がり具合 k]
    std::vector<std::vector<double>> out = {std::vector<double>{0.0, 0.0, -1.0}, std::vector<double>{-1.0, 0.0, 2.0}, std::vector<double>{1.0, 0.0, 2.0}, std::vector<double>{0.0, 2.0, 3.0}, std::vector<double>{0.0, -2.0, 3.0}};
    std::vector<std::vector<int>> jobs = {std::vector<int>{0, 1, 2, 3}, std::vector<int>{0, 1, 2, 4}, std::vector<int>{0, 1, 3, 2}, std::vector<int>{0, 2, 3, 1}, std::vector<int>{1, 2, 3, 0}, std::vector<int>{0, 1, 4, 2}, std::vector<int>{0, 2, 4, 1}, std::vector<int>{1, 2, 4, 0}};
    std::vector<int> level(8, 0);
    for (int j = 2; j < (int)jobs.size(); j++) {
        int a = jobs[j][0];
        int b = jobs[j][1];
        int c = jobs[j][2];
        int old = jobs[j][3];
        std::vector<double> v;
        for (int m = 0; m < 3; m++) {
            v.push_back(2 * (out[a][m] + out[b][m] + out[c][m]) - out[old][m]);
        }
        int k = (int)out.size();
        out.push_back(v);
        if (level[j] + 1 < deep) {
            jobs.push_back(std::vector<int>{a, b, k, c});
            jobs.push_back(std::vector<int>{b, c, k, a});
            jobs.push_back(std::vector<int>{a, c, k, b});
            for (int q = 0; q < 3; q++) {
                level.push_back(level[j] + 1);
            }
        }
        if ((int)out.size() > 60) {
            break;
        }
    }
    return out;
}
```

```rust
fn gasket(deep: i32) -> Vec<Vec<f64>> {
    // 円 = [k × 中心 x, k × 中心 y, 曲がり具合 k]
    let mut out: Vec<Vec<f64>> = vec![vec![0.0, 0.0, -1.0], vec![-1.0, 0.0, 2.0], vec![1.0, 0.0, 2.0], vec![0.0, 2.0, 3.0], vec![0.0, -2.0, 3.0]];
    let mut jobs = vec![vec![0, 1, 2, 3], vec![0, 1, 2, 4], vec![0, 1, 3, 2], vec![0, 2, 3, 1], vec![1, 2, 3, 0], vec![0, 1, 4, 2], vec![0, 2, 4, 1], vec![1, 2, 4, 0]];
    let mut level = vec![0; 8];
    let mut j: i32 = 2;
    while j < jobs.len() as i32 {
        let a = jobs[j as usize][0];
        let b = jobs[j as usize][1];
        let c = jobs[j as usize][2];
        let old = jobs[j as usize][3];
        let mut v: Vec<f64> = vec![];
        for m in 0..3 {
            v.push(2.0 * (out[a as usize][m as usize] + out[b as usize][m as usize] + out[c as usize][m as usize]) - out[old as usize][m as usize]);
        }
        let k = out.len() as i32;
        out.push(v.clone());
        if level[j as usize] + 1 < deep {
            jobs.push(vec![a, b, k, c]);
            jobs.push(vec![b, c, k, a]);
            jobs.push(vec![a, c, k, b]);
            for q in 0..3 {
                level.push(level[j as usize] + 1);
            }
        }
        if out.len() as i32 > 60 {
            break;
        }
        j += 1;
    }
    out
}
```

```csharp
static List<List<double>> Gasket(int deep)
{
    // 円 = [k × 中心 x, k × 中心 y, 曲がり具合 k]
    var @out = new List<List<double>> { new List<double> { 0.0, 0.0, -1.0 }, new List<double> { -1.0, 0.0, 2.0 }, new List<double> { 1.0, 0.0, 2.0 }, new List<double> { 0.0, 2.0, 3.0 }, new List<double> { 0.0, -2.0, 3.0 } };
    var jobs = new List<List<int>> { new List<int> { 0, 1, 2, 3 }, new List<int> { 0, 1, 2, 4 }, new List<int> { 0, 1, 3, 2 }, new List<int> { 0, 2, 3, 1 }, new List<int> { 1, 2, 3, 0 }, new List<int> { 0, 1, 4, 2 }, new List<int> { 0, 2, 4, 1 }, new List<int> { 1, 2, 4, 0 } };
    List<int> level = Enumerable.Repeat(0, 8).ToList();
    for (int j = 2; j < jobs.Count; j++)
    {
        int a = jobs[j][0];
        int b = jobs[j][1];
        int c = jobs[j][2];
        int old = jobs[j][3];
        var v = new List<double>();
        for (int m = 0; m < 3; m++)
        {
            v.Add(2 * (@out[a][m] + @out[b][m] + @out[c][m]) - @out[old][m]);
        }
        int k = @out.Count;
        @out.Add(v);
        if (level[j] + 1 < deep)
        {
            jobs.Add(new List<int> { a, b, k, c });
            jobs.Add(new List<int> { b, c, k, a });
            jobs.Add(new List<int> { a, c, k, b });
            for (int q = 0; q < 3; q++)
            {
                level.Add(level[j] + 1);
            }
        }
        if (@out.Count > 60)
        {
            break;
        }
    }
    return @out;
}
```
