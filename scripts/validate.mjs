import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN_JSON_WHITELIST = new Set([
  "name",
  "displayName",
  "version",
  "description",
  "logo",
  "suggestedPrompts",
  "author",
  "homepage",
  "repository",
  "disabled",
]);

const SKILL_FRONTMATTER_WHITELIST = new Set([
  "name",
  "description",
  "license",
  "allowed-tools",
  "metadata",
  "version",
  "category",
  "scenarios",
  "quickPrompts",
  "disable-model-invocation",
]);

const AGENT_FRONTMATTER_WHITELIST = new Set([
  "name",
  "description",
  "license",
]);

const OPENCODE_AGENT_FORBIDDEN = new Set([
  "mode",
  "color",
  "permissions",
]);

const MARKETPLACE_PLUGINS = new Set([
  "chrome-devtools-plugin",
  "egm",
  "modern-web-guidance-plugin",
  "scientific-literature",
  "superpowers",
]);

const MARKETPLACE_SKILLS = new Set([
  // chrome-devtools-plugin
  "chrome-devtools",
  "a11y-debugging",
  "cookie-debugging",
  "debug-optimize-lcp",
  "memory-leak-debugging",
  "troubleshooting",
  // modern-web-guidance-plugin
  "modern-web-guidance",
  "chrome-extensions",
  // egm
  "egm-bootstrap",
  "egm-brainstorm",
  "egm-draft",
  "egm-drift-report",
  "egm-resolve",
  "egm-review",
  "egm-review-loop",
  // superpowers
  "brainstorming",
  "diagnosing-superpowers",
  "dispatching-parallel-agents",
  "executing-plans",
  "finishing-a-development-branch",
  "receiving-code-review",
  "requesting-code-review",
  "subagent-driven-development",
  "systematic-debugging",
  "test-driven-development",
  "using-git-worktrees",
  "using-superpowers",
  "verification-before-completion",
  "writing-plans",
  "writing-skills",
  // scientific-literature
  "citation-check-viewer",
  "citation-checker",
  "clinical-trials-database",
  "credentials",
  "curated-dataset-viewer",
  "dataset-curator",
  "literature-search-arxiv",
  "literature-search-biorxiv",
  "literature-search-europepmc",
  "literature-search-openalex",
  "map-ncbi-taxonomy",
  "map-uberon",
  "openfda-database",
  "paper-finder",
  "paper-processing",
  "predictingthepast",
  "pubmed-database",
  "uv",
  "workflow-skill-creator",
]);

const ORPHAN_PATTERNS = [
  { label: "../.opencode/", test: (line) => line.includes("../.opencode/") },
  { label: "harness/", test: (line) => /(?:^|[^A-Za-z0-9_])harness\//.test(line) },
  { label: "Lumitome", test: (line) => line.includes("Lumitome") },
  { label: "external-tools", test: (line) => line.includes("external-tools") },
  { label: "done-gate.ts", test: (line) => line.includes("done-gate.ts") },
  { label: "mwg-consult.mjs", test: (line) => line.includes("mwg-consult.mjs") },
  { label: "field-journal/", test: (line) => line.includes("field-journal/") },
  { label: "LUMI_MCP", test: (line) => line.includes("LUMI_MCP") },
  { label: "swanwright_", test: (line) => line.includes("swanwright_") },
];

const KEBAB_CASE_RE = /^[a-z][a-z0-9-]*$/;

function stripOuterQuotes(raw) {
  const s = raw.trim();
  if (
    (s.startsWith('"') && s.endsWith('"') && s.length >= 2) ||
    (s.startsWith("'") && s.endsWith("'") && s.length >= 2)
  ) {
    return s.slice(1, -1);
  }
  return s;
}

/**
 * Parse YAML frontmatter block cleanly (handles CRLF, quoted strings, and | / > multiline blocks).
 */
export function parseFrontmatter(content) {
  const lines = content.split(/\r?\n/);
  if (lines.length === 0 || lines[0].trim() !== "---") {
    return { found: false, data: {}, keys: [], error: "Missing opening --- frontmatter delimiter" };
  }

  let endIdx = -1;
  for (let i = 1; i < lines.length; i += 1) {
    const trimmed = lines[i].trim();
    if (trimmed === "---" || trimmed === "...") {
      endIdx = i;
      break;
    }
  }
  if (endIdx === -1) {
    return { found: false, data: {}, keys: [], error: "Missing closing --- frontmatter delimiter" };
  }

  const fmLines = lines.slice(1, endIdx);
  const data = {};
  const keys = [];

  for (let i = 0; i < fmLines.length; i += 1) {
    const line = fmLines[i];
    if (!line.trim() || line.trim().startsWith("#")) {
      continue;
    }
    // Top-level key (no leading indentation)
    const match = line.match(/^([A-Za-z0-9_-]+)\s*:(.*)$/);
    if (!match) {
      continue;
    }
    const key = match[1];
    let rest = match[2].trim();
    keys.push(key);

    if (/^[|>][+-]?\d*$/.test(rest)) {
      const blockLines = [];
      let j = i + 1;
      while (j < fmLines.length) {
        const nextLine = fmLines[j];
        if (!nextLine.trim()) {
          blockLines.push("");
          j += 1;
          continue;
        }
        if (/^[ \t]+/.test(nextLine)) {
          blockLines.push(nextLine.trim());
          j += 1;
          continue;
        }
        break;
      }
      data[key] = blockLines.join("\n").trim();
      i = j - 1;
      continue;
    }

    if (rest === "" || rest.startsWith("#")) {
      // Nested mapping or list
      const nestedLines = [];
      let j = i + 1;
      while (j < fmLines.length) {
        const nextLine = fmLines[j];
        if (!nextLine.trim()) {
          j += 1;
          continue;
        }
        if (/^[ \t]+/.test(nextLine) || /^[ \t]*-\s/.test(nextLine)) {
          nestedLines.push(nextLine);
          j += 1;
          continue;
        }
        break;
      }
      data[key] = nestedLines.length > 0 ? nestedLines.join("\n") : "";
      i = j - 1;
      continue;
    }

    data[key] = stripOuterQuotes(rest);
  }

  return { found: true, data, keys, error: null };
}

function walkFiles(dirPath) {
  const results = [];
  if (!fs.existsSync(dirPath)) return results;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function stripMarkdownCode(content) {
  const lines = content.split(/\r?\n/);
  const out = [];
  let inFence = false;
  let fenceChar = "";
  let fenceLen = 0;

  for (const line of lines) {
    const trimmed = line.trimStart();
    if (!inFence) {
      const m = trimmed.match(/^(`{3,}|~{3,})/);
      if (m) {
        inFence = true;
        fenceChar = m[1][0];
        fenceLen = m[1].length;
        out.push("");
        continue;
      }
      // Strip inline code spans while preserving newlines for line accuracy
      out.push(line.replace(/`+[^`]*`+/g, ""));
    } else {
      const closeRe = new RegExp(`^${fenceChar}{${fenceLen},}\\s*$`);
      if (closeRe.test(trimmed)) {
        inFence = false;
        fenceChar = "";
        fenceLen = 0;
      }
      out.push("");
    }
  }
  return out.join("\n");
}

function extractRelativeLinks(content) {
  const cleaned = stripMarkdownCode(content);
  const links = [];
  const lines = cleaned.split(/\r?\n/);
  const linkRe = /!?\[[^\]]*\]\(([^)]+)\)/g;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    let match;
    linkRe.lastIndex = 0;
    while ((match = linkRe.exec(line)) !== null) {
      let rawTarget = match[1].trim();
      if (!rawTarget) continue;

      if (rawTarget.startsWith("<")) {
        const endAngle = rawTarget.indexOf(">");
        if (endAngle > 1) {
          rawTarget = rawTarget.slice(1, endAngle).trim();
        }
      } else {
        // Strip optional title after whitespace: (path/file.md "title")
        const titleMatch = rawTarget.match(/^(\S+)\s+["'(]/);
        if (titleMatch) {
          rawTarget = titleMatch[1];
        }
      }

      const lower = rawTarget.toLowerCase();
      if (
        lower.startsWith("http://") ||
        lower.startsWith("https://") ||
        lower.startsWith("mailto:") ||
        lower.startsWith("data:") ||
        lower.startsWith("tel:") ||
        rawTarget.startsWith("#") ||
        rawTarget.includes("<") ||
        rawTarget.includes(">") ||
        rawTarget.includes("${")
      ) {
        continue;
      }

      const withoutFragment = rawTarget.split("#")[0].split("?")[0];
      if (!withoutFragment) continue;

      links.push({ target: withoutFragment, raw: rawTarget, line: i + 1 });
    }
  }
  return links;
}

const SKILL_MD_MAX_LINES = 500;
const SKILL_MD_WARN_LINES = 250;
const SKILL_REPO_JUNK_NAMES = new Set([
  "Dockerfile",
  "docker-compose.yml",
  "flake.nix",
  "flake.lock",
  "Makefile",
  ".ai-engineering-loop",
]);

/**
 * Validate an AGIKIT repository root against all 9 structural & policy checks.
 */
export function validateRepo(rootDir) {
  const errors = [];
  const warnings = [];
  const absRoot = path.resolve(rootDir);
  const pluginsDir = path.join(absRoot, "plugins");

  if (!fs.existsSync(pluginsDir) || !fs.statSync(pluginsDir).isDirectory()) {
    return {
      ok: false,
      errors: [`Missing plugins directory at ${pluginsDir}`],
      warnings,
      stats: { plugins: 0, skills: 0, agentsMdTotalLines: 0 },
    };
  }

  const pluginDirs = fs
    .readdirSync(pluginsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  if (pluginDirs.length === 0) {
    errors.push("No plugin directories found inside plugins/");
  }

  const seenPlugins = new Set();
  const seenSkills = new Set();
  let totalSkills = 0;
  let agentsMdTotalLines = 0;

  for (const dirName of pluginDirs) {
    const pluginPath = path.join(pluginsDir, dirName);
    const relPlugin = `plugins/${dirName}`;

    // Rule 1: plugin.json whitelist & naming
    const manifestPath = path.join(pluginPath, "plugin.json");
    if (!fs.existsSync(manifestPath)) {
      errors.push(`[Rule 1] Missing ${relPlugin}/plugin.json`);
    } else {
      try {
        const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
        if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
          errors.push(`[Rule 1] ${relPlugin}/plugin.json must be a JSON object`);
        } else {
          for (const key of Object.keys(manifest)) {
            if (!PLUGIN_JSON_WHITELIST.has(key)) {
              errors.push(`[Rule 1] ${relPlugin}/plugin.json contains disallowed key "${key}"`);
            }
          }
          if (typeof manifest.name !== "string" || !KEBAB_CASE_RE.test(manifest.name)) {
            errors.push(`[Rule 1] ${relPlugin}/plugin.json "name" must be lowercase kebab-case`);
          } else if (manifest.name !== dirName) {
            errors.push(
              `[Rule 1] ${relPlugin}/plugin.json "name" ("${manifest.name}") must match directory "${dirName}"`
            );
          } else {
            if (seenPlugins.has(manifest.name)) {
              errors.push(`[Rule 4] Duplicate plugin name "${manifest.name}"`);
            }
            seenPlugins.add(manifest.name);
            if (MARKETPLACE_PLUGINS.has(manifest.name)) {
              errors.push(`[Rule 4] Plugin name "${manifest.name}" collides with Marketplace plugin`);
            }
          }

          if (manifest.suggestedPrompts !== undefined) {
            if (!Array.isArray(manifest.suggestedPrompts)) {
              errors.push(`[Rule 1] ${relPlugin}/plugin.json "suggestedPrompts" must be an array`);
            } else if (manifest.suggestedPrompts.length > 3) {
              errors.push(
                `[Rule 1] ${relPlugin}/plugin.json "suggestedPrompts" exceeds max 3 (${manifest.suggestedPrompts.length})`
              );
            } else {
              for (let idx = 0; idx < manifest.suggestedPrompts.length; idx += 1) {
                const p = manifest.suggestedPrompts[idx];
                if (typeof p !== "string" || p.trim().length === 0) {
                  errors.push(
                    `[Rule 1] ${relPlugin}/plugin.json suggestedPrompts[${idx}] must be a non-empty string`
                  );
                }
              }
            }
          }
        }
      } catch (err) {
        errors.push(`[Rule 1] Invalid JSON in ${relPlugin}/plugin.json: ${err.message}`);
      }
    }

    // Rule 2: rules/AGENTS.md constraints
    const agentsMdPath = path.join(pluginPath, "rules", "AGENTS.md");
    if (fs.existsSync(agentsMdPath)) {
      const content = fs.readFileSync(agentsMdPath, "utf8");
      const lines = content.split(/\r?\n/);
      if (lines.length > 0 && lines[0].trim() === "---") {
        errors.push(`[Rule 2] ${relPlugin}/rules/AGENTS.md must not contain YAML frontmatter (---)`);
      }
      if (lines.length >= 30) {
        errors.push(
          `[Rule 2] ${relPlugin}/rules/AGENTS.md has ${lines.length} lines (must be < 30)`
        );
      }
      agentsMdTotalLines += lines.length;
    }

    // Rule 3 & 4 & 8: skills/*
    const skillsDir = path.join(pluginPath, "skills");
    if (fs.existsSync(skillsDir) && fs.statSync(skillsDir).isDirectory()) {
      const subdirs = fs
        .readdirSync(skillsDir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
        .sort();

      let pluginSkillCount = 0;
      for (const skillDirName of subdirs) {
        const skillPath = path.join(skillsDir, skillDirName);
        const skillMdPath = path.join(skillPath, "SKILL.md");

        // Allow shared "references/" folder only if it has no SKILL.md
        if (skillDirName === "references" && !fs.existsSync(skillMdPath)) {
          continue;
        }

        pluginSkillCount += 1;
        totalSkills += 1;

        if (!fs.existsSync(skillMdPath)) {
          errors.push(`[Rule 3] Missing ${relPlugin}/skills/${skillDirName}/SKILL.md`);
          continue;
        }

        const skillContent = fs.readFileSync(skillMdPath, "utf8");
        const skillLineCount = skillContent.split(/\r?\n/).length;
        if (skillLineCount > SKILL_MD_MAX_LINES) {
          errors.push(
            `[Rule 9] ${relPlugin}/skills/${skillDirName}/SKILL.md has ${skillLineCount} lines (max allowed: ${SKILL_MD_MAX_LINES})`
          );
        } else if (skillLineCount > SKILL_MD_WARN_LINES) {
          warnings.push(
            `[Rule 9] ${relPlugin}/skills/${skillDirName}/SKILL.md has ${skillLineCount} lines (recommended <= ${SKILL_MD_WARN_LINES})`
          );
        }

        for (const junkName of SKILL_REPO_JUNK_NAMES) {
          if (fs.existsSync(path.join(skillPath, junkName))) {
            errors.push(
              `[Rule 9] ${relPlugin}/skills/${skillDirName} contains raw repo junk "${junkName}"`
            );
          }
        }

        const fm = parseFrontmatter(skillContent);
        if (!fm.found) {
          errors.push(`[Rule 3] ${relPlugin}/skills/${skillDirName}/SKILL.md: ${fm.error}`);
          continue;
        }

        for (const key of fm.keys) {
          if (!SKILL_FRONTMATTER_WHITELIST.has(key)) {
            errors.push(
              `[Rule 3] ${relPlugin}/skills/${skillDirName}/SKILL.md has disallowed frontmatter key "${key}"`
            );
          }
        }

        const skillName = fm.data.name;
        const skillDesc = fm.data.description;
        if (!skillName || typeof skillName !== "string" || !skillName.trim()) {
          errors.push(`[Rule 3] ${relPlugin}/skills/${skillDirName}/SKILL.md missing non-empty "name"`);
        } else {
          if (seenSkills.has(skillName)) {
            errors.push(`[Rule 4] Duplicate skill name "${skillName}" in ${relPlugin}/skills/${skillDirName}`);
          }
          seenSkills.add(skillName);
          if (MARKETPLACE_SKILLS.has(skillName)) {
            errors.push(`[Rule 4] Skill "${skillName}" collides with Marketplace skill`);
          }
        }

        if (!skillDesc || typeof skillDesc !== "string" || !skillDesc.trim()) {
          errors.push(
            `[Rule 3] ${relPlugin}/skills/${skillDirName}/SKILL.md missing non-empty "description"`
          );
        }
      }

      if (pluginSkillCount > 7) {
        errors.push(`[Rule 8] ${relPlugin} has ${pluginSkillCount} skills (max allowed: 7)`);
      }
    }

    // Rule 3: agents/*.md
    const agentsDir = path.join(pluginPath, "agents");
    if (fs.existsSync(agentsDir) && fs.statSync(agentsDir).isDirectory()) {
      const agentFiles = fs
        .readdirSync(agentsDir, { withFileTypes: true })
        .filter((d) => d.isFile() && d.name.endsWith(".md"))
        .map((d) => d.name)
        .sort();

      for (const agentFile of agentFiles) {
        const expectedName = agentFile.slice(0, -3);
        const agentPath = path.join(agentsDir, agentFile);
        const fm = parseFrontmatter(fs.readFileSync(agentPath, "utf8"));
        if (!fm.found) {
          errors.push(`[Rule 3] ${relPlugin}/agents/${agentFile}: ${fm.error}`);
          continue;
        }
        for (const key of fm.keys) {
          if (OPENCODE_AGENT_FORBIDDEN.has(key)) {
            errors.push(
              `[Rule 3] ${relPlugin}/agents/${agentFile} uses forbidden OpenCode key "${key}"`
            );
          } else if (!AGENT_FRONTMATTER_WHITELIST.has(key)) {
            errors.push(
              `[Rule 3] ${relPlugin}/agents/${agentFile} uses disallowed frontmatter key "${key}"`
            );
          }
        }
        if (fm.data.name !== expectedName) {
          errors.push(
            `[Rule 3] ${relPlugin}/agents/${agentFile} "name" ("${fm.data.name}") must equal "${expectedName}"`
          );
        }
        if (!fm.data.description || !fm.data.description.trim()) {
          errors.push(`[Rule 3] ${relPlugin}/agents/${agentFile} missing non-empty "description"`);
        }
      }
    }

    // Rule 7: mcp_config*.json
    const rootEntries = fs.readdirSync(pluginPath, { withFileTypes: true });
    for (const entry of rootEntries) {
      if (entry.isFile() && /^mcp_config.*\.json$/.test(entry.name)) {
        const mcpPath = path.join(pluginPath, entry.name);
        try {
          const parsed = JSON.parse(fs.readFileSync(mcpPath, "utf8"));
          if (!parsed || typeof parsed.mcpServers !== "object" || Array.isArray(parsed.mcpServers)) {
            errors.push(`[Rule 7] ${relPlugin}/${entry.name} must contain an "mcpServers" object`);
          } else {
            for (const serverName of Object.keys(parsed.mcpServers)) {
              if (!serverName.startsWith("agikit-")) {
                errors.push(
                  `[Rule 7] ${relPlugin}/${entry.name} server "${serverName}" must start with "agikit-"`
                );
              }
            }
          }
        } catch (err) {
          errors.push(`[Rule 7] Invalid JSON in ${relPlugin}/${entry.name}: ${err.message}`);
        }
      }
    }
  }

  // Rule 2 cumulative check
  if (agentsMdTotalLines >= 60) {
    errors.push(
      `[Rule 2] Cumulative AGENTS.md lines across plugins is ${agentsMdTotalLines} (must be < 60)`
    );
  }

  // Rule 5 & Rule 6 across all files under plugins/
  const allPluginFiles = walkFiles(pluginsDir);
  for (const filePath of allPluginFiles) {
    const ext = path.extname(filePath).toLowerCase();
    const relPath = path.relative(absRoot, filePath).replaceAll("\\", "/");

    if (ext === ".md" || ext === ".mjs" || ext === ".js") {
      const content = fs.readFileSync(filePath, "utf8");
      const lines = content.split(/\r?\n/);

      // Rule 5: zero orphan references
      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        for (const token of ORPHAN_PATTERNS) {
          if (token.test(line)) {
            errors.push(`[Rule 5] ${relPath}:${i + 1} contains forbidden reference "${token.label}"`);
          }
        }
      }

      // Rule 6: relative markdown links
      if (ext === ".md") {
        const links = extractRelativeLinks(content);
        const dirOfFile = path.dirname(filePath);
        for (const link of links) {
          let decoded = link.target;
          try {
            decoded = decodeURIComponent(link.target);
          } catch {
            // keep literal if malformed percent-encoding
          }
          const resolved = path.resolve(dirOfFile, decoded);
          if (!fs.existsSync(resolved)) {
            errors.push(
              `[Rule 6] ${relPath}:${link.line} broken relative link "${link.target}" (resolved: ${path.relative(absRoot, resolved).replaceAll("\\", "/")})`
            );
          }
        }
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    stats: {
      plugins: pluginDirs.length,
      skills: totalSkills,
      agentsMdTotalLines,
    },
  };
}

function main() {
  const args = process.argv.slice(2);
  let rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--root" && args[i + 1]) {
      rootDir = path.resolve(args[i + 1]);
      i += 1;
    }
  }

  const result = validateRepo(rootDir);
  if (result.warnings.length > 0) {
    for (const w of result.warnings) {
      console.warn(`WARN ${w}`);
    }
  }
  if (result.ok) {
    console.log(
      `PASS validate.mjs: ${result.stats.plugins} plugins, ${result.stats.skills} skills, AGENTS.md total lines=${result.stats.agentsMdTotalLines}`
    );
    process.exit(0);
  } else {
    console.error(`FAIL validate.mjs (${result.errors.length} errors):`);
    for (const err of result.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
