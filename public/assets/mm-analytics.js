/* Estadisticas anonimas de Manos Milagrosas. No recopila nombres, distritos,
   fechas de gestacion, presion arterial, IMC, contenido de formularios ni mensajes. */
(function () {
  'use strict';
  const ENDPOINT='/api/event';
  const services={
    'Consulta Médica General a Domicilio':'consulta_medica',
    'Colocación de Suero Endovenoso / Hidratación':'sueroterapia',
    'Inyectables (IM, SC) o Curación de Heridas':'curaciones',
    'Control y Seguimiento del Adulto Mayor':'adulto_mayor',
    'Teleconsulta Médica Online':'telemedicina',
    'Control Prenatal y Monitoreo Fetal a Domicilio':'control_prenatal',
    'Asesoría en Lactancia Materna y Posparto':'lactancia',
    'Orientación en Métodos Anticonceptivos':'anticoncepcion',
    'Teleconsulta Obstétrica Online':'teleobstetricia'
  };
  const medical=['consulta_medica','sueroterapia','curaciones','adulto_mayor','telemedicina'];
  function source(){
    const u=new URLSearchParams(location.search);
    let s=(u.get('utm_source')||'').toLowerCase().slice(0,60);
    if(!s){try{s=new URL(document.referrer).hostname.toLowerCase()}catch(e){s='directo'}}
    if(/facebook|fb|meta/.test(s))return 'facebook';
    if(/instagram|ig/.test(s))return 'instagram';
    if(/tiktok/.test(s))return 'tiktok';
    if(/google|bing|yahoo/.test(s))return 'buscador';
    if(s==='directo'||!s||s===location.hostname)return 'directo';
    return 'otros';
  }
  const origen=source();
  function report(type, section='inicio', service='ninguno'){
    const data=JSON.stringify({type, section, source:origen, service});
    try {
      if(navigator.sendBeacon){
        const blob=new Blob([data],{type:'text/plain;charset=UTF-8'});
        if(navigator.sendBeacon(ENDPOINT,blob)) return;
      }
      fetch(ENDPOINT,{method:'POST',body:data,headers:{'Content-Type':'text/plain;charset=UTF-8'},keepalive:true,credentials:'same-origin'}).catch(()=>{});
    }catch(e){}
  }
  try {
    if(!sessionStorage.getItem('mm_session_analytics_v5')) {
      sessionStorage.setItem('mm_session_analytics_v5','1');
      report('sesion','sitio');
    }
  }catch(e){ report('sesion','sitio'); }
  report('visita','inicio');
  document.addEventListener('click',function(evt){
    const b=evt.target.closest('button');
    if(!b)return;
    if(b.id==='btnAgendarWA'){
      const select=document.getElementById('agService');
      const key=services[select?.value]||'otros';
      report('whatsapp',medical.includes(key)?'medicina':key==='otros'?'otros':'obstetricia',key);
    }else if(b.classList.contains('nav-item')){
      const text=(b.textContent||'').trim().toLowerCase();
      const section=/obstetricia/.test(text)?'obstetricia':/medicina/.test(text)?'medicina':'inicio';
      report('seccion',section);
    }else if(b.hasAttribute('onclick')&&(b.getAttribute('onclick')||'').includes('solicitarServicioDirecto')){
      report('solicitud','medicina','sueroterapia');
    }else if(['btnCalcularGest','btnCheckBP','btnCalcIMC','btnContraccion'].includes(b.id)){
      const section=b.id==='btnCalcularGest'||b.id==='btnContraccion'?'obstetricia':'medicina';
      report('herramienta',section);
    }else if((b.textContent||'').includes('Solicitar atención')){
      report('solicitud','inicio');
    }
  },true);
})();
