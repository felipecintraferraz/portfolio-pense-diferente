// Identifies the exact public working tree, including generated/uncommitted files.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'));
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name,'en')).flatMap(e=>e.isDirectory()?files(dir+'/'+e.name):[dir+'/'+e.name]);}
const hash=createHash('sha256');
for(const file of ['.htaccess',...files('dist')]){hash.update(file+'\0');hash.update(fs.readFileSync(file));hash.update('\0');}
console.log(hash.digest('hex').slice(0,16));
