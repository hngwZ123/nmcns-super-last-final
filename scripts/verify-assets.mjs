import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const SCAN_TARGETS = [path.join(ROOT, 'src'), path.join(ROOT, 'index.html')];
const EXT_RE = /\.(png|jpe?g|webp|gif|svg|pdf|mp3|wav|woff2?|webmanifest|ico|glb|gltf|drc|hdr|exr|wasm)$/i;
const PATH_RE = /['"`](\/(?:assets|folio-3d|evidence|downloads|pdfs|fonts|icons)\/[^'"`?#\s)]+)['"`]/g;
const SRC_EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.css', '.html', '.json']);

/** Collect exact-case relative paths and byte sizes of every file inside public/. */
function indexPublicFiles(dir, base = '') {
  const exact = new Map();
  const lower = new Map();
  if (!fs.existsSync(dir)) return { exact, lower };

  const stack = [{ abs: dir, rel: base }];
  while (stack.length > 0) {
    const { abs, rel } = stack.pop();
    for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
      const nextAbs = path.join(abs, entry.name);
      const nextRel = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        stack.push({ abs: nextAbs, rel: nextRel });
      } else if (entry.isFile()) {
        const key = `/${nextRel}`;
        const stat = fs.statSync(nextAbs);
        exact.set(key, stat.size);
        lower.set(key.toLowerCase(), key);
      }
    }
  }
  return { exact, lower };
}

/** Collect all source files to scan for asset references. */
function collectSourceFiles(target) {
  const out = [];
  if (!fs.existsSync(target)) return out;
  const stat = fs.statSync(target);
  if (stat.isFile()) return [target];

  for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name.startsWith('.')) {
      continue;
    }
    const next = path.join(target, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectSourceFiles(next));
    } else if (entry.isFile() && SRC_EXTS.has(path.extname(entry.name))) {
      out.push(next);
    }
  }
  return out;
}

const { exact, lower } = indexPublicFiles(PUBLIC_DIR);
const missing = [];
const miscased = [];
const empty = [];
const checked = new Set();

for (const target of SCAN_TARGETS) {
  for (const file of collectSourceFiles(target)) {
    const relSource = path.relative(ROOT, file);
    const content = fs.readFileSync(file, 'utf8');
    let match;
    PATH_RE.lastIndex = 0;
    while ((match = PATH_RE.exec(content)) !== null) {
      const rawRef = match[1];
      if (!EXT_RE.test(rawRef)) continue;
      if (rawRef.includes('${')) continue;
      const decoded = (() => {
        try {
          return decodeURIComponent(rawRef);
        } catch {
          return rawRef;
        }
      })();
      if (checked.has(`${relSource}::${decoded}`)) continue;
      checked.add(`${relSource}::${decoded}`);

      if (exact.has(decoded)) {
        if (exact.get(decoded) === 0) {
          empty.push({ source: relSource, ref: decoded });
        }
        continue;
      }

      const foundLower = lower.get(decoded.toLowerCase());
      if (foundLower) {
        miscased.push({ source: relSource, ref: decoded, actual: foundLower });
      } else {
        missing.push({ source: relSource, ref: decoded });
      }
    }
  }
}

if (miscased.length > 0 || missing.length > 0) {
  console.error('\n[verify-assets] Asset integrity check failed:\n');
  for (const m of miscased) {
    console.error(`  CASE MISMATCH: "${m.ref}" in ${m.source} -> actual file is "${m.actual}"`);
  }
  for (const m of missing) {
    console.error(`  MISSING FILE:  "${m.ref}" referenced in ${m.source}`);
  }
  console.error('');
  process.exit(1);
}

if (empty.length > 0) {
  console.warn(`\n[verify-assets] WARNING — ${empty.length} empty (0-byte) asset file(s) referenced:\n`);
  for (const e of empty) {
    console.warn(`  EMPTY (0B):    "${e.ref}" referenced in ${e.source}`);
  }
  console.warn('');
}

console.log(`[verify-assets] OK — verified ${checked.size} asset reference(s) against ${exact.size} file(s) in public/ (case-sensitive). Empty warnings: ${empty.length}.`);
