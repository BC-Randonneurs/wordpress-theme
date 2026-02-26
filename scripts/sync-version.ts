import { readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';

const STYLE_CSS = 'style.css';
const README_TXT = 'readme.txt';

const pkg = JSON.parse(readFileSync('package.json', 'utf-8'));
const version: string = pkg.version;

async function main(): Promise<void> {
  syncStyleCss();
  await promptChangelog();
}

main();

function syncStyleCss(): void {
  const css = readFileSync(STYLE_CSS, 'utf-8');
  const updated = css.replace(/^Version:\s*.+$/m, `Version: ${version}`);

  if (css === updated) {
    console.log(`  style.css already at ${version}`);
  } else {
    writeFileSync(STYLE_CSS, updated);
    console.log(`  style.css -> ${version}`);
  }
}

async function promptChangelog(): Promise<void> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const ask = (q: string): Promise<string> => new Promise((resolve) => rl.question(q, resolve));

  console.log(`\n  Changelog for ${version} (empty line to finish):`);

  const entries: string[] = [];
  while (true) {
    const line = await ask('  * ');
    if (!line.trim()) break;
    entries.push(line.trim());
  }
  rl.close();

  if (entries.length === 0) {
    console.log('  No changelog entries -- skipping readme.txt');
    return;
  }

  const readme = readFileSync(README_TXT, 'utf-8');
  const marker = '== Changelog ==';
  const idx = readme.indexOf(marker);
  if (idx === -1) {
    console.log('  Could not find "== Changelog ==" in readme.txt -- skipping');
    return;
  }

  const section = `\n\n= ${version} =\n\n` + entries.map((e) => `* ${e}`).join('\n');
  const insertAt = idx + marker.length;
  const updated = readme.slice(0, insertAt) + section + readme.slice(insertAt);

  writeFileSync(README_TXT, updated);
  console.log(`  readme.txt -> added ${entries.length} changelog entr${entries.length === 1 ? 'y' : 'ies'}`);
}
