---
name: PCF(影の縁をぼかす)
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: "1 点が O(調べる数)"
summary: 影の地図で「奥行き」ではなく「影かどうか」を何点も調べ、その割合で影の濃さを決める。
---

## 概要

影の地図は画素が粗いので、影の縁がぎざぎざになる。奥行きの絵をぼかしてから比べても、縁は二択のままで直らない。1987 年、リーヴスたちは「先に比べて、後で平均する」と順番を逆にすればよいと示した。いまの描画の回路には、この計算が最初から入っている。

## 仕組み

1. 点を光から見た位置と奥行きに直す
2. 影の地図の、まわりの何点かで「隠れているか」を調べる
3. 隠れていた割合を、影の濃さにする

## 特性・トレードオフ

- **計算量**: 3 × 3 なら 9 回読む
- **応用**: 遮る物からの距離で広げると、本物らしい半影になる

## 実装例

`pcf([9,9,9,3,3,3,3,9,9,9,9,9],7,1)` の結果は `[0,0,0.3333,0.6667,1,1,0.6667,0.3333,0,0,0,0]`(図と同じ入力)。

```python
def pcf(map: list[int], depth: int, r: int) -> list[float]:
    n = len(map)
    out: list[float] = []
    for i in range(n):
        hid = 0
        all = 0
        for k in range(i - r, i + r + 1):
            if k < 0 or k >= n:
                continue
            all += 1
            if map[k] < depth:
                hid += 1
        out.append(hid / all)
    return out
```

```typescript
function pcf(map: number[], depth: number, r: number): number[] {
  const n = map.length;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    let hid = 0;
    let all = 0;
    for (let k = i - r; k <= i + r; k++) {
      if (k < 0 || k >= n) {
        continue;
      }
      all++;
      if (map[k] < depth) {
        hid++;
      }
    }
    out.push(hid / all);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> pcf(const std::vector<int>& map, int depth, int r) {
    int n = (int)map.size();
    std::vector<double> out;
    for (int i = 0; i < n; i++) {
        int hid = 0;
        int all = 0;
        for (int k = i - r; k <= i + r; k++) {
            if (k < 0 || k >= n) {
                continue;
            }
            all++;
            if (map[k] < depth) {
                hid++;
            }
        }
        out.push_back((double)hid / all);
    }
    return out;
}
```

```rust
fn pcf(map: &[i32], depth: i32, r: i32) -> Vec<f64> {
    let n = map.len() as i32;
    let mut out: Vec<f64> = vec![];
    for i in 0..n {
        let mut hid: i32 = 0;
        let mut all: i32 = 0;
        for k in i - r..=i + r {
            if k < 0 || k >= n {
                continue;
            }
            all += 1;
            if map[k as usize] < depth {
                hid += 1;
            }
        }
        out.push(hid as f64 / all as f64);
    }
    out
}
```

```csharp
static List<double> Pcf(List<int> map, int depth, int r)
{
    int n = map.Count;
    var @out = new List<double>();
    for (int i = 0; i < n; i++)
    {
        int hid = 0;
        int all = 0;
        for (int k = i - r; k <= i + r; k++)
        {
            if (k < 0 || k >= n)
            {
                continue;
            }
            all++;
            if (map[k] < depth)
            {
                hid++;
            }
        }
        @out.Add((double)hid / all);
    }
    return @out;
}
```
