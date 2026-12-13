---
name: Write-Ahead Logging(WAL)
category: 分散システム
subcategory: データ分散・整合性
complexity: 復旧はチェックポイント以降に走査するログ件数に比例
summary: 変更を先にログへ永続化し、クラッシュ後もコミット済み更新を復元する。
---
## 概要

データページを直接書き換える途中で落ちると、どこまで反映されたか分からず、コミット済みの更新を失ったり中途半端な状態が残ったりする。Write-Ahead Logging は、ページ変更の前に変更内容を追記専用ログへ永続化する規則である。生まれた背景は、クラッシュ後もトランザクションの原子性と永続性を回復できるようにしたいという、DBの基本要求である。

## 仕組み

1. 変更内容をデータページより先に WAL へ追記して永続化し、コミット記録も確定応答の前に永続化する(ページ反映自体はコミット前でも後でもよい)
2. ページへの反映はその後でよく、遅延させてもよい
3. クラッシュ後の復旧では、コミット済みで未反映の変更を redo する
4. コミット記録の無い変更は、ページへ反映済みなら undo で戻し、未反映なら破棄する(ARIES等の方式では、まず全変更を redo してから未コミット分を undo する)。チェックポイント以降の復旧に不要になった古いログは捨てられる

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。LSN1〜3を記録し、LSN1だけ反映した状態でクラッシュ、復旧でコミット済みLSN2をredoし未コミットLSN3を破棄する遷移を示す。

## 特性・トレードオフ

- **回復可能性**: ログが永続化され、復旧手順が正しければ、コミット済み更新を失わず、未コミットを残さない
- **書き込み増幅**: 変更をログとページの両方へ書くため、I/Oが増える
- **ログ管理**: チェックポイントと古いログの破棄を怠ると、復旧時間と容量が膨らむ

## よくある誤解

WALへ書いただけでは永続化にならない。OSのバッファからディスクへ同期(fsync等)して初めて、電源断にも耐える。

## 実装例

クラッシュ後の redo と破棄を模した例。結果は "x=10,y=20" になる。

```python
def demo():
    # (LSN, キー, 値, コミット済みか)
    wal = [(1, "x", 10, True), (2, "y", 20, True), (3, "x", 99, False)]
    page = {}
    applied = set()
    # クラッシュ前に LSN1 だけページへ反映済み
    page["x"] = 10
    applied.add(1)
    # 復旧: コミット済み未反映を redo、未コミットは破棄
    for lsn, key, value, committed in wal:
        if lsn in applied:
            continue
        if committed:
            page[key] = value
    return ",".join(f"{k}={v}" for k, v in sorted(page.items()))
```

```typescript
function demo(): string {
  // [LSN, キー, 値, コミット済みか]
  const wal: [number, string, number, boolean][] = [
    [1, "x", 10, true], [2, "y", 20, true], [3, "x", 99, false],
  ];
  const page = new Map<string, number>();
  const applied = new Set<number>();
  page.set("x", 10); // クラッシュ前に LSN1 だけ反映済み
  applied.add(1);
  for (const [lsn, key, value, committed] of wal) {
    if (applied.has(lsn)) continue;
    if (committed) page.set(key, value); // redo。未コミットは破棄
  }
  return [...page].sort().map(([k, v]) => `${k}=${v}`).join(",");
}
```

```cpp
#include <map>
#include <set>
#include <string>
#include <tuple>
#include <vector>

std::string demo() {
    // (LSN, キー, 値, コミット済みか)
    std::vector<std::tuple<int, std::string, int, bool>> wal = {
        {1, "x", 10, true}, {2, "y", 20, true}, {3, "x", 99, false}};
    std::map<std::string, int> page;
    std::set<int> applied;
    page["x"] = 10;  // クラッシュ前に LSN1 だけ反映済み
    applied.insert(1);
    for (const auto& [lsn, key, value, committed] : wal) {
        if (applied.count(lsn)) continue;
        if (committed) page[key] = value;  // redo。未コミットは破棄
    }
    std::string out;
    for (const auto& [k, v] : page) {
        if (!out.empty()) out += ",";
        out += k + "=" + std::to_string(v);
    }
    return out;
}
```

```rust
use std::collections::{BTreeMap, BTreeSet};

fn demo() -> String {
    // (LSN, キー, 値, コミット済みか)
    let wal = [(1, "x", 10, true), (2, "y", 20, true), (3, "x", 99, false)];
    let mut page: BTreeMap<&str, i32> = BTreeMap::new();
    let mut applied = BTreeSet::new();
    page.insert("x", 10); // クラッシュ前に LSN1 だけ反映済み
    applied.insert(1);
    for (lsn, key, value, committed) in wal {
        if applied.contains(&lsn) {
            continue;
        }
        if committed {
            page.insert(key, value); // redo。未コミットは破棄
        }
    }
    page.iter()
        .map(|(k, v)| format!("{k}={v}"))
        .collect::<Vec<_>>().join(",")
}
```

```csharp
using System.Collections.Generic;
using System.Linq;

static class WalDemo
{
    public static string Demo()
    {
        // (LSN, キー, 値, コミット済みか)
        var wal = new List<(int Lsn, string Key, int Value, bool Committed)>
        {
            (1, "x", 10, true), (2, "y", 20, true), (3, "x", 99, false),
        };
        var page = new Dictionary<string, int>();
        var applied = new HashSet<int>();
        page["x"] = 10; // クラッシュ前に LSN1 だけ反映済み
        applied.Add(1);
        foreach (var (lsn, key, value, committed) in wal)
        {
            if (applied.Contains(lsn)) continue;
            if (committed) page[key] = value; // redo。未コミットは破棄
        }
        return string.Join(",", page.OrderBy(kv => kv.Key)
            .Select(kv => $"{kv.Key}={kv.Value}"));
    }
}
```
