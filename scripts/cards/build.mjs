// カード(src/cards/<分類>/<id>.ts)から、記事(content/algorithms/<id>.md)と、id の一覧・読み込みの表を作る。
//   node --experimental-strip-types scripts/cards/build.mjs [--check] [id か分類のフォルダ…]
//   --check  書き出さず、今あるファイルと同じかを確かめる
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { runCard } from "../../src/cards/kit.ts";
import { transpile } from "./transpile.mjs";

export const CARDS = "src/cards";
export const cardFiles = () => fs.readdirSync(CARDS, { withFileTypes: true }).filter((d) => d.isDirectory()).flatMap((d) => fs.readdirSync(path.join(CARDS, d.name)).filter((f) => f.endsWith(".ts")).map((f) => ({ folder: d.name, id: f.slice(0, -3), file: path.join(CARDS, d.name, f) }))).sort((a, b) => (a.id < b.id ? -1 : 1));
export const loadCard = async (c) => (await import(pathToFileURL(path.resolve(c.file)).href)).card;
/** 処理の部分(import と card の定義を除いた所)。 */
export const codeOf = (c) => fs.readFileSync(c.file, "utf8").replace(/\r/g, "").replace(/^import .*\n/, "").split("\nexport const card: Card")[0].trim();
export const mainOf = (c) => fs.readFileSync(c.file, "utf8").match(/^ {2}main: (\w+),$/m)[1];
export const listing = (c, card) => transpile({ id: card.id, main: mainOf(c), big: card.big }, codeOf(c));

const brief = (v) => {
  const s = JSON.stringify(v, (_, x) => (typeof x === "number" && !Number.isInteger(x) ? Number(x.toFixed(4)) : x));
  return s === undefined ? "なし" : s.length > 160 ? `${s.slice(0, 150)}…` : s;
};
const LANG_ORDER = ["python", "typescript", "cpp", "rust", "csharp"];
export function article(c, card, out, langs) {
  const io = `\`${mainOf(c)}(${brief(card.input()).replace(/^\[|\]$/g, "")})\` の結果は \`${brief(out)}\``;
  const yaml = (s) => (/^[\s\-?:,[\]{}#&*!|>'"%@`]|: |\s#|^\d/.test(s) ? JSON.stringify(s) : s);
  return [
    "---", `name: ${yaml(card.name)}`, `category: ${card.category}`, `subcategory: ${card.sub}`, `complexity: ${yaml(card.cost)}`, `summary: ${yaml(card.summary)}`, "---", "",
    "## 概要", "", ...card.about.flatMap((p) => [p, ""]),
    "## 仕組み", "", ...card.steps.map((s, i) => `${i + 1}. ${s}`), "",
    "## 特性・トレードオフ", "", ...card.traits.map((t) => { const [, k, v] = t.match(/^([^:：]+)[:：]\s*(.*)$/) ?? [null, null, t]; return k ? `- **${k}**: ${v}` : `- ${v}`; }), "",
    "## 実装例", "", `${io}(図と同じ入力)。`, "",
    ...LANG_ORDER.flatMap((l) => ["```" + l, langs[l].code, "```", ""]),
  ].join("\n").replace(/\n+$/, "\n");
}

export function indexFiles(files, kinds) {
  const ident = (id) => `c_${id.replace(/[^a-z0-9]/g, "_")}`;
  return {
    "src/cards/index.ts": ["// scripts/cards/build.mjs が書き出す。手で直さない。", "import type { Card } from \"./kit.ts\";", ...files.map((f) => `import { card as ${ident(f.id)} } from "./${f.folder}/${f.id}.ts";`), "", "/** すべてのカード。処理のコードを含むので、ブラウザ側からは読み込まない。 */", `export const CARDS: Record<string, Card> = Object.fromEntries([${files.map((f) => ident(f.id)).join(", ")}].map((c) => [c.id, c]));`, ""].join("\n"),
    "src/lib/card-ids.ts": ["// scripts/cards/build.mjs が書き出す。手で直さない。", "/** カード(src/cards)で書いたアルゴリズムの id。図の型の判定に使う。簡単にしたモデルには、その断り書きが入る。 */", "export const CARD_IDS: Record<string, string> = {", ...files.map((f) => `  ${JSON.stringify(f.id)}: ${JSON.stringify(kinds.get(f.id) ?? "")},`), "};", ""].join("\n"),
  };
}

/** 1 件を動かして、結果とコマの不備を調べる。 */
export function inspect(card) {
  const bad = [], { out, frames } = runCard(card), again = runCard(card);
  if (JSON.stringify(again) !== JSON.stringify({ out, frames })) bad.push("動かすたびに変わる");
  if (!card.check(structuredClone(out), ...structuredClone(card.input()))) bad.push(`確かめに通らない: ${brief(out)}`);
  if (frames.length < 5) bad.push(`コマが少ない(${frames.length})`);
  if (frames.length > 160) bad.push(`コマが多い(${frames.length})`);
  const size = JSON.stringify(frames).length;
  if (size > 600_000) bad.push(`コマが重い(${Math.round(size / 1024)}KB)`);
  if (frames.some((f) => f.panes.length === 0)) bad.push("図のないコマがある");
  if (!frames.some((f) => f.panes.some((p) => p.m || p.nm || p.em || p.g || p.rows || p.msg))) bad.push("印の付いた図がない");
  const broken = (v) => (typeof v === "number" ? !Number.isFinite(v) : typeof v === "string" ? /NaN|undefined|Infinity/.test(v) : v !== null && typeof v === "object" ? Object.values(v).some(broken) : false);
  if (broken(frames)) bad.push("数でない値がある");
  for (const f of frames) { if (!f.description || f.description.length > 110) { bad.push(`説明の長さ ${f.description.length}: ${f.description.slice(0, 40)}`); break; } }
  const said = new Set(frames.map((f) => f.description + JSON.stringify(f.panes)));
  if (said.size < frames.length * 0.9) bad.push(`同じコマが多い(${frames.length - said.size})`);
  return { out, frames, bad, size };
}

if (process.argv[1]?.endsWith("build.mjs")) {
  const check = process.argv.includes("--check"), only = process.argv.slice(2).filter((a) => a !== "--check");
  const files = cardFiles(), kinds = new Map(), seen = new Map();
  let bad = 0, made = 0;
  const put = (file, body) => {
    const old = fs.existsSync(file) ? fs.readFileSync(file, "utf8").replace(/\r/g, "") : null;
    if (old === body) return;
    if (check) { bad++; console.log(`[NG] ${file}: カードと食い違う(scripts/cards/build.mjs を実行する)`); } else { fs.writeFileSync(file, body); made++; }
  };
  for (const f of files) {
    try {
      const card = await loadCard(f);
      if (card.id !== f.id) throw new Error(`id が違う(${card.id})`);
      if (seen.has(card.name)) throw new Error(`名前が ${seen.get(card.name)} と同じ`);
      seen.set(card.name, f.id);
      if (card.model) kinds.set(f.id, card.model);
      if (only.length && !only.includes(f.id) && !only.includes(f.folder)) continue;
      const r = inspect(card);
      for (const b of r.bad) { bad++; console.log(`[NG] ${f.id}: ${b}`); }
      const { langs } = listing(f, card);
      put(`content/algorithms/${f.id}.md`, article(f, card, r.out, langs));
    } catch (e) { bad++; console.log(`[NG] ${f.id}: ${e.message.split("\n")[0]}`); }
  }
  for (const [file, body] of Object.entries(indexFiles(files, kinds))) put(file, body);
  console.log(`カード ${files.length} 件 / 書きかえ ${made} / 不備 ${bad}`);
  process.exitCode = bad ? 1 : 0;
}
