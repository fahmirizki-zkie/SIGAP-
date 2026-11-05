import fs from 'fs';
import path from 'path';

let errors = 0;
let checked = 0;

function checkDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file === 'node_modules' || file.startsWith('.')) continue;
    const full = path.join(dir, file);
    if (fs.statSync(full).isDirectory()) {
      checkDir(full);
    } else if (full.endsWith('.js') || full.endsWith('.html')) {
      const content = fs.readFileSync(full, 'utf8');
      const regex = /import\s+(?:(?:\{[^}]*\}|[\w\s,*]+)\s+from\s+)?['"]([^'"]+)['"]/g;
      let match;
      while ((match = regex.exec(content)) !== null) {
        const importPath = match[1];
        if (importPath.startsWith('.')) {
          checked++;
          const resolved = path.resolve(path.dirname(full), importPath);
          const exists = fs.existsSync(resolved);
          if (exists) {
            console.log(`[OK] ${full} -> ${importPath}`);
          } else {
            errors++;
            console.error(`[ERROR] File missing! ${full} -> ${importPath}`);
            console.error(`        Target expected at: ${resolved}`);
          }
        }
      }
    }
  }
}

checkDir('.');
console.log(`\nAudit completed: ${checked} imports checked, ${errors} errors found.`);
if (errors > 0) process.exit(1);
