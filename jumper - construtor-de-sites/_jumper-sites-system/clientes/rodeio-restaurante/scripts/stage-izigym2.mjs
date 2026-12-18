import { execFileSync } from 'node:child_process';
import { cp, rm, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const source = new URL('../../izigym2-rascunho/', import.meta.url);
const bundle = new URL('dist-dev/', source);
const target = new URL('../hoster-dist/izigym2/', import.meta.url);

execFileSync(process.execPath, ['build.mjs', '--dev-package'], {
  cwd: fileURLToPath(source),
  stdio: 'inherit',
});

for (const file of ['index.html', '404.html', 'redirects.json']) {
  if (!(await stat(new URL(file, bundle))).isFile()) {
    throw new Error(`Pacote dev IZI Gym sem ${file}`);
  }
}

await rm(target, { recursive: true, force: true });
await cp(bundle, target, { recursive: true });
console.log('Build dev: pacote IZI Gym montado em /izigym2/.');
