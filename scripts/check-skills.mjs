// Adapted from mattpocock/skills (MIT, (c) 2026 Matt Pocock). See THIRD_PARTY_NOTICES.md.
//
// Validates every skill against the Agent Skills spec (agentskills.io) plus this
// repo's rules. Frontmatter is parsed with `yaml`, the parser the `skills`
// installer uses, so a skill that would be skipped on install fails here first.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { parseDocument } from "yaml";

const root = new URL("..", import.meta.url).pathname;
const PROMOTED = ["engineering", "productivity", "matt-shims"];
// ADR 0005: buckets that ship as their own plugin entry in marketplace.json,
// so `npx skills` shows them as a separate group. Not listed in plugin.json.
const OWN_PLUGIN = ["matt-shims"];
const IN_PROGRESS = "in-progress";
const BUCKETS = [...PROMOTED, IN_PROGRESS];

const SPEC_KEYS = ["name", "description", "license", "compatibility", "metadata", "allowed-tools"];
// Non-spec keys we accept. Each one needs a rule below.
const ALLOWLIST = ["disable-model-invocation"];
const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_LINES = 500;
// ADR 0001: skills load each other with this exact phrase, and declare every
// such reference in metadata.requires (hard) or metadata.uses (soft).
const REF_RE = /Load the `([a-z0-9-]+)` skill/g;
// ADR 0003: a companion's description starts with this marker, and a skill
// with companions loads them with the exact hook sentence.
const EXTENDS_RE = /Extends `([a-z0-9-]+)`/g;
const EXTENDS_START_RE = /^Extends `[a-z0-9-]+` with /;
const HOOK_RE = /Load each skill in your skill list that extends `([a-z0-9-]+)` and matches the stack of the project\./g;
const WRITE = process.argv.includes("--write");

const failures = [];
const warnings = [];
const fail = (where, msg) => failures.push(`${where}: ${msg}`);

function parseYaml(text, where) {
  const doc = parseDocument(text, { strict: true, uniqueKeys: true });
  if (doc.errors.length > 0) {
    fail(where, doc.errors[0].message.split("\n")[0]);
    return null;
  }
  return doc.toJS() ?? {};
}

function checkSkill(skillDir, { inProgress = false } = {}) {
  const file = join(skillDir, "SKILL.md");
  const where = relative(root, file);
  const text = readFileSync(file, "utf8");
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return fail(where, "no frontmatter block");
  const data = parseYaml(match[1], where);
  if (!data) return;

  const dirName = basename(skillDir);
  for (const key of Object.keys(data)) {
    if (!SPEC_KEYS.includes(key) && !ALLOWLIST.includes(key)) {
      fail(where, `unknown frontmatter key \`${key}\` (allowed: ${[...SPEC_KEYS, ...ALLOWLIST].join(", ")})`);
    }
  }

  const { name, description, metadata } = data;
  if (typeof name !== "string" || !NAME_RE.test(name) || name.length > 64) {
    fail(where, "`name` must be 1-64 chars of lowercase letters, digits and single hyphens");
  } else if (name !== dirName) {
    fail(where, `\`name\` "${name}" must equal its folder name "${dirName}"`);
  }

  if (typeof description !== "string" || description.trim() === "") {
    fail(where, "missing `description`");
  } else if (description.length > 1024) {
    fail(where, `\`description\` is ${description.length} chars (max 1024)`);
  }

  if (metadata !== undefined) {
    const ok = metadata && typeof metadata === "object" && !Array.isArray(metadata) &&
      Object.values(metadata).every((v) => typeof v === "string");
    if (!ok) fail(where, "`metadata` must be a map of string values (quote booleans: internal: \"true\")");
  }

  // MIT (and most licenses) require the upstream notice to travel with the copy,
  // and `npx skills` installs only the skill folder.
  if (metadata?.source && !existsSync(join(skillDir, "LICENSE"))) {
    fail(where, "`metadata.source` is set, so the skill folder needs the upstream `LICENSE` file");
  }

  const list = (v) => (typeof v === "string" ? v.split(/\s+/).filter(Boolean) : []);
  const requires = list(metadata?.requires);
  const uses = list(metadata?.uses);
  const body = text.slice(match[0].length);
  const refs = new Set([...body.matchAll(REF_RE)].map((m) => m[1]));

  // ADR 0003: one parent, marker first, and a hook only for the skill itself.
  let parent;
  const marks = typeof description === "string" ? [...description.matchAll(EXTENDS_RE)].map((m) => m[1]) : [];
  if (marks.length > 1) fail(where, `\`description\` extends ${marks.map((m) => `\`${m}\``).join(", ")}, but a skill extends one parent only`);
  else if (marks.length === 1 && !EXTENDS_START_RE.test(description)) {
    fail(where, `\`description\` must start with "Extends \`${marks[0]}\` with ..."`);
  } else if (marks.length === 1) parent = marks[0];
  // Join wrapped lines, so a hook sentence that spans two lines still matches.
  const hooks = [...body.replace(/\s+/g, " ").matchAll(HOOK_RE)].map((m) => m[1]);
  for (const h of hooks) if (h !== name) fail(where, `hook sentence names \`${h}\`, but it must name this skill, \`${name}\``);
  const hook = hooks.includes(name);

  const internal = metadata?.internal === "true";
  if (inProgress && !internal) fail(where, "skills in in-progress/ need `metadata.internal: \"true\"`");
  if (!inProgress && internal) fail(where, "promoted skills must not set `metadata.internal`");

  // disable-model-invocation (Claude) and allow_implicit_invocation (Codex) travel together.
  const slashOnly = data["disable-model-invocation"] === true;
  const openaiPath = join(skillDir, "agents", "openai.yaml");
  let implicit;
  if (existsSync(openaiPath)) {
    const openai = parseYaml(readFileSync(openaiPath, "utf8"), relative(root, openaiPath));
    implicit = openai?.policy?.allow_implicit_invocation;
  }
  if (slashOnly && implicit !== false) {
    fail(where, "`disable-model-invocation: true` needs agents/openai.yaml with `policy.allow_implicit_invocation: false`");
  }
  if (!slashOnly && implicit === false) {
    fail(where, "agents/openai.yaml sets `allow_implicit_invocation: false` but SKILL.md lacks `disable-model-invocation: true`");
  }

  const lines = text.split("\n").length;
  if (lines > MAX_LINES) warnings.push(`${where}: ${lines} lines (spec recommends under ${MAX_LINES}; move detail into references/)`);

  return { name, where, requires, uses, refs, parent, hook };
}

function* skillDirs(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const path = join(dir, entry.name);
    if (existsSync(join(path, "SKILL.md"))) yield path;
    else yield* skillDirs(path);
  }
}

// 1. Skills, bucket by bucket.
const skillsRoot = join(root, "skills");
for (const entry of readdirSync(skillsRoot, { withFileTypes: true })) {
  if (entry.isDirectory() && !BUCKETS.includes(entry.name)) {
    fail(`skills/${entry.name}`, `unknown bucket (expected one of: ${BUCKETS.join(", ")})`);
  }
}

const seen = new Map();
const skills = new Map(); // name -> { bucket, where, requires, uses, refs }
const promoted = [];
const ownPlugin = new Map(OWN_PLUGIN.map((b) => [b, []])); // bucket -> ["./<name>"]
for (const bucket of BUCKETS) {
  const bucketDir = join(skillsRoot, bucket);
  if (!existsSync(bucketDir)) continue;
  for (const dir of skillDirs(bucketDir)) {
    const rel = relative(root, dir);
    if (dirname(dir) !== bucketDir) fail(rel, "skills must sit directly under their bucket: skills/<bucket>/<name>/");
    const info = checkSkill(dir, { inProgress: bucket === IN_PROGRESS });
    const key = basename(dir);
    if (seen.has(key)) fail(rel, `duplicate skill name, also at ${seen.get(key)} (install dirs are flat)`);
    seen.set(key, rel);
    if (info) skills.set(key, { ...info, bucket });
    if (info?.name && ownPlugin.has(bucket)) ownPlugin.get(bucket).push(`./${key}`);
    else if (info?.name && bucket !== IN_PROGRESS) promoted.push(`./${rel}`);
  }
}

// 2. Cross-skill dependencies (ADR 0001).
for (const [key, s] of skills) {
  const declared = [...s.requires, ...s.uses];
  for (const d of s.requires) if (s.uses.includes(d)) fail(s.where, `\`${d}\` is in both metadata.requires and metadata.uses`);
  for (const d of declared) {
    if (d === key) fail(s.where, "a skill cannot depend on itself");
    else if (!skills.has(d)) fail(s.where, `depends on \`${d}\`, which is not a skill in this repo`);
    else if (s.bucket !== IN_PROGRESS && skills.get(d).bucket === IN_PROGRESS) {
      fail(s.where, `promoted skill depends on \`${d}\`, which is still in in-progress/`);
    }
    if (!s.refs.has(d)) fail(s.where, `declares \`${d}\` but the body never says "Load the \`${d}\` skill."`);
  }
  for (const r of s.refs) {
    if (!declared.includes(r)) fail(s.where, `body loads \`${r}\` but it is not in metadata.requires or metadata.uses`);
  }
}

// 2b. Companions (ADR 0003).
const children = new Map(); // parent -> [companion names]
for (const [key, s] of skills) {
  if (!s.parent) continue;
  if (!s.requires.includes(s.parent)) fail(s.where, `extends \`${s.parent}\`, but \`${s.parent}\` is not in metadata.requires`);
  const ps = skills.get(s.parent);
  if (ps && s.bucket !== IN_PROGRESS && ps.bucket !== IN_PROGRESS && ps.bucket !== s.bucket) {
    fail(s.where, `is in ${s.bucket}/ but its parent \`${s.parent}\` is in ${ps.bucket}/ (a promoted companion goes in the bucket of its parent)`);
  }
  if (!children.has(s.parent)) children.set(s.parent, []);
  children.get(s.parent).push(key);
}
for (const [p, kids] of children) {
  const s = skills.get(p);
  if (s && !s.hook) {
    fail(s.where, `has companions (${kids.sort().map((k) => `\`${k}\``).join(", ")}) but no hook sentence: "Load each skill in your skill list that extends \`${p}\` and matches the stack of the project."`);
  }
}
const cycles = new Set();
for (const start of skills.keys()) {
  const path = [start];
  for (let p = skills.get(start).parent; p && skills.has(p); p = skills.get(p).parent) {
    const i = path.indexOf(p);
    if (i >= 0) {
      const loop = path.slice(i);
      const id = [...loop].sort().join(" ");
      if (!cycles.has(id)) {
        cycles.add(id);
        fail(skills.get(p).where, `extends cycle: ${[...loop, p].join(" -> ")}`);
      }
      break;
    }
    path.push(p);
  }
}

// Every hard dependency, direct or transitive: what a user must install alongside.
function closure(key, acc = new Set([key])) {
  for (const d of skills.get(key)?.requires ?? []) {
    if (!acc.has(d) && skills.has(d)) {
      acc.add(d);
      closure(d, acc);
    }
  }
  return acc;
}

// 3. README cross-dependency table, generated from the fields above.
const readmePath = join(root, "README.md");
const START = "<!-- deps:start -->";
const END = "<!-- deps:end -->";
const fmt = (names) => (names.length ? names.map((n) => `\`${n}\``).join(", ") : "none");
const rows = [...skills]
  .filter(([, s]) => s.bucket !== IN_PROGRESS && s.requires.length + s.uses.length > 0)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([key, s]) => {
    const req = [...closure(key)].filter((n) => n !== key).sort();
    const opt = s.uses.filter((n) => !req.includes(n)).sort();
    return `| \`${key}\` | ${fmt(req)} | ${fmt(opt)} |`;
  });
const table = rows.length
  ? ["| Skill | Requires (install these too) | Optional |", "| ----- | ---------------------------- | -------- |", ...rows].join("\n")
  : "No cross-dependencies yet.";
const readme = readFileSync(readmePath, "utf8");
const s0 = readme.indexOf(START);
const s1 = readme.indexOf(END);
if (s0 < 0 || s1 < s0) {
  fail("README.md", `missing the ${START} ... ${END} block`);
} else {
  const fresh = `${readme.slice(0, s0 + START.length)}\n${table}\n${readme.slice(s1)}`;
  if (fresh !== readme) {
    if (WRITE) {
      writeFileSync(readmePath, fresh);
      console.log("README.md: cross-dependency table updated.");
    } else {
      fail("README.md", "cross-dependency table is stale. Run `npm run check -- --write`.");
    }
  }
}

// 4. The template must stay a valid in-progress skill. It is internal so the
//    installer never offers it, even when its recursive fallback finds it.
checkSkill(join(root, "template"), { inProgress: true });

// 5. Plugin manifests.
const pluginPath = ".claude-plugin/plugin.json";
const marketPath = ".claude-plugin/marketplace.json";
const plugin = JSON.parse(readFileSync(join(root, pluginPath), "utf8"));
const market = JSON.parse(readFileSync(join(root, marketPath), "utf8"));

if (!/^\d+\.\d+\.\d+$/.test(plugin.version ?? "")) fail(pluginPath, "`version` must be X.Y.Z");
const listed = [...(plugin.skills ?? [])].sort();
const expected = [...promoted].sort();
for (const s of expected) if (!listed.includes(s)) fail(pluginPath, `\`skills\` is missing promoted skill ${s}`);
for (const s of listed) if (!expected.includes(s)) fail(pluginPath, `\`skills\` lists ${s}, which is not a promoted skill`);

const entry = (market.plugins ?? []).find((p) => p.source === "./");
if (!entry) fail(marketPath, "no plugin entry with `source: \"./\"`");
else if (entry.name !== plugin.name) fail(marketPath, `plugin entry name "${entry.name}" must equal plugin.json name "${plugin.name}"`);

for (const [bucket, names] of ownPlugin) {
  const source = `./skills/${bucket}`;
  const e = (market.plugins ?? []).find((p) => p.source === source);
  if (!e) {
    fail(marketPath, `no plugin entry with \`source: "${source}"\``);
    continue;
  }
  if (e.name !== bucket) fail(marketPath, `plugin entry for ${source} must be named "${bucket}"`);
  if (e.version !== plugin.version) fail(marketPath, `plugin entry "${e.name}" version must equal plugin.json version ${plugin.version}`);
  const have = [...(e.skills ?? [])].sort();
  for (const n of names) if (!have.includes(n)) fail(marketPath, `plugin entry "${e.name}" \`skills\` is missing ${n}`);
  for (const n of have) if (!names.includes(n)) fail(marketPath, `plugin entry "${e.name}" \`skills\` lists ${n}, which is not a promoted skill of ${bucket}/`);
}

// Report.
for (const w of warnings) console.warn(`warning: ${w}`);
if (failures.length > 0) {
  console.error(failures.join("\n"));
  console.error(`\n${failures.length} error(s). Quote any YAML value containing ": " or starting with an indicator character.`);
  process.exit(1);
}
const shipped = promoted.length + [...ownPlugin.values()].reduce((n, l) => n + l.length, 0);
console.log(`OK: ${seen.size} skill(s), ${shipped} promoted, template and manifests valid.`);
