// Local preview only: node serve.mjs PORT FOLDER
import http from'node:http';import fs from'node:fs';import path from'node:path';
const[port,root]=[+process.argv[2],path.resolve(process.argv[3])],M={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png'};
http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));if(!p.startsWith(root+path.sep))return r.writeHead(403).end();fs.readFile(p,(e,b)=>e?r.writeHead(404).end():r.writeHead(200,{'content-type':M[path.extname(p)]||'application/octet-stream','cache-control':'no-store'}).end(b))}).listen(port,'127.0.0.1');
