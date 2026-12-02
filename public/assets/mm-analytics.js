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
  function activeSection(){
    const active=document.querySelector('.tab-content.active');
    if(!active)return 'inicio';
    if(active.id==='tab-gestacion')return 'obstetricia';
    if(active.id==='tab-medico')return 'medicina';
    return 'inicio';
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
  function trackGA(eventName, params){
    try {
      if(typeof window.gtag==='function'){
        window.gtag('event', eventName, params||{});
      }
    }catch(e){}
  }
  try {
    if(!sessionStorage.getItem('mm_session_analytics_v5')) {
      sessionStorage.setItem('mm_session_analytics_v5','1');
      report('sesion','sitio');
    }
  }catch(e){ report('sesion','sitio'); }
  report('visita','inicio');
  window.addEventListener('mm:calculator_use',function(evt){
    const d=evt.detail||{};
    const key=d.id||'ninguno';
    const section=d.section||'inicio';
    const toolName=d.name||key;
    report('herramienta',section,key);
    trackGA('calculadora_uso',{herramienta:toolName,calculadora_id:key,seccion:section});
  });
  document.addEventListener('click',function(evt){
    const b=evt.target.closest('button');
    if(!b)return;
    if(b.id==='btnAgendarWA'){
      const select=document.getElementById('agService');
      const key=services[select?.value]||'otros';
      const section=medical.includes(key)?'medicina':key==='otros'?'otros':'obstetricia';
      report('whatsapp',section,key);
      trackGA('whatsapp_click',{origen:'formulario_agendar',servicio_origen:key,seccion:section});
    }else if(b.id==='btnFloatingWA'){
      const section=activeSection();
      report('whatsapp',section,'boton_flotante');
      trackGA('whatsapp_click',{origen:'boton_flotante',servicio_origen:'boton_flotante',seccion:section});
    }else if(b.dataset&&b.dataset.waService){
      const key=b.dataset.waService;
      const section=b.dataset.waSection||activeSection();
      const tool=b.dataset.waTool||key;
      report('whatsapp',section,key);
      trackGA('whatsapp_click',{origen:'calculadora',servicio_origen:key,herramienta_origen:tool,seccion:section});
    }else if(b.classList.contains('nav-item')){
      const text=(b.textContent||'').trim().toLowerCase();
      const section=/obstetricia/.test(text)?'obstetricia':/medicina/.test(text)?'medicina':'inicio';
      report('seccion',section);
    }else if(b.hasAttribute('onclick')&&(b.getAttribute('onclick')||'').includes('solicitarServicioDirecto')){
      report('solicitud','medicina','sueroterapia');
    }else if((b.textContent||'').includes('Solicitar atención')){
      report('solicitud','inicio');
    }
  },true);
})();
