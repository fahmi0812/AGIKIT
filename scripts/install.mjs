import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_PLUGINS_DIR = path.join(REPO_ROOT, "plugins");

const PACK_MAP = new Map([
  ["loopdesign", "agikit-loopdesign"],
  ["agikit-loopdesign", "agikit-loopdesign"],
  ["fullstack", "agikit-fullstack"],
  ["agikit-fullstack", "agikit-fullstack"],
  ["motion-video", "agikit-motion-video"],
  ["agikit-motion-video", "agikit-motion-video"],
  ["3d-blender", "agikit-3d-blender"],
  ["agikit-3d-blender", "agikit-3d-blender"],
  ["kuliah", "agikit-kuliah"],
  ["agikit-kuliah", "agikit-kuliah"],
  ["codebase", "agikit-codebase"],
  ["agikit-codebase", "agikit-codebase"],
  ["stitch", "agikit-stitch"],
  ["agikit-stitch", "agikit-stitch"],
]);

const ALL_PACKS = [
  "agikit-loopdesign",
  "agikit-fullstack",
  "agikit-motion-video",
  "agikit-3d-blender",
  "agikit-kuliah",
  "agikit-codebase",
  "agikit-stitch",
];

const MARKETPLACE_PLUGINS = [
  { id: "egm", name: "EGM (Elephant-Goldfish Model)", catalogId: "antigravity-plugins-official/plugin/egm" },
  { id: "superpowers", name: "Superpowers", catalogId: "antigravity-plugins-partners/plugin/superpowers" },
  { id: "modern-web-guidance-plugin", name: "Modern Web Guidance", catalogId: "antigravity-plugins-official/plugin/modern-web-guidance-plugin" },
  { id: "chrome-devtools-plugin", name: "Chrome DevTools", catalogId: "antigravity-plugins-official/plugin/chrome-devtools-plugin" },
  { id: "scientific-literature", name: "Scientific Literature", catalogId: "antigravity-plugins-official/plugin/scientific-literature" },
];

export function parseInstallArgs(argv = []) {
  const opts = {
    targetDir: null,
    scope: "global",
    packsArg: "all",
    packsExplicit: false,
    dryRun: false,
    uninstall: false,
  };

  const nextVal = (i, flag) => {
    const val = argv[i + 1];
    if (val === undefined || String(val).startsWith("--")) {
      throw new Error(`Missing value for ${flag}`);
    }
    return val;
  };

  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--target-dir") {
      opts.targetDir = nextVal(i, a);
      i += 1;
    } else if (a === "--scope") {
      opts.scope = nextVal(i, a);
      i += 1;
    } else if (a === "--packs") {
      opts.packsArg = nextVal(i, a);
      opts.packsExplicit = true;
      i += 1;
    } else if (a === "--dry-run") {
      opts.dryRun = true;
    } else if (a === "--uninstall") {
      opts.uninstall = true;
    } else if (a === "--help" || a === "-h") {
      opts.help = true;
    } else {
      throw new Error(`Unknown flag: ${a}`);
    }
  }

  if (opts.scope !== "global" && opts.scope !== "workspace") {
    throw new Error(`Invalid --scope "${opts.scope}". Expected "global" or "workspace".`);
  }

  if (opts.packsArg === "all") {
    opts.packs = [...ALL_PACKS];
  } else {
    const tokens = opts.packsArg
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (tokens.length === 0) {
      throw new Error("Empty --packs selection.");
    }
    const resolved = [];
    for (const tok of tokens) {
      if (tok.includes("..") || tok.includes("/") || tok.includes("\\")) {
        throw new Error(`Unsafe pack name (path traversal rejected): "${tok}"`);
      }
      const mapped = PACK_MAP.get(tok);
      if (!mapped) {
        throw new Error(`Unknown pack "${tok}". Valid packs: ${ALL_PACKS.join(", ")}`);
      }
      if (!resolved.includes(mapped)) resolved.push(mapped);
    }
    opts.packs = resolved;
  }

  return opts;
}

function assertInsideRoot(targetRoot, candidatePath) {
  const resolvedRoot = path.resolve(targetRoot);
  const resolvedCand = path.resolve(candidatePath);
  const rel = path.relative(resolvedRoot, resolvedCand);
  if (!rel || rel === "." || rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new Error(`Path traversal rejected: ${resolvedCand} is outside ${resolvedRoot}`);
  }
  return resolvedCand;
}

function resolveTargetRoot(opts, cwd = process.cwd()) {
  if (opts.targetDir) {
    return path.resolve(cwd, opts.targetDir);
  }
  if (opts.scope === "workspace") {
    return path.resolve(cwd, ".agents", "plugins");
  }
  return path.join(os.homedir(), ".gemini", "config", "plugins");
}

function scanMarketplacePlugins() {
  const globalDir = path.join(os.homedir(), ".gemini", "config", "plugins");
  return MARKETPLACE_PLUGINS.map((m) => ({
    ...m,
    installed: fs.existsSync(path.join(globalDir, m.id)),
  }));
}

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(s, d);
    } else if (entry.isFile()) {
      fs.copyFileSync(s, d);
    }
  }
}

const SLEEP_ARRAY = new Int32Array(new SharedArrayBuffer(4));
function sleepSync(ms) {
  Atomics.wait(SLEEP_ARRAY, 0, 0, ms);
}

function rmSafe(targetPath) {
  fs.rmSync(targetPath, { recursive: true, force: true, maxRetries: 15, retryDelay: 150 });
}

function moveDirSafe(src, dest) {
  const transientCodes = new Set(["EPERM", "EBUSY", "EACCES", "ENOTEMPTY"]);
  for (let attempt = 0; attempt < 10; attempt += 1) {
    try {
      fs.renameSync(src, dest);
      return;
    } catch (err) {
      if (!transientCodes.has(err?.code) || attempt === 9) {
        if (transientCodes.has(err?.code)) {
          copyDirRecursive(src, dest);
          try {
            rmSafe(src);
          } catch {
            // best effort cleanup of locked staging dir
          }
          return;
        }
        throw err;
      }
      sleepSync(150);
    }
  }
}

export function runInstaller(opts, { cwd = process.cwd(), logger = console } = {}) {
  const targetRoot = resolveTargetRoot(opts, cwd);

  // Validate pack names against targetRoot before touching disk
  for (const pack of opts.packs) {
    if (!pack.startsWith("agikit-")) {
      throw new Error(`Refusing non-agikit pack directory "${pack}"`);
    }
    assertInsideRoot(targetRoot, path.join(targetRoot, pack));
  }

  if (opts.uninstall) {
    let toRemove = [];
    if (opts.packsExplicit && opts.packsArg !== "all") {
      toRemove = opts.packs.filter((p) => fs.existsSync(path.join(targetRoot, p)));
    } else if (fs.existsSync(targetRoot)) {
      toRemove = fs
        .readdirSync(targetRoot, { withFileTypes: true })
        .filter((d) => d.isDirectory() && d.name.startsWith("agikit-"))
        .map((d) => d.name)
        .sort();
    }

    if (opts.dryRun) {
      logger.log(`[dry-run] Would uninstall from ${targetRoot}: ${toRemove.length ? toRemove.join(", ") : "(none)"}`);
      return { action: "uninstall", dryRun: true, targetRoot, packs: toRemove };
    }

    for (const pack of toRemove) {
      const dest = assertInsideRoot(targetRoot, path.join(targetRoot, pack));
      rmSafe(dest);
    }
    logger.log(`Uninstalled ${toRemove.length} pack(s) from ${targetRoot}: ${toRemove.join(", ") || "(none)"}`);
    return { action: "uninstall", dryRun: false, targetRoot, packs: toRemove };
  }

  // Install
  for (const pack of opts.packs) {
    const src = path.join(SOURCE_PLUGINS_DIR, pack);
    if (!fs.existsSync(src)) {
      throw new Error(`Source plugin directory missing: ${src}`);
    }
  }

  const marketplaceStatus = scanMarketplacePlugins();

  if (opts.dryRun) {
    logger.log(`[dry-run] Target directory: ${targetRoot}`);
    logger.log(`[dry-run] Packs to install (${opts.packs.length}): ${opts.packs.join(", ")}`);
    logger.log("[dry-run] Marketplace plugins check (read-only):");
    for (const m of marketplaceStatus) {
      logger.log(`  - ${m.id}: ${m.installed ? "INSTALLED" : `MISSING (recommended: ${m.catalogId})`}`);
    }
    return { action: "install", dryRun: true, targetRoot, packs: opts.packs, marketplaceStatus };
  }

  fs.mkdirSync(targetRoot, { recursive: true });
  const parentDir = path.dirname(targetRoot);
  const scratchParent = parentDir !== targetRoot ? parentDir : targetRoot;
  fs.mkdirSync(scratchParent, { recursive: true });

  const pid = process.pid;
  const stagingDir = path.join(scratchParent, `.agikit-staging-${pid}`);
  const backupDir = path.join(scratchParent, `.agikit-backup-${pid}`);

  rmSafe(stagingDir);
  rmSafe(backupDir);
  fs.mkdirSync(stagingDir, { recursive: true });
  fs.mkdirSync(backupDir, { recursive: true });

  const backedUp = [];
  const installed = [];
  try {
    // 1. Copy sources into same-filesystem staging dir (outside live-watched plugins/ folder)
    for (const pack of opts.packs) {
      copyDirRecursive(path.join(SOURCE_PLUGINS_DIR, pack), path.join(stagingDir, pack));
    }

    // 2. Atomic same-filesystem swap with backup & Windows lock retries
    for (const pack of opts.packs) {
      const dest = assertInsideRoot(targetRoot, path.join(targetRoot, pack));
      const staged = path.join(stagingDir, pack);
      const bak = path.join(backupDir, pack);
      if (fs.existsSync(dest)) {
        moveDirSafe(dest, bak);
        backedUp.push(pack);
      }
      moveDirSafe(staged, dest);
      installed.push(pack);
    }
  } catch (err) {
    // Rollback any moved destinations from backupDir without masking original error
    for (const pack of installed) {
      const dest = path.join(targetRoot, pack);
      try {
        if (fs.existsSync(dest)) rmSafe(dest);
      } catch { /* preserve original error */ }
    }
    for (const pack of backedUp) {
      const bak = path.join(backupDir, pack);
      const dest = path.join(targetRoot, pack);
      try {
        if (fs.existsSync(bak)) moveDirSafe(bak, dest);
      } catch { /* preserve original error */ }
    }
    try { rmSafe(stagingDir); } catch { /* ignore */ }
    try { rmSafe(backupDir); } catch { /* ignore */ }
    throw err;
  }

  try { rmSafe(stagingDir); } catch { /* ignore */ }
  try { rmSafe(backupDir); } catch { /* ignore */ }

  logger.log(`Installed ${installed.length} AGIKIT plugin(s) to ${targetRoot}: ${installed.join(", ")}`);
  logger.log("Official Antigravity Marketplace check (config.json untouched):");
  for (const m of marketplaceStatus) {
    logger.log(`  - ${m.id}: ${m.installed ? "INSTALLED" : `NOT FOUND — install from Marketplace (${m.catalogId})`}`);
  }
  return { action: "install", dryRun: false, targetRoot, packs: installed, marketplaceStatus };
}

function main() {
  let opts;
  try {
    opts = parseInstallArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`install.mjs error: ${err.message}`);
    process.exit(1);
  }

  if (opts.help) {
    console.log(
      "usage: node scripts/install.mjs [--scope global|workspace] [--target-dir <path>] [--packs all|<csv>] [--dry-run] [--uninstall]"
    );
    process.exit(0);
  }

  try {
    runInstaller(opts);
    process.exit(0);
  } catch (err) {
    console.error(`install.mjs failed: ${err.message}`);
    process.exit(1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
