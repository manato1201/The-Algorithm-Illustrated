---
name: Read Repair(リードリペア)
category: 分散システム
subcategory: データ分散・整合性
complexity: 読みあたり参加レプリカ数に比例
summary: 読み込みで古い複製を見つけたら、その場で最新版を書き戻して直す。
---
## 概要

結果整合性の複製では、書き込みが一部のレプリカにしか届いていない状態があり得る。読み込みで複数台から版を集めると、古い台がどれかも同時に分かる。Read Repair は、最新版を返すついでに古い台へ書き戻し、遅れた複製を追いつかせる。生まれた背景は、よく読まれるデータほど早く直る仕組みを、読みの経路に組み込みたいという要求である。

## 仕組み

1. 読み込みで複数のレプリカから値とバージョンを集める
2. 比較可能なバージョンなら最大のものを採用してクライアントへ返す(同時更新でバージョンが比較できない場合は、競合として複数版を返すか競合解決規則が要る。古い版の書き戻しで新しい同時更新を潰さないよう、書き戻しもバージョン付きで行う)
3. 古かったレプリカへ最新版を書き戻す(同期でも非同期でもよい)
4. 読みに参加しなかった台は直らないため、anti-entropy 等と併用する

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。B・C・Dから読み、古かったC・Dへv2を書き戻す遷移を示す。

## 特性・トレードオフ

- **読みついでの修復**: 追加の定期処理なしに、人気データのずれが早く直る
- **読みの負荷**: 複数台から集める分だけ読みが重くなり、書き戻しも加わる
- **偏り**: 読まれないデータは直らないため、単独では収束を保証しない

## よくある誤解

読みの正しさ自体はクォーラム等の設計で決まる。Read Repair は修復の仕組みであり、古い値だけを読む事態を防ぐ保証ではない。

## 実装例

3台から読んで古い台を直す例。結果は "A=v2,B=v2,C=v2,D=v2" になる。

```python
def demo():
    version = {"A": 2, "B": 2, "C": 1, "D": 1}
    read_from = ["B", "C", "D"]
    newest = max(version[r] for r in read_from)
    for r in read_from:
        if version[r] < newest:
            version[r] = newest  # 古い台へ書き戻す
    return ",".join(f"{k}=v{v}" for k, v in version.items())
```

```typescript
function demo(): string {
  const version: Record<string, number> = { A: 2, B: 2, C: 1, D: 1 };
  const readFrom = ["B", "C", "D"];
  const newest = Math.max(...readFrom.map((r) => version[r]));
  for (const r of readFrom) {
    if (version[r] < newest) version[r] = newest; // 古い台へ書き戻す
  }
  return Object.entries(version).map(([k, v]) => `${k}=v${v}`).join(",");
}
```

```cpp
#include <algorithm>
#include <map>
#include <string>
#include <vector>

std::string demo() {
    std::map<std::string, int> version =
        {{"A", 2}, {"B", 2}, {"C", 1}, {"D", 1}};
    std::vector<std::string> readFrom = {"B", "C", "D"};
    int newest = 0;
    for (const auto& r : readFrom) newest = std::max(newest, version[r]);
    for (const auto& r : readFrom) {
        if (version[r] < newest) version[r] = newest;  // 書き戻す
    }
    std::string out;
    for (const auto& [k, v] : version) {
        if (!out.empty()) out += ",";
        out += k + "=v" + std::to_string(v);
    }
    return out;
}
```

```rust
use std::collections::BTreeMap;

fn demo() -> String {
    let mut version: BTreeMap<&str, i32> =
        [("A", 2), ("B", 2), ("C", 1), ("D", 1)].into_iter().collect();
    let read_from = ["B", "C", "D"];
    let newest = read_from.iter().map(|r| version[r]).max().unwrap();
    for r in read_from {
        if version[r] < newest {
            version.insert(r, newest); // 古い台へ書き戻す
        }
    }
    version.iter()
        .map(|(k, v)| format!("{k}=v{v}"))
        .collect::<Vec<_>>().join(",")
}
```

```csharp
using System.Collections.Generic;
using System.Linq;

static class ReadRepairDemo
{
    public static string Demo()
    {
        var version = new Dictionary<string, int>
        {
            ["A"] = 2, ["B"] = 2, ["C"] = 1, ["D"] = 1,
        };
        var readFrom = new[] { "B", "C", "D" };
        int newest = readFrom.Max(r => version[r]);
        foreach (var r in readFrom)
        {
            if (version[r] < newest) version[r] = newest; // 書き戻す
        }
        return string.Join(",", version.Select(kv => $"{kv.Key}=v{kv.Value}"));
    }
}
```
