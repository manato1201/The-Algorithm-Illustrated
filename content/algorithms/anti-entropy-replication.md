---
name: Anti-Entropy Replication(アンチエントロピー複製)
category: 分散システム
subcategory: データ分散・整合性
complexity: 同期1回はキー数(または差分数)に比例
summary: レプリカ同士が定期的に差分を交換し、ずれた複製を収束させる。
---
## 概要

障害やネットワーク分断の間に各レプリカが別々に更新されると、複製同士がずれたままになる。Anti-Entropy は、レプリカ同士が定期的にダイジェスト(要約)を比べ、差のあるデータだけを転送して揃える仕組みである。生まれた背景は、書き込み時に全台へ届けることを保証できない結果整合性システムで、ずれを後から確実に直したいという要求である。

## 仕組み

1. 各レプリカがキーごとのバージョンやハッシュ木(Merkle tree)などのダイジェストを持つ
2. ペアを選んでダイジェストを比較し、差のあるキーを特定する
3. 新しい側の値を古い側へコピーし、両者を揃える
4. ペアを変えて繰り返すと、分断が解けて新規更新が止まるなどの条件が揃えば、全体が最新の組み合わせへ収束する

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。3レプリカが別々のキーを更新した状態から、ペア同期3回で全台がk1:v2・k2:v3・k3:v4へ収束する遷移を示す。

## 特性・トレードオフ

- **収束の見込み**: 分断が解け、新規更新が止まり、競合解決が決定的で、削除の墓標(tombstone)が保持されていれば、時間をかけて一致へ戻る
- **遅延**: 同期周期の分だけずれが残り、即時の一致は保証しない
- **帯域**: ダイジェスト比較を工夫しないと、差が無くても全量比較になる

## 使うときの注意

バージョン比較で「新しい方」を決められない同時更新には、ベクタクロックや競合解決規則が別途必要である。

## 実装例

ペアごとに新しい版へ揃える例。結果は "k1:v2,k2:v3,k3:v4" になる。

```python
def demo():
    # キー k1,k2,k3 のバージョン
    replicas = {"A": [2, 1, 1], "B": [1, 3, 1], "C": [1, 1, 4]}
    for x, y in [("A", "B"), ("B", "C"), ("A", "C")]:
        for i in range(3):
            newer = max(replicas[x][i], replicas[y][i])
            replicas[x][i] = newer  # 差のあるキーだけ揃える
            replicas[y][i] = newer
    keys = ["k1", "k2", "k3"]
    return ",".join(f"{k}:v{v}" for k, v in zip(keys, replicas["A"]))
```

```typescript
function demo(): string {
  // キー k1,k2,k3 のバージョン
  const replicas: Record<string, number[]> = {
    A: [2, 1, 1], B: [1, 3, 1], C: [1, 1, 4],
  };
  for (const [x, y] of [["A", "B"], ["B", "C"], ["A", "C"]] as const) {
    for (let i = 0; i < 3; i++) {
      const newer = Math.max(replicas[x][i], replicas[y][i]);
      replicas[x][i] = newer; // 差のあるキーだけ揃える
      replicas[y][i] = newer;
    }
  }
  const keys = ["k1", "k2", "k3"];
  return keys.map((k, i) => `${k}:v${replicas.A[i]}`).join(",");
}
```

```cpp
#include <algorithm>
#include <array>
#include <map>
#include <string>
#include <utility>
#include <vector>

std::string demo() {
    // キー k1,k2,k3 のバージョン
    std::map<std::string, std::array<int, 3>> replicas = {
        {"A", {2, 1, 1}}, {"B", {1, 3, 1}}, {"C", {1, 1, 4}}};
    std::vector<std::pair<std::string, std::string>> pairs =
        {{"A", "B"}, {"B", "C"}, {"A", "C"}};
    for (const auto& [x, y] : pairs) {
        for (int i = 0; i < 3; i++) {
            int newer = std::max(replicas[x][i], replicas[y][i]);
            replicas[x][i] = newer;  // 差のあるキーだけ揃える
            replicas[y][i] = newer;
        }
    }
    std::vector<std::string> keys = {"k1", "k2", "k3"};
    std::string out;
    for (int i = 0; i < 3; i++) {
        if (!out.empty()) out += ",";
        out += keys[i] + ":v" + std::to_string(replicas["A"][i]);
    }
    return out;
}
```

```rust
use std::collections::BTreeMap;

fn demo() -> String {
    // キー k1,k2,k3 のバージョン
    let mut replicas: BTreeMap<&str, [i32; 3]> = [
        ("A", [2, 1, 1]), ("B", [1, 3, 1]), ("C", [1, 1, 4]),
    ].into_iter().collect();
    for (x, y) in [("A", "B"), ("B", "C"), ("A", "C")] {
        for i in 0..3 {
            let newer = replicas[x][i].max(replicas[y][i]);
            replicas.get_mut(x).unwrap()[i] = newer; // 差分だけ揃える
            replicas.get_mut(y).unwrap()[i] = newer;
        }
    }
    let keys = ["k1", "k2", "k3"];
    keys.iter().enumerate()
        .map(|(i, k)| format!("{k}:v{}", replicas["A"][i]))
        .collect::<Vec<_>>().join(",")
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static class AntiEntropyDemo
{
    public static string Demo()
    {
        // キー k1,k2,k3 のバージョン
        var replicas = new Dictionary<string, int[]>
        {
            ["A"] = new[] { 2, 1, 1 },
            ["B"] = new[] { 1, 3, 1 },
            ["C"] = new[] { 1, 1, 4 },
        };
        foreach (var (x, y) in new[] { ("A", "B"), ("B", "C"), ("A", "C") })
        {
            for (int i = 0; i < 3; i++)
            {
                int newer = Math.Max(replicas[x][i], replicas[y][i]);
                replicas[x][i] = newer; // 差のあるキーだけ揃える
                replicas[y][i] = newer;
            }
        }
        var keys = new[] { "k1", "k2", "k3" };
        return string.Join(",", keys.Select((k, i) => $"{k}:v{replicas["A"][i]}"));
    }
}
```
