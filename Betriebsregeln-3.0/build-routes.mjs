import {readFile,mkdir,readdir,writeFile} from 'node:fs/promises';
const all=Object.create(null),mime={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',mjs:'text/javascript; charset=utf-8',gz:'application/gzip',md:'text/markdown; charset=utf-8',json:'application/json'};
async function scan(dir){
 for(const f of await readdir(dir,{withFileTypes:true})){
  if((f.name==='server'||f.name==='.openai')&&dir==='dist')continue;
  const name=dir+'/'+f.name;
  if(f.isDirectory()){await scan(name);continue;}
  const type=mime[f.name.split('.').at(-1)];
  if(!type||!f.isFile())throw Error('Unerwartete Datei: '+name);
  all[name.slice(4)]=[type,(await readFile(name)).toString('base64')];
 }
}
await scan('dist');await mkdir('dist/server',{recursive:true});
await writeFile('dist/server/index.js',(await readFile('stellen-routing.mjs','utf8'))+'\nexport default makeWorker('+JSON.stringify(all)+');\n');
