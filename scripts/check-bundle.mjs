import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const dir = join(process.cwd(), 'dist', 'assets');
const files = readdirSync(dir);
let js = 0;
let css = 0;
for (const file of files) {
  const size = gzipSync(readFileSync(join(dir, file))).length;
  if (file.endsWith('.js')) js += size;
  if (file.endsWith('.css')) css += size;
}
const JS_BUDGET = 100 * 1024;
const CSS_BUDGET = 20 * 1024;
console.log(`Bundle gzip: JS ${(js / 1024).toFixed(1)} KB, CSS ${(css / 1024).toFixed(1)} KB`);
if (js > JS_BUDGET || css > CSS_BUDGET) {
  console.error(
    `Bundle budget exceeded (JS <= ${JS_BUDGET / 1024} KB, CSS <= ${CSS_BUDGET / 1024} KB)`,
  );
  process.exit(1);
}
