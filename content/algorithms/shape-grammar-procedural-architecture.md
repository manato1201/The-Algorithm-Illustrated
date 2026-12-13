---
name: シェイプグラマーによる手続き型建築生成
category: ゲーム
subcategory: 手続き型コンテンツ生成
complexity: O(ルール適用回数)(生成規模・分割の深さに依存)
summary: 建物の塊(マス)を表す図形そのものを、階への分割・ファサードのパネル分割といった書き換え規則で再帰的に細分化していくことで、建築物やレベルレイアウトを自動生成する手続き型生成手法。
---

## 概要

シェイプグラマー(shape grammar)は、1971年にジョージ・スティニーとジェームズ・ギップスが提唱した「図形そのものを書き換え規則の対象にする」形式文法で、2006年にPascal Müllerらが発表したCGA Shape(のちのゲームエンジン・都市生成ツールCityEngineの中核技術)によって手続き型建築生成の標準的な手法として広く知られるようになった。建物全体を表す1つの直方体(マス)から出発し、「階数分だけ縦に繰り返し分割する」「ファサードを窓・壁のパネルへ横方向に分割する」「屋根の形状に応じて先端を変形する」といった規則を、幾何形状(直方体や面)そのものに対して直接、再帰的に適用していくことで、最終的に具体的な壁・窓・ドアなどのジオメトリへと落とし込む。[L-system](/algorithms/l-system)が文字列を書き換え、それをタートルグラフィックスとして事後的に解釈するのに対し、シェイプグラマーは形状そのものを規則の対象として直接操作する点が本質的に異なる。

## 仕組み

1. 建物全体の体積を表す非終端記号(例: `Mass`)を、指定の幅・高さ・奥行きを持つ直方体として用意する
2. **反復(repeat)**規則: `Mass`を、階高で割った回数だけ縦方向に等分し、各区画を`Floor`という非終端記号に置き換える
3. **分割(split)**規則: 各`Floor`のファサード(正面)を、指定したパネル幅で横方向に分割し、各パネルを確率的に`Window`(窓)または`Wall`(壁)という終端記号に置き換える
4. 非終端記号が残っている限り、対応する規則を再帰的に適用し続ける。全てのシェイプが終端記号(具体的なジオメトリを持つパネル)になったら生成完了
5. 終端シェイプにマテリアルやテクスチャを割り当て、最終的な3Dメッシュとして書き出す

## 特性・トレードオフ

- **[L-system](/algorithms/l-system)との違い**: L-systemは文字列を書き換え規則で展開し、その文字列を後からタートルグラフィックスの命令として解釈することで初めて形状になる(木の枝分かれのような「線分の連なり」の表現に強い)。シェイプグラマーは、はじめから直方体や面といった幾何形状そのものを規則の対象とし、それを直接分割・置換していく——「箱を階や窓へと分割していく」建築物・都市のレイアウトのような構造の表現に向く
- **設計者による制御のしやすさ**: 規則の中に「階高」「窓の配置間隔」「屋根の勾配」といった建築的な制約をそのまま埋め込めるため、純粋にランダムな生成手法よりも設計者の意図を反映しやすい。パラメータ化された規則(確率・数値レンジ)を使うことで、小さな規則セットから多様なバリエーションの建物を大量に生成できる
- **計算量**: 規則の適用回数(≒シェイプの分割の深さと個数)に比例するため、都市1つ分の建物群であってもリアルタイムに近い速度で生成できることが多く、大規模な仮想都市の構築に実用化されている
- **使いどころ**: CityEngineに代表される都市・建物のプロシージャル生成ツール、オープンワールドゲームの背景建築物の大量生成、SF風宇宙ステーションやダンジョンの部屋割りなど「大きな塊を規則的に細分化する」構造全般。[ダイヤモンド・スクエア法](/algorithms/diamond-square-terrain)や[パーリンノイズ](/algorithms/perlin-noise)が地形のような連続的な起伏を生成するのに対し、シェイプグラマーは建築物のような離散的・階層的な構造の生成に向く

## 実装例

```python
import random
from dataclasses import dataclass


@dataclass
class Shape:
    """軸並行な直方体としての建築形状。symbolは未展開の規則名、terminal=Trueなら描画対象の終端形状"""

    x: float
    y: float
    z: float
    w: float  # 幅
    h: float  # 高さ
    d: float  # 奥行き
    symbol: str
    terminal: bool = False


def split_floors(mass: Shape, floor_height: float) -> list[Shape]:
    """Mass規則: 建物の塊を、指定した階高でFloorへ繰り返し分割する(repeat操作)"""
    n_floors = max(1, int(mass.h // floor_height))
    return [
        Shape(mass.x, mass.y + i * floor_height, mass.z, mass.w, floor_height, mass.d, "Floor")
        for i in range(n_floors)
    ]


def split_facade(rng: random.Random, floor: Shape, panel_width: float, window_ratio: float = 0.4) -> list[Shape]:
    """Floor規則: 1フロアのファサードを、指定幅のパネルへ繰り返し分割する(split操作)。
    各パネルはwindow_ratioの確率でWindow(窓)、それ以外はWall(壁)という終端記号になる"""
    n_panels = max(1, int(floor.w // panel_width))
    actual_width = floor.w / n_panels
    panels = []
    for i in range(n_panels):
        symbol = "Window" if rng.random() < window_ratio else "Wall"
        panels.append(
            Shape(
                floor.x + i * actual_width, floor.y, floor.z,
                actual_width, floor.h, floor.d, symbol, terminal=True,
            )
        )
    return panels


def generate_building(
    width: float, height: float, depth: float, floor_height: float, panel_width: float, seed: int = 0
) -> list[Shape]:
    """Mass -> Floor* -> (Wall|Window)* という規則を、根の非終端記号から終端記号まで再帰的に適用する"""
    rng = random.Random(seed)
    mass = Shape(0, 0, 0, width, height, depth, "Mass")
    terminals: list[Shape] = []
    for floor in split_floors(mass, floor_height):
        terminals.extend(split_facade(rng, floor, panel_width))
    return terminals


building = generate_building(width=20, height=15, depth=10, floor_height=3, panel_width=2, seed=1)
print(f"{len(building)}枚の終端パネル(壁/窓)を生成")
```

```typescript
interface Shape {
  x: number;
  y: number;
  z: number;
  w: number; // 幅
  h: number; // 高さ
  d: number; // 奥行き
  symbol: string;
  terminal: boolean;
}

function splitFloors(mass: Shape, floorHeight: number): Shape[] {
  // Mass規則: 建物の塊を、指定した階高でFloorへ繰り返し分割する(repeat操作)
  const nFloors = Math.max(1, Math.floor(mass.h / floorHeight));
  return Array.from({ length: nFloors }, (_, i) => ({
    x: mass.x,
    y: mass.y + i * floorHeight,
    z: mass.z,
    w: mass.w,
    h: floorHeight,
    d: mass.d,
    symbol: "Floor",
    terminal: false,
  }));
}

function splitFacade(
  rand: () => number,
  floor: Shape,
  panelWidth: number,
  windowRatio = 0.4,
): Shape[] {
  // Floor規則: 1フロアのファサードを、指定幅のパネルへ繰り返し分割する(split操作)。
  // 各パネルはwindowRatioの確率でWindow(窓)、それ以外はWall(壁)という終端記号になる
  const nPanels = Math.max(1, Math.floor(floor.w / panelWidth));
  const actualWidth = floor.w / nPanels;
  const panels: Shape[] = [];
  for (let i = 0; i < nPanels; i++) {
    const symbol = rand() < windowRatio ? "Window" : "Wall";
    panels.push({
      x: floor.x + i * actualWidth,
      y: floor.y,
      z: floor.z,
      w: actualWidth,
      h: floor.h,
      d: floor.d,
      symbol,
      terminal: true,
    });
  }
  return panels;
}

function generateBuilding(
  width: number,
  height: number,
  depth: number,
  floorHeight: number,
  panelWidth: number,
  rand: () => number = Math.random,
): Shape[] {
  // Mass -> Floor* -> (Wall|Window)* という規則を、根の非終端記号から終端記号まで再帰的に適用する
  const mass: Shape = { x: 0, y: 0, z: 0, w: width, h: height, d: depth, symbol: "Mass", terminal: false };
  const terminals: Shape[] = [];
  for (const floor of splitFloors(mass, floorHeight)) {
    terminals.push(...splitFacade(rand, floor, panelWidth));
  }
  return terminals;
}

const building = generateBuilding(20, 15, 10, 3, 2);
console.log(`${building.length}枚の終端パネル(壁/窓)を生成`);
```

```cpp
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <string>
#include <vector>

// 固定シードで再現できる小さな自前乱数(線形合同法)
struct SimpleRng {
    uint32_t state;
    explicit SimpleRng(uint32_t seed) : state(seed ? seed : 1) {}
    double random() {  // 0以上1未満
        state = state * 1664525u + 1013904223u;
        return state / 4294967296.0;
    }
};

// 軸並行な直方体としての建築形状。symbolは未展開の規則名、
// terminal=trueなら描画対象の終端形状
struct Shape {
    double x, y, z;
    double w;  // 幅
    double h;  // 高さ
    double d;  // 奥行き
    std::string symbol;
    bool terminal = false;
};

// Mass規則: 建物の塊を、指定した階高でFloorへ繰り返し分割する(repeat操作)
std::vector<Shape> split_floors(const Shape& mass, double floor_height) {
    int n_floors = std::max(1, static_cast<int>(std::floor(mass.h / floor_height)));
    std::vector<Shape> floors;
    for (int i = 0; i < n_floors; ++i) {
        floors.push_back({mass.x, mass.y + i * floor_height, mass.z,
                          mass.w, floor_height, mass.d, "Floor", false});
    }
    return floors;
}

// Floor規則: 1フロアのファサードを指定幅のパネルへ繰り返し分割する(split操作)。
// 各パネルはwindow_ratioの確率でWindow、それ以外はWallという終端記号になる
std::vector<Shape> split_facade(SimpleRng& rng, const Shape& floor,
                                double panel_width, double window_ratio = 0.4) {
    int n_panels = std::max(1, static_cast<int>(std::floor(floor.w / panel_width)));
    double actual_width = floor.w / n_panels;
    std::vector<Shape> panels;
    for (int i = 0; i < n_panels; ++i) {
        std::string symbol = rng.random() < window_ratio ? "Window" : "Wall";
        panels.push_back({floor.x + i * actual_width, floor.y, floor.z,
                          actual_width, floor.h, floor.d, symbol, true});
    }
    return panels;
}

// Mass -> Floor* -> (Wall|Window)* という規則を根から終端記号まで適用する
std::vector<Shape> generate_building(double width, double height, double depth,
                                     double floor_height, double panel_width,
                                     uint32_t seed = 0) {
    SimpleRng rng(seed);
    Shape mass{0, 0, 0, width, height, depth, "Mass", false};
    std::vector<Shape> terminals;
    for (const Shape& floor : split_floors(mass, floor_height)) {
        auto panels = split_facade(rng, floor, panel_width);
        terminals.insert(terminals.end(), panels.begin(), panels.end());
    }
    return terminals;
}
```

```rust
// 固定シードで再現できる小さな自前乱数(線形合同法)
struct SimpleRng {
    state: u32,
}

impl SimpleRng {
    fn new(seed: u32) -> Self {
        SimpleRng { state: if seed == 0 { 1 } else { seed } }
    }
    fn random(&mut self) -> f64 {
        // 0以上1未満
        self.state = self.state.wrapping_mul(1664525).wrapping_add(1013904223);
        self.state as f64 / 4294967296.0
    }
}

// 軸並行な直方体としての建築形状。symbolは未展開の規則名、
// terminal=trueなら描画対象の終端形状
#[derive(Clone)]
struct Shape {
    x: f64,
    y: f64,
    z: f64,
    w: f64, // 幅
    h: f64, // 高さ
    d: f64, // 奥行き
    symbol: String,
    terminal: bool,
}

// Mass規則: 建物の塊を、指定した階高でFloorへ繰り返し分割する(repeat操作)
fn split_floors(mass: &Shape, floor_height: f64) -> Vec<Shape> {
    let n_floors = ((mass.h / floor_height).floor() as i32).max(1);
    (0..n_floors)
        .map(|i| Shape {
            x: mass.x,
            y: mass.y + i as f64 * floor_height,
            z: mass.z,
            w: mass.w,
            h: floor_height,
            d: mass.d,
            symbol: "Floor".to_string(),
            terminal: false,
        })
        .collect()
}

// Floor規則: 1フロアのファサードを指定幅のパネルへ繰り返し分割する(split操作)。
// 各パネルはwindow_ratioの確率でWindow、それ以外はWallという終端記号になる
fn split_facade(rng: &mut SimpleRng, floor: &Shape, panel_width: f64,
                window_ratio: f64) -> Vec<Shape> {
    let n_panels = ((floor.w / panel_width).floor() as i32).max(1);
    let actual_width = floor.w / n_panels as f64;
    (0..n_panels)
        .map(|i| Shape {
            x: floor.x + i as f64 * actual_width,
            y: floor.y,
            z: floor.z,
            w: actual_width,
            h: floor.h,
            d: floor.d,
            symbol: if rng.random() < window_ratio { "Window" } else { "Wall" }.to_string(),
            terminal: true,
        })
        .collect()
}

// Mass -> Floor* -> (Wall|Window)* という規則を根から終端記号まで適用する
fn generate_building(width: f64, height: f64, depth: f64,
                     floor_height: f64, panel_width: f64, seed: u32) -> Vec<Shape> {
    let mut rng = SimpleRng::new(seed);
    let mass = Shape { x: 0.0, y: 0.0, z: 0.0, w: width, h: height, d: depth,
                       symbol: "Mass".to_string(), terminal: false };
    let mut terminals = Vec::new();
    for floor in split_floors(&mass, floor_height) {
        terminals.extend(split_facade(&mut rng, &floor, panel_width, 0.4));
    }
    terminals
}
```

```csharp
using System;
using System.Collections.Generic;

static class ShapeGrammar
{
    // 固定シードで再現できる小さな自前乱数(線形合同法)
    public class SimpleRng
    {
        private uint _state;
        public SimpleRng(uint seed) { _state = seed == 0 ? 1u : seed; }
        public double Random() // 0以上1未満
        {
            _state = _state * 1664525u + 1013904223u;
            return _state / 4294967296.0;
        }
    }

    // 軸並行な直方体としての建築形状。Symbolは未展開の規則名、
    // Terminal=trueなら描画対象の終端形状
    public class Shape
    {
        public double X, Y, Z;
        public double W; // 幅
        public double H; // 高さ
        public double D; // 奥行き
        public string Symbol;
        public bool Terminal;
        public Shape(double x, double y, double z, double w, double h, double d,
                     string symbol, bool terminal = false)
        {
            X = x; Y = y; Z = z; W = w; H = h; D = d;
            Symbol = symbol; Terminal = terminal;
        }
    }

    // Mass規則: 建物の塊を、指定した階高でFloorへ繰り返し分割する(repeat操作)
    public static List<Shape> SplitFloors(Shape mass, double floorHeight)
    {
        int nFloors = Math.Max(1, (int)Math.Floor(mass.H / floorHeight));
        var floors = new List<Shape>();
        for (int i = 0; i < nFloors; i++)
            floors.Add(new Shape(mass.X, mass.Y + i * floorHeight, mass.Z,
                                 mass.W, floorHeight, mass.D, "Floor"));
        return floors;
    }

    // Floor規則: 1フロアのファサードを指定幅のパネルへ繰り返し分割する(split操作)。
    // 各パネルはwindowRatioの確率でWindow、それ以外はWallという終端記号になる
    public static List<Shape> SplitFacade(SimpleRng rng, Shape floor,
                                          double panelWidth, double windowRatio = 0.4)
    {
        int nPanels = Math.Max(1, (int)Math.Floor(floor.W / panelWidth));
        double actualWidth = floor.W / nPanels;
        var panels = new List<Shape>();
        for (int i = 0; i < nPanels; i++)
        {
            string symbol = rng.Random() < windowRatio ? "Window" : "Wall";
            panels.Add(new Shape(floor.X + i * actualWidth, floor.Y, floor.Z,
                                 actualWidth, floor.H, floor.D, symbol, terminal: true));
        }
        return panels;
    }

    // Mass -> Floor* -> (Wall|Window)* という規則を根から終端記号まで適用する
    public static List<Shape> GenerateBuilding(double width, double height, double depth,
                                               double floorHeight, double panelWidth,
                                               uint seed = 0)
    {
        var rng = new SimpleRng(seed);
        var mass = new Shape(0, 0, 0, width, height, depth, "Mass");
        var terminals = new List<Shape>();
        foreach (var floor in SplitFloors(mass, floorHeight))
            terminals.AddRange(SplitFacade(rng, floor, panelWidth));
        return terminals;
    }
}
```
