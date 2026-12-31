---
name: デッカーのアルゴリズム(Dekker's Algorithm)
category: 並行処理・並列アルゴリズム
subcategory: 同期・相互排他
complexity: O(1)(1回の臨界区間への出入りあたり)
summary: 2つのプロセスが「入りたい意思表示」と「譲り合いの順番」という共有変数だけを使い、特殊な命令もOSの助けも借りずに相互排他を実現した、史上最初に発見されたソフトウェアのみの相互排他アルゴリズム。
---

## 概要

複数のプロセスが同じ共有資源に同時にアクセスしないよう保証する相互排他の問題は、1960年代の初期のマルチプログラミングOS設計の中で最初に定式化された。オランダの数学者テオドロス・デッカーが考案し、1965年にエドガー・ダイクストラの論文で紹介されたデッカーのアルゴリズムは、ロック命令やCompare-and-Swapのようなハードウェアのアトミック命令が一切存在しなかった時代に、通常の読み書き可能な共有変数だけで2プロセス間の相互排他を実現できることを世界で初めて示した、歴史的に最も古いソフトウェアのみの相互排他アルゴリズムである。[ピーターソンのアルゴリズム](/algorithms/petersons-algorithm)はこのデッカーのアルゴリズムを土台に、1981年によりシンプルな形に整理し直したものであり、両者は同じ問題を同じ発想(意思表示のフラグと譲り合いの変数の組み合わせ)で解いている兄弟のような関係にある。

デッカーのアルゴリズムがピーターソンのアルゴリズムと比べて複雑に見えるのは、`turn`変数を一方的に相手へ譲るのではなく、「自分が入りたい間は、相手に順番を譲りながら相手の意思表示が下がるのを待ち、相手の番が回ってきたときだけ自分の番を明け渡す」という、より慎重な二重のチェックを行っているためである。この回りくどさは、ピーターソンのアルゴリズムが発見されるまで「もっと単純な解法があるはずだ」という直感がなかなか証明されなかったことの裏返しでもある。

## 仕組み

1. 2つの共有変数を用意する: `flag[2]`(各プロセスが「臨界区間に入りたいかどうか」を示す配列、初期値は両方false)と`turn`(現在どちらのプロセスに優先権があるかを示す変数、初期値はどちらでもよい)
2. プロセス`i`(相手をプロセス`j`とする)が臨界区間に入りたいとき、まず`flag[i] = true`として自分の意思を表明する
3. その後、相手も入りたがっている間(`flag[j] == true`)は、以下のチェックを繰り返す: もし今の優先権が相手(`turn == j`)にあるなら、自分は一旦`flag[i] = false`にして意思表示を取り下げ、`turn`が自分に回ってくるまで待ってから再び`flag[i] = true`にする(これによりデッドロックを避けつつ相手に道を譲る)
4. `flag[j]`が`false`になったら(相手が入りたがっていない)、安全に臨界区間へ入る
5. 臨界区間の処理が終わったら、`turn`を相手`j`に明け渡し(`turn = j`)、`flag[i] = false`として意思表示を取り下げる。これにより相手がすぐに臨界区間へ入れるようになる

## 特性・トレードオフ

- **計算量**: 臨界区間への出入りはいずれも定数回の共有変数の読み書きとビジーウェイトで完結するため`O(1)`。特殊なハードウェア命令を一切使わない
- **相互排他・進行・有界待機を全て満たす初の証明済み解法**: デッカーのアルゴリズムは、2プロセスが同時に臨界区間へ入らないこと、入りたいプロセスが有限時間内に必ず入れること、特定のプロセスが無限に待たされ続けないことの3条件を、共有変数の読み書きだけで満たすことを証明した最初の例である。この発見が後の相互排他理論全体の出発点になった
- **[ピーターソンのアルゴリズム](/algorithms/petersons-algorithm)との比較**: 両者は本質的に同じ2つの共有変数(意思表示のフラグと優先権)を使うが、デッカーのアルゴリズムは「相手に譲るときは一旦意思表示を取り下げてから優先権が回ってくるのを待つ」という段階的な処理を踏むのに対し、ピーターソンのアルゴリズムは`turn = other`という1回の代入と単一のwhile条件だけで同じ効果を達成する。ピーターソンのアルゴリズムが発見された後、デッカーのアルゴリズムは主に歴史的・教育的な文脈で参照されるようになった
- **ビジーウェイトのコスト**: 待機中のプロセスはCPUを使い続けて条件を確認するため、待ち時間が長い場面ではCPU資源を浪費する。実務ではより効率的なミューテックスやセマフォが使われる
- **使いどころ**: 相互排他アルゴリズムの歴史と理論的発展を学ぶ教育的な事例、[ピーターソンのアルゴリズム](/algorithms/petersons-algorithm)や[Lamportのベーカリーアルゴリズム](/algorithms/bakery-algorithm)へと続く「共有変数だけによる同期」という研究系譜の出発点としての理解

## 実装例

実際のスレッドを使わず、各プロセスを「入りたい→スピン待ち→臨界区間→退出」の状態遷移として表現し、スケジューラが1ステップずつ交互に進める決定論的シミュレーションで検証する。両プロセスが同時に臨界区間に入っていないこと(`maxConcurrentCs <= 1`)を確認する。

```python
WANT, SPIN, CS, EXIT, DONE = range(5)


class Shared:
    def __init__(self) -> None:
        self.flag = [False, False]
        self.turn = 0
        self.in_cs = [False, False]
        self.max_concurrent_cs = 0
        self.entries = [0, 0]


class Process:
    def __init__(self, pid: int, target_rounds: int) -> None:
        self.id = pid
        self.other = 1 - pid
        self.state = WANT
        self.rounds_done = 0
        self.target_rounds = target_rounds

    def step(self, shared: Shared) -> None:
        if self.state == WANT:
            shared.flag[self.id] = True
            self.state = SPIN
        elif self.state == SPIN:
            if not shared.flag[self.id]:
                # 取り下げている間は、優先権が回ってくるまで待ってから改めて意思表示する
                if shared.turn == self.id:
                    shared.flag[self.id] = True
            elif not shared.flag[self.other]:
                self.state = CS
            elif shared.turn == self.other:
                shared.flag[self.id] = False  # 相手に優先権があるので一旦取り下げる
            # 優先権が自分にあれば、相手が取り下げるのをこのまま待つ
        elif self.state == CS:
            shared.in_cs[self.id] = True
            concurrent = sum(shared.in_cs)
            shared.max_concurrent_cs = max(shared.max_concurrent_cs, concurrent)
            shared.entries[self.id] += 1
            self.state = EXIT
        elif self.state == EXIT:
            shared.in_cs[self.id] = False
            shared.turn = self.other
            shared.flag[self.id] = False
            self.rounds_done += 1
            self.state = WANT if self.rounds_done < self.target_rounds else DONE


def run_simulation(schedule: list[int], rounds_per_process: int) -> tuple[Shared, list[Process]]:
    shared = Shared()
    procs = [Process(0, rounds_per_process), Process(1, rounds_per_process)]
    idx = 0
    while any(p.state != DONE for p in procs):
        pid = schedule[idx % len(schedule)]
        idx += 1
        if procs[pid].state != DONE:
            procs[pid].step(shared)
    return shared, procs
```

```typescript
const WANT = 0,
  SPIN = 1,
  CS = 2,
  EXIT = 3,
  DONE = 4;

class Shared {
  flag = [false, false];
  turn = 0;
  inCs = [false, false];
  maxConcurrentCs = 0;
  entries = [0, 0];
}

class Proc {
  id: number;
  other: number;
  state = WANT;
  roundsDone = 0;
  targetRounds: number;

  constructor(pid: number, targetRounds: number) {
    this.id = pid;
    this.other = 1 - pid;
    this.targetRounds = targetRounds;
  }

  step(shared: Shared): void {
    if (this.state === WANT) {
      shared.flag[this.id] = true;
      this.state = SPIN;
    } else if (this.state === SPIN) {
      if (!shared.flag[this.id]) {
        // 取り下げている間は、優先権が回ってくるまで待ってから改めて意思表示する
        if (shared.turn === this.id) shared.flag[this.id] = true;
      } else if (!shared.flag[this.other]) {
        this.state = CS;
      } else if (shared.turn === this.other) {
        shared.flag[this.id] = false; // 相手に優先権があるので一旦取り下げる
      }
      // 優先権が自分にあれば、相手が取り下げるのをこのまま待つ
    } else if (this.state === CS) {
      shared.inCs[this.id] = true;
      const concurrent = (shared.inCs[0] ? 1 : 0) + (shared.inCs[1] ? 1 : 0);
      shared.maxConcurrentCs = Math.max(shared.maxConcurrentCs, concurrent);
      shared.entries[this.id]++;
      this.state = EXIT;
    } else if (this.state === EXIT) {
      shared.inCs[this.id] = false;
      shared.turn = this.other;
      shared.flag[this.id] = false;
      this.roundsDone++;
      this.state = this.roundsDone < this.targetRounds ? WANT : DONE;
    }
  }
}

function runSimulation(
  schedule: number[],
  roundsPerProcess: number,
): { shared: Shared; procs: Proc[] } {
  const shared = new Shared();
  const procs = [new Proc(0, roundsPerProcess), new Proc(1, roundsPerProcess)];
  let idx = 0;
  while (procs.some((p) => p.state !== DONE)) {
    const pid = schedule[idx % schedule.length];
    idx++;
    if (procs[pid].state !== DONE) procs[pid].step(shared);
  }
  return { shared, procs };
}
```

```cpp
#include <algorithm>
#include <utility>
#include <vector>

enum DekkerState { WANT, SPIN, CS, EXIT, DONE };

struct Shared {
    bool flag[2] = {false, false};
    int turn = 0;
    bool in_cs[2] = {false, false};
    int max_concurrent_cs = 0;
    int entries[2] = {0, 0};
};

class Process {
public:
    int id;
    int other;
    int state = WANT;
    int rounds_done = 0;
    int target_rounds;

    Process(int pid, int target) : id(pid), other(1 - pid), target_rounds(target) {}

    void step(Shared& shared) {
        if (state == WANT) {
            shared.flag[id] = true;
            state = SPIN;
        } else if (state == SPIN) {
            if (!shared.flag[id]) {
                // 取り下げている間は、優先権が回ってくるまで待ってから改めて意思表示する
                if (shared.turn == id) shared.flag[id] = true;
            } else if (!shared.flag[other]) {
                state = CS;
            } else if (shared.turn == other) {
                shared.flag[id] = false;  // 相手に優先権があるので一旦取り下げる
            }
            // 優先権が自分にあれば、相手が取り下げるのをこのまま待つ
        } else if (state == CS) {
            shared.in_cs[id] = true;
            int concurrent = (shared.in_cs[0] ? 1 : 0) + (shared.in_cs[1] ? 1 : 0);
            shared.max_concurrent_cs = std::max(shared.max_concurrent_cs, concurrent);
            ++shared.entries[id];
            state = EXIT;
        } else if (state == EXIT) {
            shared.in_cs[id] = false;
            shared.turn = other;
            shared.flag[id] = false;
            ++rounds_done;
            state = rounds_done < target_rounds ? WANT : DONE;
        }
    }
};

std::pair<Shared, std::vector<Process>> run_simulation(
    const std::vector<int>& schedule, int rounds_per_process) {
    Shared shared;
    std::vector<Process> procs = {Process(0, rounds_per_process),
                                  Process(1, rounds_per_process)};
    size_t idx = 0;
    while (procs[0].state != DONE || procs[1].state != DONE) {
        int pid = schedule[idx++ % schedule.size()];
        if (procs[pid].state != DONE) procs[pid].step(shared);
    }
    return {shared, procs};
}
```

```rust
const WANT: i32 = 0;
const SPIN: i32 = 1;
const CS: i32 = 2;
const EXIT: i32 = 3;
const DONE: i32 = 4;

struct Shared {
    flag: [bool; 2],
    turn: usize,
    in_cs: [bool; 2],
    max_concurrent_cs: i32,
    entries: [i32; 2],
}

impl Shared {
    fn new() -> Self {
        Shared { flag: [false; 2], turn: 0, in_cs: [false; 2],
                 max_concurrent_cs: 0, entries: [0; 2] }
    }
}

struct Process {
    id: usize,
    other: usize,
    state: i32,
    rounds_done: i32,
    target_rounds: i32,
}

impl Process {
    fn new(pid: usize, target_rounds: i32) -> Self {
        Process { id: pid, other: 1 - pid, state: WANT, rounds_done: 0, target_rounds }
    }

    fn step(&mut self, shared: &mut Shared) {
        if self.state == WANT {
            shared.flag[self.id] = true;
            self.state = SPIN;
        } else if self.state == SPIN {
            if !shared.flag[self.id] {
                // 取り下げている間は、優先権が回ってくるまで待ってから改めて意思表示する
                if shared.turn == self.id { shared.flag[self.id] = true; }
            } else if !shared.flag[self.other] {
                self.state = CS;
            } else if shared.turn == self.other {
                shared.flag[self.id] = false; // 相手に優先権があるので一旦取り下げる
            }
            // 優先権が自分にあれば、相手が取り下げるのをこのまま待つ
        } else if self.state == CS {
            shared.in_cs[self.id] = true;
            let concurrent = shared.in_cs.iter().filter(|&&x| x).count() as i32;
            shared.max_concurrent_cs = shared.max_concurrent_cs.max(concurrent);
            shared.entries[self.id] += 1;
            self.state = EXIT;
        } else if self.state == EXIT {
            shared.in_cs[self.id] = false;
            shared.turn = self.other;
            shared.flag[self.id] = false;
            self.rounds_done += 1;
            self.state = if self.rounds_done < self.target_rounds { WANT } else { DONE };
        }
    }
}

fn run_simulation(schedule: &[usize], rounds_per_process: i32) -> (Shared, Vec<Process>) {
    let mut shared = Shared::new();
    let mut procs = vec![Process::new(0, rounds_per_process),
                         Process::new(1, rounds_per_process)];
    let mut idx = 0;
    while procs.iter().any(|p| p.state != DONE) {
        let pid = schedule[idx % schedule.len()];
        idx += 1;
        if procs[pid].state != DONE {
            let (first, rest) = procs.split_at_mut(1);
            let proc_ = if pid == 0 { &mut first[0] } else { &mut rest[0] };
            proc_.step(&mut shared);
        }
    }
    (shared, procs)
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

enum DekkerState { Want, Spin, Cs, Exit, Done }

class Shared
{
    public bool[] Flag = { false, false };
    public int Turn;
    public bool[] InCs = { false, false };
    public int MaxConcurrentCs;
    public int[] Entries = { 0, 0 };
}

class Process
{
    public int Id;
    public int Other;
    public DekkerState State = DekkerState.Want;
    public int RoundsDone;
    public int TargetRounds;

    public Process(int pid, int targetRounds)
    {
        Id = pid;
        Other = 1 - pid;
        TargetRounds = targetRounds;
    }

    public void Step(Shared shared)
    {
        if (State == DekkerState.Want)
        {
            shared.Flag[Id] = true;
            State = DekkerState.Spin;
        }
        else if (State == DekkerState.Spin)
        {
            if (!shared.Flag[Id])
            {
                // 取り下げている間は、優先権が回ってくるまで待ってから改めて意思表示する
                if (shared.Turn == Id) shared.Flag[Id] = true;
            }
            else if (!shared.Flag[Other]) State = DekkerState.Cs;
            else if (shared.Turn == Other) shared.Flag[Id] = false; // 相手に優先権があるので一旦取り下げる
            // 優先権が自分にあれば、相手が取り下げるのをこのまま待つ
        }
        else if (State == DekkerState.Cs)
        {
            shared.InCs[Id] = true;
            int concurrent = shared.InCs.Count(x => x);
            shared.MaxConcurrentCs = Math.Max(shared.MaxConcurrentCs, concurrent);
            shared.Entries[Id]++;
            State = DekkerState.Exit;
        }
        else if (State == DekkerState.Exit)
        {
            shared.InCs[Id] = false;
            shared.Turn = Other;
            shared.Flag[Id] = false;
            RoundsDone++;
            State = RoundsDone < TargetRounds ? DekkerState.Want : DekkerState.Done;
        }
    }
}

static class Dekker
{
    public static (Shared, List<Process>) RunSimulation(List<int> schedule, int roundsPerProcess)
    {
        var shared = new Shared();
        var procs = new List<Process> { new(0, roundsPerProcess), new(1, roundsPerProcess) };
        int idx = 0;
        while (procs.Any(p => p.State != DekkerState.Done))
        {
            int pid = schedule[idx++ % schedule.Count];
            if (procs[pid].State != DekkerState.Done) procs[pid].Step(shared);
        }
        return (shared, procs);
    }
}
```
