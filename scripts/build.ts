import { rmSync, mkdirSync, cpSync, copyFileSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { createHash } from "node:crypto";
import * as sass from "sass";
import { transform, browserslistToTargets } from "lightningcss";
import browserslist from "browserslist";

const DIST_DIR = "dist";
const THEME_OUTPUT_DIR = join(DIST_DIR, "bc-randonneurs");
const targets = browserslistToTargets(browserslist());

clean();
copyThemeFiles();
compileStyles();
writeVersionHash();

function clean(): void {
  rmSync(DIST_DIR, { recursive: true, force: true });
  mkdirSync(DIST_DIR, { recursive: true });
}

function copyThemeFiles(): void {
  const dirs = ["acf-json", "assets", "blocks", "inc", "parts", "patterns", "templates"];
  const files = ["functions.php", "readme.txt", "screenshot.png", "style.css", "theme.json"];

  for (const dir of dirs) {
    cpSync(dir, join(THEME_OUTPUT_DIR, dir), { recursive: true });
  }
  for (const file of files) {
    copyFileSync(file, join(THEME_OUTPUT_DIR, file));
  }

  for (const f of findFiles(THEME_OUTPUT_DIR, ".scss")) {
    rmSync(f);
  }
}

function compileStyles(): void {
  const scssFiles = findFiles("src", ".scss").concat(findFiles("blocks", ".scss"));

  for (const file of scssFiles) {
    const outFile = file.replace(/^src\//, "").replace(/\.scss$/, ".css");
    const outPath = join(THEME_OUTPUT_DIR, outFile);

    mkdirSync(dirname(outPath), { recursive: true });

    const compiled = sass.compile(file, { style: "expanded" });
    const transformed = transform({
      filename: basename(outFile),
      code: Buffer.from(compiled.css),
      minify: true,
      targets,
    });

    writeFileSync(outPath, transformed.code);
    console.log(`  ${file} -> ${outPath}`);
  }
}

function writeVersionHash(): void {
  const css = readFileSync(join(THEME_OUTPUT_DIR, "bcr-wp-styles.css"));
  const hash = createHash("md5").update(css).digest("hex").slice(0, 8);
  writeFileSync(join(THEME_OUTPUT_DIR, "inc", "version.php"), `<?php define('BCR_STYLES_HASH', '${hash}');\n`);
  console.log(`  version.php (hash: ${hash})`);
}

function findFiles(dir: string, ext: string): string[] {
  const results: string[] = [];
  try {
    for (const entry of readdirSync(dir, { withFileTypes: true, recursive: true })) {
      if (entry.name.endsWith(ext)) {
        results.push(join(entry.parentPath, entry.name));
      }
    }
  } catch {
    // dir doesn't exist -- skip
  }
  return results;
}
