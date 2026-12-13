---
name: フレシェ距離
category: 計算幾何
subcategory: 分割統治・走査
complexity: 時間・メモリとも O(nm)(離散版、点数 n と m の折れ線)
summary: 2つの曲線の類似度を「後戻りせずに進む2人を結ぶひもの長さの最小値」で測る距離。点の並び順まで含めて形の近さを評価する。
---

## 概要

曲線同士の近さを測るとき、点集合としての近さ(ハウスドルフ距離)だけでは不十分なことがある。同じ場所を通っていても、通る順序が逆だったり、途中で大きく寄り道していたりすれば、軌跡としては別物だからである。

フレシェ距離は、**2つの曲線をそれぞれ後戻りせずにたどる2人をひもで結び、ひもをたるませない範囲で進み方を調整したとき、必要になるひもの長さの最小値**として定義される。「犬と飼い主の距離」とも呼ばれるこの定義は、曲線の形と順序の両方を捉えるために生まれた。

## 仕組み

連続版はそのままでは計算しにくいため、実務では折れ線の頂点だけを相手にする**離散フレシェ距離**がよく使われる。点列 `P`(n点)と `Q`(m点)の距離行列から、次の漸化式で表 `C` を埋める。

`C[i][j] = max(dist(P[i], Q[j]), min(C[i-1][j], C[i][j-1], C[i-1][j-1]))`

- DTWと表の形は同じだが、累積の仕方が違う。DTWはコストを**合計**し、フレシェ距離は途中の**最大値**を伝播させる
- 右下 `C[n-1][m-1]` が離散フレシェ距離で、最適な結合経路上で最も離れる点対の距離に等しい
- 頂点の間隔が粗いと連続版との差が大きくなるため、必要に応じて折れ線を細分化する

## 特性・トレードオフ

- **順序を尊重する**: 逆向きにたどる曲線や寄り道の多い曲線は、点集合が近くても大きな距離になる
- **最悪値で決まる**: 1か所でも大きく離れれば距離はそこに引っ張られる。ノイズや外れ値に敏感な反面、「全体を通してどれだけ離れないか」という保証の読み方ができる
- **計算量**: 離散版は O(nm)。連続版も判定問題自体は O(nm) で解けるが、自由空間図の処理など実装は複雑になる
- **使いどころ**: GPS軌跡の類似検索、手書き文字や署名の照合、ロボットの経路比較など、順序のある軌跡の比較

## 使うときの注意

- 離散版は頂点同士の対応しか許さないため、連続版より大きく見積もる(離散版は連続版の上界になる)。頂点間隔が粗いほど差が開く
- 始点と終点が対応する前提の定義なので、途中から始まる部分軌跡の比較には部分フレシェ距離などの変種が要る

## 実装例

```python
import math


def frechet(p: list[tuple[float, float]], q: list[tuple[float, float]]) -> float:
    # C[i][j] = max(点対距離, 左・上・左上の最小)。最大値を伝播させる
    c = [[0.0] * len(q) for _ in p]
    for i, x in enumerate(p):
        for j, y in enumerate(q):
            d = math.hypot(x[0] - y[0], x[1] - y[1])
            if i == 0 and j == 0:
                c[i][j] = d
            elif i == 0:
                c[i][j] = max(d, c[i][j - 1])
            elif j == 0:
                c[i][j] = max(d, c[i - 1][j])
            else:
                c[i][j] = max(d, min(c[i - 1][j], c[i][j - 1], c[i - 1][j - 1]))
    return c[-1][-1]
```

```typescript
function frechet(p: [number, number][], q: [number, number][]): number {
  // C[i][j] = max(点対距離, 左・上・左上の最小)。最大値を伝播させる
  const c: number[][] = p.map(() => new Array<number>(q.length).fill(0));
  for (let i = 0; i < p.length; i++) {
    for (let j = 0; j < q.length; j++) {
      const d = Math.hypot(p[i][0] - q[j][0], p[i][1] - q[j][1]);
      if (i === 0 && j === 0) c[i][j] = d;
      else if (i === 0) c[i][j] = Math.max(d, c[i][j - 1]);
      else if (j === 0) c[i][j] = Math.max(d, c[i - 1][j]);
      else c[i][j] = Math.max(d, Math.min(c[i - 1][j], c[i][j - 1], c[i - 1][j - 1]));
    }
  }
  return c[p.length - 1][q.length - 1];
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <utility>
#include <vector>
using namespace std;

double frechet(const vector<pair<double, double>>& p,
               const vector<pair<double, double>>& q) {
    // C[i][j] = max(点対距離, 左・上・左上の最小)
    vector<vector<double>> c(p.size(), vector<double>(q.size(), 0.0));
    for (size_t i = 0; i < p.size(); i++) {
        for (size_t j = 0; j < q.size(); j++) {
            double d = hypot(p[i].first - q[j].first, p[i].second - q[j].second);
            if (i == 0 && j == 0) c[i][j] = d;
            else if (i == 0) c[i][j] = max(d, c[i][j - 1]);
            else if (j == 0) c[i][j] = max(d, c[i - 1][j]);
            else c[i][j] = max(d, min({c[i - 1][j], c[i][j - 1], c[i - 1][j - 1]}));
        }
    }
    return c.back().back();
}
```

```rust
fn frechet(p: &[(f64, f64)], q: &[(f64, f64)]) -> f64 {
    // C[i][j] = max(点対距離, 左・上・左上の最小)
    let mut c = vec![vec![0.0; q.len()]; p.len()];
    for i in 0..p.len() {
        for j in 0..q.len() {
            let d = (p[i].0 - q[j].0).hypot(p[i].1 - q[j].1);
            c[i][j] = if i == 0 && j == 0 {
                d
            } else if i == 0 {
                d.max(c[i][j - 1])
            } else if j == 0 {
                d.max(c[i - 1][j])
            } else {
                d.max(c[i - 1][j].min(c[i][j - 1]).min(c[i - 1][j - 1]))
            };
        }
    }
    c[p.len() - 1][q.len() - 1]
}
```

```csharp
using System;
using System.Collections.Generic;

static double Frechet(List<(double, double)> p, List<(double, double)> q)
{
    // C[i][j] = max(点対距離, 左・上・左上の最小)
    var c = new double[p.Count, q.Count];
    for (int i = 0; i < p.Count; i++)
    {
        for (int j = 0; j < q.Count; j++)
        {
            double dx = p[i].Item1 - q[j].Item1;
            double dy = p[i].Item2 - q[j].Item2;
            double d = Math.Sqrt(dx * dx + dy * dy);
            if (i == 0 && j == 0) c[i, j] = d;
            else if (i == 0) c[i, j] = Math.Max(d, c[i, j - 1]);
            else if (j == 0) c[i, j] = Math.Max(d, c[i - 1, j]);
            else c[i, j] = Math.Max(d, Math.Min(c[i - 1, j],
                Math.Min(c[i, j - 1], c[i - 1, j - 1])));
        }
    }
    return c[p.Count - 1, q.Count - 1];
}
```
