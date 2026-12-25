const headers={
  'Content-Type':'application/json; charset=utf-8',
  'Cache-Control':'no-store',
  'Access-Control-Allow-Origin':'*',
  'Access-Control-Allow-Methods':'POST, OPTIONS',
  'Access-Control-Allow-Headers':'Content-Type'
};
const reply=(status,body) => new Response(JSON.stringify(body),{status,headers});

export default {
  async fetch(request,env) {
    if (new URL(request.url).pathname!=='/api/answers') return reply(404,{error:'No encontrado'});
    if (request.method==='OPTIONS') return new Response(null,{status:204,headers});
    if (request.method!=='POST') return reply(405,{error:'Método no permitido'});
    let payload;
    try {
      const body=await request.text();
      if (body.length>20000) return reply(413,{error:'Respuesta demasiado larga'});
      payload=JSON.parse(body);
    } catch { return reply(400,{error:'Datos inválidos'}); }
    const {room,action,author,name,index,answer}=payload || {};
    if (typeof room!=='string' || !/^[a-f0-9]{32}$/.test(room) || !['read','save'].includes(action)) return reply(400,{error:'Sala inválida'});
    try {
      if (action==='save') {
        if (typeof author!=='string' || !/^[a-f0-9]{32}$/.test(author) || typeof name!=='string' || !name.trim() || name.length>40 || !Number.isInteger(index) || index<0 || index>100 || typeof answer!=='string' || !answer.trim() || answer.length>4000) return reply(400,{error:'Respuesta inválida'});
        await env.DB.prepare('INSERT INTO answers (room, author, question, name, answer, updated_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(room, author, question) DO UPDATE SET name=excluded.name, answer=excluded.answer, updated_at=excluded.updated_at')
          .bind(room,author,index,name.trim(),answer.trim(),new Date().toISOString()).run();
      }
      const result=await env.DB.prepare('SELECT author, question AS "index", name, answer, updated_at AS updatedAt FROM answers WHERE room = ? ORDER BY question, updated_at').bind(room).all();
      return reply(200,{entries:result.results});
    } catch { return reply(500,{error:'No se pudo guardar o leer la sala'}); }
  }
};
