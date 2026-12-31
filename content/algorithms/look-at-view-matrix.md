---
name: 見る向きの行列(ルックアット)
category: CG・3Dレンダリング
subcategory: 可視性・最適化
complexity: O(1)
summary: カメラの場所と見る先と「上」の 3 つから、外積 2 回で、右・上・前の 3 本の軸を作り、世界をカメラから見た座標に直す。
---

## 概要

画面に描くには、世界の物を「カメラが原点で、まっすぐ前を向いている」座標に直さなければならない。角度を 3 つ決めて回すと、真上を向いたときに困る。見る先の点から軸を直接組み立てれば、角度を考えずに済み、逆行列も置きかえるだけで求まる。

## 仕組み

1. 前 = 見る先 − 場所 を、長さ 1 にする
2. 右 = 前 × 上 を、長さ 1 にする
3. 本当の上 = 右 × 前
4. 点からカメラの場所を引き、3 つの軸との内積を取る

## 特性・トレードオフ

- **注意**: 真上か真下を見ると、前と上が重なって右が決まらない

## 実装例

`lookAt([6,4,7],[1,1,1],[[1,1,1],[3,1,1],[1,3,1],[1,1,3],[3,3,3]])` の結果は `[[0,0,8.3666],[1.5364,-0.4591,7.1714],[0,1.867,7.6495],[-1.2804,-0.5509,6.9323],[0.2561,0.857,5.02]]`(図と同じ入力)。

```python
import math

def look_at(eye: list[float], target: list[float], pts: list[list[float]]) -> list[list[float]]:
    fx = target[0] - eye[0]
    fy = target[1] - eye[1]
    fz = target[2] - eye[2]
    l = math.sqrt(fx * fx + fy * fy + fz * fz)
    fx /= l
    fy /= l
    fz /= l
    # 上を (0, 1, 0) として、右 = 前 × 上
    rx = -fz
    rz = fx
    m = math.sqrt(rx * rx + rz * rz)
    rx /= m
    rz /= m
    ux = -rz * fy
    uy = rz * fx - rx * fz
    uz = rx * fy
    out: list[list[float]] = []
    for i in range(len(pts)):
        x = pts[i][0] - eye[0]
        y = pts[i][1] - eye[1]
        z = pts[i][2] - eye[2]
        out.append([x * rx + z * rz, x * ux + y * uy + z * uz, x * fx + y * fy + z * fz])
    return out
```

```typescript
function lookAt(eye: number[], target: number[], pts: number[][]): number[][] {
  let fx = target[0] - eye[0];
  let fy = target[1] - eye[1];
  let fz = target[2] - eye[2];
  const l = Math.sqrt(fx * fx + fy * fy + fz * fz);
  fx /= l;
  fy /= l;
  fz /= l;
  // 上を (0, 1, 0) として、右 = 前 × 上
  let rx = -fz;
  let rz = fx;
  const m = Math.sqrt(rx * rx + rz * rz);
  rx /= m;
  rz /= m;
  const ux = -rz * fy;
  const uy = rz * fx - rx * fz;
  const uz = rx * fy;
  const out: number[][] = [];
  for (let i = 0; i < pts.length; i++) {
    const x = pts[i][0] - eye[0];
    const y = pts[i][1] - eye[1];
    const z = pts[i][2] - eye[2];
    out.push([x * rx + z * rz, x * ux + y * uy + z * uz, x * fx + y * fy + z * fz]);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<double>> lookAt(const std::vector<double>& eye, const std::vector<double>& target, const std::vector<std::vector<double>>& pts) {
    double fx = target[0] - eye[0];
    double fy = target[1] - eye[1];
    double fz = target[2] - eye[2];
    double l = std::sqrt(fx * fx + fy * fy + fz * fz);
    fx /= l;
    fy /= l;
    fz /= l;
    // 上を (0, 1, 0) として、右 = 前 × 上
    double rx = -fz;
    double rz = fx;
    double m = std::sqrt(rx * rx + rz * rz);
    rx /= m;
    rz /= m;
    double ux = -rz * fy;
    double uy = rz * fx - rx * fz;
    double uz = rx * fy;
    std::vector<std::vector<double>> out;
    for (int i = 0; i < (int)pts.size(); i++) {
        double x = pts[i][0] - eye[0];
        double y = pts[i][1] - eye[1];
        double z = pts[i][2] - eye[2];
        out.push_back(std::vector<double>{x * rx + z * rz, x * ux + y * uy + z * uz, x * fx + y * fy + z * fz});
    }
    return out;
}
```

```rust
fn look_at(eye: &[f64], target: &[f64], pts: &[Vec<f64>]) -> Vec<Vec<f64>> {
    let mut fx = target[0] - eye[0];
    let mut fy = target[1] - eye[1];
    let mut fz = target[2] - eye[2];
    let l = (fx * fx + fy * fy + fz * fz).sqrt();
    fx /= l;
    fy /= l;
    fz /= l;
    // 上を (0, 1, 0) として、右 = 前 × 上
    let mut rx = -fz;
    let mut rz = fx;
    let m = (rx * rx + rz * rz).sqrt();
    rx /= m;
    rz /= m;
    let ux = -rz * fy;
    let uy = rz * fx - rx * fz;
    let uz = rx * fy;
    let mut out: Vec<Vec<f64>> = vec![];
    for i in 0..pts.len() as i32 {
        let x = pts[i as usize][0] - eye[0];
        let y = pts[i as usize][1] - eye[1];
        let z = pts[i as usize][2] - eye[2];
        out.push(vec![x * rx + z * rz, x * ux + y * uy + z * uz, x * fx + y * fy + z * fz]);
    }
    out
}
```

```csharp
static List<List<double>> LookAt(List<double> eye, List<double> target, List<List<double>> pts)
{
    double fx = target[0] - eye[0];
    double fy = target[1] - eye[1];
    double fz = target[2] - eye[2];
    double l = Math.Sqrt(fx * fx + fy * fy + fz * fz);
    fx /= l;
    fy /= l;
    fz /= l;
    // 上を (0, 1, 0) として、右 = 前 × 上
    double rx = -fz;
    double rz = fx;
    double m = Math.Sqrt(rx * rx + rz * rz);
    rx /= m;
    rz /= m;
    double ux = -rz * fy;
    double uy = rz * fx - rx * fz;
    double uz = rx * fy;
    var @out = new List<List<double>>();
    for (int i = 0; i < pts.Count; i++)
    {
        double x = pts[i][0] - eye[0];
        double y = pts[i][1] - eye[1];
        double z = pts[i][2] - eye[2];
        @out.Add(new List<double> { x * rx + z * rz, x * ux + y * uy + z * uz, x * fx + y * fy + z * fz });
    }
    return @out;
}
```
