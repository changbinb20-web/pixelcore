// Run from any directory: node studio/game.mjs new NAME [WxH] | build NAME
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = fileURLToPath(new URL('../',import.meta.url));
const [command, name, size = '480x270'] = process.argv.slice(2);
if (!['new','build'].includes(command) || !/^[a-z0-9][a-z0-9-]*$/.test(name || '')) {
  console.error('Usage: node studio/game.mjs new NAME [WxH] | build NAME');
  process.exit(2);
}
const project = path.join(root,'games',name);
const creating = command === 'new';
if (creating && fs.existsSync(project)) throw new Error('Project already exists: ' + name);
const script = creating ? 'new-project.mjs' : 'build-single.mjs';
const args = creating ? [project,'--kind','game','--size',size] :
  [path.join(project,'index.html'),'--out',path.join(project,'dist',name+'.html')];
const result = spawnSync(process.execPath,[path.join(root,'skills/pixelcore/scripts',script),...args],{stdio:'inherit'});
process.exit(result.status ?? 1);
