---
name: 巻き数による点の内外判定
category: 計算幾何
subcategory: 凸包・多角形
complexity: O(n)
summary: 多角形の辺が点の周りを何回巻くかを数える。自己交差する多角形でも内側の定義を自然に扱える。
---

## 概要

点が多角形の内側にあるかの判定は、レイキャスティング法(半直線との交差回数の偶奇)が定番である。しかし五芒星のような自己交差する多角形では、「内側」の定義自体が曖昧になる。中心の五角形は1回だけ囲まれているのか、2回巻かれているのか。

巻き数はこの問いに数値で答える。多角形の辺が点の周りを正味何回転するか(巻き数)を数え、0でなければ内側とする非零規則は、フォントやベクターグラフィックスの塗りつぶし規則として実際に使われている。

## 仕組み

巻き数は角度の合計でも計算できるが、交差の数え方に置き換えると三角関数なしで済む。

1. 各辺について、判定点の高さを横切るかどうかを見る
2. 上向きに横切り、点が辺の左側にある場合は+1する
3. 下向きに横切り、点が辺の右側にある場合は-1する
4. 合計が巻き数になる。0なら外側、0でなければ内側(符号は多角形の向きで決まる)

左側か右側かは外積の符号で判定できる。頂点がちょうど点の高さにある場合は、半開区間の扱い(下端を含み上端を含まない)で二重数えを防ぐ。

## 特性・トレードオフ

- **計算量**: 辺数に対してO(n)。レイキャスティング法と同じだが、割り算が不要で整数演算中心に書ける
- **自己交差への強さ**: 二重に巻かれた領域は巻き数2として区別できる。偶奇規則では同じ領域が外側と判定されることがある
- **向きの情報**: 単純多角形の内側の点では、符号から多角形の向き(反時計回りか時計回りか)も分かる。自己交差する場合は領域ごとに符号が変わりうる
- **使いどころ**: ベクターグラフィックスの塗りつぶし、フォントの輪郭、GISのポリゴン判定など

## 使うときの注意

点が辺のちょうど上にある場合、巻き数は定義できず結果は実装依存になる。境界上の点をどう扱うか(内側とみなすか)を先に決め、必要なら辺までの距離で先に判定すること。また頂点順序の向きが混在した複数輪郭(穴のある図形)では、穴の輪郭を逆向きにすることで巻き数が打ち消し合う設計になっていることが多い。

## 実装例

```python
def winding_number(point, polygon):
    # 多角形が点の周りを巻く回数。0でなければ内側
    x, y = point
    wn = 0
    n = len(polygon)
    for i in range(n):
        ax, ay = polygon[i]
        bx, by = polygon[(i + 1) % n]
        # 外積 (b-a) × (p-a): 正なら点は辺の左側
        cross = (bx - ax) * (y - ay) - (by - ay) * (x - ax)
        if ay <= y:
            if by > y and cross > 0:
                wn += 1  # 上向きに横切り、点は左側
        else:
            if by <= y and cross < 0:
                wn -= 1  # 下向きに横切り、点は右側
    return wn
```

```typescript
function windingNumber(
  point: [number, number],
  polygon: [number, number][],
): number {
  // 多角形が点の周りを巻く回数。0でなければ内側
  const [x, y] = point;
  let wn = 0;
  const n = polygon.length;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = polygon[i];
    const [bx, by] = polygon[(i + 1) % n];
    // 外積 (b-a) × (p-a): 正なら点は辺の左側
    const cross = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
    if (ay <= y) {
      if (by > y && cross > 0) wn++; // 上向きに横切り、点は左側
    } else if (by <= y && cross < 0) {
      wn--; // 下向きに横切り、点は右側
    }
  }
  return wn;
}
```

```cpp
#include <utility>
#include <vector>

// 多角形が点の周りを巻く回数。0でなければ内側
int windingNumber(std::pair<double, double> point,
                  const std::vector<std::pair<double, double>>& polygon) {
    auto [x, y] = point;
    int wn = 0;
    int n = static_cast<int>(polygon.size());
    for (int i = 0; i < n; i++) {
        auto [ax, ay] = polygon[i];
        auto [bx, by] = polygon[(i + 1) % n];
        // 外積 (b-a) × (p-a): 正なら点は辺の左側
        double cross = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
        if (ay <= y) {
            if (by > y && cross > 0) wn++;  // 上向きに横切り、点は左側
        } else if (by <= y && cross < 0) {
            wn--;  // 下向きに横切り、点は右側
        }
    }
    return wn;
}
```

```rust
// 多角形が点の周りを巻く回数。0でなければ内側
fn winding_number(point: (f64, f64), polygon: &[(f64, f64)]) -> i32 {
    let (x, y) = point;
    let mut wn = 0;
    let n = polygon.len();
    for i in 0..n {
        let (ax, ay) = polygon[i];
        let (bx, by) = polygon[(i + 1) % n];
        // 外積 (b-a) × (p-a): 正なら点は辺の左側
        let cross = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
        if ay <= y {
            if by > y && cross > 0.0 {
                wn += 1; // 上向きに横切り、点は左側
            }
        } else if by <= y && cross < 0.0 {
            wn -= 1; // 下向きに横切り、点は右側
        }
    }
    wn
}
```

```csharp
// 多角形が点の周りを巻く回数。0でなければ内側
static int WindingNumber(
    (double x, double y) point, List<(double x, double y)> polygon)
{
    var (x, y) = point;
    int wn = 0;
    int n = polygon.Count;
    for (int i = 0; i < n; i++)
    {
        var (ax, ay) = polygon[i];
        var (bx, by) = polygon[(i + 1) % n];
        // 外積 (b-a) × (p-a): 正なら点は辺の左側
        double cross = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
        if (ay <= y)
        {
            if (by > y && cross > 0) wn++; // 上向きに横切り、点は左側
        }
        else if (by <= y && cross < 0)
        {
            wn--; // 下向きに横切り、点は右側
        }
    }
    return wn;
}
```
