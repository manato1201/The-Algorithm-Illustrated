---
name: スクリーンスペース・アンビエントオクルージョン(SSAO)
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: O(w・h・k)(w×hは画面の画素数、kはピクセルあたりのサンプル数)
summary: 深度バッファと法線バッファだけを使い、各ピクセル周辺の空間をサンプリングして「周囲のジオメトリにどれだけ光が遮られているか」を画面空間で近似することで、物体の接触部や隙間に生じる間接光の陰影をリアルタイムに付加する手法。
---

## 概要

現実世界では、部屋の隅や物体同士が接触する箇所は、周囲のジオメトリが環境光を遮ることでわずかに暗くなる。この現象を**アンビエントオクルージョン(Ambient Occlusion, AO)**と呼び、本来は各点から半球状にレイを飛ばして周囲のジオメトリとの遮蔽率を積分する必要があるが、これをシーン全体でリアルタイムに計算するのは非常に重い。スクリーンスペース・アンビエントオクルージョン(Screen-Space Ambient Occlusion, SSAO)は、2007年にクリスピン・カウフマンらによって発表された手法で、シーンの3D構造を使う代わりに、**すでにレンダリング済みの深度バッファと法線バッファ(画面空間の情報)だけ**を使ってこの遮蔽を近似する。各ピクセルの周辺にランダムなサンプル点を配置し、それらのサンプル点が深度バッファ上で「実際のジオメトリの内側」に埋まっているかどうかを調べることで、真の3Dジオメトリを持たずとも、それらしい接触陰影を安価に生成できる。[ディファードシェーディング](/algorithms/deferred-shading)のようにGバッファ(深度・法線)がすでに存在するパイプラインとは特に相性がよく、リアルタイム3Dレンダリングにおける間接光表現の定番技法として広く普及している。

## 仕組み

1. 前段のジオメトリパスから、**深度バッファ**と**法線バッファ**(あるいはこれらから復元できるワールド座標/ビュー空間座標)を取得する
2. 各ピクセルについて、そのピクセルの法線を基準にした半球状(または球状)の範囲に、複数のランダムなサンプル点(カーネル)を生成する。サンプル点はあらかじめランダムなベクトルの集合として用意しておき、法線に沿った半球に収まるよう回転させる
3. 各サンプル点のビュー空間座標を、カメラのプロジェクション行列で画面空間(スクリーン座標)に変換し、その座標で深度バッファをサンプリングして「実際のジオメトリの深度」を取得する
4. サンプル点自体の深度と、深度バッファから読み取った実際のジオメトリの深度を比較する。サンプル点の深度の方が奥にある(=実際のジオメトリの手前に何かがある)場合、そのサンプル点は「遮蔽されている」とみなしてカウントする。急激な深度差(全く別のオブジェクト)による誤判定を避けるため、深度差にレンジチェック(一定範囲を超える差は無視する)を適用する
5. 遮蔽されたサンプル点の割合を集計し、そのピクセルの遮蔽係数(0〜1)とする。この値をシーンの環境光・間接光の項に乗算することで、接触部が暗く沈み込んだような陰影を得る
6. サンプル数を減らすとノイズが目立つため、実用上はサンプル数を絞った上で、生成されたAOバッファに対して**ぼかし(ブラー)**をかけてノイズを均す。法線・深度が近いピクセル同士だけをぼかす「バイラテラルブラー」を使うと、輪郭のにじみを抑えられる

## 特性・トレードオフ

- **真の3D構造を必要としない安さ**: シーン全体のジオメトリに対してレイキャストする本来のアンビエントオクルージョンと異なり、SSAOは画面に映っている情報(深度・法線)だけで完結するため、シーンの複雑さに関わらずコストが画面解像度とサンプル数だけで決まる
- **画面外・遮蔽情報の欠落による誤差**: 画面に映っていないジオメトリ(カメラの背後や画面端の外)は考慮できないため、本来遮蔽されるべき箇所が計算に含まれず、逆に画面の端でAOが不自然に途切れることがある。これはスクリーンスペース手法全般([スクリーンスペースリフレクションなど](/algorithms/screen-space-ambient-occlusion))が共有する根本的な制約
- **ノイズとぼかしのトレードオフ**: サンプル数を減らせば高速だがノイズが目立ち、増やせば滑らかだが重くなる。実用上は少ないサンプル+空間的/時間的なノイズ除去(バイラテラルブラー、あるいは[テンポラルアンチエイリアシング](/algorithms/temporal-anti-aliasing)と同様の考え方でフレーム間の蓄積を使うテンポラルAO)を組み合わせることが多い
- **後継手法の存在**: SSAOは深度バッファのみを情報源とするため遮蔽の推定精度に限界があり、後継としてより正確な法線情報を利用するHBAO(Horizon-Based AO)、法線に加え水平線の走査を使うGTAO(Ground Truth AO)などが提案され、多くの現代エンジンではこれらの改良版が使われている
- **使いどころ**: [ディファードシェーディング](/algorithms/deferred-shading)パイプラインを持つ現代のゲームエンジンのほぼ標準的な間接光補助エフェクト、屋内シーンの物体の接触部・隅の陰影表現、フルパストレーシングが重すぎるリアルタイム用途での近似的な間接光表現

## 実装例

半球サンプリングカーネルの生成と、深度バッファ比較による遮蔽率の計算を簡略化して示す(実際のGPU実装ではピクセルシェーダーで並列に行うが、ここではCPU側の逐次処理として表現している)。

```python
import math
import random

def dot3(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

def normalize3(v):
    length = math.sqrt(dot3(v, v)) or 1e-9
    return (v[0] / length, v[1] / length, v[2] / length)

def generate_hemisphere_kernel(sample_count: int = 16) -> list[tuple[float, float, float]]:
    """法線+Z方向を軸とする半球内にランダムなサンプルベクトルを生成する。近いほど密にする。"""
    kernel = []
    for i in range(sample_count):
        sample = (
            random.uniform(-1, 1),
            random.uniform(-1, 1),
            random.uniform(0, 1),  # 半球なのでz(法線方向)は正のみ
        )
        sample = normalize3(sample)
        scale = (i / sample_count) ** 2  # 原点付近に密なサンプル分布にする
        sample = tuple(s * scale for s in sample)
        kernel.append(sample)
    return kernel

def align_kernel_to_normal(sample: tuple[float, float, float], normal: tuple[float, float, float]) -> tuple[float, float, float]:
    """半球サンプルを実際のピクセルの法線方向に合わせて簡易的に回転(法線基底への射影)する。"""
    up = (0.0, 1.0, 0.0) if abs(normal[1]) < 0.99 else (1.0, 0.0, 0.0)
    tangent = normalize3(tuple(
        up[i] - normal[i] * dot3(up, normal) for i in range(3)
    ))
    bitangent = (
        normal[1] * tangent[2] - normal[2] * tangent[1],
        normal[2] * tangent[0] - normal[0] * tangent[2],
        normal[0] * tangent[1] - normal[1] * tangent[0],
    )
    return tuple(
        tangent[i] * sample[0] + bitangent[i] * sample[1] + normal[i] * sample[2] for i in range(3)
    )

def compute_ssao(
    pixel_view_pos: tuple[float, float, float],
    pixel_normal: tuple[float, float, float],
    kernel: list[tuple[float, float, float]],
    sample_depth_lookup,  # (view_pos) -> 深度バッファ上の実際のview空間Z値
    radius: float = 0.5,
    bias: float = 0.025,
) -> float:
    occluded = 0
    for raw_sample in kernel:
        offset = align_kernel_to_normal(raw_sample, pixel_normal)
        sample_pos = tuple(pixel_view_pos[i] + offset[i] * radius for i in range(3))

        scene_depth = sample_depth_lookup(sample_pos)
        range_check = 1.0 if abs(pixel_view_pos[2] - scene_depth) < radius else 0.0

        if scene_depth >= sample_pos[2] + bias:
            occluded += range_check

    return 1.0 - (occluded / len(kernel))
```

```typescript
type Vec3 = [number, number, number];

function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function normalize3(v: Vec3): Vec3 {
  const length = Math.sqrt(dot3(v, v)) || 1e-9;
  return [v[0] / length, v[1] / length, v[2] / length];
}

function generateHemisphereKernel(sampleCount = 16): Vec3[] {
  const kernel: Vec3[] = [];
  for (let i = 0; i < sampleCount; i++) {
    let sample: Vec3 = [
      Math.random() * 2 - 1,
      Math.random() * 2 - 1,
      Math.random(), // 半球なのでz(法線方向)は正のみ
    ];
    sample = normalize3(sample);
    const scale = (i / sampleCount) ** 2; // 原点付近に密なサンプル分布にする
    sample = [sample[0] * scale, sample[1] * scale, sample[2] * scale];
    kernel.push(sample);
  }
  return kernel;
}

function alignKernelToNormal(sample: Vec3, normal: Vec3): Vec3 {
  const up: Vec3 = Math.abs(normal[1]) < 0.99 ? [0, 1, 0] : [1, 0, 0];
  const tangent = normalize3([
    up[0] - normal[0] * dot3(up, normal),
    up[1] - normal[1] * dot3(up, normal),
    up[2] - normal[2] * dot3(up, normal),
  ]);
  const bitangent: Vec3 = [
    normal[1] * tangent[2] - normal[2] * tangent[1],
    normal[2] * tangent[0] - normal[0] * tangent[2],
    normal[0] * tangent[1] - normal[1] * tangent[0],
  ];
  return [
    tangent[0] * sample[0] + bitangent[0] * sample[1] + normal[0] * sample[2],
    tangent[1] * sample[0] + bitangent[1] * sample[1] + normal[1] * sample[2],
    tangent[2] * sample[0] + bitangent[2] * sample[1] + normal[2] * sample[2],
  ];
}

function computeSSAO(
  pixelViewPos: Vec3,
  pixelNormal: Vec3,
  kernel: Vec3[],
  sampleDepthLookup: (viewPos: Vec3) => number,
  radius = 0.5,
  bias = 0.025,
): number {
  let occluded = 0;
  for (const rawSample of kernel) {
    const offset = alignKernelToNormal(rawSample, pixelNormal);
    const samplePos: Vec3 = [
      pixelViewPos[0] + offset[0] * radius,
      pixelViewPos[1] + offset[1] * radius,
      pixelViewPos[2] + offset[2] * radius,
    ];

    const sceneDepth = sampleDepthLookup(samplePos);
    const rangeCheck = Math.abs(pixelViewPos[2] - sceneDepth) < radius ? 1 : 0;

    if (sceneDepth >= samplePos[2] + bias) {
      occluded += rangeCheck;
    }
  }

  return 1 - occluded / kernel.length;
}
```

```cpp
#include <array>
#include <cmath>
#include <cstdint>
#include <functional>
#include <vector>

using Vec3 = std::array<double, 3>;

// 固定シードの小さな乱数(xorshift32)。再現できるようにする
struct SimpleRng {
    uint32_t state;
    explicit SimpleRng(uint32_t seed) : state(seed == 0 ? 1 : seed) {}
    double uniform() {  // [0, 1)
        state ^= state << 13;
        state ^= state >> 17;
        state ^= state << 5;
        return state / 4294967296.0;
    }
};

double dot3(const Vec3& a, const Vec3& b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

Vec3 normalize3(const Vec3& v) {
    double length = std::sqrt(dot3(v, v));
    if (length == 0.0) length = 1e-9;
    return {v[0] / length, v[1] / length, v[2] / length};
}

// 法線+Z方向を軸とする半球内にランダムなサンプルベクトルを生成する。近いほど密にする
std::vector<Vec3> generate_hemisphere_kernel(int sample_count = 16, uint32_t seed = 12345) {
    SimpleRng rng(seed);
    std::vector<Vec3> kernel;
    for (int i = 0; i < sample_count; i++) {
        Vec3 sample = {
            rng.uniform() * 2 - 1,
            rng.uniform() * 2 - 1,
            rng.uniform(),  // 半球なのでz(法線方向)は正のみ
        };
        sample = normalize3(sample);
        double ratio = static_cast<double>(i) / sample_count;
        double scale = ratio * ratio;  // 原点付近に密なサンプル分布にする
        kernel.push_back({sample[0] * scale, sample[1] * scale, sample[2] * scale});
    }
    return kernel;
}

// 半球サンプルを実際のピクセルの法線方向に合わせて簡易的に回転(法線基底への射影)する
Vec3 align_kernel_to_normal(const Vec3& sample, const Vec3& normal) {
    Vec3 up = std::abs(normal[1]) < 0.99 ? Vec3{0.0, 1.0, 0.0} : Vec3{1.0, 0.0, 0.0};
    Vec3 tangent_raw;
    for (int i = 0; i < 3; i++) tangent_raw[i] = up[i] - normal[i] * dot3(up, normal);
    Vec3 tangent = normalize3(tangent_raw);
    Vec3 bitangent = {
        normal[1] * tangent[2] - normal[2] * tangent[1],
        normal[2] * tangent[0] - normal[0] * tangent[2],
        normal[0] * tangent[1] - normal[1] * tangent[0],
    };
    Vec3 result;
    for (int i = 0; i < 3; i++)
        result[i] = tangent[i] * sample[0] + bitangent[i] * sample[1] + normal[i] * sample[2];
    return result;
}

// sample_depth_lookup: (view_pos) -> 深度バッファ上の実際のview空間Z値
double compute_ssao(const Vec3& pixel_view_pos, const Vec3& pixel_normal,
                    const std::vector<Vec3>& kernel,
                    const std::function<double(const Vec3&)>& sample_depth_lookup,
                    double radius = 0.5, double bias = 0.025) {
    double occluded = 0.0;
    for (const Vec3& raw_sample : kernel) {
        Vec3 offset = align_kernel_to_normal(raw_sample, pixel_normal);
        Vec3 sample_pos;
        for (int i = 0; i < 3; i++) sample_pos[i] = pixel_view_pos[i] + offset[i] * radius;

        double scene_depth = sample_depth_lookup(sample_pos);
        double range_check = std::abs(pixel_view_pos[2] - scene_depth) < radius ? 1.0 : 0.0;

        if (scene_depth >= sample_pos[2] + bias) occluded += range_check;
    }
    return 1.0 - (occluded / static_cast<double>(kernel.size()));
}
```

```rust
type Vec3 = [f64; 3];

// 固定シードの小さな乱数(xorshift32)。再現できるようにする
struct SimpleRng {
    state: u32,
}

impl SimpleRng {
    fn new(seed: u32) -> Self {
        SimpleRng { state: if seed == 0 { 1 } else { seed } }
    }
    fn uniform(&mut self) -> f64 {
        // [0, 1)
        self.state ^= self.state << 13;
        self.state ^= self.state >> 17;
        self.state ^= self.state << 5;
        self.state as f64 / 4294967296.0
    }
}

fn dot3(a: Vec3, b: Vec3) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

fn normalize3(v: Vec3) -> Vec3 {
    let mut length = dot3(v, v).sqrt();
    if length == 0.0 {
        length = 1e-9;
    }
    [v[0] / length, v[1] / length, v[2] / length]
}

// 法線+Z方向を軸とする半球内にランダムなサンプルベクトルを生成する。近いほど密にする
fn generate_hemisphere_kernel(sample_count: usize, seed: u32) -> Vec<Vec3> {
    let mut rng = SimpleRng::new(seed);
    let mut kernel = Vec::new();
    for i in 0..sample_count {
        let sample = [
            rng.uniform() * 2.0 - 1.0,
            rng.uniform() * 2.0 - 1.0,
            rng.uniform(), // 半球なのでz(法線方向)は正のみ
        ];
        let sample = normalize3(sample);
        let ratio = i as f64 / sample_count as f64;
        let scale = ratio * ratio; // 原点付近に密なサンプル分布にする
        kernel.push([sample[0] * scale, sample[1] * scale, sample[2] * scale]);
    }
    kernel
}

// 半球サンプルを実際のピクセルの法線方向に合わせて簡易的に回転(法線基底への射影)する
fn align_kernel_to_normal(sample: Vec3, normal: Vec3) -> Vec3 {
    let up: Vec3 = if normal[1].abs() < 0.99 { [0.0, 1.0, 0.0] } else { [1.0, 0.0, 0.0] };
    let tangent = normalize3([
        up[0] - normal[0] * dot3(up, normal),
        up[1] - normal[1] * dot3(up, normal),
        up[2] - normal[2] * dot3(up, normal),
    ]);
    let bitangent = [
        normal[1] * tangent[2] - normal[2] * tangent[1],
        normal[2] * tangent[0] - normal[0] * tangent[2],
        normal[0] * tangent[1] - normal[1] * tangent[0],
    ];
    [
        tangent[0] * sample[0] + bitangent[0] * sample[1] + normal[0] * sample[2],
        tangent[1] * sample[0] + bitangent[1] * sample[1] + normal[1] * sample[2],
        tangent[2] * sample[0] + bitangent[2] * sample[1] + normal[2] * sample[2],
    ]
}

// sample_depth_lookup: (view_pos) -> 深度バッファ上の実際のview空間Z値
fn compute_ssao(
    pixel_view_pos: Vec3,
    pixel_normal: Vec3,
    kernel: &[Vec3],
    sample_depth_lookup: &dyn Fn(&Vec3) -> f64,
    radius: f64,
    bias: f64,
) -> f64 {
    let mut occluded = 0.0;
    for raw_sample in kernel {
        let offset = align_kernel_to_normal(*raw_sample, pixel_normal);
        let sample_pos = [
            pixel_view_pos[0] + offset[0] * radius,
            pixel_view_pos[1] + offset[1] * radius,
            pixel_view_pos[2] + offset[2] * radius,
        ];

        let scene_depth = sample_depth_lookup(&sample_pos);
        let range_check = if (pixel_view_pos[2] - scene_depth).abs() < radius {
            1.0
        } else {
            0.0
        };

        if scene_depth >= sample_pos[2] + bias {
            occluded += range_check;
        }
    }
    1.0 - (occluded / kernel.len() as f64)
}
```

```csharp
using System;
using System.Collections.Generic;

static double Dot3(double[] a, double[] b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

static double[] Normalize3(double[] v)
{
    double length = Math.Sqrt(Dot3(v, v));
    if (length == 0.0) length = 1e-9;
    return new[] { v[0] / length, v[1] / length, v[2] / length };
}

// 法線+Z方向を軸とする半球内にランダムなサンプルベクトルを生成する。近いほど密にする
// 乱数は固定シードの小さな自前乱数(xorshift32)にして、再現できるようにする
static List<double[]> GenerateHemisphereKernel(int sampleCount = 16, uint seed = 12345)
{
    uint state = seed == 0 ? 1 : seed;
    double Uniform() // [0, 1)
    {
        state ^= state << 13;
        state ^= state >> 17;
        state ^= state << 5;
        return state / 4294967296.0;
    }

    var kernel = new List<double[]>();
    for (int i = 0; i < sampleCount; i++)
    {
        var sample = new[]
        {
            Uniform() * 2 - 1,
            Uniform() * 2 - 1,
            Uniform(), // 半球なのでz(法線方向)は正のみ
        };
        sample = Normalize3(sample);
        double ratio = (double)i / sampleCount;
        double scale = ratio * ratio; // 原点付近に密なサンプル分布にする
        kernel.Add(new[] { sample[0] * scale, sample[1] * scale, sample[2] * scale });
    }
    return kernel;
}

// 半球サンプルを実際のピクセルの法線方向に合わせて簡易的に回転(法線基底への射影)する
static double[] AlignKernelToNormal(double[] sample, double[] normal)
{
    var up = Math.Abs(normal[1]) < 0.99 ? new[] { 0.0, 1, 0 } : new[] { 1.0, 0, 0 };
    var tangentRaw = new double[3];
    for (int i = 0; i < 3; i++) tangentRaw[i] = up[i] - normal[i] * Dot3(up, normal);
    var tangent = Normalize3(tangentRaw);
    var bitangent = new[]
    {
        normal[1] * tangent[2] - normal[2] * tangent[1],
        normal[2] * tangent[0] - normal[0] * tangent[2],
        normal[0] * tangent[1] - normal[1] * tangent[0],
    };
    var result = new double[3];
    for (int i = 0; i < 3; i++)
        result[i] = tangent[i] * sample[0] + bitangent[i] * sample[1] + normal[i] * sample[2];
    return result;
}

// sampleDepthLookup: (viewPos) -> 深度バッファ上の実際のview空間Z値
static double ComputeSsao(double[] pixelViewPos, double[] pixelNormal,
                          List<double[]> kernel, Func<double[], double> sampleDepthLookup,
                          double radius = 0.5, double bias = 0.025)
{
    double occluded = 0.0;
    foreach (var rawSample in kernel)
    {
        var offset = AlignKernelToNormal(rawSample, pixelNormal);
        var samplePos = new double[3];
        for (int i = 0; i < 3; i++) samplePos[i] = pixelViewPos[i] + offset[i] * radius;

        double sceneDepth = sampleDepthLookup(samplePos);
        double rangeCheck = Math.Abs(pixelViewPos[2] - sceneDepth) < radius ? 1.0 : 0.0;

        if (sceneDepth >= samplePos[2] + bias) occluded += rangeCheck;
    }
    return 1.0 - (occluded / kernel.Count);
}
```
