---
name: ソフトウェアトランザクショナルメモリ(STM)
category: 並行処理・並列アルゴリズム
subcategory: ロックフリー構造・分散協調
complexity: O(k)(1トランザクションのコミット試行あたり、kはアクセスした共有変数の数、競合時は再試行で増加)
summary: 複数の共有メモリ操作を「トランザクション」としてまとめ、コミット時に競合を検出したら変更を自動的にロールバックして再試行することで、明示的なロックなしに複数変数にまたがる一貫した並行更新を実現する手法。
---

## 概要

複数の共有変数にまたがる更新(例えば「口座Aから引き落として口座Bに入金する」)をロックで安全に行うには、関係する全ての変数に対して正しい順序でロックを取得・解放する必要があり、ロックの粒度設計や順序を誤るとデッドロックやライブロックを招く。データベースのトランザクション(ACID特性を持つ「全て成功するか全て失敗するか」の単位)という考え方をメモリ上の共有変数に応用したのが、ソフトウェアトランザクショナルメモリ(STM)である。プログラマは「この一連の読み書きをアトミックに行いたい」という**意図**だけをトランザクションとして宣言し、実際にロックを取得する順序やタイミングの管理はランタイムに任せる。ランタイムはトランザクションの実行中に読み書きした変数を記録しておき、コミット(確定)しようとするタイミングで他のトランザクションと競合していないかを検査する。競合がなければ変更を確定させ、競合が検出されれば行った変更は全て取り消され(ロールバック)、トランザクションは最初から自動的に再実行される。この「楽観的に実行し、衝突したらやり直す」という発想は、[Compare-and-Swapを使ったロックフリー構造](/algorithms/lock-free-stack-cas)の思想を、単一の変数だけでなく複数の変数にまたがる操作にまで一般化したものと捉えることができる。

## 仕組み

1. プログラマは、アトミックに実行したい一連の読み書き操作を`atomic { ... }`のようなブロック(トランザクション)として記述する
2. トランザクションが開始されると、ランタイムはその実行中にアクセスした全ての共有変数について、**読み取り集合(read set)**(読んだ変数とその時点の値やバージョン番号)と**書き込み集合(write set)**(書き込もうとしている変数と新しい値)を記録する。この間、実際の共有メモリはまだ変更されず、書き込みはトランザクション専用のローカルなバッファに一時的に蓄えられる
3. トランザクションの処理が終わったら、**コミット**を試みる: 読み取り集合に記録した全ての変数について、トランザクション開始時から現在までに他のトランザクションによって値やバージョンが変更されていないかを検査する
4. 検査の結果、誰にも変更されていなければ、書き込み集合の内容を実際の共有メモリに一括して反映し、トランザクションを成功として確定する
5. もし1つでも変更が検出されれば(=他のトランザクションと競合していた)、このトランザクションで行った全ての変更を破棄(ロールバック)し、最初から自動的に再実行する。この再試行は、コミットに成功するまで繰り返される

## 特性・トレードオフ

- **計算量**: コミット試行1回あたり、アクセスした変数の数`k`に比例した検証コストがかかる。競合が起きるたびに全体をやり直すため、競合が頻発する高負荷な環境では実効的なコストが大きく膨らむ可能性がある
- **ロックの合成可能性(composability)問題を解決する**: 複数のロックベースの操作を安全に組み合わせるのは一般に難しい(ロックの順序を誤るとデッドロックになる)が、STMのトランザクションはネストしても、複数のトランザクションを1つに合成しても、正しさが保証される——「この一連の操作をアトミックに」という宣言だけで済むため、ロックの取得順序を人間が管理する必要がない
- **楽観的並行制御ゆえの再試行コスト**: 「まず実行してみて、衝突していたらやり直す」という楽観的なアプローチは、競合がまれな場面では非常に効率的だが、書き込みの多い共有変数に多数のスレッドが同時にアクセスするような競合が激しい場面では、再試行が連鎖して性能が悪化する(いわゆるライブロックに近い状況)ことがある
- **I/Oや副作用の扱いの難しさ**: トランザクションはロールバック(取り消し)される可能性があるため、ファイル書き込みやネットワーク送信のような「取り消せない副作用」をトランザクション内に含めるのは危険であり、実用上の大きな制約になる
- **使いどころ**: Haskellの`STM`モナド、Clojureの`ref`と`dosync`、GCC/Clangの実験的なTransactional Memory拡張(現在は多くが廃止・縮小)など、主に関数型言語や研究的な実装で採用されてきた。実務での主流はロックや[Compare-and-Swapベースのロックフリー構造](/algorithms/lock-free-stack-cas)だが、STMは「複数の共有変数にまたがるアトミックな更新を、ロックの順序管理から解放して記述する」という理論的に重要なアイデアを提供している

## 実装例

複数の口座残高を表す共有変数に対して、バージョン番号ベースの楽観的並行制御でトランザクションを実装する。各トランザクションは読み書きした変数のバージョンを記録し、コミット時に全ての読み取り対象のバージョンが変わっていないか検証してから一括で反映する(検証に失敗したら例外を投げて呼び出し側が再試行する)。

```python
import threading
from dataclasses import dataclass


@dataclass
class Cell:
    value: int
    version: int = 0


class ConflictError(Exception):
    pass


class STM:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self.cells: dict[str, Cell] = {}

    def new_cell(self, name: str, value: int) -> None:
        self.cells[name] = Cell(value)

    def run_transaction(self, body, max_retries: int = 100) -> object:
        for _ in range(max_retries):
            read_versions: dict[str, int] = {}
            write_buffer: dict[str, int] = {}

            def tx_read(name: str) -> int:
                cell = self.cells[name]
                read_versions[name] = cell.version
                return write_buffer.get(name, cell.value)

            def tx_write(name: str, value: int) -> None:
                write_buffer[name] = value

            try:
                result = body(tx_read, tx_write)
            except ConflictError:
                continue

            with self._lock:
                # コミット検証: 読み取った全変数のバージョンが変わっていないか確認
                if all(self.cells[n].version == v for n, v in read_versions.items()):
                    for name, value in write_buffer.items():
                        cell = self.cells[name]
                        cell.value = value
                        cell.version += 1
                    return result
                # 競合検出 => 何も反映せずループ先頭からやり直す
        raise ConflictError("max_retries exceeded")


def transfer(stm: STM, src: str, dst: str, amount: int) -> None:
    def body(read, write):
        src_balance = read(src)
        if src_balance < amount:
            raise ValueError("insufficient funds")
        write(src, src_balance - amount)
        write(dst, read(dst) + amount)

    stm.run_transaction(body)
```

```typescript
class Cell {
  version = 0;
  constructor(public value: number) {}
}

class ConflictError extends Error {}

type TxRead = (name: string) => number;
type TxWrite = (name: string, value: number) => void;

class STM {
  cells = new Map<string, Cell>();

  newCell(name: string, value: number): void {
    this.cells.set(name, new Cell(value));
  }

  runTransaction<T>(
    body: (read: TxRead, write: TxWrite) => T,
    maxRetries = 100,
  ): T {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      const readVersions = new Map<string, number>();
      const writeBuffer = new Map<string, number>();

      const read: TxRead = (name) => {
        const cell = this.cells.get(name)!;
        readVersions.set(name, cell.version);
        return writeBuffer.has(name) ? writeBuffer.get(name)! : cell.value;
      };
      const write: TxWrite = (name, value) => {
        writeBuffer.set(name, value);
      };

      let result: T;
      try {
        result = body(read, write);
      } catch (e) {
        if (e instanceof ConflictError) continue;
        throw e;
      }

      // コミット検証: 読み取った全変数のバージョンが変わっていないか確認
      const valid = [...readVersions.entries()].every(
        ([name, v]) => this.cells.get(name)!.version === v,
      );
      if (valid) {
        for (const [name, value] of writeBuffer) {
          const cell = this.cells.get(name)!;
          cell.value = value;
          cell.version++;
        }
        return result;
      }
      // 競合検出 => 何も反映せずループ先頭からやり直す
    }
    throw new ConflictError("max retries exceeded");
  }
}

function transfer(stm: STM, src: string, dst: string, amount: number): void {
  stm.runTransaction((read, write) => {
    const srcBalance = read(src);
    if (srcBalance < amount) throw new Error("insufficient funds");
    write(src, srcBalance - amount);
    write(dst, read(dst) + amount);
  });
}
```

```cpp
#include <functional>
#include <map>
#include <mutex>
#include <stdexcept>
#include <string>
#include <type_traits>

struct Cell {
    int value;
    int version = 0;
};

struct ConflictError : std::runtime_error {
    explicit ConflictError(const std::string& msg) : std::runtime_error(msg) {}
};

class STM {
public:
    std::map<std::string, Cell> cells;

    void newCell(const std::string& name, int value) {
        std::lock_guard<std::mutex> guard(lock_);
        cells[name] = Cell{value, 0};
    }

    // body(read, write) を実行し、競合したら最初からやり直す
    template <typename F>
    auto runTransaction(F body, int maxRetries = 100)
        -> decltype(body(std::function<int(const std::string&)>{},
                         std::function<void(const std::string&, int)>{})) {
        for (int attempt = 0; attempt < maxRetries; attempt++) {
            std::map<std::string, int> readVersions;
            std::map<std::string, int> writeBuffer;

            std::function<int(const std::string&)> txRead = [&](const std::string& name) {
                std::lock_guard<std::mutex> guard(lock_);
                const Cell& cell = cells.at(name);
                readVersions[name] = cell.version;
                auto it = writeBuffer.find(name);
                return it != writeBuffer.end() ? it->second : cell.value;
            };
            std::function<void(const std::string&, int)> txWrite =
                [&](const std::string& name, int value) { writeBuffer[name] = value; };

            using Result = decltype(body(txRead, txWrite));
            std::conditional_t<std::is_void_v<Result>, int, Result> result{};
            try {
                if constexpr (std::is_void_v<Result>) {
                    body(txRead, txWrite);
                } else {
                    result = body(txRead, txWrite);
                }
            } catch (const ConflictError&) {
                continue;
            }

            {
                std::lock_guard<std::mutex> guard(lock_);
                // コミット検証: 読み取った全変数のバージョンが変わっていないか確認
                bool valid = true;
                for (const auto& [name, version] : readVersions) {
                    if (cells.at(name).version != version) valid = false;
                }
                if (valid) {
                    for (const auto& [name, value] : writeBuffer) {
                        Cell& cell = cells.at(name);
                        cell.value = value;
                        cell.version += 1;
                    }
                    if constexpr (std::is_void_v<Result>) {
                        return;
                    } else {
                        return result;
                    }
                }
                // 競合検出 => 何も反映せずループ先頭からやり直す
            }
        }
        throw ConflictError("max_retries exceeded");
    }

private:
    std::mutex lock_;
};

void transfer(STM& stm, const std::string& src, const std::string& dst, int amount) {
    stm.runTransaction([&](auto read, auto write) {
        int srcBalance = read(src);
        if (srcBalance < amount) throw std::runtime_error("insufficient funds");
        write(src, srcBalance - amount);
        write(dst, read(dst) + amount);
    });
}
```

```rust
use std::cell::RefCell;
use std::collections::HashMap;
use std::sync::Mutex;

pub struct Cell {
    pub value: i64,
    pub version: i64,
}

#[derive(Debug)]
pub struct ConflictError;

pub struct Stm {
    cells: Mutex<HashMap<String, Cell>>,
}

impl Stm {
    pub fn new() -> Self {
        Stm {
            cells: Mutex::new(HashMap::new()),
        }
    }

    pub fn new_cell(&self, name: &str, value: i64) {
        self.cells
            .lock()
            .unwrap()
            .insert(name.to_string(), Cell { value, version: 0 });
    }

    pub fn value(&self, name: &str) -> i64 {
        self.cells.lock().unwrap()[name].value
    }

    // body(read, write) を実行し、競合したら最初からやり直す。
    // body が Err(ConflictError) を返した場合も再試行する
    pub fn run_transaction<T, F>(&self, mut body: F, max_retries: usize) -> Result<T, ConflictError>
    where
        F: FnMut(&dyn Fn(&str) -> i64, &dyn Fn(&str, i64)) -> Result<T, ConflictError>,
    {
        for _ in 0..max_retries {
            let read_versions: RefCell<HashMap<String, i64>> = RefCell::new(HashMap::new());
            let write_buffer: RefCell<HashMap<String, i64>> = RefCell::new(HashMap::new());

            let tx_read = |name: &str| -> i64 {
                let cells = self.cells.lock().unwrap();
                let cell = &cells[name];
                read_versions
                    .borrow_mut()
                    .insert(name.to_string(), cell.version);
                match write_buffer.borrow().get(name) {
                    Some(v) => *v,
                    None => cell.value,
                }
            };
            let tx_write = |name: &str, value: i64| {
                write_buffer.borrow_mut().insert(name.to_string(), value);
            };

            let result = match body(&tx_read, &tx_write) {
                Ok(r) => r,
                Err(ConflictError) => continue,
            };

            let mut cells = self.cells.lock().unwrap();
            // コミット検証: 読み取った全変数のバージョンが変わっていないか確認
            let valid = read_versions
                .borrow()
                .iter()
                .all(|(name, v)| cells[name].version == *v);
            if valid {
                for (name, value) in write_buffer.borrow().iter() {
                    let cell = cells.get_mut(name).unwrap();
                    cell.value = *value;
                    cell.version += 1;
                }
                return Ok(result);
            }
            // 競合検出 => 何も反映せずループ先頭からやり直す
        }
        Err(ConflictError)
    }
}

pub fn transfer(stm: &Stm, src: &str, dst: &str, amount: i64) {
    stm.run_transaction(
        |read, write| {
            let src_balance = read(src);
            if src_balance < amount {
                panic!("insufficient funds");
            }
            write(src, src_balance - amount);
            write(dst, read(dst) + amount);
            Ok(())
        },
        100,
    )
    .unwrap();
}
```

```csharp
using System;
using System.Collections.Generic;

class Cell
{
    public int Value;
    public int Version;
    public Cell(int value) { Value = value; }
}

class ConflictError : Exception
{
    public ConflictError(string message) : base(message) { }
}

class Stm
{
    private readonly object _lock = new();
    public Dictionary<string, Cell> Cells { get; } = new();

    public void NewCell(string name, int value)
    {
        lock (_lock) Cells[name] = new Cell(value);
    }

    // body(read, write) を実行し、競合したら最初からやり直す
    public T RunTransaction<T>(Func<Func<string, int>, Action<string, int>, T> body,
                               int maxRetries = 100)
    {
        for (int attempt = 0; attempt < maxRetries; attempt++)
        {
            var readVersions = new Dictionary<string, int>();
            var writeBuffer = new Dictionary<string, int>();

            int TxRead(string name)
            {
                lock (_lock)
                {
                    Cell cell = Cells[name];
                    readVersions[name] = cell.Version;
                    return writeBuffer.TryGetValue(name, out int v) ? v : cell.Value;
                }
            }
            void TxWrite(string name, int value) => writeBuffer[name] = value;

            T result;
            try
            {
                result = body(TxRead, TxWrite);
            }
            catch (ConflictError)
            {
                continue;
            }

            lock (_lock)
            {
                // コミット検証: 読み取った全変数のバージョンが変わっていないか確認
                bool valid = true;
                foreach (var (name, version) in readVersions)
                {
                    if (Cells[name].Version != version) valid = false;
                }
                if (valid)
                {
                    foreach (var (name, value) in writeBuffer)
                    {
                        Cell cell = Cells[name];
                        cell.Value = value;
                        cell.Version += 1;
                    }
                    return result;
                }
                // 競合検出 => 何も反映せずループ先頭からやり直す
            }
        }
        throw new ConflictError("max_retries exceeded");
    }
}

static class StmExample
{
    public static void Transfer(Stm stm, string src, string dst, int amount)
    {
        stm.RunTransaction<object?>((read, write) =>
        {
            int srcBalance = read(src);
            if (srcBalance < amount) throw new InvalidOperationException("insufficient funds");
            write(src, srcBalance - amount);
            write(dst, read(dst) + amount);
            return null;
        });
    }
}
```
