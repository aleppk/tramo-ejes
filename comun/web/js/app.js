/* TRAMO Ejes: lógica de la aplicación. Sin dependencias, sin red, datos solo en localStorage. */
'use strict';
(function () {
  const CLAVE_HIST = 'tramoejes.historial.v1';
  const CLAVE_BORR = 'tramoejes.borrador.v1';
  const $main = document.getElementById('principal');
  const $vivo = document.getElementById('aviso-vivo');
  const esc = (t) => String(t).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const fmtFecha = (iso) => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  const fmtHora = (iso) => new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

  /* ---------- almacenamiento ---------- */
  const leer = (k, def) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const borrar = (k) => { try { localStorage.removeItem(k); } catch (e) { /* nada */ } };

  /* ---------- estado ---------- */
  let st = null;          // diagnóstico en curso
  let pantalla = 'inicio';
  let pila = [];          // para el botón Atrás
  let vistaResultado = null;

  function nuevo() {
    return { inicio: new Date().toISOString(), nombre: '', tipo: '', paso: 0, resp: {}, aparte: {} };
  }

  /* ---------- cálculo ---------- */
  function puntuarEje(eje, resp) {
    const val = (p) => (typeof resp[p.id] === 'number' ? resp[p.id] : null);
    if (eje.subindicadores) {
      const grupos = {};
      eje.preguntas.forEach((p) => { const v = val(p); if (v !== null) (grupos[p.s] = grupos[p.s] || []).push(v); });
      const medias = Object.keys(grupos).map((g) => grupos[g].reduce((a, b) => a + b, 0) / grupos[g].length);
      if (!medias.length) return { valor: 0 };
      const subs = {};
      Object.keys(grupos).forEach((g) => { subs[g] = Math.round((grupos[g].reduce((a, b) => a + b, 0) / grupos[g].length / 4) * 100); });
      return { valor: Math.round((medias.reduce((a, b) => a + b, 0) / medias.length / 4) * 100), subs };
    }
    const vs = eje.preguntas.map(val).filter((v) => v !== null);
    return { valor: vs.length ? Math.round((vs.reduce((a, b) => a + b, 0) / vs.length / 4) * 100) : 0 };
  }
  const nivel = (v) => NIVELES.find((n) => v >= n.min);

  function calcular(d) {
    const ejes = EJES.map((e) => { const r = puntuarEje(e, d.resp); return { id: e.id, n: e.n, nombre: e.nombre, valor: r.valor, subs: r.subs || null, nivel: nivel(r.valor).id }; });
    return ejes;
  }

  function recomendaciones(eje, resp) {
    // Las 3 preguntas con peor respuesta del eje (solo las que no están en «Sí, claramente»).
    return eje.preguntas
      .map((p, i) => ({ p, v: typeof resp[p.id] === 'number' ? resp[p.id] : 4, i }))
      .filter((x) => x.v < 4)
      .sort((a, b) => a.v - b.v || a.i - b.i)
      .slice(0, 3)
      .map((x) => x.p.c);
  }

  /* ---------- navegación ---------- */
  function ir(p, opts) {
    if (pantalla !== p && !(opts && opts.sinPila)) pila.push(pantalla);
    pantalla = p;
    render();
    window.scrollTo(0, 0);
    const h = $main.querySelector('h1, h2');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  function atras() {
    if (pantalla === 'eje' && st && st.paso > 0) { st.paso--; guardar(CLAVE_BORR, st); render(); window.scrollTo(0, 0); return true; }
    if (pantalla === 'aparte' && st) { st.paso = EJES.length - 1; pantalla = 'eje'; render(); window.scrollTo(0, 0); return true; }
    if (pila.length) { pantalla = pila.pop(); render(); window.scrollTo(0, 0); return true; }
    if (pantalla !== 'inicio') { pantalla = 'inicio'; render(); return true; }
    return false;
  }
  window.tramoAtras = atras;   // lo usa la app Android con el botón Atrás del sistema

  function anunciar(t) { $vivo.textContent = ''; setTimeout(() => { $vivo.textContent = t; }, 30); }

  function abrirExterno(url) {
    if (window.tramoEscritorio && window.tramoEscritorio.abrir) { window.tramoEscritorio.abrir(url); return; }
    if (window.TramoAndroid && window.TramoAndroid.abrir) { window.TramoAndroid.abrir(url); return; }
    window.open(url, '_blank', 'noopener');
  }
  function imprimir() {
    if (window.TramoAndroid && window.TramoAndroid.imprimir) { window.TramoAndroid.imprimir(document.title); return; }
    if (window.tramoEscritorio && window.tramoEscritorio.guardarPdf) { window.tramoEscritorio.guardarPdf(); return; }
    window.print();
  }

  /* ---------- plantillas ---------- */
  const cta = () => `
    <section class="cta" aria-labelledby="cta-t">
      <h2 id="cta-t">¿Hablamos de tu caso?</h2>
      <p>Este resultado es un punto de partida. Analizamos tu negocio y te indicamos por dónde empezar. La primera consulta es gratuita.</p>
      <div class="botones">
        <a class="btn btn-claro" href="${ENLACES.web}" data-externo>Pide tu consulta gratuita</a>
        <a class="btn btn-borde-claro" href="${ENLACES.whatsapp}" data-externo>Escríbenos por WhatsApp</a>
      </div>
    </section>`;

  const aviso = () => `<p class="aviso"><strong>Orientativo.</strong> Este autodiagnóstico no sustituye un análisis profesional de tu negocio. Sirve para ver dónde mirar primero.</p>`;

  function vInicio() {
    const hist = leer(CLAVE_HIST, []);
    const borr = leer(CLAVE_BORR, null);
    return `
    <section class="hero">
      <p class="antetitulo">Autodiagnóstico para pymes y autónomos</p>
      <h1>¿Qué eje de tu negocio falla?</h1>
      <p class="entradilla">Cuando algo no funciona, pero no está claro qué, conviene mirar el negocio completo. Responde a 30 preguntas sencillas sobre los 5 ejes y verás dónde está más flojo.</p>
      <div class="botones">
        <button class="btn btn-primario" type="button" data-accion="empezar">Empezar el diagnóstico</button>
        ${borr && borr.paso !== undefined ? `<button class="btn btn-borde" type="button" data-accion="continuar">Continuar el que dejaste a medias</button>` : ''}
        ${hist.length ? `<button class="btn btn-borde" type="button" data-accion="historial">Ver diagnósticos anteriores (${hist.length})</button>` : ''}
      </div>
      <p class="nota">Unos 8 minutos. Sin registro. Tus respuestas se quedan en este dispositivo.</p>
    </section>
    <section aria-labelledby="ejes-t">
      <h2 id="ejes-t" class="h-seccion">Los 5 ejes</h2>
      <p class="sub">No tienen el mismo peso. Algunos influyen más que otros, pero si uno falla por completo, arrastra a los demás.</p>
      <ol class="lista-ejes">
        ${EJES.map((e) => `<li class="tarjeta eje-tarjeta"><span class="num">${e.n}</span><div><h3>${e.nombre}</h3><p>${esc(e.lema)} ${esc(e.intro)}</p></div></li>`).join('')}
      </ol>
    </section>
    ${aviso()}`;
  }

  function vDatos() {
    return `
    <section class="tarjeta formulario">
      <p class="antetitulo">Antes de empezar</p>
      <h1>Tu negocio</h1>
      <form id="f-datos" novalidate>
        <label class="campo"><span>Nombre del negocio <em>(opcional, solo para tu historial)</em></span>
          <input type="text" id="nombre" maxlength="60" autocomplete="organization" value="${esc(st.nombre)}"></label>
        <fieldset class="opciones-tipo">
          <legend>¿A qué se dedica sobre todo?</legend>
          ${TIPOS_NEGOCIO.map((t) => `<label class="opcion-tipo"><input type="radio" name="tipo" value="${t.id}" ${st.tipo === t.id ? 'checked' : ''}><span><strong>${t.t}</strong><small>${t.d}</small></span></label>`).join('')}
        </fieldset>
        <p class="error" id="err-tipo" hidden>Elige una opción para continuar.</p>
        <div class="botones"><button class="btn btn-primario" type="submit">Empezar con el eje 01</button></div>
      </form>
    </section>`;
  }

  function vEje() {
    const e = EJES[st.paso];
    const total = EJES.reduce((a, x) => a + x.preguntas.length, 0);
    const hechas = Object.keys(st.resp).length;
    return `
    <div class="progreso" role="group" aria-label="Progreso">
      <div class="pasos">${EJES.map((x, i) => `<span class="paso ${i < st.paso ? 'hecho' : i === st.paso ? 'actual' : ''}" ${i === st.paso ? 'aria-current="step"' : ''}>${x.n}<span class="sr"> ${x.nombre}</span></span>`).join('')}</div>
      <div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${hechas}" aria-label="Preguntas respondidas"><span data-w="${Math.round((hechas / total) * 100)}"></span></div>
    </div>
    <section class="tarjeta">
      <p class="antetitulo">Eje ${e.n} de 05</p>
      <h1>${e.nombre}</h1>
      <p class="entradilla">${esc(e.lema)} ${esc(e.intro)}</p>
      <p class="instruccion">¿Hasta qué punto es cierto en tu negocio?</p>
      <form id="f-eje" novalidate>
        ${e.preguntas.map((p, i) => `
        <fieldset class="pregunta" id="q-${p.id}">
          <legend><span class="q-num">${i + 1}.</span> ${esc(p.t)}</legend>
          <div class="escala">
            ${ESCALA.map((o) => `<label class="op"><input type="radio" name="${p.id}" value="${o.v}" ${st.resp[p.id] === o.v ? 'checked' : ''}><span>${o.t}</span></label>`).join('')}
          </div>
        </fieldset>`).join('')}
        <p class="error" id="err-eje" hidden>Te falta alguna respuesta (marcada en rojo).</p>
        <div class="botones">
          <button class="btn btn-borde" type="button" data-accion="atras">Atrás</button>
          <button class="btn btn-primario" type="submit">${st.paso < EJES.length - 1 ? `Siguiente: ${EJES[st.paso + 1].nombre}` : 'Último paso'}</button>
        </div>
      </form>
    </section>`;
  }

  function vAparte() {
    return `
    <section class="tarjeta">
      <p class="antetitulo">Último paso</p>
      <h1>Fuera de los 5 ejes</h1>
      <p class="entradilla">Hay asuntos que atraviesan todo el negocio y conviene nombrar aparte. Marca los que te suenen. Si ninguno, sigue sin marcar nada.</p>
      <form id="f-aparte">
        <fieldset class="checks"><legend class="sr">Otros asuntos</legend>
          ${APARTE.map((a) => `<label class="check"><input type="checkbox" name="${a.id}" ${st.aparte[a.id] ? 'checked' : ''}><span>${esc(a.t)}</span></label>`).join('')}
        </fieldset>
        <div class="botones">
          <button class="btn btn-borde" type="button" data-accion="atras">Atrás</button>
          <button class="btn btn-primario" type="submit">Ver mi resultado</button>
        </div>
      </form>
    </section>`;
  }

  function resumenTexto(ejes, tipo) {
    const ord = ejes.slice().sort((a, b) => b.valor - a.valor);
    const fuerte = ord[0], debil = ord[ord.length - 1];
    const alertas = ejes.filter((e) => e.nivel === 'alerta');
    const dif = fuerte.valor - debil.valor;
    const partes = [];
    if (dif < 10) partes.push(`Tu perfil está bastante equilibrado: los cinco ejes se mueven en un margen de ${dif} puntos.`);
    else partes.push(`Tu eje más fuerte es <strong>${fuerte.nombre}</strong> (${fuerte.valor}) y el más flojo, <strong>${debil.nombre}</strong> (${debil.valor}). Hay ${dif} puntos de diferencia entre ambos.`);
    if (alertas.length) partes.push(`${alertas.length === 1 ? 'Un eje está' : alertas.length + ' ejes están'} en alerta (${alertas.map((a) => a.nombre).join(', ')}): ahí puede haber un fallo de base, no solo algo que pulir. Es lo primero que conviene mirar.`);
    else if (debil.valor < 50) partes.push(`Ningún eje está en alerta, pero ${debil.nombre} ya puede estar frenando a los demás.`);
    else partes.push('Ningún eje está en alerta. El trabajo ahora es afinar el más flojo y repetir la medición dentro de unos meses.');
    if (tipo === 'servicio') partes.push('En un negocio sobre todo de servicios, el eje Proveedor suele pesar menos que en uno de producto físico. Tenlo en cuenta al leerlo.');
    return partes.map((p) => `<p>${p}</p>`).join('');
  }

  function vResultado() {
    const d = vistaResultado;
    const ejes = d.ejes;
    const hist = leer(CLAVE_HIST, []);
    const idx = hist.findIndex((h) => h.id === d.id);
    const previo = idx >= 0 && idx + 1 < hist.length ? hist[idx + 1] : null;   // el historial va del más nuevo al más viejo
    const ord = ejes.slice().sort((a, b) => b.valor - a.valor);
    const fuerte = ord[0], debil = ord[ord.length - 1];
    const flojos = ejes.filter((e) => e.valor < 60);
    const aRecomendar = (flojos.length ? flojos : [debil]).slice().sort((a, b) => a.valor - b.valor);
    const aparte = APARTE.filter((a) => d.aparte && d.aparte[a.id]);
    const tipoTxt = (TIPOS_NEGOCIO.find((t) => t.id === d.tipo) || {}).t || '';
    return `
    <article class="resultado">
      <header class="res-cab">
        <p class="antetitulo">Resultado del autodiagnóstico</p>
        <h1>${d.nombre ? esc(d.nombre) : 'Tu perfil de los 5 ejes'}</h1>
        <p class="meta">${fmtFecha(d.fecha)} · ${fmtHora(d.fecha)}${tipoTxt ? ' · ' + esc(tipoTxt) : ''}</p>
      </header>
      <div class="res-rejilla">
        <section class="tarjeta radar-caja" aria-labelledby="perfil-t">
          <h2 id="perfil-t" class="h-tarjeta">Tu perfil</h2>
          ${radarSVG(ejes, { previo: previo ? previo.ejes.map((e) => e.valor) : null })}
          <p class="leyenda"><span class="ley ley-act"></span> Este diagnóstico ${previo ? `<span class="ley ley-prev"></span> Anterior (${fmtFecha(previo.fecha)})` : ''} <span class="ley ley-alerta"></span> Zona de alerta</p>
        </section>
        <section class="tarjeta" aria-labelledby="puntos-t">
          <h2 id="puntos-t" class="h-tarjeta">Puntuación por eje</h2>
          <ul class="barras">
            ${ejes.map((e) => {
              const pe = previo ? previo.ejes.find((x) => x.id === e.id) : null;
              const delta = pe ? e.valor - pe.valor : null;
              return `<li>
                <div class="b-fila"><span class="b-nom"><span class="num">${e.n}</span> ${e.nombre}</span><span class="b-val">${e.valor}<small>/100</small>${delta !== null && delta !== 0 ? `<span class="delta ${delta > 0 ? 'sube' : 'baja'}" aria-label="${delta > 0 ? 'sube' : 'baja'} ${Math.abs(delta)} respecto al anterior">${delta > 0 ? '▲' : '▼'}${Math.abs(delta)}</span>` : ''}</span></div>
                <div class="b-pista"><span class="b-relleno n-${e.nivel}" data-w="${Math.max(e.valor, 2)}"></span></div>
                <span class="etiqueta n-${e.nivel}">${nivel(e.valor).t}</span>
                ${e.subs ? `<span class="subs">${Object.keys(e.subs).map((k) => `${EJES[2].subindicadores[k]} ${e.subs[k]}`).join(' · ')}</span>` : ''}
              </li>`;
            }).join('')}
          </ul>
        </section>
      </div>
      <section class="tarjeta resumen" aria-labelledby="resumen-t">
        <h2 id="resumen-t" class="h-tarjeta">Resumen</h2>
        <div class="destacados">
          <div class="dest dest-fuerte"><span>Eje más fuerte</span><strong>${fuerte.n} ${fuerte.nombre}</strong><em>${fuerte.valor}/100</em></div>
          <div class="dest dest-debil d-${debil.nivel}"><span>Eje más flojo</span><strong>${debil.n} ${debil.nombre}</strong><em>${debil.valor}/100</em></div>
        </div>
        ${resumenTexto(ejes, d.tipo)}
        <p class="nota">No damos una nota media de todo el negocio. Una media esconde justo el desequilibrio entre ejes que interesa ver.</p>
      </section>
      <section aria-labelledby="rec-t">
        <h2 id="rec-t" class="h-seccion">Por dónde empezar</h2>
        ${aRecomendar.map((e) => {
          const def = EJES.find((x) => x.id === e.id);
          const recs = recomendaciones(def, d.resp);
          return `<div class="tarjeta rec">
            <h3><span class="num">${e.n}</span> ${e.nombre} <span class="etiqueta n-${e.nivel}">${e.valor}/100 · ${nivel(e.valor).t}</span></h3>
            <p class="riesgo">${esc(def.riesgo)}</p>
            <ol>${recs.map((r) => `<li>${esc(r)}</li>`).join('')}</ol>
          </div>`;
        }).join('')}
        ${aparte.length ? `<div class="tarjeta rec rec-aparte"><h3>Además, fuera de los 5 ejes</h3><ul>${aparte.map((a) => `<li><strong>${esc(a.t)}</strong> ${esc(a.c)}</li>`).join('')}</ul></div>` : ''}
      </section>
      ${aviso()}
      <div class="botones no-imprimir">
        <button class="btn btn-primario" type="button" data-accion="imprimir">Imprimir o guardar en PDF</button>
        <button class="btn btn-borde" type="button" data-accion="historial">Historial</button>
        <button class="btn btn-borde" type="button" data-accion="empezar">Nuevo diagnóstico</button>
      </div>
      ${cta()}
      <p class="solo-imprimir">consultoriatramo.com · WhatsApp +34 692 573 580 · La primera consulta es gratuita.</p>
    </article>`;
  }

  function vHistorial() {
    const hist = leer(CLAVE_HIST, []);
    if (!hist.length) return `<section class="tarjeta"><h1>Historial</h1><p>Aún no has guardado ningún diagnóstico. Cuando termines uno, aparecerá aquí para que puedas compararlo con el siguiente.</p><div class="botones"><button class="btn btn-primario" type="button" data-accion="empezar">Empezar el diagnóstico</button></div></section>`;
    return `
    <section>
      <h1>Historial</h1>
      <p class="sub">Repetir el diagnóstico cada pocos meses, con las mismas preguntas, te deja ver si el perfil mejora. Se guarda solo en este dispositivo.</p>
      <ul class="historial">
        ${hist.map((h) => {
          const ord = h.ejes.slice().sort((a, b) => a.valor - b.valor);
          return `<li class="tarjeta h-item">
            <div class="h-mini">${radarSVG(h.ejes, { tam: 120, etiquetas: false })}</div>
            <div class="h-info">
              <h2 class="h-tarjeta">${h.nombre ? esc(h.nombre) : 'Diagnóstico'}</h2>
              <p class="meta">${fmtFecha(h.fecha)} · ${fmtHora(h.fecha)}</p>
              <p class="h-ejes">${h.ejes.map((e) => `<span class="chip n-${e.nivel}">${e.nombre} ${e.valor}</span>`).join('')}</p>
              <p class="meta">Más flojo: ${ord[0].nombre}</p>
            </div>
            <div class="h-acc">
              <button class="btn btn-primario btn-peq" type="button" data-accion="ver" data-id="${h.id}">Ver</button>
              <button class="btn btn-borde btn-peq" type="button" data-accion="eliminar" data-id="${h.id}" aria-label="Eliminar el diagnóstico del ${fmtFecha(h.fecha)}">Eliminar</button>
            </div>
          </li>`;
        }).join('')}
      </ul>
    </section>`;
  }

  function vAcerca() {
    return `
    <section class="tarjeta prosa">
      <h1>Acerca de TRAMO Ejes</h1>
      <p>TRAMO Ejes es un autodiagnóstico basado en los 5 ejes con los que en TRAMO analizamos cualquier negocio: Producto, Proveedor, Gestión, Escaparate y Cliente.</p>
      <h2>Cómo se calcula</h2>
      <p>Cada respuesta vale de 0 («No») a 4 («Sí, claramente»). La puntuación de cada eje es la media pasada a una escala de 0 a 100. Gestión abarca más terreno que los demás, así que se puntúa por partes (organización, escalabilidad, revisión e implementación) y después se combinan, para que no salga peor solo por ser más amplio.</p>
      <ul>${NIVELES.slice().reverse().map((n, i, a) => `<li><span class="etiqueta n-${n.id}">${n.t}</span> ${i < a.length - 1 ? `de ${n.min} a ${a[i + 1].min - 1}` : `de ${n.min} a 100`}. ${n.d}</li>`).join('')}</ul>
      <p>Un eje por debajo de 25 apunta a un fallo de base, no a una mejora pequeña.</p>
      <h2>Tus datos</h2>
      <p>No hay cuentas ni registro. La aplicación funciona sin conexión y no envía tus respuestas a ningún sitio: se guardan solo en este dispositivo. Puedes borrar cualquier diagnóstico desde el historial.</p>
      <h2>Aviso</h2>
      <p>El resultado es orientativo y depende de tus respuestas. No sustituye un análisis profesional de tu negocio ni asesoramiento legal, fiscal o financiero.</p>
      <p class="meta">Versión 1.0.0 · TRAMO · Amador Luengo y equipo · Benidorm</p>
    </section>
    ${cta()}`;
  }

  /* ---------- render ---------- */
  function render() {
    let html = '';
    if (pantalla === 'inicio') html = vInicio();
    else if (pantalla === 'datos') html = vDatos();
    else if (pantalla === 'eje') html = vEje();
    else if (pantalla === 'aparte') html = vAparte();
    else if (pantalla === 'resultado') html = vResultado();
    else if (pantalla === 'historial') html = vHistorial();
    else if (pantalla === 'acerca') html = vAcerca();
    $main.innerHTML = html;
    $main.querySelectorAll('[data-w]').forEach((el) => { el.style.width = el.getAttribute('data-w') + '%'; });
    document.body.setAttribute('data-pantalla', pantalla);
    document.querySelectorAll('.nav-btn').forEach((b) => b.setAttribute('aria-current', b.dataset.accion === pantalla ? 'page' : 'false'));
  }

  /* ---------- eventos ---------- */
  document.addEventListener('click', (ev) => {
    const ext = ev.target.closest('a[data-externo]');
    if (ext) { ev.preventDefault(); abrirExterno(ext.href); return; }
    const b = ev.target.closest('[data-accion]');
    if (!b) return;
    const a = b.dataset.accion;
    if (a === 'inicio') { pila = []; ir('inicio', { sinPila: true }); }
    else if (a === 'empezar') { st = nuevo(); borrar(CLAVE_BORR); ir('datos'); }
    else if (a === 'continuar') { st = leer(CLAVE_BORR, null) || nuevo(); ir(st.tipo ? (st.paso >= EJES.length ? 'aparte' : 'eje') : 'datos'); }
    else if (a === 'atras') atras();
    else if (a === 'historial') ir('historial');
    else if (a === 'acerca') ir('acerca');
    else if (a === 'imprimir') imprimir();
    else if (a === 'ver') { const h = leer(CLAVE_HIST, []).find((x) => x.id === b.dataset.id); if (h) { vistaResultado = h; ir('resultado'); } }
    else if (a === 'eliminar') {
      if (window.confirm('¿Eliminar este diagnóstico del historial? No se puede deshacer.')) {
        guardar(CLAVE_HIST, leer(CLAVE_HIST, []).filter((x) => x.id !== b.dataset.id)); render(); anunciar('Diagnóstico eliminado.');
      }
    }
  });

  document.addEventListener('change', (ev) => {
    const t = ev.target;
    if (pantalla === 'eje' && t.type === 'radio') {
      st.resp[t.name] = Number(t.value);
      const fs = t.closest('.pregunta'); if (fs) fs.classList.remove('falta');
      guardar(CLAVE_BORR, st);
      const total = EJES.reduce((a, x) => a + x.preguntas.length, 0);
      const bar = $main.querySelector('.barra'); const hechas = Object.keys(st.resp).length;
      if (bar) { bar.setAttribute('aria-valuenow', hechas); bar.firstElementChild.style.width = Math.round((hechas / total) * 100) + '%'; }
    }
  });

  document.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = ev.target;
    if (f.id === 'f-datos') {
      const tipo = (f.querySelector('input[name="tipo"]:checked') || {}).value;
      st.nombre = f.querySelector('#nombre').value.trim();
      if (!tipo) { const e = f.querySelector('#err-tipo'); e.hidden = false; f.querySelector('input[name="tipo"]').focus(); anunciar(e.textContent); return; }
      st.tipo = tipo; st.paso = 0; guardar(CLAVE_BORR, st); ir('eje');
    } else if (f.id === 'f-eje') {
      const e = EJES[st.paso];
      const faltan = e.preguntas.filter((p) => typeof st.resp[p.id] !== 'number');
      if (faltan.length) {
        faltan.forEach((p) => document.getElementById('q-' + p.id).classList.add('falta'));
        f.querySelector('#err-eje').hidden = false;
        const primera = document.querySelector('#q-' + faltan[0].id + ' input'); primera.focus(); primera.closest('fieldset').scrollIntoView({ block: 'center' });
        anunciar(`Faltan ${faltan.length} respuestas en este eje.`);
        return;
      }
      if (st.paso < EJES.length - 1) { st.paso++; guardar(CLAVE_BORR, st); pantalla = 'eje'; render(); window.scrollTo(0, 0); const h = $main.querySelector('h1'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); anunciar(`Eje ${EJES[st.paso].n}: ${EJES[st.paso].nombre}`); }
      else { st.paso = EJES.length; guardar(CLAVE_BORR, st); ir('aparte'); }
    } else if (f.id === 'f-aparte') {
      APARTE.forEach((a) => { st.aparte[a.id] = f.querySelector(`input[name="${a.id}"]`).checked; });
      const reg = { id: 'd' + Date.now().toString(36), fecha: new Date().toISOString(), nombre: st.nombre, tipo: st.tipo, resp: st.resp, aparte: st.aparte, ejes: calcular(st) };
      const hist = leer(CLAVE_HIST, []); hist.unshift(reg);
      const ok = guardar(CLAVE_HIST, hist.slice(0, 50));
      borrar(CLAVE_BORR); st = null;
      vistaResultado = reg; pila = ['inicio']; pantalla = 'resultado'; render(); window.scrollTo(0, 0);
      anunciar(ok ? 'Diagnóstico guardado en el historial.' : 'No se pudo guardar en el historial.');
      const h = $main.querySelector('h1'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    }
  });

  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && pantalla !== 'inicio') atras(); });

  // PWA: el service worker solo tiene sentido servido por http(s). En Windows y Android se carga desde archivos locales.
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
  }

  render();
})();
