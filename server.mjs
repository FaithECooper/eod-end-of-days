/* EOD — End of Days: zero-dependency server.
   Static files + suspend-save + aggregate choice stats + endings gallery.
   Run: node server.mjs        (or PORT=4000 node server.mjs)                */
import http from 'http';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(ROOT, 'data');
if(!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, {recursive:true});
const SAVE_FILE   = path.join(DATA_DIR, 'save.json');
const STATS_FILE  = path.join(DATA_DIR, 'stats.json');
const ENDS_FILE   = path.join(DATA_DIR, 'endings.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');
const PORT = process.env.PORT || 5173;

const MIME = {'.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript',
  '.css':'text/css', '.json':'application/json', '.png':'image/png', '.svg':'image/svg+xml',
  '.ico':'image/x-icon', '.md':'text/markdown'};

const readJson = (f, fallback)=>{ try{ return JSON.parse(fs.readFileSync(f,'utf8')); }catch(e){ return fallback; } };
const writeJson = (f, obj)=>{ fs.writeFileSync(f+'.tmp', JSON.stringify(obj, null, 2)); fs.renameSync(f+'.tmp', f); };
const body = (req)=>new Promise((res, rej)=>{
  let b=''; req.on('data', ch=>{ b+=ch; if(b.length>2e5) req.destroy(); });
  req.on('end', ()=>res(b)); req.on('error', rej);
});

const server = http.createServer(async (req, res)=>{
  const u = new URL(req.url, `http://${req.headers.host}`);

  /* ---- suspend save ---- */
  if(u.pathname === '/api/load' && req.method === 'GET'){
    if(!fs.existsSync(SAVE_FILE)){ res.writeHead(404); return res.end('no save'); }
    res.writeHead(200, {'Content-Type':'application/json'});
    return res.end(fs.readFileSync(SAVE_FILE));
  }
  if(u.pathname === '/api/save' && req.method === 'POST'){
    try{
      const b = await body(req);
      JSON.parse(b);                       // validate
      fs.writeFileSync(SAVE_FILE+'.tmp', b); fs.renameSync(SAVE_FILE+'.tmp', SAVE_FILE);
      res.writeHead(200); return res.end('saved');
    }catch(e){ res.writeHead(400); return res.end('bad save'); }
  }
  if(u.pathname === '/api/save' && req.method === 'DELETE'){
    if(fs.existsSync(SAVE_FILE)) fs.unlinkSync(SAVE_FILE);
    res.writeHead(200); return res.end('deleted');
  }

  /* ---- aggregate choice stats ("38% of players also...") ---- */
  if(u.pathname === '/api/stats' && req.method === 'GET'){
    res.writeHead(200, {'Content-Type':'application/json'});
    return res.end(JSON.stringify(readJson(STATS_FILE, {})));
  }
  if(u.pathname === '/api/stats' && req.method === 'POST'){
    try{
      const e = JSON.parse(await body(req));       // {scene, choice}
      const scene = String(e.scene||'').slice(0,40);
      const choice = Math.max(0, Math.min(9, Math.floor(Number(e.choice)||0)));
      if(!scene){ res.writeHead(400); return res.end('bad'); }
      const stats = readJson(STATS_FILE, {});
      stats[scene] = stats[scene] || {};
      stats[scene][choice] = (stats[scene][choice]||0) + 1;
      writeJson(STATS_FILE, stats);
      res.writeHead(200); return res.end('ok');
    }catch(e){ res.writeHead(400); return res.end('bad'); }
  }

  /* ---- endings gallery ---- */
  if(u.pathname === '/api/endings' && req.method === 'GET'){
    res.writeHead(200, {'Content-Type':'application/json'});
    return res.end(JSON.stringify(readJson(ENDS_FILE, {unlocked:[], counts:{}, lastName:''})));
  }
  if(u.pathname === '/api/endings' && req.method === 'POST'){
    try{
      const e = JSON.parse(await body(req));       // {id, name}
      const id = String(e.id||'').slice(0,30);
      if(!id){ res.writeHead(400); return res.end('bad'); }
      const g = readJson(ENDS_FILE, {unlocked:[], counts:{}, lastName:''});
      if(!g.unlocked.includes(id)) g.unlocked.push(id);
      g.counts[id] = (g.counts[id]||0) + 1;
      if(e.name) g.lastName = String(e.name).slice(0,20);
      writeJson(ENDS_FILE, g);
      res.writeHead(200, {'Content-Type':'application/json'});
      return res.end(JSON.stringify(g));
    }catch(e){ res.writeHead(400); return res.end('bad'); }
  }

  /* ---- player settings ---- */
  if(u.pathname === '/api/settings' && req.method === 'GET'){
    res.writeHead(200, {'Content-Type':'application/json'});
    return res.end(JSON.stringify(readJson(SETTINGS_FILE, null)));
  }
  if(u.pathname === '/api/settings' && req.method === 'POST'){
    try{
      const e = JSON.parse(await body(req));
      const clean = {
        music: Math.max(0, Math.min(1, +e.music||0)),
        sfx:   Math.max(0, Math.min(1, +e.sfx||0)),
        amb:   Math.max(0, Math.min(1, +e.amb||0)),
        voice: !!e.voice,
        speed: ['slow','normal','fast','instant'].includes(e.speed) ? e.speed : 'normal',
      };
      writeJson(SETTINGS_FILE, clean);
      res.writeHead(200); return res.end('ok');
    }catch(e){ res.writeHead(400); return res.end('bad'); }
  }

  /* ---- static files ---- */
  let p = u.pathname === '/' ? '/index.html' : u.pathname;
  p = path.normalize(p).replace(/^(\.\.[\/\\])+/, '');
  const file = path.join(ROOT, p);
  if(!file.startsWith(ROOT)){ res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf)=>{
    if(err){ res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, {'Content-Type': MIME[path.extname(file)] || 'application/octet-stream'});
    res.end(buf);
  });
});

server.listen(PORT, '0.0.0.0', ()=>{
  console.log(`☘ EOD — End of Days — open http://localhost:${PORT}`);
  console.log(`  saves & stats live in data/ (delete for a fresh start)`);
});
