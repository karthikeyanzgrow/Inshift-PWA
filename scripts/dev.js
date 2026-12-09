import { spawn } from 'node:child_process';
const node=process.execPath;
const api=spawn(node,['server/index.js'],{stdio:'inherit',env:process.env});
const web=spawn(node,['node_modules/vite/bin/vite.js','--host','0.0.0.0'],{stdio:'inherit',env:process.env});
const stop=()=>{api.kill('SIGTERM');web.kill('SIGTERM');};
process.on('SIGINT',()=>{stop();process.exit(0);});
process.on('SIGTERM',()=>{stop();process.exit(0);});
api.on('exit',(code)=>{if(code!==null){console.error(`API exited (${code})`);web.kill('SIGTERM');process.exit(code||0);}});
web.on('exit',(code)=>{if(code!==null){api.kill('SIGTERM');process.exit(code||0);}});
