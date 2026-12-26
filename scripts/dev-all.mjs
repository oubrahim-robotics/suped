import { spawn } from 'node:child_process';
import { access } from 'node:fs/promises';
const npm=process.platform==='win32'?'npm.cmd':'npm';
const localConcurrent=new URL('../node_modules/.bin/concurrently',import.meta.url);
try{await access(localConcurrent);const child=spawn(localConcurrent.pathname,['-k','-n','api,web','-c','green,cyan','npm:dev:api','npm:dev:client'],{stdio:'inherit'});child.on('exit',code=>process.exit(code??0));}
catch{const children=['dev:api','dev:client'].map(script=>spawn(npm,['run',script],{stdio:'inherit'}));let stopping=false;function stop(signal='SIGTERM'){if(stopping)return;stopping=true;children.forEach(child=>child.kill(signal));}process.on('SIGINT',()=>stop('SIGINT'));process.on('SIGTERM',()=>stop());children.forEach(child=>child.on('exit',code=>{if(!stopping&&code){stop();process.exitCode=code;}}));}
