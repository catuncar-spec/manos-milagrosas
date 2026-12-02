/* Cloudflare Worker: recursos publicos + eventos anonimos + panel privado. */
import { adminHtml } from './panel.js';

const TYPES = new Set(['sesion','visita','whatsapp','seccion','solicitud','herramienta']);
const SECTIONS = new Set(['sitio','inicio','medicina','obstetricia','otros']);
const SOURCES = new Set(['facebook','instagram','tiktok','buscador','directo','otros']);
const SERVICES = new Set(['ninguno','consulta_medica','sueroterapia','curaciones','adulto_mayor','telemedicina','control_prenatal','lactancia','anticoncepcion','teleobstetricia','boton_flotante','calc_gestacional','monitor_contracciones','eval_presion','calc_imc','otros']);
const encoder = new TextEncoder();
const cookieName = 'mm_panel_session';
const jsonHeaders = {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
function json(data,status=200,headers={}){return new Response(JSON.stringify(data),{status,headers:{...jsonHeaders,...headers}})}
function text(msg,status=400){return json({error:msg},status)}
function dayLima(d=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)}
function bytesEqual(a,b){let diff=a.length^b.length;for(let i=0;i<Math.max(a.length,b.length);i++)diff|=(a[i]||0)^(b[i]||0);return diff===0}
async function digest(v){return new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(v)))}
function base64url(bytes){let result='';for(const b of bytes)result+=String.fromCharCode(b);return btoa(result).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
async function hmac(message,secret){const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return base64url(new Uint8Array(await crypto.subtle.sign('HMAC',key,encoder.encode(message))))}
function cookieValue(request){const cookie=request.headers.get('Cookie')||'';const part=cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='));return part?.slice(cookieName.length+1)||''}
async function authorized(request,env){
  const val=cookieValue(request), match=/^(v1\.\d{10,13})\.([\w-]{40,50})$/.exec(val);
  if(!match||!env.ADMIN_SESSION_SECRET)return false;
  const expires=Number(match[1].slice(3));
  if(!Number.isSafeInteger(expires)||expires<Date.now()||expires>Date.now()+43200000)return false;
  const expected=await hmac(match[1],env.ADMIN_SESSION_SECRET);
  return bytesEqual(encoder.encode(expected),encoder.encode(match[2]));
}
function commonSecurityHeaders(){return {'Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'}}
function sameOrigin(request){
  const url=new URL(request.url), origin=request.headers.get('Origin');
  if(origin&&origin!==url.origin)return false;
  return request.headers.get('Sec-Fetch-Site')!=='cross-site';
}
async function receiveEvent(request,env){
  if(!sameOrigin(request))return text('Origen no permitido',403);
  if(!env.DB)return text('Base de datos sin configurar',503);
  if(Number(request.headers.get('Content-Length')||0)>1024)return text('Evento demasiado grande',413);
  let body;
  try{const raw=await request.text();if(raw.length>512)return text('Evento demasiado grande',413);body=JSON.parse(raw)}catch{return text('Solicitud inválida')}
  if(!body||typeof body!=='object'||!TYPES.has(body.type)||!SECTIONS.has(body.section)||!SOURCES.has(body.source)||!SERVICES.has(body.service))return text('Evento no permitido');
  try{
    await env.DB.prepare('INSERT INTO stats_daily(day,type,section,source,service,total) VALUES(?,?,?,?,?,1) ON CONFLICT(day,type,section,source,service) DO UPDATE SET total=total+1')
      .bind(dayLima(),body.type,body.section,body.source,body.service).run();
    return new Response(null,{status:204,headers:{'Cache-Control':'no-store'}});
  }catch{return text('No fue posible registrar el evento',503)}
}
async function login(request,env){
  if(!sameOrigin(request))return text('Origen no permitido',403);
  if(!env.ADMIN_PASSWORD||!env.ADMIN_SESSION_SECRET||env.ADMIN_PASSWORD.length<12||env.ADMIN_SESSION_SECRET.length<32)return text('Configura primero los secretos de administración',503);
  let b;try{b=await request.json()}catch{return text('Datos inválidos')}
  const supplied=typeof b?.password==='string'?b.password:'';
  if(supplied.length>256)return text('Contraseña no válida',401);
  if(!bytesEqual(await digest(supplied),await digest(env.ADMIN_PASSWORD)))return text('Contraseña incorrecta',401);
  const expires=Date.now()+12*60*60*1000;
  const base='v1.'+expires;
  const token=base+'.'+await hmac(base,env.ADMIN_SESSION_SECRET);
  const local=new URL(request.url).hostname==='localhost'||new URL(request.url).hostname==='127.0.0.1';
  return json({ok:true},200,{'Set-Cookie':`${cookieName}=${token}; HttpOnly; ${local?'':'Secure; '}SameSite=Strict; Path=/; Max-Age=43200`});
}
async function stats(request,env){
  if(!await authorized(request,env))return text('Inicia sesión',401);
  if(!env.DB)return text('Base de datos sin configurar',503);
  const url=new URL(request.url), requested=Number(url.searchParams.get('dias')||30);
  const days=[7,30,90].includes(requested)?requested:30;
  const start=dayLima(new Date(Date.now()-(days-1)*86400000));
  try{
    const query=await env.DB.prepare('SELECT day,type,section,source,service,SUM(total) AS total FROM stats_daily WHERE day >= ? GROUP BY day,type,section,source,service ORDER BY day ASC').bind(start).all();
    return json({days,start,today:dayLima(),rows:query.results||[]});
  }catch{return text('No fue posible cargar las estadísticas',503)}
}
export default {
  async fetch(request,env){
    const u=new URL(request.url), path=u.pathname.replace(/\/$/,'')||'/';
    if(path==='/api/event'){
      if(request.method!=='POST')return text('Método no permitido',405);
      return receiveEvent(request,env);
    }
    if(path==='/estadisticas'){
      if(request.method!=='GET')return text('Método no permitido',405);
      return new Response(adminHtml,{headers:{'Content-Type':'text/html; charset=utf-8',...commonSecurityHeaders()}});
    }
    if(path==='/api/admin/login'){
      if(request.method!=='POST')return text('Método no permitido',405);
      return login(request,env);
    }
    if(path==='/api/admin/stats'){
      if(request.method!=='GET')return text('Método no permitido',405);
      return stats(request,env);
    }
    if(path==='/api/admin/logout'){
      if(request.method!=='POST')return text('Método no permitido',405);
      if(!sameOrigin(request))return text('Origen no permitido',403);
      return json({ok:true},200,{'Set-Cookie':`${cookieName}=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Strict`});
    }
    if(path.startsWith('/api/'))return text('No encontrado',404);
    return env.ASSETS.fetch(request);
  }
};
