import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, resolve} from 'node:path';

const project = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(project, '../exports/look-test');
if (!existsSync(output)) mkdirSync(output, {recursive: true});
const cli = resolve(project, 'node_modules/@remotion/cli/remotion-cli.js');
for (const [id, filename] of [
  ['AirportLook', 'airport.png'],
  ['CallLook', 'call.png'],
  ['CryingLook', 'crying-close-up.png'],
]) {
  const target = resolve(output, filename);
  execFileSync(process.execPath, [cli, 'still', 'src/index.ts', id, target, '--log=error'], {
    cwd: project,
    stdio: 'inherit',
  });
  console.log(target);
}
