/* Panel independiente. La pagina publica original no se modifica visualmente. */
export const adminHtml = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Estadísticas privadas | Manos Milagrosas</title>
<style>
:root{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#172033;background:#f3f7fc}
*{box-sizing:border-box}body{margin:0}main{max-width:1100px;margin:auto;padding:20px 18px 70px}header{background:#fff;border-bottom:1px solid #e5e9f2}
.head{max-width:1100px;padding:14px 18px;margin:auto;display:flex;gap:12px;align-items:center}.head img{width:46px;height:46px;object-fit:contain}.head strong{font-size:16px}
.head span{display:block;color:#68758b;font-size:12px}.card{background:white;padding:22px;border-radius:19px;border:1px solid #e4eaf2;box-shadow:0 5px 15px #15203008}
#loginCard{max-width:410px;margin:65px auto}.input{border:1px solid #cbd5e1;padding:13px 14px;width:100%;border-radius:12px;font-size:16px;margin:10px 0 15px}
button{background:#096fba;border:none;border-radius:11px;color:white;padding:12px 17px;font-size:14px;font-weight:700;cursor:pointer}
button:hover{background:#075b96}button:disabled{opacity:.6}.light{background:#f2f6fc;color:#155a98}.light:hover{background:#e7eef8}
h1{font-size:26px;margin:4px 0 6px}h2{font-size:18px;margin:0 0 12px}p{line-height:1.5;color:#62728a}.muted{font-size:12px;color:#7c8798}
.controls{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin:20px 0}
.controls select{padding:10px;border:1px solid #cbd5e1;border-radius:10px;background:white;font-size:14px}
.cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px;margin-bottom:17px}
.stat .label{font-size:13px;color:#607086}.stat strong{font-size:28px;display:block;margin:6px 0 3px}.stat small{color:#8290a3}
.grid{display:grid;grid-template-columns:1.2fr 1fr;gap:17px;margin-top:17px}
.series{display:flex;gap:6px;align-items:end;height:180px;padding:6px 0;border-bottom:1px solid #dce4ee;overflow:hidden}
.series .slot{flex:1;min-width:2px;display:flex;align-items:end;justify-content:center;height:100%}.series .bar{background:linear-gradient(#ec3994,#0876c0);border-radius:5px 5px 0 0;width:100%;max-width:27px;min-height:2px}
.axis{display:flex;justify-content:space-between;font-size:11px;color:#7d8897;margin-top:6px}.rowstat{display:grid;grid-template-columns:130px 1fr 43px;gap:9px;align-items:center;margin:10px 0;font-size:13px}
.rowstat .track{height:9px;background:#e9eef5;border-radius:20px;overflow:hidden}.rowstat .fill{height:100%;background:#0a83cf;border-radius:20px}.rowstat b{text-align:right}
.note{font-size:12px;border-left:3px solid #dd338a;padding:10px 13px;background:#fff8fc;color:#516075;margin-top:22px}
#dashboard{display:none}#error{color:#bd2647;font-weight:600;font-size:13px;min-height:18px}
@media(max-width:790px){.cards{grid-template-columns:repeat(2,minmax(0,1fr))}.grid{grid-template-columns:1fr}.rowstat{grid-template-columns:100px 1fr 36px}}
@media(max-width:400px){.stat strong{font-size:24px}.cards{gap:8px}.card{padding:16px}}
</style></head><body><header><div class="head"><img src="/assets/emblema-oficial.png" alt="Manos Milagrosas"><div><strong>Manos Milagrosas</strong><span>Panel privado de estadísticas</span></div></div></header>
<main>
<section id="loginCard" class="card"><h1>Acceso privado</h1><p>Introduce tu contraseña de administración para consultar las estadísticas.</p>
<form id="loginForm"><label for="password">Contraseña</label><input class="input" type="password" id="password" autocomplete="current-password" required><button type="submit">Ingresar</button><p id="error" role="alert"></p></form></section>
<section id="dashboard"><div class="controls"><div><h1>Resultados de la página web</h1><p id="periodo" style="margin:0">Datos reales desde la activación</p></div><div><label for="days">Periodo </label><select id="days"><option value="7">Últimos 7 días</option><option selected value="30">Últimos 30 días</option><option value="90">Últimos 90 días</option></select> <button id="refresh" class="light" type="button">Actualizar</button> <button id="logout" class="light" type="button">Salir</button></div></div>
<div class="cards"><div class="card stat"><div class="label">Sesiones estimadas</div><strong id="sessions">0</strong><small>Navegaciones iniciadas</small></div>
<div class="card stat"><div class="label">Visitas a la web</div><strong id="visits">0</strong><small>Aperturas de página</small></div>
<div class="card stat"><div class="label">Clics en WhatsApp</div><strong id="whatsapp">0</strong><small>No equivalen a citas</small></div>
<div class="card stat"><div class="label">Clics por 100 visitas</div><strong id="rate">0%</strong><small>Clics / visitas</small></div></div>
<div class="grid"><section class="card"><h2>Evolución diaria de visitas</h2><div class="series" id="series" aria-label="Visitas por fecha"></div><div class="axis"><span id="dateFirst">—</span><span id="dateLast">—</span></div></section>
<section class="card"><h2>¿Desde dónde llegan?</h2><div id="sources"></div></section></div>
<div class="grid"><section class="card"><h2>Servicios y accesos que generan clics en WhatsApp</h2><div id="services"></div></section>
<section class="card"><h2>Interacción con las secciones</h2><div id="sections"></div></section></div>
<div class="note">Se recopilan únicamente contadores anónimos de interacción. No se guardan nombres, teléfonos, direcciones, síntomas ni datos clínicos. Las cifras comienzan desde la instalación del sistema; los clics en WhatsApp no confirman citas ni pacientes atendidos.</div></section>
</main><script>
const $=id=>document.getElementById(id);
const labels={facebook:'Facebook',instagram:'Instagram',tiktok:'TikTok',buscador:'Buscadores',directo:'Directo',otros:'Otros',inicio:'Inicio',medicina:'Medicina',obstetricia:'Obstetricia',consulta_medica:'Consulta médica',sueroterapia:'Suero EV',curaciones:'Inyectables y curaciones',adulto_mayor:'Adulto mayor',telemedicina:'Teleconsulta médica',control_prenatal:'Control prenatal',lactancia:'Lactancia y posparto',anticoncepcion:'Anticoncepción',teleobstetricia:'Teleconsulta obstétrica',boton_flotante:'WhatsApp flotante',calc_gestacional:'Calc. Gestacional',monitor_contracciones:'Monitor Contracciones',eval_presion:'Presión Arterial',calc_imc:'Calculadora IMC'};
const format=n=>new Intl.NumberFormat('es-PE').format(n);
function group(rows,key,type){const o={};rows.filter(r=>r.type===type).forEach(r=>o[r[key]]=(o[r[key]]||0)+Number(r.total));return Object.entries(o).sort((a,b)=>b[1]-a[1]);}
function rowsIn(container,data){container.replaceChildren();if(!data.length){const p=document.createElement('p');p.textContent='Sin registros todavía';container.append(p);return;}
 const max=Math.max(...data.map(x=>x[1]),1);for(const [name,count] of data){const row=document.createElement('div');row.className='rowstat';const title=document.createElement('span');title.textContent=labels[name]||name;const track=document.createElement('div');track.className='track';const fill=document.createElement('div');fill.className='fill';fill.style.width=(count/max*100)+'%';track.append(fill);const number=document.createElement('b');number.textContent=format(count);row.append(title,track,number);container.append(row);}}
function render(data){const r=data.rows,s=(t)=>r.filter(x=>x.type===t).reduce((a,x)=>a+Number(x.total),0);
 const nVisits=s('visita'),nWA=s('whatsapp');$('sessions').textContent=format(s('sesion'));$('visits').textContent=format(nVisits);$('whatsapp').textContent=format(nWA);$('rate').textContent=nVisits?(nWA/nVisits*100).toFixed(1)+'%':'0%';
 $('periodo').textContent='Del '+data.start+' al '+data.today+' · actualización manual o cada 60 segundos';
 rowsIn($('sources'),group(r,'source','visita'));rowsIn($('services'),group(r,'service','whatsapp'));
 rowsIn($('sections'),group(r,'section','seccion'));
 const map={};r.filter(x=>x.type==='visita').forEach(x=>map[x.day]=(map[x.day]||0)+Number(x.total));
 const list=[];const start=new Date(data.start+'T12:00:00Z');for(let i=0;i<data.days;i++){const date=new Date(start.getTime()+i*86400000);const key=date.toISOString().slice(0,10);list.push([key,map[key]||0]);}
 const max=Math.max(1,...list.map(x=>x[1]));$('series').replaceChildren();list.forEach(([date,n])=>{const slot=document.createElement('div');slot.className='slot';slot.title=date+': '+n+' visitas';const bar=document.createElement('div');bar.className='bar';bar.style.height=Math.max(2,n/max*100)+'%';slot.append(bar);$('series').append(slot);});$('dateFirst').textContent=list[0]?.[0]||'—';$('dateLast').textContent=list[list.length-1]?.[0]||'—';}
async function load(){try{const res=await fetch('/api/admin/stats?dias='+$('days').value,{credentials:'same-origin',cache:'no-store'});if(res.status===401){$('dashboard').style.display='none';$('loginCard').style.display='block';return;}const data=await res.json();if(!res.ok)throw new Error(data.error||'No se pudieron cargar los datos');render(data);$('loginCard').style.display='none';$('dashboard').style.display='block';}catch(err){alert(err.message)}}
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();$('error').textContent='';const pass=$('password').value;try{const res=await fetch('/api/admin/login',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:pass})});const data=await res.json();if(!res.ok)throw new Error(data.error||'Error de acceso');$('password').value='';await load();}catch(err){$('error').textContent=err.message;}});
$('days').addEventListener('change',load);$('refresh').addEventListener('click',load);
$('logout').addEventListener('click',async()=>{await fetch('/api/admin/logout',{method:'POST',credentials:'same-origin'});$('dashboard').style.display='none';$('loginCard').style.display='block';});
setInterval(()=>{if($('dashboard').style.display==='block')load()},60000);load();
</script></body></html>`;
