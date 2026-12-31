// まとめて書いた原稿(.txt)を、1 件 1 ファイルのカード(src/cards/<分類>/<id>.ts)に分ける。
//   使い方: node --experimental-strip-types scripts/cards/split.mjs <原稿.txt>...
//
//   %ソート|sort                              以降の分類と、フォルダの名前
//   @id|名前|下位分類|計算量|要約             ここから 1 件
//   >概要の段落(何行でも)
//   1仕組みの手順(1 行 1 手順)
//   -見出し: 特性(1 行 1 項目)
//   ~c=見ている値|d=決まった                  状態の意味(省ける)
//   #簡単にしたモデルであることの断り(省ける)
//   ^big                                      整数を 64 ビットで扱う(省ける。16807 があれば自動)
//   =入力(引数を並べた TypeScript の式)
//   !確かめの式(out と、main の引数の名前が使える)
//   以降が処理。最初の関数でなく、最後の関数が main
import fs from "node:fs";
import path from "node:path";
import * as KIT from "../../src/cards/kit.ts";
import { readCode } from "./transpile.mjs";
import ts from "typescript";

const TYPES = ["int", "float", "bool", "str", "ch", "Pt", "Mark", "Pane"];
const q = (s) => JSON.stringify(s);
const kitNames = Object.keys(KIT);

/** 1 行目の import から、本文で使っていない名前を落とす。値の名前は TypeScript 自身に調べさせる(同じつづりの引数や変数を、使ったことにしない)。 */
export function pruneImports(text) {
  const js = ts.transpileModule(text, { compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext } }).outputText;
  const used = new Set(js.match(/^import \{ (.*) \} from/m)?.[1].split(", "));
  const walk = (n) => { if (ts.isTypeReferenceNode(n)) used.add(`type ${n.typeName.getText()}`); ts.forEachChild(n, walk); };
  walk(ts.createSourceFile("card.ts", text, ts.ScriptTarget.Latest, true));
  return text.replace(/^import \{ (.*) \} from/, (_, names) => `import { ${names.split(", ").filter((x) => used.has(x) || used.has(`type ${x}`)).join(", ")} } from`);
}

export function toModule(head, lines) {
  const [category, folder] = head, [id, name, sub, cost, summary] = lines[0].slice(1).split("|").map((s) => s.trim());
  if (!summary) throw new Error(`${id}: 1 行目の項目が足りない`);
  const m = { about: [], steps: [], traits: [], legend: null, model: null, big: false, input: null, check: null };
  let i = 1;
  for (; i < lines.length; i++) {
    const l = lines[i], body = l.slice(1).trim();
    if (l[0] === ">") m.about.push(body);
    else if (l[0] === "1") m.steps.push(body);
    else if (l[0] === "-") m.traits.push(body);
    else if (l[0] === "~") m.legend = Object.fromEntries(body.split("|").map((x) => x.split("=")));
    else if (l[0] === "#") m.model = body;
    else if (l[0] === "^") m.big = true;
    else if (l[0] === "=") m.input = body;
    else if (l[0] === "!") m.check = body;
    else break;
  }
  const code = lines.slice(i).join("\n").trim();
  for (const k of ["about", "steps", "traits"]) if (!m[k].length) throw new Error(`${id}: ${k} がない`);
  if (!m.input || !m.check) throw new Error(`${id}: 入力か確かめがない`);
  const { fns } = readCode(code), main = [...fns.keys()].at(-1), params = fns.get(main).params.map((p) => p.name);
  // 確かめの式の引数にも、関数と同じ型を付ける(図鑑の型チェックで、式の書きまちがいも見つかる)
  const { node, src } = fns.get(main), typeOf = Object.fromEntries(node.parameters.map((p) => [p.name.text, p.type.getText(src)]));
  if (/\b16807\b|nextRand/.test(code)) m.big = true;
  const all = `${code}\n${m.input}\n${m.check}`;
  const uses = kitNames.filter((n) => new RegExp(`(?<![\\w$]|(?<!\\.\\.)\\.)${n === "$" ? "\\$(?=\\()" : `${n}\\b`}`).test(all) && !fns.has(n));
  const types = TYPES.filter((n) => new RegExp(`(?<![\\w"'\`.])${n}\\b(?!\\()`).test(code.replace(/`[^`]*`/g, "")) && !uses.includes(n));
  for (const n of ["Marks", "CellMarks"]) if (new RegExp(`\\b${n}\\b`).test(all)) types.push(n);
  const args = params.filter((p) => new RegExp(`\\b${p}\\b`).test(m.check));
  const sig = args.length ? params.slice(0, params.indexOf(args.at(-1)) + 1) : [];
  const list = (key, a) => `  ${key}: [\n${a.map((x) => `    ${q(x)},`).join("\n")}\n  ],`;
  return {
    id, folder, category,
    text: pruneImports([
      `import { ${[...uses.sort(), "type Card", ...types.map((t) => `type ${t}`)].join(", ")} } from "../kit.ts";`, "",
      code, "",
      "export const card: Card = {",
      `  id: ${q(id)},`, `  name: ${q(name)},`, `  category: ${q(category)},`, `  sub: ${q(sub)},`, `  cost: ${q(cost)},`, `  summary: ${q(summary)},`,
      list("about", m.about), list("steps", m.steps), list("traits", m.traits),
      ...(m.legend ? [`  legend: { ${Object.entries(m.legend).map(([k, v]) => `${k}: ${q(v)}`).join(", ")} },`] : []),
      ...(m.model ? [`  model: ${q(m.model)},`] : []), ...(m.big ? ["  big: true,"] : []),
      `  input: () => [${m.input}],`, `  main: ${main},`,
      `  check: (${[`out: ${node.type.getText(src)}`, ...sig.map((s) => `${args.includes(s) ? s : `_${s}`}: ${typeOf[s]}`)].join(", ")}) => ${m.check},`, "};", "",
    ].join("\n")),
  };
}

export function split(text) {
  const out = [];
  let head = null, now = null;
  for (const l of text.replace(/\r/g, "").split("\n")) {
    if (l.startsWith("%")) head = l.slice(1).split("|");
    else if (/^@[a-z0-9]/.test(l)) out.push({ head, lines: (now = [l]) });
    else now?.push(l);
  }
  return out.map((c) => ({ id: c.lines[0].slice(1).split("|")[0], make: () => toModule(c.head, c.lines) }));
}

if (process.argv[1]?.endsWith("split.mjs")) {
  let n = 0, bad = 0;
  const { CARD_IDS } = await import("../../src/lib/card-ids.ts").catch(() => ({ CARD_IDS: {} }));
  const cardIds = new Set(Object.keys(CARD_IDS).filter((id) => fs.existsSync(`content/algorithms/${id}.md`)));
  for (const file of process.argv.slice(2))
    for (const c of split(fs.readFileSync(file, "utf8"))) {
      try {
        const m = c.make(), dir = path.join("src/cards", m.folder), md = `content/algorithms/${m.id}.md`;
        if (!fs.existsSync(path.join(dir, `${m.id}.ts`)) && (fs.existsSync(md) || cardIds.has(m.id))) throw new Error("同じ id がもうある");
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, `${m.id}.ts`), m.text);
        n++;
      } catch (e) { bad++; console.log(`[NG] ${c.id}: ${e.message.split("\n")[0]}`); }
    }
  console.log(`書き出し ${n} 件 / 不備 ${bad} 件`);
  process.exitCode = bad ? 1 : 0;
}
