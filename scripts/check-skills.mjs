// Adapted from mattpocock/skills (MIT, (c) 2026 Matt Pocock). See THIRD_PARTY_NOTICES.md.
//
// Validates every skill against the Agent Skills spec (agentskills.io) plus this
// repo's rules. Frontmatter is parsed with `yaml`, the parser the `skills`
// installer uses, so a skill that would be skipped on install fails here first.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { parseDocument } from "yaml";

const root = new URL("..", import.meta.url).pathname;
const PROMOTED = ["engineering", "productivity"];
const IN_PROGRESS = "in-progress";
const BUCKETS = [...PROMOTED, IN_PROGRESS];

const SPEC_KEYS = ["name", "description", "license", "compatibility", "metadata", "allowed-tools"];
// Non-spec keys we accept. Each one needs a rule below.
const ALLOWLIST = ["disable-model-invocation"];
const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_LINES = 500;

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

  return name;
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
const promoted = [];
for (const bucket of BUCKETS) {
  const bucketDir = join(skillsRoot, bucket);
  if (!existsSync(bucketDir)) continue;
  for (const dir of skillDirs(bucketDir)) {
    const rel = relative(root, dir);
    if (dirname(dir) !== bucketDir) fail(rel, "skills must sit directly under their bucket: skills/<bucket>/<name>/");
    const name = checkSkill(dir, { inProgress: bucket === IN_PROGRESS });
    const key = basename(dir);
    if (seen.has(key)) fail(rel, `duplicate skill name, also at ${seen.get(key)} (install dirs are flat)`);
    seen.set(key, rel);
    if (name && bucket !== IN_PROGRESS) promoted.push(`./${rel}`);
  }
}

// 2. The template must stay a valid in-progress skill. It is internal so the
//    installer never offers it, even when its recursive fallback finds it.
checkSkill(join(root, "template"), { inProgress: true });

// 3. Plugin manifests.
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

// Report.
for (const w of warnings) console.warn(`warning: ${w}`);
if (failures.length > 0) {
  console.error(failures.join("\n"));
  console.error(`\n${failures.length} error(s). Quote any YAML value containing ": " or starting with an indicator character.`);
  process.exit(1);
}
console.log(`OK: ${seen.size} skill(s), ${promoted.length} promoted, template and manifests valid.`);
