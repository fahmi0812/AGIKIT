import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { validateRepo } from "./validate.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function createTempFixtureRoot(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function writeFixtureFile(root, relPath, content) {
  const full = path.join(root, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
}

function createMinimalValidRepo(root, { pluginName = "agikit-sample", skillName = "sample-skill" } = {}) {
  writeFixtureFile(
    root,
    `plugins/${pluginName}/plugin.json`,
    JSON.stringify(
      {
        name: pluginName,
        displayName: "AGIKIT Sample",
        version: "0.1.0",
        description: "Sample plugin",
        author: { name: "fahmi0812" },
        suggestedPrompts: ["Run sample task"],
      },
      null,
      2
    )
  );
  writeFixtureFile(
    root,
    `plugins/${pluginName}/skills/${skillName}/SKILL.md`,
    `---\r\nname: ${skillName}\r\ndescription: >-\r\n  Valid multiline description\r\nlicense: MIT\r\n---\r\n\r\n# Sample\r\n\r\nSee [ref](./references/doc.md) and ignore code:\r\n\`\`\`markdown\r\n[broken-ignored](./does-not-exist.md)\r\n\`\`\`\r\n`
  );
  writeFixtureFile(
    root,
    `plugins/${pluginName}/skills/${skillName}/references/doc.md`,
    "# Reference\n\nValid target.\n"
  );
  writeFixtureFile(
    root,
    `plugins/${pluginName}/rules/AGENTS.md`,
    "# Sample Rules\n\n- Keep files concise.\n"
  );
}

async function runValidatorSuite() {
  const checks = [];
  const runCase = (name, fn) => {
    const tmp = createTempFixtureRoot("agikit-val-");
    try {
      fn(tmp);
      checks.push(name);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  };

  runCase("valid minimal fixture passes (CRLF + multiline YAML + fenced code ignored)", (tmp) => {
    createMinimalValidRepo(tmp);
    const res = validateRepo(tmp);
    assert.equal(res.ok, true, `Expected pass, got errors: ${res.errors.join("; ")}`);
    assert.equal(res.stats.plugins, 1);
    assert.equal(res.stats.skills, 1);
  });

  runCase("rejects illegal plugin.json key and >3 suggestedPrompts", (tmp) => {
    createMinimalValidRepo(tmp);
    writeFixtureFile(
      tmp,
      "plugins/agikit-sample/plugin.json",
      JSON.stringify({
        name: "agikit-sample",
        unknownField: true,
        suggestedPrompts: ["a", "b", "c", "d"],
      })
    );
    const res = validateRepo(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('disallowed key "unknownField"')));
    assert.ok(res.errors.some((e) => e.includes("exceeds max 3")));
  });

  runCase("rejects AGENTS.md with frontmatter or >= 30 lines", (tmp) => {
    createMinimalValidRepo(tmp);
    writeFixtureFile(tmp, "plugins/agikit-sample/rules/AGENTS.md", "---\nname: bad\n---\n# Bad\n");
    let res = validateRepo(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes("must not contain YAML frontmatter")));

    const longLines = Array.from({ length: 30 }, (_, i) => `- Rule ${i + 1}`).join("\n");
    writeFixtureFile(tmp, "plugins/agikit-sample/rules/AGENTS.md", longLines);
    res = validateRepo(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes("must be < 30")));
  });

  runCase("rejects OpenCode frontmatter keys on agents/*.md", (tmp) => {
    createMinimalValidRepo(tmp);
    writeFixtureFile(
      tmp,
      "plugins/agikit-sample/agents/sample-agent.md",
      "---\nname: sample-agent\ndescription: Agent test\nmode: subagent\npermissions:\n  edit: deny\n---\nBody\n"
    );
    const res = validateRepo(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('forbidden OpenCode key "mode"')));
    assert.ok(res.errors.some((e) => e.includes('forbidden OpenCode key "permissions"')));
  });

  runCase("rejects Marketplace plugin and skill name collisions", (tmp) => {
    createMinimalValidRepo(tmp, { pluginName: "superpowers", skillName: "brainstorming" });
    const res = validateRepo(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('Plugin name "superpowers" collides')));
    assert.ok(res.errors.some((e) => e.includes('Skill "brainstorming" collides')));
  });

  runCase("rejects orphan Lumitome / harness/ references in .md and .mjs", (tmp) => {
    createMinimalValidRepo(tmp);
    writeFixtureFile(
      tmp,
      "plugins/agikit-sample/skills/sample-skill/references/doc.md",
      "# Doc\nUses Lumitome internals.\n"
    );
    writeFixtureFile(
      tmp,
      "plugins/agikit-sample/skills/sample-skill/scripts/run.mjs",
      'const p = "harness/design-loop.mjs";\n'
    );
    writeFixtureFile(
      tmp,
      "plugins/agikit-sample/skills/sample-skill/scripts/ok.mjs",
      'const ok = "_harness/index.html";\n'
    );
    const res = validateRepo(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('forbidden reference "Lumitome"')));
    assert.ok(res.errors.some((e) => e.includes('forbidden reference "harness/"') && e.includes("run.mjs")));
    assert.ok(!res.errors.some((e) => e.includes("ok.mjs")));
  });

  runCase("rejects broken relative markdown link", (tmp) => {
    createMinimalValidRepo(tmp);
    writeFixtureFile(
      tmp,
      "plugins/agikit-sample/skills/sample-skill/SKILL.md",
      "---\nname: sample-skill\ndescription: desc\n---\n\nSee [missing](./references/missing.md)\n"
    );
    const res = validateRepo(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('broken relative link "./references/missing.md"')));
  });

  runCase("rejects MCP server without agikit- prefix and >7 skills per plugin", (tmp) => {
    createMinimalValidRepo(tmp);
    writeFixtureFile(
      tmp,
      "plugins/agikit-sample/mcp_config.example.json",
      JSON.stringify({ mcpServers: { blender: { command: "uvx" } } })
    );
    for (let i = 2; i <= 8; i += 1) {
      writeFixtureFile(
        tmp,
        `plugins/agikit-sample/skills/extra-${i}/SKILL.md`,
        `---\nname: extra-${i}\ndescription: desc ${i}\n---\n`
      );
    }
    const res = validateRepo(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes('must start with "agikit-"')));
    assert.ok(res.errors.some((e) => e.includes("has 8 skills (max allowed: 7)")));
  });

  runCase("rejects >500-line SKILL.md and raw repo junk in skill folder (Rule 9)", (tmp) => {
    createMinimalValidRepo(tmp);
    const hugeBody = Array.from({ length: 505 }, (_, i) => `Line ${i + 1}`).join("\n");
    writeFixtureFile(
      tmp,
      "plugins/agikit-sample/skills/sample-skill/SKILL.md",
      `---\nname: sample-skill\ndescription: desc\n---\n\n${hugeBody}\n`
    );
    writeFixtureFile(tmp, "plugins/agikit-sample/skills/sample-skill/Dockerfile", "FROM node:22\n");
    const res = validateRepo(tmp);
    assert.equal(res.ok, false);
    assert.ok(res.errors.some((e) => e.includes("[Rule 9]") && e.includes("max allowed: 500")));
    assert.ok(res.errors.some((e) => e.includes("[Rule 9]") && e.includes('raw repo junk "Dockerfile"')));
  });

  console.log(`PASS suite=validator (${checks.length} tests)`);
}

async function runLoopdesignSuite() {
  const loopScriptsDir = path.join(
    REPO_ROOT,
    "plugins",
    "agikit-loopdesign",
    "skills",
    "loopdesign",
    "scripts"
  );
  const { evaluateDesign } = await import(pathToFileURL(path.join(loopScriptsDir, "design-gate.mjs")).href);
  const { parseDesignFile } = await import(pathToFileURL(path.join(loopScriptsDir, "design-measure.mjs")).href);
  const { stepDesignLoop, CRITIC_AGENT } = await import(
    pathToFileURL(path.join(loopScriptsDir, "design-loop.mjs")).href
  );
  const { Browser } = await import(pathToFileURL(path.join(loopScriptsDir, "lib", "cdp.mjs")).href);

  let passed = 0;
  const tmp = createTempFixtureRoot("agikit-loop-");
  try {
    // 1. parseDesignFile() + evaluateDesign()
    const designPath = path.join(tmp, "DESIGN.md");
    fs.writeFileSync(
      designPath,
      [
        "# DESIGN.md — Sample App",
        "Arah: Lembar editorial tenang",
        "Karakter: presisi, lega, hangat",
        "Dunia: kertas catatan dan tinta biru",
        "Momen: kartu data utama",
        "Rasa: lega dan tepercaya",
        "Palet: white-link-blue — Sheet and biro",
        "- Dominan 60% — #FFFFFF — ground utama",
        "- Sekunder 30% — #F4F4F4 — surface kartu",
        "- Aksen 10% — #1A4BE0 — aksi primer",
        "Ruang: hero lega; badge dekoratif dikurangi",
        "Token:",
        "- #FFFFFF — ground",
        "- #F4F4F4 — surface",
        "- #111111 — ink",
        "- #1A4BE0 — accent",
        "Netral:",
        "- --text-muted: tint #111111 60%",
        "Tipografi: Satoshi (display), General Sans (body)",
        "Signature: batas kiri biru tipis",
      ].join("\n"),
      "utf8"
    );

    const parsed = parseDesignFile(designPath);
    assert.equal(parsed.direction, "Lembar editorial tenang");
    assert.equal(parsed.palette, "white-link-blue");
    assert.equal(parsed.paletteRoles.accent, "#1A4BE0");
    assert.ok(parsed.tokens.includes("#FFFFFF"));
    assert.deepEqual(parsed.fonts, ["satoshi", "general sans"]);

    const evalRes = evaluateDesign({
      tokens: parsed.tokens,
      declaredFonts: parsed.fonts,
      paletteRoles: parsed.paletteRoles,
      accent: parsed.accent,
      usedColors: [{ rgb: [255, 255, 255], alpha: 1, where: "body", area: 1000 }],
      contrast: [{ fg: [17, 17, 17], bg: [255, 255, 255], size: 16, weight: 400, where: "p" }],
      tapTargets: [{ width: 48, height: 48, label: "CTA" }],
      viewports: [{ width: 1440, scrollWidth: 1440, innerWidth: 1440 }],
    });
    assert.equal(evalRes.pass, true, `Expected evaluateDesign pass, got: ${JSON.stringify(evalRes.findings)}`);
    passed += 1;

    // 2. stepDesignLoop() transitions: DONE without done-gate.ts, CRITIC agent name, and outDir forwarding
    const wsPass = path.join(tmp, "ws-pass");
    let capturedOpts = null;
    const doneRes = await stepDesignLoop(
      { target: "http://127.0.0.1:4173", workspace: wsPass, design: parsed },
      {
        measureFn: async (_target, opts) => {
          capturedOpts = opts;
          return { pass: true, findings: [], screenshots: [] };
        },
        domFn: async () => ({ summary: true }),
      }
    );
    assert.equal(doneRes.state, "DONE");
    assert.equal(doneRes.criticAgent, "agikit-design-critic");
    assert.equal(CRITIC_AGENT, "agikit-design-critic");
    assert.equal(capturedOpts.outDir, path.resolve(wsPass, ".tmp", "loopdesign"));
    passed += 1;

    // 3. stepDesignLoop() CRITIC & HALT (maxIterations = 8 & checkStuck)
    const wsFail = path.join(tmp, "ws-fail");
    const mockFailMeasure = async () => ({
      pass: false,
      findings: [{ check: "contrast", severity: "fail", detail: "low contrast" }],
      screenshots: [],
    });
    const criticRes = await stepDesignLoop(
      { target: "http://127.0.0.1:4173", workspace: wsFail, iteration: 1, design: parsed },
      { measureFn: mockFailMeasure, domFn: async () => ({}) }
    );
    assert.equal(criticRes.state, "CRITIC");
    assert.equal(criticRes.criticAgent, "agikit-design-critic");
    assert.ok(criticRes.criticPacket && criticRes.criticPacket.direction);

    const haltNRes = await stepDesignLoop(
      { target: "http://127.0.0.1:4173", workspace: path.join(tmp, "ws-n8"), iteration: 8 },
      { measureFn: mockFailMeasure, domFn: async () => ({}) }
    );
    assert.equal(haltNRes.state, "HALT");
    assert.equal(haltNRes.reason, "n-habis");

    const wsStuck = path.join(tmp, "ws-stuck");
    for (let iter = 1; iter <= 3; iter += 1) {
      const r = await stepDesignLoop(
        { target: "http://127.0.0.1:4173", workspace: wsStuck, iteration: iter },
        { measureFn: mockFailMeasure, domFn: async () => ({}) }
      );
      if (iter < 3) assert.equal(r.state, "CRITIC");
      else {
        assert.equal(r.state, "HALT");
        assert.equal(r.reason, "mentok");
      }
    }
    passed += 1;

    // 4. CLI invalid args -> exit 1, and cdp.mjs missing-Chrome error text
    const cliProc = spawnSync(
      process.execPath,
      [path.join(loopScriptsDir, "design-loop.mjs"), "--unknown-flag"],
      { encoding: "utf8", env: process.env }
    );
    assert.equal(cliProc.status, 1, `Expected exit 1, got ${cliProc.status}: ${cliProc.stderr}`);

    await assert.rejects(
      () => Browser.launch({ findChromeFn: () => null }),
      (err) => err.message.includes("CHROME_PATH") && err.message.includes("PUPPETEER_EXECUTABLE_PATH")
    );
    passed += 1;

    console.log(`PASS suite=loopdesign (${passed} test groups)`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

async function runInstallerSuite() {
  const installScript = path.join(REPO_ROOT, "scripts", "install.mjs");
  const runCli = (args, cwd = REPO_ROOT) =>
    spawnSync(process.execPath, [installScript, ...args], {
      cwd,
      encoding: "utf8",
      env: process.env,
    });

  let passed = 0;
  const tmp = createTempFixtureRoot("agikit-inst-");
  try {
    // 1. --dry-run creates no files
    const dryTarget = path.join(tmp, "dry-target");
    let proc = runCli(["--target-dir", dryTarget, "--packs", "all", "--dry-run"]);
    assert.equal(proc.status, 0, proc.stderr);
    assert.equal(fs.existsSync(dryTarget), false);
    passed += 1;

    // 2. --packs all installs all 5 plugins and leaves dummy config.json + non-agikit dir untouched
    const targetAll = path.join(tmp, "global-sim");
    fs.mkdirSync(path.join(targetAll, "superpowers"), { recursive: true });
    fs.writeFileSync(path.join(targetAll, "superpowers", "plugin.json"), '{"name":"superpowers"}', "utf8");
    const configPath = path.join(targetAll, "config.json");
    const originalConfigBytes = '{"installedPlugins":["superpowers"]}\n';
    fs.writeFileSync(configPath, originalConfigBytes, "utf8");

    proc = runCli(["--target-dir", targetAll, "--packs", "all"]);
    assert.equal(proc.status, 0, proc.stderr);
    for (const p of [
      "agikit-loopdesign",
      "agikit-fullstack",
      "agikit-motion-video",
      "agikit-3d-blender",
      "agikit-kuliah",
      "agikit-codebase",
      "agikit-stitch",
    ]) {
      assert.ok(fs.existsSync(path.join(targetAll, p, "plugin.json")), `Missing ${p}`);
    }
    assert.equal(fs.readFileSync(configPath, "utf8"), originalConfigBytes);
    assert.ok(fs.existsSync(path.join(targetAll, "superpowers", "plugin.json")));
    passed += 1;

    // 3. --packs loopdesign,kuliah filtered install & --scope workspace
    const targetFiltered = path.join(tmp, "filtered");
    proc = runCli(["--target-dir", targetFiltered, "--packs", "loopdesign,kuliah"]);
    assert.equal(proc.status, 0, proc.stderr);
    assert.ok(fs.existsSync(path.join(targetFiltered, "agikit-loopdesign", "plugin.json")));
    assert.ok(fs.existsSync(path.join(targetFiltered, "agikit-kuliah", "plugin.json")));
    assert.equal(fs.existsSync(path.join(targetFiltered, "agikit-fullstack")), false);

    const wsRoot = path.join(tmp, "workspace-sim");
    fs.mkdirSync(wsRoot, { recursive: true });
    proc = runCli(["--scope", "workspace", "--packs", "kuliah"], wsRoot);
    assert.equal(proc.status, 0, proc.stderr);
    assert.ok(fs.existsSync(path.join(wsRoot, ".agents", "plugins", "agikit-kuliah", "plugin.json")));
    passed += 1;

    // 4. Rejects invalid --scope, invalid --packs, and path traversal
    for (const badArgs of [
      ["--scope", "invalid"],
      ["--packs", "unknown-pack"],
      ["--target-dir", targetFiltered, "--packs", "../evil"],
    ]) {
      proc = runCli(badArgs);
      assert.equal(proc.status, 1, `Expected exit 1 for ${badArgs.join(" ")}`);
    }
    passed += 1;

    // 5. Selective & full --uninstall preserves non-agikit dirs and config.json
    proc = runCli(["--target-dir", targetAll, "--uninstall", "--packs", "kuliah"]);
    assert.equal(proc.status, 0, proc.stderr);
    assert.equal(fs.existsSync(path.join(targetAll, "agikit-kuliah")), false);
    assert.ok(fs.existsSync(path.join(targetAll, "agikit-loopdesign")));

    proc = runCli(["--target-dir", targetAll, "--uninstall"]);
    assert.equal(proc.status, 0, proc.stderr);
    for (const p of [
      "agikit-loopdesign",
      "agikit-fullstack",
      "agikit-motion-video",
      "agikit-3d-blender",
      "agikit-codebase",
      "agikit-stitch",
    ]) {
      assert.equal(fs.existsSync(path.join(targetAll, p)), false);
    }
    assert.ok(fs.existsSync(path.join(targetAll, "superpowers", "plugin.json")));
    assert.equal(fs.readFileSync(configPath, "utf8"), originalConfigBytes);
    passed += 1;

    console.log(`PASS suite=installer (${passed} test groups)`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

async function main() {
  const args = process.argv.slice(2);
  let suite = "all";
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--suite") {
      if (!args[i + 1]) {
        console.error("Missing value for --suite");
        process.exit(1);
      }
      suite = args[i + 1];
      i += 1;
    }
  }

  const validSuites = new Set(["validator", "loopdesign", "installer", "all"]);
  if (!validSuites.has(suite)) {
    console.error(`Unknown --suite value "${suite}". Expected validator|loopdesign|installer|all.`);
    process.exit(1);
  }

  if (suite === "validator" || suite === "all") {
    await runValidatorSuite();
  }
  if (suite === "loopdesign" || suite === "all") {
    await runLoopdesignSuite();
  }
  if (suite === "installer" || suite === "all") {
    await runInstallerSuite();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
