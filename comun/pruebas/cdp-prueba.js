// Prueba automática de TRAMO Ejes por Chrome DevTools Protocol (sirve para Chrome headless y para Electron).
// Uso: node cdp-prueba.js <puerto-depuracion> <carpeta-capturas> [ancho] [alto] [prefijo]
'use strict';
const fs = require('fs'), path = require('path');
const [, , puerto = '9222', dir = 'capturas', ancho = '1280', alto = '900', pref = 'web'] = process.argv;
fs.mkdirSync(dir, { recursive: true });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  let objetivo;
  for (let i = 0; i < 60 && !objetivo; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${puerto}/json`)).json(); objetivo = l.find((t) => t.type === 'page' && /index\.html|127\.0\.0\.1/.test(t.url)); } catch (e) { /* aún no */ }
    if (!objetivo) await espera(500);
  }
  if (!objetivo) throw new Error('No encuentro la página');
  const ws = new WebSocket(objetivo.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0; const pend = new Map();
  ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } });
  const cmd = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => { const r = await cmd('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails)); return r.result.result.value; };
  let n = 0;
  const foto = async (nombre, completa) => {
    await espera(350);
    let p = {};
    if (completa) { const h = await ev('document.documentElement.scrollHeight'); p = { clip: { x: 0, y: 0, width: Number(ancho), height: Math.min(h, 6000), scale: 1 }, captureBeyondViewport: true }; }
    const r = await cmd('Page.captureScreenshot', Object.assign({ format: 'png' }, p));
    const f = path.join(dir, `${pref}-${String(++n).padStart(2, '0')}-${nombre}.png`); fs.writeFileSync(f, Buffer.from(r.result.data, 'base64')); console.log('captura', f);
  };
  const clic = (sel) => ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}); if(!e) throw new Error('falta ${sel}'); e.click(); return true})()`);
  if (pref === 'web' || pref === 'movil') await cmd('Emulation.setDeviceMetricsOverride', { width: Number(ancho), height: Number(alto), deviceScaleFactor: pref === 'movil' ? 2 : 1, mobile: pref === 'movil' });
  await ev('localStorage.clear(); location.reload(); true'); await espera(1200);
  await foto('inicio');
  const perfiles = [
    { p: [3, 3, 2, 4, 2, 1], v: [1, 2, 2, 3, 1, 2], g: [1, 0, 1, 0, 2, 1], e: [3, 4, 3, 2, 1, 3], c: [1, 0, 1, 3, 0, 1] },
    { p: [3, 4, 3, 4, 3, 2], v: [2, 3, 2, 3, 2, 3], g: [2, 1, 2, 2, 3, 3], e: [3, 4, 3, 3, 2, 4], c: [2, 2, 2, 3, 2, 2] }
  ];
  for (let k = 0; k < perfiles.length; k++) {
    await clic('[data-accion="empezar"]'); await espera(300);
    if (k === 0) await foto('datos');
    await ev(`document.getElementById('nombre').value='Ferretería Ejemplo'; document.querySelector('input[name=tipo][value=producto]').click(); true`);
    await ev(`document.querySelector('#f-datos button[type=submit]').click(); true`); await espera(300);
    if (k === 0) {   // probar la validación: enviar sin responder
      await ev(`document.querySelector('#f-eje button[type=submit]').click(); true`); await espera(300);
      const err = await ev(`!document.getElementById('err-eje').hidden && document.querySelectorAll('.pregunta.falta').length`);
      console.log('validación eje vacío ->', err, 'preguntas marcadas');
    }
    const pr = perfiles[k];
    for (const [i, clave] of ['p', 'v', 'g', 'e', 'c'].entries()) {
      await ev(`(()=>{const fs=[...document.querySelectorAll('#f-eje fieldset.pregunta')]; const v=${JSON.stringify(pr[clave])}; fs.forEach((f,j)=>f.querySelector('input[value="'+v[j]+'"]').click()); return fs.length})()`);
      if (k === 0 && (i === 0 || i === 2)) await foto('eje-' + clave);
      await ev(`document.querySelector('#f-eje button[type=submit]').click(); true`); await espera(250);
    }
    if (k === 0) { await ev(`document.querySelector('input[name=precio]').click(); true`); await foto('aparte'); }
    await ev(`document.querySelector('#f-aparte button[type=submit]').click(); true`); await espera(500);
    const res = await ev(`[...document.querySelectorAll('.barras li')].map(l=>l.querySelector('.b-nom').textContent.trim()+' = '+l.querySelector('.b-val').textContent.trim()).join(' | ')`);
    console.log(`resultado ${k + 1}:`, res);
    console.log('  recomendaciones:', await ev(`document.querySelectorAll('.rec li').length`), '· historial guardado:', await ev(`JSON.parse(localStorage.getItem('tramoejes.historial.v1')).length`));
    await foto('resultado-' + (k + 1));
    await foto('resultado-' + (k + 1) + '-completo', true);
  }
  await clic('.nav-btn[data-accion="historial"]'); await foto('historial');
  await clic('.nav-btn[data-accion="acerca"]'); await foto('acerca');
  // impresión: comprobar que el CSS de impresión oculta cabecera y botones
  await clic('[data-accion="historial"]'); await espera(200); await clic('[data-accion="ver"]'); await espera(300);
  await cmd('Emulation.setEmulatedMedia', { media: 'print' });
  console.log('impresión: cabecera visible =', await ev(`getComputedStyle(document.querySelector('.cabecera')).display!=='none'`));
  await foto('vista-impresion', true);
  await cmd('Emulation.setEmulatedMedia', { media: '' });
  ws.close(); console.log('PRUEBA OK');
})().catch((e) => { console.error('FALLO', e); process.exit(1); });
