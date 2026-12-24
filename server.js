const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const dataFile = path.resolve(process.env.DATA_FILE || path.join(__dirname,'respuestas-privadas.json'));
function json(response,status,body) {
  response.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  response.end(JSON.stringify(body));
}
function readRooms() {
  try { return JSON.parse(fs.readFileSync(dataFile,'utf8')); }
  catch (error) { if (error.code==='ENOENT') return {}; throw error; }
}
async function handleAnswers(request,response) {
  response.setHeader('Access-Control-Allow-Origin','*');
  response.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
  response.setHeader('Access-Control-Allow-Headers','Content-Type');
  if (request.method==='OPTIONS') { response.writeHead(204); response.end(); return; }
  if (request.method!=='POST') { json(response,405,{error:'Método no permitido'}); return; }
  try {
    let body='';
    for await (const chunk of request) {
      body+=chunk;
      if (Buffer.byteLength(body)>20000) { json(response,413,{error:'Respuesta demasiado larga'}); return; }
    }
    let payload;
    try { payload=JSON.parse(body); } catch { json(response,400,{error:'Datos inválidos'}); return; }
    const {room,action,author,name,index,answer}=payload || {};
    if (typeof room!=='string' || !/^[a-f0-9]{32}$/.test(room) || !['read','save'].includes(action)) {
      json(response,400,{error:'Sala inválida'}); return;
    }
    const rooms=readRooms();
    if (action==='save') {
      if (typeof author!=='string' || !/^[a-f0-9]{32}$/.test(author) || typeof name!=='string' || !name.trim() || name.length>40 || !Number.isInteger(index) || index<0 || index>100 || typeof answer!=='string' || !answer.trim() || answer.length>4000) {
        json(response,400,{error:'Revisa el nombre y la respuesta'}); return;
      }
      const entries=rooms[room] || [];
      const entry={author,name:name.trim(),index,answer:answer.trim(),updatedAt:new Date().toISOString()};
      const position=entries.findIndex(item => item.author===author && item.index===index);
      if (position<0) entries.push(entry); else entries[position]=entry;
      rooms[room]=entries;
      fs.mkdirSync(path.dirname(dataFile),{recursive:true});
      fs.writeFileSync(dataFile+'.tmp',JSON.stringify(rooms),{mode:0o600});
      fs.renameSync(dataFile+'.tmp',dataFile);
    }
    json(response,200,{entries:rooms[room] || []});
  } catch { json(response,500,{error:'No se pudo guardar o leer la sala'}); }
}
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.mp3':'audio/mpeg'};
const assets = new Set(['index.html','regalo.html','diario.css','diario.js','contenido.js','amor.js','cartas.js','escena.js','carretera.svg']);
const musicDirectory=path.join(__dirname,'musica');
const musicFiles=new Set(fs.existsSync(musicDirectory) ? fs.readdirSync(musicDirectory).filter(file => path.extname(file).toLowerCase()==='.mp3') : []);
const server = http.createServer((request,response) => {
  const pathname = new URL(request.url,'http://localhost').pathname;
  if (pathname==='/api/answers') { void handleAnswers(request,response); return; }
  let name;
  try { name=decodeURIComponent(pathname==='/'?'index.html':pathname.slice(1)); }
  catch { response.writeHead(400); response.end(); return; }
  const musicFile=name.startsWith('musica/') && musicFiles.has(name.slice(7));
  if (request.method !== 'GET' && request.method !== 'HEAD' || (!assets.has(name) && !musicFile)) { response.writeHead(404); response.end(); return; }
  const filename = musicFile ? path.join(musicDirectory,name.slice(7)) : path.join(__dirname,name);
  fs.stat(filename,(error,stat) => {
    if (error || !stat.isFile()) { response.writeHead(404); response.end(); return; }
    const headers = {'Content-Type':types[path.extname(name)],'Content-Length':stat.size};
    if (musicFile) headers['Accept-Ranges']='bytes';
    const range = musicFile && request.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    let start=0,end=stat.size-1,status=200;
    if (range) {
      start=Number(range[1]); end=range[2]?Math.min(Number(range[2]),end):end;
      if (start>end || start>=stat.size) { response.writeHead(416,{'Content-Range':`bytes */${stat.size}`}); response.end(); return; }
      headers['Content-Range']=`bytes ${start}-${end}/${stat.size}`; headers['Content-Length']=end-start+1; status=206;
    }
    response.writeHead(status,headers);
    if (request.method === 'HEAD' || stat.size === 0) { response.end(); return; }
    fs.createReadStream(filename,{start,end}).pipe(response);
  });
});
server.listen(Number(process.env.PORT || 3000),() => console.log(`Hasta el fin: http://localhost:${server.address().port}`));
