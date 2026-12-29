import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DATA_PATH = path.join(ROOT, 'data', 'notebooks-data.json');
const MODELS_DIR = path.join(ROOT, 'public', 'models');
const TEXTURES_DIR = path.join(ROOT, 'public', 'textures');

const MODEL_EXTS = new Set(['.glb', '.gltf']);
const TEXTURE_EXTS = new Set(['.webp', '.png', '.jpg', '.jpeg']);

function parseArgs(argv) {
  let modelFilter = null;
  for (const arg of argv) {
    if (arg.startsWith('--model=')) {
      modelFilter = arg.slice('--model='.length).trim();
    }
  }
  return { modelFilter };
}

function listFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .sort();
}

function findMatchingComponent(notebook, fileStem) {
  // Expected filename format: <modelId>-<partSuffix>.<ext>
  // e.g. asus-x550l-mobo.webp -> suffix "mobo" -> matches component id "x550l-mobo" or exact id
  const prefix = `${notebook.id}-`;
  if (!fileStem.startsWith(prefix)) return null;
  const suffix = fileStem.slice(prefix.length).toLowerCase();
  if (!suffix) return null;

  return (
    notebook.components.find((c) => c.id.toLowerCase() === fileStem.toLowerCase()) ??
    notebook.components.find((c) => c.id.toLowerCase().endsWith(`-${suffix}`)) ??
    notebook.components.find((c) => c.id.toLowerCase() === suffix) ??
    null
  );
}

function main() {
  const { modelFilter } = parseArgs(process.argv.slice(2));
  const dataset = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));

  const targets = modelFilter
    ? dataset.notebooks.filter((nb) => nb.id === modelFilter)
    : dataset.notebooks;

  if (modelFilter && targets.length === 0) {
    console.error(`[assets:sync] Notebook not found: ${modelFilter}`);
    process.exit(1);
  }

  const modelFiles = listFiles(MODELS_DIR).filter((f) =>
    MODEL_EXTS.has(path.extname(f).toLowerCase())
  );
  const textureFiles = listFiles(TEXTURES_DIR).filter((f) =>
    TEXTURE_EXTS.has(path.extname(f).toLowerCase())
  );

  let updatedCount = 0;
  let warningCount = 0;

  for (const nb of targets) {
    // 1. Warn on any previously linked missing assets without deleting them
    for (const c of nb.components) {
      if (c.modelUrl) {
        const diskPath = path.join(ROOT, 'public', c.modelUrl.replace(/^\//, ''));
        if (!fs.existsSync(diskPath)) {
          console.warn(`[warn] Missing model file for ${nb.id}/${c.id}: ${c.modelUrl}`);
          warningCount++;
        }
      }
      if (c.textureUrl) {
        const diskPath = path.join(ROOT, 'public', c.textureUrl.replace(/^\//, ''));
        if (!fs.existsSync(diskPath)) {
          console.warn(`[warn] Missing texture file for ${nb.id}/${c.id}: ${c.textureUrl}`);
          warningCount++;
        }
      }
    }

    // 2. Wire matching models (.glb / .gltf)
    for (const fileName of modelFiles) {
      const stem = path.basename(fileName, path.extname(fileName));
      if (!stem.startsWith(`${nb.id}-`)) continue;
      const comp = findMatchingComponent(nb, stem);
      if (!comp) {
        console.log(`[skip] No component match for model: public/models/${fileName}`);
        continue;
      }
      const nextUrl = `/models/${fileName}`;
      if (comp.modelUrl !== nextUrl) {
        comp.modelUrl = nextUrl;
        updatedCount++;
        console.log(`[sync] ${nb.id}/${comp.id}.modelUrl = ${nextUrl}`);
      } else {
        console.log(`[ok]   ${nb.id}/${comp.id}.modelUrl already ${nextUrl}`);
      }
    }

    // 3. Wire matching textures (.webp / .png / .jpg)
    for (const fileName of textureFiles) {
      const stem = path.basename(fileName, path.extname(fileName));
      if (!stem.startsWith(`${nb.id}-`)) continue;
      const comp = findMatchingComponent(nb, stem);
      if (!comp) {
        console.log(`[skip] No component match for texture: public/textures/${fileName}`);
        continue;
      }
      const nextUrl = `/textures/${fileName}`;
      if (comp.textureUrl !== nextUrl) {
        comp.textureUrl = nextUrl;
        updatedCount++;
        console.log(`[sync] ${nb.id}/${comp.id}.textureUrl = ${nextUrl}`);
      } else {
        console.log(`[ok]   ${nb.id}/${comp.id}.textureUrl already ${nextUrl}`);
      }
    }
  }

  if (updatedCount > 0) {
    fs.writeFileSync(DATA_PATH, JSON.stringify(dataset, null, 2) + '\n', 'utf8');
    console.log(`[assets:sync] Wrote ${updatedCount} update(s) to data/notebooks-data.json (${warningCount} warning(s)).`);
  } else {
    console.log(`[assets:sync] No changes needed (${warningCount} warning(s)).`);
  }
}

main();
