/* ============================================================
   PESTAÑAS DEL PANEL ADMIN (autónomo y a prueba de fallos)
   - Delegación de eventos en document: funciona aunque los botones
     se vuelvan a dibujar y NO depende de que el resto del script
     haya cargado sin errores.
   - Marca el botón activo y muestra solo su panel (con !important,
     para que ninguna regla de styles.css lo pise).
   ============================================================ */
(function pestanasAdmin() {
  'use strict';
  function mostrarPestana(btn) {
    const id = btn && btn.getAttribute('data-tab');
    const panel = id && document.getElementById(id);
    if (!panel) return;

    // 1) Botones: solo el pulsado queda activo
    document.querySelectorAll('.admin-tab').forEach(function (b) {
      const on = (b === btn);
      b.classList.toggle('active', on);
      b.classList.toggle('btn-primary', on);
      b.classList.toggle('btn-ghost', !on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    // 2) Paneles: oculta todos y muestra el elegido
    document.querySelectorAll('.admin-panel').forEach(function (p) {
      const on = (p === panel);
      p.classList.toggle('active', on);
      p.hidden = !on;
      p.style.setProperty('display', on ? 'block' : 'none', 'important');
    });

    // 3) Refrescos propios de cada sección (un fallo aquí no rompe el cambio de pestaña)
    function seguro(fn) { try { fn(); } catch (e) { console.warn('Pestaña ' + id + ':', e); } }
    if (id === 'tab-galeria'      && typeof renderAdminGaleria === 'function') seguro(renderAdminGaleria);
    if (id === 'tab-videos'       && typeof renderAdminVideos  === 'function') seguro(renderAdminVideos);
    if (id === 'tab-musica'       && typeof renderListaAudios  === 'function') seguro(renderListaAudios);
    if (id === 'tab-estadisticas' && typeof KPI !== 'undefined' && KPI && typeof KPI.cargarEstadisticas === 'function') seguro(function () { KPI.cargarEstadisticas(); });

    // 4) Lleva suavemente la vista al inicio de la sección elegida
    seguro(function () {
      const barra = btn.closest('.admin-tabs') || btn;
      const y = barra.getBoundingClientRect().top + window.pageYOffset - 70;
      if (Math.abs(window.pageYOffset - y) > 8) window.scrollTo({ top: Math.max(y, 0), behavior: 'smooth' });
    });
  }

  document.addEventListener('click', function (e) {
    const btn = e.target.closest ? e.target.closest('.admin-tab') : null;
    if (!btn) return;
    e.preventDefault();
    mostrarPestana(btn);
  });

  // Estado inicial coherente: la pestaña marcada como activa (o la primera) y su panel
  function inicial() {
    const act = document.querySelector('.admin-tab.active') || document.querySelector('.admin-tab');
    if (!act) return;
    const id = act.getAttribute('data-tab');
    document.querySelectorAll('.admin-panel').forEach(function (p) {
      const on = (p.id === id);
      p.classList.toggle('active', on);
      p.hidden = !on;
      p.style.setProperty('display', on ? 'block' : 'none', 'important');
    });
    document.querySelectorAll('.admin-tab').forEach(function (b) {
      b.setAttribute('aria-selected', b === act ? 'true' : 'false');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicial);
  else inicial();
})();

/* ============================================================
   MENÚ MÓVIL
   ============================================================ */
const menuBtn = document.querySelector('.menu-btn');
const menu    = document.getElementById('menu');
menuBtn?.addEventListener('click', () => {
  const abierto = menu.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', abierto);
});
menu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  menu.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
}));

/* ============================================================
   REVELADO AL SCROLL
   ============================================================ */
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
}

/* ============================================================
   CONTADORES
   ============================================================ */
const contadores = document.querySelectorAll('[data-target]');
if ('IntersectionObserver' in window && contadores.length) {
  const ioNum = new IntersectionObserver((entradas) => {
    entradas.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const objetivo = parseInt(el.dataset.target, 10);
      const duracion = 1500;
      const inicio = performance.now();
      const paso = (ahora) => {
        const p = Math.min((ahora - inicio) / duracion, 1);
        const suave = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(objetivo * suave).toLocaleString('es-EC');
        if (p < 1) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
      ioNum.unobserve(el);
    });
  }, { threshold: 0.6 });
  contadores.forEach(c => ioNum.observe(c));
} else {
  contadores.forEach(c => c.textContent = c.dataset.target);
}

/* ============================================================
   BARRAS DE TRANSPARENCIA
   ============================================================ */
const barras = document.querySelectorAll('.barra-fill');
if ('IntersectionObserver' in window && barras.length) {
  const ioBar = new IntersectionObserver((entradas) => {
    entradas.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.width = e.target.dataset.width + '%';
        ioBar.unobserve(e.target);
      }
    });
  }, { threshold: 0.4 });
  barras.forEach(b => ioBar.observe(b));
} else {
  barras.forEach(b => b.style.width = b.dataset.width + '%');
}

/* ============================================================
   AÑO FOOTER
   ============================================================ */
{ const _y = document.getElementById('year'); if (_y) { const _a = new Date().getFullYear(); _y.textContent = _a > 2026 ? ('2026–' + _a) : '2026'; } }

/* ============================================================
   GENERADOR DE CARTAS
   ============================================================ */
const ORG = "Hermandad para la Vida";
const CAMPANA = "Campaña Navideña: Rescatando una Sonrisa"; // subtítulo/lema de la edición navideña
const CUENTA = "Aho. 2201925043 Henry Rubio Bco. Pichincha";
const FRASE = '"Compartir una sonrisa es una combinación de bondad y sabiduría." (Burgess Meredith)';
const CORREO_ORG = "rescatandosonrisas11@gmail.com";
// Las claves NO están en este archivo: el acceso se valida EXCLUSIVAMENTE en el servidor (Publicador-Nube.gs, acción verificarClave) con CLAVE_ADMIN y CLAVE_EQUIPO.

/* ============================================================
   PUBLICAR EN LA NUBE (Google Apps Script + Drive)
   Lo que subes en el panel lo ven TODOS los visitantes, pero solo cuando TÚ pulsas “Publicar”.
   Publicar nunca borra nada sin avisarte, y siempre queda una copia anterior para deshacer.
   ============================================================ */
const NUBE_URL = "https://script.google.com/macros/s/AKfycbyggVzSx8jcpYJcrJfa2YC0UazvHe6aFh4pe2MO33JH7sdbvGKmwFj_HWdFiIzpfsxe/exec";   // ← URL de tu Apps Script (termina en /exec). Ver tarjeta ☁️ del panel.
const NUBE_CLAVES = ['hero_img_v1', 'hero2_img_v1', 'destacadas_v1', 'proyectos_meta_v2', 'videos_v1', 'audios_url_v1', 'aliados_publicos_v1', 'meta_campana_2026'];
const NUBE = { datos: null, actualizado: null, estado: 'sin-url', error: '', cargando: null, promptHecho: false };
const NUBE_MAX_AUDIO = 9 * 1024 * 1024;
const _NUBE_ROT = { hero: 'Imagen de portada', fotos: 'Fotos', videos: 'Videos', aliados: 'Aliados', audios: 'Canciones' };

/* La URL fija del código manda siempre: si localStorage guardó una URL vieja o distinta, se sobrescribe con NUBE_URL. */
(function nubeSincronizarUrl() {
  try {
    const fija = String(NUBE_URL || '').trim();
    if (fija && localStorage.getItem('nube_url_v1') !== fija) localStorage.setItem('nube_url_v1', fija);
  } catch (e) { /* sin localStorage: se usa NUBE_URL directamente */ }
})();
function nubeUrl() {
  const fija = String(NUBE_URL || '').trim();
  if (fija) return fija;
  try { return (localStorage.getItem('nube_url_v1') || '').trim(); } catch (e) { return ''; }
}

/* ---------- Transporte CORS-seguro hacia Apps Script ----------
   · POST: cuerpo JSON como text/plain (petición "simple", sin preflight). Nunca application/json.
   · GET de respaldo: solo para verificarClave y estadisticas, por si un navegador bloquea la redirección del POST. */
async function _nubeFetchPost(obj, signal) {
  const r = await fetch(nubeUrl(), {
    method: 'POST', redirect: 'follow', credentials: 'omit', signal,
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(obj)
  });
  return r.json();
}
async function _nubeFetchGet(params, signal) {
  const u = nubeUrl(), q = new URLSearchParams(params); q.set('t', Date.now());
  const r = await fetch(u + (u.indexOf('?') >= 0 ? '&' : '?') + q.toString(), { redirect: 'follow', credentials: 'omit', signal });
  return r.json();
}
/** POST y, solo para acciones con respaldo GET, reintento por GET si el POST falla por red/CORS (TypeError). */
async function _nubeEnviar(obj, signal) {
  try { return await _nubeFetchPost(obj, signal); }
  catch (e) {
    if (e && e.name === 'AbortError') throw e;
    if (obj.accion === 'estadisticas') return _nubeFetchGet({ accion: 'estadisticas', token: obj.token }, signal);
    throw e;
  }
}

/** Igual que localStorage.getItem, pero los visitantes (no administradores) reciben lo publicado en la nube. */
function nubeGet(clave) {
  if (NUBE.datos && !esAdmin() && Object.prototype.hasOwnProperty.call(NUBE.datos, clave)) return NUBE.datos[clave];
  return localStorage.getItem(clave);
}

/** Anota que hay cambios locales sin publicar (solo en modo administrador). */
function nubeMarcarCambios() {
  try { if (!esAdmin()) return; localStorage.setItem('nube_pend_v1', '1'); nubeActualizarPanel(); } catch (e) {}
}

function nubeRefrescarPublico() {
  [renderHeroPublico, renderHero2Publico, renderGaleriaPublica, renderVideosPublicos, renderAliadosPublicos, renderMetaPublica, cargarPistas]
    .forEach(fn => { try { const r = fn(); if (r && r.catch) r.catch(() => {}); } catch (e) { console.warn('Nube/refrescar:', e); } });
}

/* ---------- Lectura ---------- */
async function _nubeLeerNube() {
  const url = nubeUrl();
  if (!url) throw new Error('Falta la URL de la nube');
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const t = ctl ? setTimeout(() => ctl.abort(), 20000) : null;
  try {
    const r = await fetch(url + (url.indexOf('?') >= 0 ? '&' : '?') + 't=' + Date.now(), { signal: ctl ? ctl.signal : undefined });   // GET simple: sin cabeceras personalizadas (evita preflight OPTIONS)
    const j = await r.json();
    if (!j || !j.ok) throw new Error((j && j.error) || 'Respuesta inválida');
    return j;
  } finally { if (t) clearTimeout(t); }
}
function nubeCargar() { return (NUBE.cargando = _nubeCargar()); }
async function _nubeCargar() {
  if (!nubeUrl()) { NUBE.estado = 'sin-url'; nubeActualizarPanel(); return false; }
  NUBE.estado = 'cargando'; nubeActualizarPanel();
  try {
    const j = await _nubeLeerNube();
    NUBE.actualizado = j.actualizado || null;
    if (j.datos && Object.keys(j.datos).length) { NUBE.datos = j.datos; NUBE.estado = 'ok'; nubeRefrescarPublico(); }
    else { NUBE.datos = null; NUBE.estado = 'vacio'; }
    nubeActualizarPanel();
    nubeAlDesbloquear();
    return true;
  } catch (e) {
    NUBE.estado = 'error'; NUBE.error = String((e && e.message) || e);
    console.warn('Nube:', e); nubeActualizarPanel();
    return false;
  }
}

/* ---------- Resúmenes (para comparar y avisar antes de borrar algo) ---------- */
function _nubeParse(v, def) { try { const x = JSON.parse(v); return x == null ? def : x; } catch (e) { return def; } }
function nubeResumen(d) {
  const dest = _nubeParse(d.destacadas_v1, []), proy = _nubeParse(d.proyectos_meta_v2, []);
  const fotos = dest.filter(f => f && f.blobId).length + proy.reduce((n, p) => n + ((p && p.fotos) || []).filter(f => f && f.blobId).length, 0);
  return {
    hero: (d.hero_img_v1 ? 1 : 0) + (d.hero2_img_v1 ? 1 : 0), fotos,
    videos: _nubeParse(d.videos_v1, []).filter(v => v && v.yt).length,
    aliados: _nubeParse(d.aliados_publicos_v1, []).length,
    audios: _nubeParse(d.audios_url_v1, []).length
  };
}
async function nubeResumenLocal() {
  const d = {}; NUBE_CLAVES.forEach(k => { const v = localStorage.getItem(k); if (v !== null) d[k] = v; });
  const r = nubeResumen(d);
  try { r.audios += (await audOp('readonly', st => st.count())) || 0; } catch (e) {}
  return r;
}
function _nubeBajas(nuevo, viejo) {
  return Object.keys(_NUBE_ROT).filter(k => nuevo[k] < viejo[k]).map(k => '• ' + _NUBE_ROT[k] + ': ' + viejo[k] + ' → ' + nuevo[k]);
}
function _nubeFecha(iso) { try { return new Date(iso).toLocaleString('es-EC', { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) { return iso; } }

/* ---------- Utilidades de subida ---------- */
function _nubeHash(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return s.length + '-' + h; }
function _nubeMapa() { try { return JSON.parse(localStorage.getItem('nube_mapa_v1') || '{}'); } catch (e) { return {}; } }
function _nubeGuardarMapa(m) { try { localStorage.setItem('nube_mapa_v1', JSON.stringify(m)); } catch (e) {} }
function nubeUrlFoto(id) { return 'https://lh3.googleusercontent.com/d/' + id + '=w1600'; }
function nubeUrlAudio(id) { return 'https://drive.google.com/uc?export=download&id=' + id; }

async function _nubePost(obj, _reintento) {
  // El panel se abre con la validación local; el servidor (Apps Script) pide además su propio permiso para publicar/leer estadísticas.
  const token = await nubeAsegurarToken();   // reintenta solo (hasta 3 veces) antes de rendirse
  if (!token) {
    const motivo = _tokenUltimoError ? '\nMotivo: ' + _tokenUltimoError : '';
    throw new Error('El panel está abierto, pero el servidor (Apps Script) no entregó el permiso para esta acción. Cierra sesión, vuelve a entrar y repite la acción. Si sigue igual, revisa que las propiedades CLAVE_ADMIN y CLAVE_EQUIPO de tu Apps Script coincidan con tus claves.' + motivo);
  }
  const j = await _nubeEnviar({ token, ...obj });
  if (j && j.codigo === 'SESION') {
    _borrarTokenServidor();
    if (!_reintento && _claveActual()) return _nubePost(obj, true);   // renueva el permiso en silencio y repite una sola vez
    throw new Error('El permiso del servidor venció. Cierra sesión, vuelve a entrar y repite la acción.');
  }
  if (!j || !j.ok) throw new Error((j && j.error) || 'Respuesta inválida del servidor');
  return j;
}
function _nubeLeerDataUrl(blob) {
  return new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ko(r.error); r.readAsDataURL(blob); });
}

/**
 * Reduce la foto a JPEG NÍTIDO: ancho máximo 1200 px y calidad 0.85. Nunca difumina ni pixela:
 * el desenfoque de “Rostros protegidos” es solo un efecto CSS que se quita al tocar la tarjeta.
 */
const FOTO_MAX_ANCHO = 1200, FOTO_CALIDAD = 0.85;
function _nubeComprimir(dataUrl, maxAncho, calidad) {
  return new Promise((ok, ko) => {
    const im = new Image();
    im.onload = () => {
      const k = Math.min(1, (maxAncho || FOTO_MAX_ANCHO) / im.width);
      const w = Math.max(1, Math.round(im.width * k)), h = Math.max(1, Math.round(im.height * k));
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
      x.drawImage(im, 0, 0, w, h);
      ok(c.toDataURL('image/jpeg', calidad || FOTO_CALIDAD));
    };
    im.onerror = () => ko(new Error('No se pudo leer una de las imágenes'));
    im.src = dataUrl;
  });
}
/** Para guardar la portada en el navegador sin llenar el almacenamiento. */
async function nubeReducirDataUrl(dataUrl, max, calidad) { return _nubeComprimir(dataUrl, max || 1600, calidad || 0.86); }
/** Foto subida por el administrador (Destacadas / Proyectos): se guarda nítida a 1200 px, calidad 0.85. */
async function fotoNitidaDeArchivo(file) {
  const crudo = await new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ko(r.error); r.readAsDataURL(file); });
  return _nubeComprimir(crudo, FOTO_MAX_ANCHO, FOTO_CALIDAD);
}

async function _nubeSubirImagen(dataUrl, clave, mapa, prog, maxAncho, calidad) {
  if (mapa[clave]) return mapa[clave];
  prog.n++; prog.say(`Subiendo foto ${prog.n}…`);
  const jpg = await _nubeComprimir(dataUrl, maxAncho || FOTO_MAX_ANCHO, calidad || FOTO_CALIDAD);
  const r = await _nubePost({ accion: 'subir', nombre: 'foto-' + Date.now() + '.jpg', mime: 'image/jpeg', b64: jpg.split(',')[1] });
  return (mapa[clave] = nubeUrlFoto(r.id));
}
async function _nubeFotoDeBlob(blobId, mapa, prog, respaldoUrl, etiqueta) {
  if (!blobId) return '';
  if (/^https?:\/\//i.test(blobId)) return blobId;
  let data = '';
  try { data = await proyGetBlob(blobId); } catch (e) { console.warn('Nube/leer foto:', e); }
  if (!data) {
    if (respaldoUrl && /^https?:\/\//i.test(respaldoUrl)) return respaldoUrl;   // en este equipo no está: se conserva lo ya publicado
    prog.faltan.push(etiqueta || blobId); return '';
  }
  if (typeof data !== 'string') data = await _nubeLeerDataUrl(data);
  // La clave incluye el CONTENIDO (':s' = versión nítida): si reemplazas una foto se vuelve a subir.
  return _nubeSubirImagen(data, 'img:' + blobId + ':' + _nubeHash(data) + ':s', mapa, prog, FOTO_MAX_ANCHO, FOTO_CALIDAD);
}
/**
 * Fotos publicadas por versiones anteriores del sitio con el desenfoque “quemado” en el archivo.
 * Si existe una copia nítida (nitidaId) se usa; si no, se avisa para volver a subir el original.
 * Las fotos publicadas por esta versión llevan sharp:true y no necesitan nada más.
 */
function _nubeOrigenNitido(f, antes, prog, etiqueta) {
  const r = { orig: f.blobId, borrosa: false };
  if (!f.blobId || !/^https?:\/\//i.test(f.blobId)) return r;
  if (f.sharp === true) return r;
  const nitida = f.nitidaId || (antes && antes.nitidaId) || '';
  if (nitida && /^https?:\/\//i.test(nitida)) { f.blobId = nitida; r.orig = nitida; return r; }
  const publicadaBorrosa = f.difuminada === true || !!(antes && antes.privacy && !antes.sharp && antes.blobId === f.blobId);
  if (publicadaBorrosa) { r.borrosa = true; prog.borrosas.push(etiqueta || 'foto'); }
  return r;
}
function _nubeMarcarDifuminada(f, borrosaPendiente) {
  delete f.nitidaId; delete f.reveal;                       // ya no existen: la versión publicada ES la nítida
  if (borrosaPendiente) { f.difuminada = true; delete f.sharp; }
  else { delete f.difuminada; if (f.blobId) f.sharp = true; }
}
function _nubeCancelada(msg) { const e = new Error(msg || 'Publicación cancelada. No se cambió nada.'); e.cancelada = true; return e; }

/* ---------- Publicación (solo administrador) ---------- */
async function nubePublicar(say) {
  if (!nubeUrl()) throw new Error('Primero pega la URL de tu Apps Script y pulsa “Guardar URL”.');
  if (!esAdmin()) throw new Error('Solo la Clave Maestra puede publicar. Si tu sesión venció, vuelve a entrar con tu clave.');
  const prog = { n: 0, say: say || (() => {}), faltan: [], borrosas: [] };
  const mapa = _nubeMapa();
  const datos = {};
  const omitidos = [];
  let guardado = null;
  try {
    prog.say('Comprobando la nube…');
    const nube = await _nubeLeerNube();                         // lectura fresca
    const prev = nube.datos || {};
    const marca = localStorage.getItem('nube_base_v1');
    if (nube.actualizado && marca && nube.actualizado !== marca &&
        !confirm('⚠️ La nube se actualizó el ' + _nubeFecha(nube.actualizado) + ' desde otro equipo o navegador, después de la última vez que sincronizaste este.\n\nSi publicas ahora, esos cambios se reemplazarán por lo de este equipo.\n\n¿Publicar de todos modos?\n(Cancelar = no tocar nada; luego usa “Traer lo publicado”)'))
      throw _nubeCancelada();
    const prevDest = _nubeParse(prev.destacadas_v1, []), prevProy = _nubeParse(prev.proyectos_meta_v2, []);

    // Imagen de portada
    const hero = localStorage.getItem('hero_img_v1') || '';
    datos.hero_img_v1 = !hero ? '' : /^https?:\/\//i.test(hero) ? hero : await _nubeSubirImagen(hero, 'hero:' + _nubeHash(hero), mapa, prog, 1600, 0.86);

    // Segunda imagen de portada (banda panorámica)
    const hero2 = localStorage.getItem('hero2_img_v1') || '';
    datos.hero2_img_v1 = !hero2 ? '' : /^https?:\/\//i.test(hero2) ? hero2 : await _nubeSubirImagen(hero2, 'hero2:' + _nubeHash(hero2), mapa, prog, 1800, 0.86);

    // Galería destacada
    const dest = loadDestacadas().map(f => ({ ...f }));
    for (const f of dest) {
      const antes = prevDest.find(x => x && x.id === f.id);
      const o = _nubeOrigenNitido(f, antes, prog, f.caption);
      f.blobId = await _nubeFotoDeBlob(o.orig, mapa, prog, antes && antes.blobId, f.caption);
      _nubeMarcarDifuminada(f, o.borrosa);
    }
    datos.destacadas_v1 = JSON.stringify(dest);

    // Proyectos
    const proy = JSON.parse(JSON.stringify(loadProyectosMeta()));
    for (const p of proy) {
      const pp = prevProy.find(x => x && x.id === p.id), fs = p.fotos || [];
      for (let i = 0; i < fs.length; i++) {
        const antes = pp && pp.fotos && pp.fotos[i];
        const o = _nubeOrigenNitido(fs[i], antes, prog, fs[i].caption || p.nombre);
        fs[i].blobId = await _nubeFotoDeBlob(o.orig, mapa, prog, antes && antes.blobId, fs[i].caption || p.nombre);
        _nubeMarcarDifuminada(fs[i], o.borrosa);
      }
    }
    datos.proyectos_meta_v2 = JSON.stringify(proy);

    // Videos, aliados, meta
    datos.videos_v1 = JSON.stringify(loadVideos().map(v => ({ ...v, yt: (ytParse(v.yt) || {}).embed || '' })));
    datos.aliados_publicos_v1 = JSON.stringify(aliadosParaPublicar());   // solo nombre/desc: sin correo ni teléfono
    datos.meta_campana_2026 = JSON.stringify(loadMeta());

    if (prog.faltan.length && !confirm('⚠️ En este equipo no se encontraron ' + prog.faltan.length + ' foto(s):\n' + prog.faltan.slice(0, 8).map(x => '• ' + x).join('\n') + '\n\nSi sigues, se QUITARÁN de la web.\n\n¿Continuar?')) throw _nubeCancelada();

    // Música: enlaces (YouTube/MP3) + archivos subidos desde el PC
    const lista = audUrls().map(x => ({ ...x }));
    let locales = [];
    try { locales = (await audOp('readonly', st => st.getAll())) || []; } catch (e) { console.warn('Nube/audio:', e); }
    let na = 0;
    for (const a of locales) {
      if (!a || !a.blob) continue;
      const clave = 'aud:' + a.id + ':' + a.blob.size;
      if (!mapa[clave]) {
        if (a.blob.size > NUBE_MAX_AUDIO) { omitidos.push((a.nombre || 'Audio') + ' (pesa más de 9 MB)'); continue; }
        na++; prog.say(`Subiendo música ${na}…`);
        const dataUrl = await _nubeLeerDataUrl(a.blob);
        const r = await _nubePost({ accion: 'subir', nombre: (a.nombre || 'audio') + '.mp3', mime: a.blob.type || 'audio/mpeg', b64: dataUrl.split(',')[1] });
        mapa[clave] = nubeUrlAudio(r.id);
      }
      lista.push({ id: 'cloud-' + a.id, nombre: a.nombre || 'Villancico', url: mapa[clave] });
    }
    datos.audios_url_v1 = JSON.stringify(lista);

    // Freno de seguridad: avisar si lo que se publica tiene MENOS que lo que hay publicado
    const bajas = _nubeBajas(nubeResumen(datos), nubeResumen(prev));
    if (bajas.length && !confirm('⚠️ Lo que vas a publicar tiene MENOS que lo publicado ahora:\n\n' + bajas.join('\n') + '\n\nSi quitaste algo a propósito, continúa. Si no, cancela y usa “Traer lo publicado”.\n\n¿Publicar de todos modos?')) throw _nubeCancelada();

    prog.say('Guardando y publicando…');
    guardado = await _nubePost({ accion: 'guardar', datos });
  } finally { _nubeGuardarMapa(mapa); }
  try { localStorage.setItem('nube_base_v1', guardado.actualizado || ''); localStorage.removeItem('nube_pend_v1'); localStorage.setItem('nube_ultima_v1', new Date().toISOString()); } catch (e) {}
  return { fotos: prog.n, omitidos, borrosas: prog.borrosas };
}

/** Trae lo publicado a este equipo (útil si administras desde otro computador). */
function nubeTraer() {
  if (!NUBE.datos) return 0;
  let n = 0;
  NUBE_CLAVES.forEach(k => {
    if (!Object.prototype.hasOwnProperty.call(NUBE.datos, k)) return;
    let v = NUBE.datos[k];
    if (k === 'aliados_publicos_v1' && typeof v === 'string' && v) v = _aliadosConContactosLocales(v);   // conserva correos/teléfonos locales
    if (v === '' || v === null) localStorage.removeItem(k); else localStorage.setItem(k, v);
    n++;
  });
  try { localStorage.setItem('nube_base_v1', NUBE.actualizado || ''); localStorage.removeItem('nube_pend_v1'); } catch (e) {}
  return n;
}

/** Al entrar como administrador: pide almacenamiento persistente y, si este equipo está “vacío”, ofrece traer lo publicado. */
async function nubeAlDesbloquear() {
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
  if (!nubeUrl() || NUBE.promptHecho) return;
  try { await NUBE.cargando; } catch (e) {}
  if (!NUBE.datos || localStorage.getItem('nube_base_v1') !== null) { nubeActualizarPanel(); return; }
  NUBE.promptHecho = true;
  const loc = await nubeResumenLocal(), nub = nubeResumen(NUBE.datos);
  const faltan = Object.keys(_NUBE_ROT).filter(k => nub[k] > loc[k]);
  if (faltan.length) {
    if (!estaDesbloqueado()) {
      // Visitante normal: se aplica lo publicado en silencio, sin confirm() ni ventanas emergentes.
      try { nubeTraer(); nubeRefrescarPublico(); } catch (e) { console.warn('Nube/traer:', e); }
    } else {
      // Administrador con sesión: solo se pregunta si el equipo tiene contenido propio que se podría sobrescribir.
      const hayLocal = faltan.some(k => loc[k] > 0);
      if (!hayLocal || confirm('☁️ La nube ya tiene contenido publicado y este equipo tiene menos:\n\n' + faltan.map(k => '• ' + _NUBE_ROT[k] + ': nube ' + nub[k] + ' · este equipo ' + loc[k]).join('\n') + '\n\n¿Traer lo publicado a este equipo? (recomendado)\n\nAceptar = traer lo publicado\nCancelar = seguir con lo de este equipo')) {
        nubeTraer(); location.reload(); return;
      }
    }
  }
  try { localStorage.setItem('nube_base_v1', NUBE.actualizado || ''); } catch (e) {}
  nubeActualizarPanel();
}

/* ---------- Tarjeta ☁️ del panel de administrador ---------- */
function nubeActualizarPanel() {
  const el = document.getElementById('nubeEstado'); if (!el) return;
  const url = nubeUrl();
  let pend = false, marca = null;
  try { pend = localStorage.getItem('nube_pend_v1') === '1'; marca = localStorage.getItem('nube_base_v1'); } catch (e) {}
  const nubeNueva = !!(NUBE.datos && NUBE.actualizado && marca && NUBE.actualizado !== marca);
  let t;
  if (!url) t = '⚪ Sin configurar: por ahora solo tú ves lo que subes.';
  else if (NUBE.estado === 'cargando') t = '⏳ Conectando…';
  else if (NUBE.estado === 'error') t = '🔴 No se pudo conectar (' + NUBE.error + '). Revisa la URL y que la implementación sea “Cualquier persona”.';
  else if (NUBE.estado === 'vacio') t = pend ? '🟠 Tienes cambios sin publicar (la nube aún está vacía).' : '🟡 Conectado, pero aún no has publicado nada.';
  else if (nubeNueva && pend) t = '🟠 Tienes cambios sin publicar y además la nube tiene una versión más reciente (' + _nubeFecha(NUBE.actualizado) + '). Revisa antes de publicar.';
  else if (nubeNueva) t = '🟡 La nube tiene una versión más reciente (' + _nubeFecha(NUBE.actualizado) + ') que la de este equipo. Usa “Traer lo publicado”.';
  else if (pend) t = '🟠 Tienes cambios sin publicar. Los visitantes aún ven la versión anterior.';
  else t = '🟢 Todo publicado' + (NUBE.actualizado ? ' (' + _nubeFecha(NUBE.actualizado) + ')' : '') + '. Los visitantes ven lo mismo que tú.';
  el.textContent = t;
  const lin = document.getElementById('nubeLinea'); if (lin) lin.textContent = 'const NUBE_URL = "' + (url || 'PEGA_AQUI_LA_URL') + '";';
  const aviso = document.getElementById('nubeAvisoHtml');
  if (aviso) aviso.style.display = (url && !NUBE_URL) ? 'block' : 'none';
}

function nubeInitPanel() {
  const $ = id => document.getElementById(id);
  if (!$('nubeCard')) return;
  const log = (m) => { const l = $('nubeLog'); if (l) l.textContent = m; else alert(m); };
  const inp = $('nubeUrlInput'); if (inp) inp.value = nubeUrl();
  $('nubeGuardarUrl')?.addEventListener('click', () => {
    const v = (inp.value || '').trim();
    if (v && !/^https:\/\/script\.google\.com\/.+\/exec/.test(v)) { alert('La URL debe empezar por https://script.google.com/ y terminar en /exec.\nCópiala de “Implementar → Aplicación web”.'); return; }
    try { localStorage.setItem('nube_url_v1', v); } catch (e) {}
    if (NUBE_URL && v !== NUBE_URL) { alert('Este sitio usa la URL fija definida en el código (NUBE_URL). Esa es la que se usará.'); if (inp) inp.value = NUBE_URL; try { localStorage.setItem('nube_url_v1', NUBE_URL); } catch (e) {} }
    nubeActualizarPanel(); nubeCargar();
  });
  $('nubePublicarBtn')?.addEventListener('click', async (ev) => {
    const b = ev.currentTarget, txt = b.textContent;
    b.disabled = true; log('');
    try {
      const r = await nubePublicar(m => { b.textContent = '⏳ ' + m; });
      let msg = '✅ Publicado. Tus visitantes ya ven las fotos, videos y música.' + (r.fotos ? ' (' + r.fotos + ' foto(s) subidas)' : '');
      if (r.omitidos.length) msg += '\n⚠️ No se subieron: ' + r.omitidos.join(', ') + '. Usa un enlace de YouTube o un MP3 más liviano.';
      if (r.borrosas && r.borrosas.length) msg += '\n⚠️ Estas fotos se publicaron con una versión antigua ya difuminada en el archivo y este equipo no tiene el original: ' + r.borrosas.slice(0, 8).join(', ') + '. Vuelve a subir la foto original en Galería y publica otra vez.';
      log(msg); await nubeCargar();
    } catch (e) {
      log(e && e.cancelada ? '↩️ ' + e.message : '❌ No se pudo publicar: ' + ((e && e.message) || e));
    } finally { b.disabled = false; b.textContent = txt; nubeActualizarPanel(); }
  });
  $('nubeCopiarLinea')?.addEventListener('click', async () => {
    const l = 'const NUBE_URL = "' + (nubeUrl() || 'PEGA_AQUI_LA_URL') + '";';
    try { await navigator.clipboard.writeText(l); alert('✅ Línea copiada. Pégala en el código del HTML reemplazando la línea de NUBE_URL.'); }
    catch (e) { prompt('Copia esta línea:', l); }
  });
  $('nubeTraerBtn')?.addEventListener('click', async () => {
    await nubeCargar();
    if (!NUBE.datos) { alert('Todavía no hay nada publicado en la nube.'); return; }
    if (!confirm('Esto reemplazará las fotos, videos, música y ajustes de ESTE navegador por lo que está publicado.\n\n¿Continuar?')) return;
    const n = nubeTraer(); alert('✅ Listo (' + n + ' secciones). Se recargará la página.'); location.reload();
  });
  $('nubeDeshacerBtn')?.addEventListener('click', async () => {
    if (!confirm('¿Volver a la publicación anterior?\n(Si lo pulsas otra vez, vuelves a la actual.)')) return;
    try { await _nubePost({ accion: 'restaurar' }); await nubeCargar(); log('↩️ Listo: se restauró la publicación anterior. Para verla también en este equipo usa “Traer lo publicado”.'); }
    catch (e) { log('❌ No se pudo restaurar: ' + ((e && e.message) || e) + '\n(Si acabas de actualizar el script, recuerda publicar una “Nueva versión” de la implementación.)'); }
  });
  $('nubeLimpiarBtn')?.addEventListener('click', async () => {
    if (!confirm('Se enviarán a la papelera de tu Drive las fotos y canciones que ya no se usan en lo publicado.\n¿Continuar?')) return;
    try {
      const r = await _nubePost({ accion: 'limpiar' });
      const mapa = _nubeMapa();
      Object.keys(mapa).forEach(k => { if ((r.ids || []).some(id => String(mapa[k]).indexOf(id) >= 0)) delete mapa[k]; });
      _nubeGuardarMapa(mapa);
      log('🧹 Listo: ' + (r.eliminados || 0) + ' archivo(s) enviados a la papelera de Drive.');
    } catch (e) { log('❌ No se pudo limpiar: ' + ((e && e.message) || e)); }
  });
  nubeActualizarPanel();
}

/* Imagen de regalo de respaldo: si no existe img/regalo-navidad.png (p. ej. en Google Sites), se dibuja una. */
let _imgRegaloCache = '';
function nubeImgRegalo() {
  if (_imgRegaloCache) return _imgRegaloCache;
  const c = document.createElement('canvas'); c.width = 360; c.height = 360;
  const x = c.getContext('2d');
  _nvRegalo(x, 90, 285, 180, 150, '#dd2a33', '#9a1219', '#f5d36a', '#c99a2e');
  _nvRegalo(x, 30, 298, 90, 70, '#1f8a48', '#136233', '#ee3b45', '#a8141e');
  return (_imgRegaloCache = c.toDataURL('image/png'));
}
function nubeArreglarImagenesRotas() {
  const fix = (im) => { if (im && /regalo-navidad\.png/.test(im.getAttribute('src') || '') && !im.dataset.arreglada) { im.dataset.arreglada = '1'; im.src = nubeImgRegalo(); } };
  document.addEventListener('error', (e) => { if (e.target && e.target.tagName === 'IMG') fix(e.target); }, true);
  // Solo se sustituye si la imagen realmente falla (el archivo img/regalo-navidad.png no existe). Si existe, se respeta.
  document.querySelectorAll('img[src*="regalo-navidad"]').forEach(im => { if (im.complete && im.naturalWidth === 0) fix(im); });
}


function fechaHoy() {
  const d = new Date();
  const meses = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  return `Quito, ${d.getDate()} de ${meses[d.getMonth()]} de ${d.getFullYear()}`;
}

function generarCarta(nombre) {
  const anio = new Date().getFullYear() + 1;
  return `${fechaHoy()}

Estimado/a ${nombre}

Por medio de la presente recibe un afectuoso y cordial saludo, esperando que esta carta sea oportuna en su momento. Es grato dirigirme para desear que el espíritu navideño embriague sus corazones y disfruten esta Navidad en compañía de quienes más aman; así mismo, que el año ${anio} que se avecina esté lleno de un mar de éxitos y prosperidad.

Como todos los años, el grupo de personas que conformamos ${ORG} (${CAMPANA}) extiende la presente como una solicitud de apoyo para el agasajo que se le hará a los niños. Recurriendo a tu reconocida generosidad, sé que lograremos brindar un momento de alegría a los niños de las parroquias más olvidadas de nuestra ciudad.

Es por ello que nos dirigimos a ti, con el fin de obtener una colaboración voluntaria para llevar a cabo dicha actividad y alegrar a muchos niños en esta navidad, la cual hará deslumbrar sonrisas y regocijará de alegría a muchos corazones inocentes que en estas fechas su ternura se comparte con el resplandor de su alma angelical.

Con la seguridad de que nuestro pedido tendrá una acogida favorable, no dudaré de tu gran sensibilidad social y, en espera de una respuesta favorable, nos despedimos de ti, no sin antes reiterar las muestras de nuestra especial consideración y estima personal por tu valiosa colaboración.

Recuerda que tu colaboración puede ser: juguetes, fundas de caramelos o al # de Cta. ${CUENTA}.

${FRASE}

Atentamente,
${ORG}
${CAMPANA}
Voluntarios por una Navidad más humana`;
}

/* ---------- Protección por clave (validación EXCLUSIVA en el servidor: Publicador-Nube.gs · verificarClave) ---------- */
// No existe ninguna clave ni huella local: sin respuesta del servidor NO se puede iniciar sesión.
const ADMIN_SESION_KEY = 'admin_local_v1';                    // sesión local (sessionStorage): momento de vencimiento
const ADMIN_TOKEN_KEY = 'admin_token_v1', ADMIN_EXP_KEY = 'admin_exp_v1';   // permiso del servidor (opcional, en segundo plano)
const ADMIN_VIGENCIA_MS = 2 * 60 * 60 * 1000;               // la sesión dura 2 horas
const LOGIN_MAX_INTENTOS = 3;                                // 3 fallos seguidos…
const LOGIN_BLOQUEO_MS = 2 * 60 * 1000;                      // …bloquean el formulario 2 minutos
const LOGIN_ESTADO_KEY = 'admin_login_estado_v1';
let _adminTimer = null;
const ADMIN_CLAVE_TMP_KEY = 'admin_clave_tmp_v1';           // solo para borrar restos antiguos de sessionStorage; la clave ya no se guarda ahí
let _claveMem = '';          // la clave maestra vive SOLO en memoria; nunca se escribe en sessionStorage/localStorage
let _tokenPend = null;
let _tokenUltimoError = '';  // último motivo por el que el servidor no entregó el token (para mostrarlo en el aviso)

function _claveGuardar(c) {
  _claveMem = c || '';
  try { sessionStorage.removeItem(ADMIN_CLAVE_TMP_KEY); } catch (e) {}
}
function _claveActual() {
  return _claveMem;
}
let _loginEstadoMem = { fallos: 0, hasta: 0 };

/* Control de intentos (se recuerda aunque se recargue la página) */
function loginEstado() {
  try {
    const e = JSON.parse(localStorage.getItem(LOGIN_ESTADO_KEY) || 'null');
    if (e && typeof e.fallos === 'number' && typeof e.hasta === 'number') return e;
  } catch (err) {}
  return _loginEstadoMem;
}
function loginGuardar(e) {
  _loginEstadoMem = e;
  try { localStorage.setItem(LOGIN_ESTADO_KEY, JSON.stringify(e)); } catch (err) {}
}
function loginReset() {
  _loginEstadoMem = { fallos: 0, hasta: 0 };
  try { localStorage.removeItem(LOGIN_ESTADO_KEY); } catch (err) {}
}
function loginBloqueoRestanteMs() {
  const e = loginEstado();
  if (e.hasta > Date.now()) return e.hasta - Date.now();
  if (e.hasta && e.hasta <= Date.now()) loginReset();         // el bloqueo ya terminó: se empieza de cero
  return 0;
}

/* Sesión local */
function iniciarSesionLocal(rol) {
  try {
    sessionStorage.setItem(ADMIN_SESION_KEY, String(Date.now() + ADMIN_VIGENCIA_MS));
    sessionStorage.setItem('admin_unlocked', '1');
    sessionStorage.setItem('admin_rol_v1', rol === 'equipo' ? 'equipo' : 'admin');
  } catch (e) {}
}
/** Nivel de acceso de la sesión: 'admin' (Clave Maestra), 'equipo' (Clave de Registro) o '' (sin sesión).
 *  OJO: ocultar pantallas es solo comodidad; la protección real de los datos está en el servidor (Apps Script). */
function adminRol() {
  if (!estaDesbloqueado()) return '';
  try { return sessionStorage.getItem('admin_rol_v1') === 'equipo' ? 'equipo' : 'admin'; } catch (e) { return 'admin'; }
}
function esAdmin() { return adminRol() === 'admin'; }
function esEquipo() { return adminRol() === 'equipo'; }
function estaDesbloqueado() {
  try { return Number(sessionStorage.getItem(ADMIN_SESION_KEY) || 0) > Date.now(); } catch (e) { return false; }
}
/** Permiso emitido por el servidor (solo se usa para publicar y leer estadísticas). */
function adminToken() {
  try {
    const t = sessionStorage.getItem(ADMIN_TOKEN_KEY), exp = Number(sessionStorage.getItem(ADMIN_EXP_KEY) || 0);
    if (t && exp > Date.now()) return t;
  } catch (e) {}
  return '';
}
function _borrarTokenServidor() { try { sessionStorage.removeItem(ADMIN_TOKEN_KEY); sessionStorage.removeItem(ADMIN_EXP_KEY); } catch (e) {} }
function _borrarSesionLocal() { try { sessionStorage.removeItem(ADMIN_SESION_KEY); sessionStorage.removeItem('admin_unlocked'); sessionStorage.removeItem('admin_rol_v1'); } catch (e) {} _borrarTokenServidor(); _claveGuardar(''); }

/** Guarda el permiso (token) y el nivel de acceso que entregó el servidor. */
function _guardarTokenServidor(j) {
  const vig = Number(j.vigenciaMs) > 0 ? Number(j.vigenciaMs) : 2 * 60 * 60 * 1000;
  try {
    sessionStorage.setItem(ADMIN_TOKEN_KEY, j.token);
    sessionStorage.setItem(ADMIN_EXP_KEY, String(Date.now() + vig - 30000));   // margen de 30 s
    if (j.rol) sessionStorage.setItem('admin_rol_v1', j.rol === 'equipo' ? 'equipo' : 'admin');
  } catch (e) { /* sessionStorage lleno o bloqueado */ }
}

/** Inicio de sesión: la clave se valida EN EL SERVIDOR y este responde con el nivel (admin | equipo).
 *  Estados: ok · rechazada · bloqueado · sin-servidor (sin red, tiempo agotado o servidor sin configurar). */
async function nubeLogin(clave) {
  if (!nubeUrl()) return { estado: 'sin-servidor' };
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 15000);
  try {
    const j = await _nubeEnviar({ accion: 'verificarClave', clave }, ctl.signal);
    if (j && j.ok && j.token) { _guardarTokenServidor(j); _tokenUltimoError = ''; return { estado: 'ok', rol: j.rol === 'equipo' ? 'equipo' : 'admin' }; }
    if (j && j.sinConfigurar) return { estado: 'sin-servidor', detalle: j.error };
    if (j && j.bloqueado) return { estado: 'bloqueado', restanteSeg: Number(j.restanteSeg) || 0, error: j.error };
    if (j && typeof j === 'object') return { estado: 'rechazada', intentosRestantes: j.intentosRestantes };
    return { estado: 'sin-servidor' };
  } catch (e) {
    return { estado: 'sin-servidor', detalle: (e && e.name === 'AbortError') ? 'tiempo agotado' : String((e && e.message) || e) };
  } finally { clearTimeout(to); }
}

/** Pide al servidor su permiso en SEGUNDO PLANO. Nunca bloquea ni cancela el acceso local.
 *  Reintenta (hasta 3 veces) ante fallos de red/timeout. Si el servidor responde con rechazo (clave incorrecta,
 *  bloqueo…) NO reintenta, para no gastar los intentos del servidor; guarda el motivo en _tokenUltimoError. */
function nubeObtenerToken(clave) {
  const url = nubeUrl();
  if (!url || !clave) { _tokenUltimoError = !url ? 'Falta la URL de la nube.' : 'No hay clave disponible en esta sesión.'; return Promise.resolve(false); }
  if (_tokenPend) return _tokenPend;
  _tokenPend = (async () => {
    const MAX = 3;
    for (let n = 1; n <= MAX; n++) {
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 20000);
      try {
        const j = await _nubeEnviar({ accion: 'verificarClave', clave }, ctl.signal);
        if (j && j.ok && j.token) {
          _guardarTokenServidor(j);
          _tokenUltimoError = '';
          return true;
        }
        // El servidor respondió, pero rechazó: respuesta definitiva, no se reintenta.
        _tokenUltimoError = (j && j.error) ? String(j.error) : 'El servidor respondió sin token.';
        if (j && j.bloqueado) _tokenUltimoError += ' (espera ' + (Number(j.restanteSeg) > 0 ? Math.ceil(j.restanteSeg / 60) + ' min' : 'unos minutos') + ')';
        return false;
      } catch (e) {
        _tokenUltimoError = (e && e.name === 'AbortError') ? 'El servidor tardó demasiado en responder.' : 'No se pudo contactar al servidor (' + ((e && e.message) || e) + ').';
        if (n < MAX) await new Promise(r => setTimeout(r, 800 * n));   // pausa breve y se reintenta
      } finally { clearTimeout(to); }
    }
    return false;
  })().finally(() => { _tokenPend = null; });
  return _tokenPend;
}
/** Devuelve un token vigente. Si no hay, lo pide de nuevo al servidor con la clave guardada en la sesión. */
async function nubeAsegurarToken() {
  if (!estaDesbloqueado()) return '';
  let t = adminToken();
  if (t) return t;
  const clave = _claveActual();
  if (clave) await nubeObtenerToken(clave);
  return adminToken();
}

function programarVencimiento() {
  clearTimeout(_adminTimer);
  let ms = 0; try { ms = Number(sessionStorage.getItem(ADMIN_SESION_KEY) || 0) - Date.now(); } catch (e) {}
  if (ms > 0) _adminTimer = setTimeout(() => {
    if (!estaDesbloqueado()) cerrarSesionAdmin('🔒 Tu sesión de administrador venció. Vuelve a entrar con tu clave.');
  }, Math.min(ms + 500, 2147000000));
}
function cerrarSesionAdmin(aviso, avisarServidor) {
  const eraEquipo = esEquipo();
  const tok = adminToken(), url = nubeUrl();
  if (avisarServidor && tok && url) {
    try { fetch(url, { method: 'POST', mode: 'no-cors', redirect: 'follow', keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ accion: 'cerrarSesion', token: tok }) }).catch(() => {}); } catch (e) {}
  }
  _borrarSesionLocal();
  _claveGuardar('');
  clearTimeout(_adminTimer);
  const sec = document.getElementById('admin'); if (sec) sec.style.display = 'none';
  document.getElementById('generadorContenido')?.classList.remove('desbloqueado');
  const ban = document.getElementById('bannerModo'); if (ban) ban.style.display = 'none';
  if (aviso) alert(aviso);
  if (eraEquipo) setTimeout(() => location.reload(), 0);   // en modo equipo se retiraron secciones de la página: se recarga limpia
}

function desbloquearGenerador() {
  programarVencimiento();
  const adminSec = document.getElementById('admin');
  if (adminSec) adminSec.style.display = 'block';
  const cont = document.getElementById('generadorContenido');
  if (cont) cont.classList.add('desbloqueado');
  const anioEl = document.getElementById('anioCarta');
  if (anioEl) anioEl.textContent = new Date().getFullYear();
  try {
    if (adminRol() !== 'equipo' && typeof renderLista === 'function') {
      renderLista();
      if (typeof auspiciantes !== 'undefined' && auspiciantes.length > 0 && typeof seleccionar === 'function') {
        seleccionar(auspiciantes[0].id);
      }
    }
    if (typeof actualizarCaja === 'function') actualizarCaja();
    if (typeof renderMovimientos === 'function') renderMovimientos();
actualizarBarrasPresupuesto();
    if (NUBE.datos) nubeRefrescarPublico();
    if (adminRol() !== 'equipo') nubeAlDesbloquear();
  } catch (e) { /* se inicializará más abajo */ }
  try { aplicarModoAcceso(); } catch (e) { /* si aún no cargó todo, se aplica al terminar de cargar la página */ }
  // Scroll al panel
  setTimeout(() => {
    document.getElementById('admin')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

let _bloqueoTimer = null;
function aplicarBloqueoUI() {
  const input = document.getElementById('inputClave');
  const error = document.getElementById('modalError');
  const btn = document.getElementById('btnValidarClave');
  clearInterval(_bloqueoTimer);
  const pintar = () => {
    const ms = loginBloqueoRestanteMs();
    if (ms > 0) {
      const seg = Math.ceil(ms / 1000);
      error.textContent = '🔒 Demasiados intentos fallidos. Formulario bloqueado: espera ' + Math.floor(seg / 60) + ':' + String(seg % 60).padStart(2, '0') + ' min.';
      error.style.display = 'block';
      if (input) { input.disabled = true; input.value = ''; }
      if (btn) btn.disabled = true;
      return true;
    }
    clearInterval(_bloqueoTimer);
    if (input) input.disabled = false;
    if (btn) btn.disabled = false;
    error.style.display = 'none';
    return false;
  };
  if (pintar()) _bloqueoTimer = setInterval(pintar, 1000);
}

function mostrarModalClave() {
  const modal = document.getElementById('modalClave');
  const input = document.getElementById('inputClave');
  const error = document.getElementById('modalError');
  error.style.display = 'none';
  input.value = '';
  modal.classList.add('open');
  aplicarBloqueoUI();
  setTimeout(() => { if (!input.disabled) input.focus(); }, 100);
}

function cerrarModalClave() {
  document.getElementById('modalClave').classList.remove('open');
  const input = document.getElementById('inputClave'); if (input) input.value = '';
}

let _validandoClave = false;
async function validarClave() {
  if (_validandoClave) return;
  const input = document.getElementById('inputClave');
  const error = document.getElementById('modalError');
  const btn = document.getElementById('btnValidarClave');
  const msg = (t) => { error.textContent = t; error.style.display = 'block'; };
  if (loginBloqueoRestanteMs() > 0) { aplicarBloqueoUI(); return; }
  const clave = input.value.trim();
  if (!clave) { msg('Escribe tu clave de acceso.'); input.focus(); return; }
  _validandoClave = true;
  const textoBtn = btn ? btn.textContent : '';
  if (btn) { btn.disabled = true; btn.textContent = 'Verificando…'; }
  error.style.display = 'none';
  try {
    input.value = '';
    // 1) El servidor valida la clave y responde con el nivel: "admin" (Clave Maestra) o "equipo" (Clave de Registro).
    const r = await nubeLogin(clave);
    let rol = '';
    if (r.estado === 'ok') { rol = r.rol; }
    else if (r.estado === 'bloqueado') {
      const min = r.restanteSeg > 0 ? Math.ceil(r.restanteSeg / 60) : 5;
      msg('🔒 Demasiados intentos fallidos. Espera unos ' + min + ' minuto(s) antes de volver a intentar.');
      return;
    }
    else if (r.estado === 'rechazada') {
      const e = loginEstado();
      const fallos = (e.fallos || 0) + 1;
      if (fallos >= LOGIN_MAX_INTENTOS) {
        loginGuardar({ fallos: 0, hasta: Date.now() + LOGIN_BLOQUEO_MS });
        aplicarBloqueoUI();
      } else {
        loginGuardar({ fallos, hasta: 0 });
        msg('Clave incorrecta. Te quedan ' + (LOGIN_MAX_INTENTOS - fallos) + ' intento(s).');
        input.focus();
      }
      return;
    }
    else {
      // Sin respuesta del servidor: no hay ningún respaldo local, no se inicia sesión.
      msg('No se pudo verificar la clave con el servidor. Revisa tu conexión.');
      input.focus();
      return;
    }
    loginReset();
    iniciarSesionLocal(rol);                   // sesión inmediata con el nivel que corresponde
    error.style.display = 'none';
    cerrarModalClave();
    _claveGuardar(clave);                      // sessionStorage (temporal): permite renovar el token del servidor si vence
    desbloquearGenerador();
  } finally {
    _validandoClave = false;
    if (btn) { btn.textContent = textoBtn || 'Entrar'; if (loginBloqueoRestanteMs() <= 0) btn.disabled = false; }
  }
}

// Eventos del modal
document.getElementById('btnCerrarSesion')?.addEventListener('click', () => { cerrarSesionAdmin('', true); window.scrollTo({ top: 0, behavior: 'smooth' }); });
document.getElementById('btnCerrarSesionEquipo')?.addEventListener('click', () => { cerrarSesionAdmin('', true); window.scrollTo({ top: 0, behavior: 'smooth' }); });
document.getElementById('btnValidarClave')?.addEventListener('click', validarClave);
document.getElementById('btnCerrarModal')?.addEventListener('click', cerrarModalClave);
document.getElementById('inputClave')?.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') validarClave();
});
document.getElementById('modalClave')?.addEventListener('click', (e) => {
  if (e.target.id === 'modalClave') cerrarModalClave();
});

// Si ya está desbloqueado en esta sesión (token vigente), mostrar el panel
const _restaurarPanelAdmin = () => {
  if (!estaDesbloqueado()) _borrarSesionLocal();
  if (estaDesbloqueado()) {
    desbloquearGenerador();
  }
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _restaurarPanelAdmin);
else _restaurarPanelAdmin();

// Clic en Administrador: pide clave o muestra el panel
document.querySelectorAll('a[href="#admin"]').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    if (estaDesbloqueado()) {
      const adminSec = document.getElementById('admin');
      if (adminSec) {
        adminSec.style.display = 'block';
        adminSec.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      mostrarModalClave();
    }
  });
});

// Pestañas del panel admin: ver bloque «PESTAÑAS DEL PANEL ADMIN» al inicio de este archivo.

// Generador de certificados digitales
/* Textos distintos: certificado formal vs reconocimiento honorífico */
const FRASES_HONOR = [
  { frase: '«No hay ejercicio mejor para el corazón que inclinarse y levantar a alguien.»', autor: 'John Holmes' },
  { frase: '«La mejor manera de encontrarse a uno mismo es perderse en el servicio a los demás.»', autor: 'Mahatma Gandhi' },
  { frase: '«Solo una vida vivida para los demás vale la pena ser vivida.»', autor: 'Albert Einstein' },
  { frase: '«El que no vive para servir, no sirve para vivir.»', autor: 'Santa Teresa de Calcuta' },
  { frase: '«La grandeza de una nación se mide por cómo trata a los más vulnerables.»', autor: 'Mahatma Gandhi' },
  { frase: '«Dar es recibir; quien comparte su pan multiplica su propia mesa.»', autor: 'Sabiduría popular' }
];

function contenidoDocumento(docTipo, nombre, tipo, fecha) {
  if (docTipo === 'honorifico') {
    const pick = FRASES_HONOR[Math.floor(Math.random() * FRASES_HONOR.length)];
    return {
      titulo: 'Reconocimiento Honorífico',
      ornament: '🏅✨🏅',
      otorga: 'En honor a su generosidad y sentido de humanidad, se reconoce a',
      texto: `Hay gestos que no se miden en cifras, sino en la dignidad que devuelven. ${nombre} ha demostrado un auténtico sentido de altruismo al acercar esperanza a quienes más lo necesitan: niños y niñas de parroquias lejanas para quienes la Navidad a menudo llega en silencio. Su apoyo no solo entregó un juguete o una sonrisa; afirmó que nadie debería quedar fuera de la fiesta de la vida. Este reconocimiento honorífico celebra esa grandeza de espíritu —la que elige mirar al otro y actuar— y deja constancia de que la solidaridad, cuando se ejerce con el corazón, transforma rincones enteros.`,
      frase: pick.frase,
      autor: '— ' + pick.autor,
      borderColor: '#147A8A'
    };
  }
  return {
    titulo: 'Certificado de Gratitud',
    ornament: '⭐🎄⭐',
    otorga: 'Otorga el presente reconocimiento a',
    texto: 'Por su generosa colaboración y compromiso con llevar la alegría de la Navidad a los niños de las parroquias más lejanas y olvidadas. Su apoyo hizo posible que cientos de niños recibieran juguetes, caramelos y un momento de magia y esperanza.',
    frase: '«Compartir una sonrisa es una combinación de bondad y sabiduría.»',
    autor: '',
    borderColor: '#d4a017'
  };
}

/* ============================================================
   CERTIFICADOS · destinatarios (lista dinámica), código correlativo
   e historial local de documentos emitidos
   ============================================================ */
const CERT_HIST_KEY = 'cert_historial_v1';
const CERT_SEQ_KEY = 'cert_seq_v1';
const CERT_MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const CERT_DOC_NOMBRE = { certificado: '📜 Certificado de Gratitud', honorifico: '🏅 Reconocimiento honorífico' };
const CERT_NOMBRE_ANONIMO = 'Colaborador Anónimo';
const CERT_HIST_VISIBLES = 8;
let _certMostrarTodos = false;
let _certTipoAutoPara = '';
let _certRepintarLista = null;

const _cNorm = t => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const _cEsc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Lista de posibles destinatarios (siempre calculada en vivo) ---------- */
/** Aliados + donantes/proveedores de «Movimientos registrados» (sin vacíos ni duplicados) + «Colaborador Anónimo». */
function listaDestinatariosCert() {
  const out = [];
  const add = (nombre, origen, desc) => {
    nombre = String(nombre || '').replace(/\s+/g, ' ').trim();
    if (!nombre) return;
    const ex = out.find(o => mismoTercero(o.nombre, nombre));
    if (ex) { ex.origenes.add(origen); if (!ex.desc && desc) ex.desc = desc; return; }
    out.push({ nombre, origenes: new Set([origen]), desc: desc || '' });
  };
  try { aliadosSeguros().forEach(a => add(a.nombre, 'aliado', a.desc)); } catch (_) {}
  try {
    const movs = Array.isArray(movimientos) ? movimientos : [];
    movs.filter(m => m && m.tipo === 'ingreso').forEach(m => add(m.tercero, 'donante'));
    movs.filter(m => m && m.tipo !== 'ingreso').forEach(m => add(m.tercero, 'proveedor'));
  } catch (_) {}
  const rango = o => o.origenes.has('aliado') ? 0 : o.origenes.has('donante') ? 1 : 2;
  out.sort((a, b) => rango(a) - rango(b) || a.nombre.localeCompare(b.nombre, 'es'));
  // Opción explícita para quien prefiere no figurar con nombre
  const ya = out.find(o => _cNorm(o.nombre) === _cNorm(CERT_NOMBRE_ANONIMO));
  if (ya) { out.splice(out.indexOf(ya), 1); ya.origenes.add('anonimo'); out.push(ya); }
  else out.push({ nombre: CERT_NOMBRE_ANONIMO, origenes: new Set(['anonimo']), desc: '' });
  return out;
}
function _certEtiquetaOrigen(o) {
  const p = [];
  if (o.origenes.has('aliado')) p.push('🤝 Aliado');
  if (o.origenes.has('donante')) p.push('💰 Donante');
  if (!o.origenes.has('donante') && o.origenes.has('proveedor')) p.push('🏢 Proveedor');
  if (o.origenes.has('anonimo') && !p.length) p.push('🕶️ Sin nombre público');
  return p.join(' · ');
}

/* ---------- «Tipo / calidad» sugerido según quién es el destinatario ---------- */
const _CERT_RE_EMPRESA = /(^|[^a-z0-9])(s\.?a\.?s?|cia\.?|ltda\.?|cxa|consulting|consultores|consultora|asociados|corp\.?|corporacion|fundacion|grupo|hotel|restaurante|almacen|importadora|comercial|distribuidora|constructora|farmacia|panaderia|ferreteria|imprenta|cooperativa)([^a-z0-9]|$)|&/;
function certSugerirTipo(nombre) {
  const n = _cNorm(nombre);
  if (!n) return null;
  if (/anonim/.test(n)) return { tipo: 'Alma generosa', motivo: 'colaborador anónimo' };
  try {
    if (Array.isArray(equipo) && equipo.some(e => e && mismoTercero(e.nombre, nombre))) return { tipo: 'Voluntario del corazón', motivo: 'integrante del equipo' };
  } catch (_) {}
  if (/(^|[^a-z0-9])(familia|flia)([^a-z0-9]|$)/.test(n)) return { tipo: 'Familia que multiplica sonrisas', motivo: 'familia' };
  const info = listaDestinatariosCert().find(o => mismoTercero(o.nombre, nombre));
  if (!info) return null;
  const empresa = _CERT_RE_EMPRESA.test(n);
  if (info.origenes.has('aliado')) {
    return empresa || n.split(' ').length === 1
      ? { tipo: 'Empresa amiga de la Navidad', motivo: 'aliado (empresa)' }
      : { tipo: 'Auspiciante solidario', motivo: 'aliado' };
  }
  if (info.origenes.has('donante')) {
    return empresa ? { tipo: 'Empresa amiga de la Navidad', motivo: 'donante (empresa)' } : { tipo: 'Alma generosa', motivo: 'donante' };
  }
  if (empresa) return { tipo: 'Empresa amiga de la Navidad', motivo: 'empresa registrada' };
  return null;
}
/** Selecciona el «Tipo / calidad» sugerido (sigue siendo editable). Solo actúa cuando cambia el destinatario. */
function certAplicarTipoAuto(nombre, forzar) {
  const sel = document.getElementById('certTipo'), hint = document.getElementById('certTipoHint');
  if (!sel) return;
  const clave = _cNorm(nombre);
  if (!forzar && clave === _certTipoAutoPara) return;
  const s = certSugerirTipo(nombre);
  _certTipoAutoPara = clave;
  if (s && [...sel.options].some(o => o.value === s.tipo || o.text === s.tipo)) {
    sel.value = s.tipo;
    if (hint) hint.textContent = '✨ Sugerido automáticamente (' + s.motivo + '). Puedes cambiarlo.';
  } else if (hint) hint.textContent = '';
}

/** Actualiza el contador de la lista y, si está abierta, la vuelve a dibujar. Se llama al entrar a la pestaña y al cambiar aliados o movimientos. */
function actualizarListaCert() {
  const hint = document.getElementById('certNombreHint');
  try {
    const l = listaDestinatariosCert();
    const nAli = l.filter(o => o.origenes.has('aliado')).length;
    const nOtros = l.filter(o => !o.origenes.has('aliado') && !o.origenes.has('anonimo') || (o.origenes.has('donante') && o.origenes.has('anonimo'))).length;
    if (hint) hint.textContent = '📋 ' + l.length + ' nombres disponibles (' + nAli + ' aliados · ' + nOtros + ' donantes/proveedores). Elige uno o escribe un nombre nuevo.';
    if (typeof _certRepintarLista === 'function') _certRepintarLista(true);
  } catch (e) { if (hint) hint.textContent = 'Escribe el nombre del destinatario.'; }
}

/* ---------- Lista desplegable con buscador en «Nombre del destinatario» ---------- */
(function initAutocompleteDestinatarioCert() {
  const inp = document.getElementById('certNombre'), box = document.getElementById('certNombreLista');
  if (!inp || !box) return;
  let items = [], activo = -1;
  const abierta = () => box.style.display !== 'none';
  const cerrar = () => { box.style.display = 'none'; activo = -1; inp.setAttribute('aria-expanded', 'false'); };
  const marcar = () => box.querySelectorAll('.ac-item').forEach((el, i) => { el.classList.toggle('on', i === activo); if (i === activo) el.scrollIntoView({ block: 'nearest' }); });
  const elegir = it => {
    if (!it) return;
    inp.value = it.nombre;
    certAplicarTipoAuto(it.nombre, true);
    cerrar();
  };
  const pintar = (soloSiAbierta) => {
    if (soloSiAbierta === true && !abierta()) return;
    const q = _cNorm(inp.value);
    const todos = listaDestinatariosCert();
    items = todos.filter(t => !q || _cNorm(t.nombre).includes(q));
    activo = -1;
    if (!items.length) {
      box.innerHTML = q ? '<div class="ac-vacio">➕ No está registrado: se usará como nombre nuevo <b>' + _cEsc(inp.value.trim()) + '</b></div>' : '';
      box.style.display = q ? 'block' : 'none';
      inp.setAttribute('aria-expanded', q ? 'true' : 'false');
      return;
    }
    box.innerHTML = items.map((t, i) => '<div class="ac-item" role="option" data-i="' + i + '"><span class="ac-n">' + _cEsc(t.nombre) + '</span><span class="ac-m">' + _cEsc(_certEtiquetaOrigen(t)) + '</span></div>').join('');
    box.style.display = 'block';
    inp.setAttribute('aria-expanded', 'true');
  };
  _certRepintarLista = pintar;
  inp.addEventListener('focus', () => pintar());
  inp.addEventListener('click', () => { if (!abierta()) pintar(); });
  inp.addEventListener('input', () => { _certTipoAutoPara = ''; pintar(); });
  inp.addEventListener('keydown', e => {
    if (!abierta()) { if (e.key === 'ArrowDown') { e.preventDefault(); pintar(); } return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); if (items.length) { activo = (activo + 1) % items.length; marcar(); } }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (items.length) { activo = (activo - 1 + items.length) % items.length; marcar(); } }
    else if (e.key === 'Enter' && activo >= 0) { e.preventDefault(); elegir(items[activo]); }
    else if (e.key === 'Escape') cerrar();
  });
  // mousedown (no click) para que el campo no pierda el foco antes de elegir
  box.addEventListener('mousedown', e => { const el = e.target.closest('.ac-item'); if (!el) return; e.preventDefault(); elegir(items[+el.dataset.i]); });
  inp.addEventListener('blur', () => {
    setTimeout(cerrar, 120);
    // Si escribió a mano un nombre ya conocido, también se sugiere su «Tipo / calidad»
    if (inp.value.trim()) certAplicarTipoAuto(inp.value.trim());
  });
  // Al entrar a la pestaña «Certificados» la lista y el historial se refrescan
  document.addEventListener('click', e => {
    const t = e.target.closest ? e.target.closest('.admin-tab[data-tab="tab-certificados"]') : null;
    if (!t) return;
    setTimeout(() => { try { actualizarListaCert(); renderHistorialCert(); } catch (err) { console.warn('Certificados/refresco:', err); } }, 0);
  });
  setTimeout(() => { try { actualizarListaCert(); renderHistorialCert(); } catch (_) {} }, 0);
})();

/* ---------- Código correlativo + historial local ---------- */
function certLeerHistorial() {
  try { const h = JSON.parse(localStorage.getItem(CERT_HIST_KEY) || '[]'); return Array.isArray(h) ? h : []; } catch (_) { return []; }
}
function certGuardarHistorial(h) {
  try { localStorage.setItem(CERT_HIST_KEY, JSON.stringify(h.slice(0, 500))); } catch (e) { console.warn('Certificados/historial:', e); }
}
/** HPV-AAAA-NNN: sigue la numeración más alta ya usada ese año (contador propio + historial), nunca repite. */
function certSiguienteCodigo(anio) {
  let seq = {};
  try { seq = JSON.parse(localStorage.getItem(CERT_SEQ_KEY) || '{}') || {}; } catch (_) { seq = {}; }
  const re = new RegExp('^HPV-' + anio + '-(\\d+)$');
  const maxHist = certLeerHistorial().reduce((mx, e) => { const m = re.exec((e && e.codigo) || ''); return m ? Math.max(mx, +m[1]) : mx; }, 0);
  const n = Math.max(+seq[anio] || 0, maxHist) + 1;
  seq[anio] = n;
  try { localStorage.setItem(CERT_SEQ_KEY, JSON.stringify(seq)); } catch (_) {}
  return 'HPV-' + anio + '-' + String(n).padStart(3, '0');
}
function certISO(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function certFechaTxt(d) { return 'Quito, ' + d.getDate() + ' de ' + CERT_MESES[d.getMonth()] + ' de ' + d.getFullYear(); }
function certFechaCorta(iso) { return String(iso || '').split('-').reverse().join('/'); }

/** Dibuja un documento (nuevo o del historial) en la vista previa. */
function certMostrar(e, scroll = true) {
  const c = contenidoDocumento(e.docTipo, e.nombre, e.tipo, e.fechaTxt);
  if (e.frase) { c.frase = e.frase; c.autor = e.autor || ''; }   // misma frase que cuando se emitió
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('certNombreOut', e.nombre);
  set('certTipoOut', e.tipo);
  set('certFechaOut', e.fechaTxt);
  set('certCodigoOut', 'Código de verificación: ' + e.codigo);
  const qrBox = document.getElementById('certQrImg'); if (qrBox) qrBox.innerHTML = certQrSvg(e.codigo);
  set('certTituloOut', c.titulo);
  set('certOrnament', c.ornament);
  set('certOtorgaOut', c.otorga);
  set('certTextoOut', c.texto);
  set('certFraseOut', c.frase);
  const autorEl = document.getElementById('certAutorOut');
  if (autorEl) {
    if (c.autor) { autorEl.textContent = c.autor; autorEl.style.display = 'block'; }
    else { autorEl.textContent = ''; autorEl.style.display = 'none'; }
  }
  const box = document.getElementById('certificadoPrint');
  if (box) {
    box.dataset.doc = e.docTipo;
    box.dataset.codigo = e.codigo;
    box.classList.toggle('honorifico', e.docTipo === 'honorifico');
    box.style.borderColor = '';
  }
  const anio = String(e.fechaISO || '').slice(0, 4) || new Date().getFullYear();
  const sealTxt = document.getElementById('certSealTxt');
  if (sealTxt) sealTxt.innerHTML = e.docTipo === 'honorifico' ? 'HONOR<br>' + anio : anio + '<br>RSV';
  // El formulario queda igual al documento que se está viendo
  const f = (id, v) => { const el = document.getElementById(id); if (el && [...(el.options || [{ value: v, text: v }])].some(o => o.value === v || o.text === v)) el.value = v; };
  const inpN = document.getElementById('certNombre'); if (inpN) inpN.value = e.nombre;
  f('certDocTipo', e.docTipo); f('certTipo', e.tipo);
  _certTipoAutoPara = _cNorm(e.nombre);
  const prev = document.getElementById('certPreview');
  if (prev) {
    prev.style.display = 'block';
    if (scroll) prev.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  setTimeout(actualizarHintCert, 50);
}

function renderHistorialCert() {
  const cont = document.getElementById('certHistorial');
  if (!cont) return;
  const hist = certLeerHistorial();
  if (!hist.length) {
    cont.innerHTML = '<p style="text-align:center;font-size:.85rem;color:var(--gris);margin:0">🗂️ Aún no has emitido documentos. Los que generes aparecerán aquí con su código.</p>';
    return;
  }
  const visibles = _certMostrarTodos ? hist : hist.slice(0, CERT_HIST_VISIBLES);
  const th = 'text-align:left;padding:.5rem .6rem;font-size:.72rem;text-transform:uppercase;letter-spacing:.05em;color:var(--gris);border-bottom:1.5px solid rgba(45,42,38,.1)';
  const td = 'padding:.55rem .6rem;font-size:.86rem;border-bottom:1px solid rgba(45,42,38,.07);vertical-align:middle';
  cont.innerHTML =
    '<div style="background:#fff;border:1px solid rgba(45,42,38,.1);border-radius:14px;padding:1rem 1.1rem">' +
      '<h4 style="margin:0 0 .15rem;font-size:1rem">🗂️ Certificados emitidos recientemente <span style="font-weight:600;font-size:.8rem;color:var(--gris)">(' + hist.length + ' en total)</span></h4>' +
      '<p style="margin:0 0 .7rem;font-size:.78rem;color:var(--gris)">Se guardan solo en este navegador. «Ver» muestra el documento igual que se emitió; «PDF» lo descarga.</p>' +
      '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;min-width:560px"><thead><tr>' +
        '<th style="' + th + '">Destinatario</th><th style="' + th + '">Documento</th><th style="' + th + '">Código</th><th style="' + th + '">Fecha</th><th style="' + th + '"></th>' +
      '</tr></thead><tbody>' +
      visibles.map(e => '<tr>' +
        '<td style="' + td + ';font-weight:700">' + _cEsc(e.nombre) + '<div style="font-weight:600;font-size:.74rem;color:var(--gris)">' + _cEsc(e.tipo) + '</div></td>' +
        '<td style="' + td + '">' + _cEsc(CERT_DOC_NOMBRE[e.docTipo] || e.docTipo) + '</td>' +
        '<td style="' + td + ';font-family:ui-monospace,Consolas,monospace;font-weight:800;color:var(--verde-osc);white-space:nowrap">' + _cEsc(e.codigo) + '</td>' +
        '<td style="' + td + ';white-space:nowrap">' + _cEsc(certFechaCorta(e.fechaISO)) + '</td>' +
        '<td style="' + td + ';white-space:nowrap;text-align:right">' +
          '<button type="button" class="btn btn-ghost" data-cert-ver="' + _cEsc(e.codigo) + '" style="padding:.35rem .6rem;font-size:.78rem">👁️ Ver</button> ' +
          '<button type="button" class="btn btn-dorado" data-cert-pdf="' + _cEsc(e.codigo) + '" style="padding:.35rem .6rem;font-size:.78rem">📄 PDF</button>' +
        '</td></tr>').join('') +
      '</tbody></table></div>' +
      (hist.length > CERT_HIST_VISIBLES ? '<div style="text-align:center;margin-top:.6rem"><button type="button" class="btn btn-ghost" data-cert-todos style="font-size:.8rem">' + (_certMostrarTodos ? 'Mostrar solo los recientes' : 'Ver todos (' + hist.length + ')') + '</button></div>' : '') +
    '</div>';
}
document.getElementById('certHistorial')?.addEventListener('click', ev => {
  const b = ev.target.closest ? ev.target.closest('button') : null;
  if (!b) return;
  if (b.hasAttribute('data-cert-todos')) { _certMostrarTodos = !_certMostrarTodos; renderHistorialCert(); return; }
  const codigo = b.getAttribute('data-cert-ver') || b.getAttribute('data-cert-pdf');
  if (!codigo) return;
  const e = certLeerHistorial().find(x => x.codigo === codigo);
  if (!e) { alert('No encontré ese documento en el historial.'); return; }
  if (b.hasAttribute('data-cert-pdf')) { certMostrar(e, false); generarCertificadoPDF(true); }
  else certMostrar(e, true);
});

document.getElementById('btnGenerarCert')?.addEventListener('click', () => {
  const inpN = document.getElementById('certNombre');
  const nombre = (inpN?.value || '').replace(/\s+/g, ' ').trim();
  if (!nombre) { alert('Escribe o elige el nombre del destinatario.'); inpN?.focus(); return; }
  const tipo = document.getElementById('certTipo')?.value || 'Auspiciante solidario';
  const docTipo = document.getElementById('certDocTipo')?.value || 'certificado';
  const hoy = new Date();
  const iso = certISO(hoy);
  const hist = certLeerHistorial();
  // Mismo destinatario, documento y calidad el mismo día = el mismo documento: se reutiliza el código (no se gasta uno nuevo)
  let e = hist.find(x => x.docTipo === docTipo && x.tipo === tipo && x.fechaISO === iso && _cNorm(x.nombre) === _cNorm(nombre));
  const reutilizado = !!e;
  if (!e) {
    e = { codigo: certSiguienteCodigo(hoy.getFullYear()), nombre, tipo, docTipo, fechaISO: iso, fechaTxt: certFechaTxt(hoy), emitidoEn: Date.now() };
    const c = contenidoDocumento(docTipo, nombre, tipo, e.fechaTxt);
    e.frase = c.frase; e.autor = c.autor || '';
    hist.unshift(e);
    certGuardarHistorial(hist);
  }
  certMostrar(e, true);
  renderHistorialCert();
  const st = document.getElementById('certHistEstado');
  if (st) st.textContent = reutilizado
    ? 'ℹ️ Ya emitiste hoy este mismo documento: se muestra con su código ' + e.codigo + '.'
    : '✅ Documento emitido con el código ' + e.codigo + ' (' + e.fechaTxt.replace('Quito, ', '') + ').';
});

/* Imprimir certificado en ventana limpia (evita 16 hojas en blanco) */
document.getElementById('btnImprimirCert')?.addEventListener('click', () => {
  const cert = document.getElementById('certificadoPrint');
  if (!cert) { alert('Primero genera el certificado.'); return; }
  const html = `<!DOCTYPE html>
<html lang="es"><head>
<meta charset="UTF-8">
<title>Certificado de Gratitud</title>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:wght@600;700&family=Nunito:wght@400;700;800&display=swap" rel="stylesheet">
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:"Nunito",system-ui,sans-serif;background:#fff;color:#2D2A26;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:12mm}
  .certificado{max-width:720px;width:100%;background:transparent;border:8px solid #c9a227;border-radius:6px;padding:2.6rem 2.2rem;position:relative;text-align:center;box-shadow:none}
  .certificado::before{content:"";position:absolute;inset:6px;border:2px solid #e8d48b;pointer-events:none}
  .certificado.honorifico{border-color:#0a2f5c;box-shadow:inset 0 0 0 3px #c9a227}
  .cert-inner{position:relative;z-index:2}
  .cert-ornament{font-size:1.6rem;margin-bottom:.4rem}
  .cert-titulo{font-family:"Fraunces",serif;font-size:1.15rem;letter-spacing:.18em;text-transform:uppercase;color:#0d4f5f;margin-bottom:.25rem}
  .certificado.honorifico .cert-titulo{color:#0a2f5c}
  .cert-org{font-size:.82rem;font-weight:700;color:#6B6560;margin-bottom:1rem}
  .cert-otorga{font-size:.88rem;color:#6B6560;margin-bottom:.35rem}
  .cert-nombre{font-family:"Fraunces",serif;font-size:1.85rem;color:#2D2A26;margin:.25rem 0 .5rem}
  .cert-tipo{display:inline-block;background:linear-gradient(135deg,#0d4f5f,#1a7a8a);color:#fff;padding:.35rem 1rem;border-radius:999px;font-size:.8rem;font-weight:800;margin-bottom:1rem;border:1px solid #c9a227}
  .cert-texto{font-size:.9rem;color:#5a5550;line-height:1.6;max-width:50ch;margin:0 auto 1rem}
  .cert-fecha{font-size:.84rem;font-weight:700;color:#2D2A26;margin-bottom:.6rem}
  .cert-frase{font-family:"Fraunces",serif;font-style:italic;font-size:.95rem;color:#0d4f5f;margin-bottom:.3rem}
  .cert-firma{font-size:.84rem;font-weight:700;color:#0F2544}
  .cert-firma-linea{width:min(250px,60%);height:0;border-top:1.5px solid #0F2544;margin:2.2rem auto .45rem}
  .cert-coord{font-size:.66rem;letter-spacing:.06em;color:#0F2544;opacity:.75;margin-top:.12rem}
  .cert-qr{position:absolute;left:90px;bottom:22px;width:64px;text-align:center;z-index:3;line-height:1}
  .cert-qr svg{display:block;width:56px;height:56px;margin:0 auto}
  .cert-qr small{display:block;margin-top:3px;font-size:.42rem;letter-spacing:.03em;color:#0F2544;font-weight:700}
  .cert-seal{position:absolute;bottom:16px;right:20px;width:56px;height:56px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe9a0,#c9a227 55%,#8a7010);border:3px solid #f5e6a8;display:grid;place-items:center;font-size:.5rem;font-weight:900;color:#0d4f5f;text-align:center;line-height:1.15}
  .certificado.honorifico .cert-seal{left:20px;right:auto}
  .cert-corner{position:absolute;width:24px;height:24px;border-color:#c9a227}
  .cert-corner.tl{top:12px;left:12px;border-top:3px solid;border-left:3px solid}
  .cert-corner.tr{top:12px;right:12px;border-top:3px solid;border-right:3px solid}
  .cert-corner.bl{bottom:12px;left:12px;border-bottom:3px solid;border-left:3px solid}
  .cert-corner.br{bottom:12px;right:12px;border-bottom:3px solid;border-right:3px solid}
  @page{size:A4 landscape;margin:10mm}
  @media print{body{padding:0;min-height:auto}.certificado{box-shadow:none}}
</style>
</head><body>
${cert.outerHTML}
<script>window.onload=function(){setTimeout(function(){window.print()},280)}<\/script>
</body></html>`;
  const w = window.open('', '_blank', 'width=800,height=900');
  if (!w) { alert('El navegador bloqueó la ventana emergente. Permite pop-ups para este sitio e inténtalo de nuevo.'); return; }
  w.document.open();
  w.document.write(html);
  w.document.close();
});

document.getElementById('btnCopiarCert')?.addEventListener('click', async () => {
  const texto = textoCertificadoCompleto();
  if (!texto || texto.includes('\n—\n') || texto.includes('a:\n—')) {
    alert('Primero genera el documento.');
    return;
  }
  try {
    await navigator.clipboard.writeText(texto);
    alert('✅ Texto del documento copiado.');
  } catch {
    alert('No se pudo copiar automáticamente. Selecciona el texto manualmente.');
  }
});

/* ---------- Certificado / Honorífico: PDF + envío ---------- */
function datosCertificado() {
  return {
    nombre: document.getElementById('certNombreOut')?.textContent || '',
    tipo: document.getElementById('certTipoOut')?.textContent || '',
    fecha: document.getElementById('certFechaOut')?.textContent || '',
    titulo: document.getElementById('certTituloOut')?.textContent || 'Certificado de Gratitud',
    codigo: document.getElementById('certificadoPrint')?.dataset?.codigo || '',
    otorga: document.getElementById('certOtorgaOut')?.textContent || '',
    texto: document.getElementById('certTextoOut')?.textContent || '',
    frase: document.getElementById('certFraseOut')?.textContent || '',
    autor: document.getElementById('certAutorOut')?.textContent || '',
    doc: document.getElementById('certificadoPrint')?.dataset?.doc || 'certificado'
  };
}

function textoCertificadoCompleto() {
  const d = datosCertificado();
  return `${d.titulo.toUpperCase()}
Hermandad para la Vida
${CAMPANA}

${d.otorga}:
${d.nombre}

En calidad de: ${d.tipo}

${d.texto}

${d.fecha}${d.codigo ? '\nCódigo de verificación: ' + d.codigo : ''}

${d.frase}
${d.autor ? d.autor + '\n' : ''}
El equipo de Hermandad para la Vida
${CAMPANA}`;
}

function buscarAuspiciantePorNombre(nombre) {
  if (!nombre) return null;
  const n = nombre.trim().toLowerCase();
  if (!n) return null;
  const match = (lista) => {
    if (!Array.isArray(lista)) return null;
    return lista.find(a => {
      const an = (a.nombre || '').trim().toLowerCase();
      return an === n || an.includes(n) || n.includes(an);
    }) || null;
  };
  // Prioridad: lista de auspiciantes (cartas) y luego aliados públicos
  let found = typeof auspiciantes !== 'undefined' ? match(auspiciantes) : null;
  if (found && (found.email || found.telefono)) return found;
  try {
    const ali = typeof loadAliados === 'function' ? loadAliados() : [];
    const fromAli = match(ali);
    if (fromAli && (fromAli.email || fromAli.telefono)) return fromAli;
    if (found) return found;
    return fromAli;
  } catch (_) {
    return found;
  }
}

function actualizarHintCert() {
  const hint = document.getElementById('certEnvioHint');
  if (!hint) return;
  const { nombre } = datosCertificado();
  const a = buscarAuspiciantePorNombre(nombre);
  if (a && (a.email || a.telefono)) {
    const partes = [];
    if (a.email) partes.push('correo: ' + a.email);
    if (a.telefono) partes.push('WhatsApp: ' + a.telefono);
    hint.innerHTML = `✅ Contacto encontrado: <b>${a.nombre}</b> (${partes.join(' · ')}).`;
  } else if (nombre && nombre !== '—') {
    hint.textContent = 'No hay correo/WhatsApp en Aliados ni en Auspiciantes para este nombre. Puedes agregarlo en Admin → Aliados o en Solicitudes.';
  } else {
    hint.textContent = '';
  }
}

/* ---------- Carta navideña: ilustración (canvas) + PDF (jsPDF) ---------- */
const _CARTA = { W: 595.28, H: 841.89, S: 2.4, panel: { x: 58, y: 112, w: 479.28, h: 612 } };
let _cartaFondoCache = null;

function _nvRng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function _nvLienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

function _nvRR(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}

/* Punto y normal sobre el perímetro de un rectángulo redondeado (s = distancia recorrida) */
function _nvPerimetro(x, y, w, h, r) {
  const rec = [w - 2 * r, (Math.PI / 2) * r, h - 2 * r, (Math.PI / 2) * r, w - 2 * r, (Math.PI / 2) * r, h - 2 * r, (Math.PI / 2) * r];
  const total = rec.reduce((a, b) => a + b, 0);
  const f = (s) => {
    s = ((s % total) + total) % total;
    let i = 0; while (s > rec[i]) { s -= rec[i]; i++; }
    const t = s;
    switch (i) {
      case 0: return { x: x + r + t, y, nx: 0, ny: -1 };
      case 1: { const a = -Math.PI / 2 + t / r; return { x: x + w - r + Math.cos(a) * r, y: y + r + Math.sin(a) * r, nx: Math.cos(a), ny: Math.sin(a) }; }
      case 2: return { x: x + w, y: y + r + t, nx: 1, ny: 0 };
      case 3: { const a = t / r; return { x: x + w - r + Math.cos(a) * r, y: y + h - r + Math.sin(a) * r, nx: Math.cos(a), ny: Math.sin(a) }; }
      case 4: return { x: x + w - r - t, y: y + h, nx: 0, ny: 1 };
      case 5: { const a = Math.PI / 2 + t / r; return { x: x + r + Math.cos(a) * r, y: y + h - r + Math.sin(a) * r, nx: Math.cos(a), ny: Math.sin(a) }; }
      case 6: return { x, y: y + h - r - t, nx: -1, ny: 0 };
      default: { const a = Math.PI + t / r; return { x: x + r + Math.cos(a) * r, y: y + r + Math.sin(a) * r, nx: Math.cos(a), ny: Math.sin(a) }; }
    }
  };
  f.total = total; return f;
}

function _nvCielo(ctx, W, H, rnd) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0b2380'); g.addColorStop(0.35, '#1b4fb8'); g.addColorStop(0.75, '#3f8ae0'); g.addColorStop(1, '#78b6ee');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const gl = ctx.createRadialGradient(W / 2, 90, 10, W / 2, 90, 330);
  gl.addColorStop(0, 'rgba(170,215,255,0.40)'); gl.addColorStop(1, 'rgba(170,215,255,0)');
  ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
  // bokeh dorado
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W, y = rnd() < 0.7 ? rnd() * 200 : rnd() * H, r = 5 + rnd() * 20;
    const b = ctx.createRadialGradient(x, y, 0, x, y, r);
    const a = 0.10 + rnd() * 0.20;
    b.addColorStop(0, `rgba(255,236,170,${a})`); b.addColorStop(0.7, `rgba(255,214,120,${a * 0.7})`); b.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = b; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}

function _nvCopo(ctx, x, y, r, alpha) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = `rgba(255,255,255,${alpha})`; ctx.lineWidth = Math.max(0.7, r * 0.12); ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * 0.55); ctx.lineTo(r * 0.28, -r * 0.8); ctx.moveTo(0, -r * 0.55); ctx.lineTo(-r * 0.28, -r * 0.8);
    ctx.stroke();
  }
  ctx.restore();
}
function _nvNieve(ctx, W, H, rnd) {
  for (let i = 0; i < 170; i++) {
    const x = rnd() * W, y = rnd() * H, r = 0.8 + rnd() * 2.2;
    ctx.fillStyle = `rgba(255,255,255,${0.35 + rnd() * 0.55})`; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 16; i++) _nvCopo(ctx, rnd() * W, rnd() * (H * 0.7), 6 + rnd() * 9, 0.55 + rnd() * 0.35);
}

function _nvBola(ctx, x, y, r, c1, c2) {
  ctx.strokeStyle = 'rgba(240,210,120,0.9)'; ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.moveTo(x, y - r - 9); ctx.lineTo(x, y - r); ctx.stroke();
  ctx.fillStyle = '#d9b44a'; ctx.fillRect(x - r * 0.28, y - r - 3.2, r * 0.56, 3.6);
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - r * 0.4, r * 0.22, r * 0.14, -0.6, 0, Math.PI * 2); ctx.fill();
}

/* Rama de pino con agujas, nieve y esferas */
function _nvRama(ctx, x, y, ang, len, rnd, esc) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const verdes = ['#0b4d2a', '#146b38', '#1f8a48', '#2fa05a'];
  for (let pasada = 0; pasada < 3; pasada++) {
    const n = Math.floor(len / 5);
    for (let i = 0; i < n; i++) {
      const t = i / n, px = t * len, py = Math.sin(t * 2.2) * 6 * esc;
      const l = (1 - t * 0.75) * 34 * esc * (0.7 + rnd() * 0.5);
      for (const lado of [-1, 1]) {
        const a = lado * (0.85 + rnd() * 0.45) + (pasada - 1) * 0.18;
        ctx.strokeStyle = verdes[Math.min(3, pasada + Math.floor(rnd() * 2))];
        ctx.lineWidth = 2.1 * esc; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); ctx.stroke();
        if (pasada === 2 && rnd() < 0.35) {
          ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.6 * esc;
          ctx.beginPath(); ctx.moveTo(px + Math.cos(a) * l * 0.5, py + Math.sin(a) * l * 0.5); ctx.lineTo(px + Math.cos(a) * l * 0.95, py + Math.sin(a) * l * 0.95); ctx.stroke();
        }
      }
    }
  }
  ctx.restore();
}

function _nvLuces(ctx, px, py, pw, ph, pr) {
  const off = 10, f = _nvPerimetro(px - off, py - off, pw + 2 * off, ph + 2 * off, pr + off);
  // cable
  ctx.strokeStyle = '#1b3a1d'; ctx.lineWidth = 1.2; _nvRR(ctx, px - off, py - off, pw + 2 * off, ph + 2 * off, pr + off); ctx.stroke();
  const paso = 22, n = Math.floor(f.total / paso);
  const cols = [['#fff2a6', '#ffc83a'], ['#ff8a80', '#e53935'], ['#fff2a6', '#ffc83a'], ['#9be7a6', '#2e9e4f']];
  for (let i = 0; i < n; i++) {
    const p = f(i * paso + 8), c = cols[i % 4];
    const bx = p.x + p.nx * 4, by = p.y + p.ny * 4;
    const gl = ctx.createRadialGradient(bx, by, 0, bx, by, 13);
    gl.addColorStop(0, 'rgba(255,240,170,0.75)'); gl.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.atan2(p.ny, p.nx) - Math.PI / 2);
    ctx.fillStyle = '#2b2b2b'; ctx.fillRect(-1.8, 1.5, 3.6, 3);
    const g = ctx.createRadialGradient(-0.8, -1, 0.3, 0, -1, 4.6); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, c[0]); g.addColorStop(1, c[1]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -1.2, 2.9, 4.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function _nvMarco(ctx, px, py, pw, ph, pr) {
  const ancho = 12;
  // base roja
  ctx.save(); ctx.strokeStyle = '#c4161c'; ctx.lineWidth = ancho; _nvRR(ctx, px, py, pw, ph, pr); ctx.stroke(); ctx.restore();
  // rayas blancas diagonales
  const f = _nvPerimetro(px, py, pw, ph, pr), h = ancho / 2, largo = 7.5, paso = 17, sesgo = 7;
  ctx.fillStyle = '#fffdf8';
  for (let s = 0; s < f.total; s += paso) {
    const a = f(s), b = f(s + largo), c = f(s + largo + sesgo), d = f(s + sesgo);
    ctx.beginPath();
    ctx.moveTo(a.x + a.nx * h, a.y + a.ny * h); ctx.lineTo(b.x + b.nx * h, b.y + b.ny * h);
    ctx.lineTo(c.x - c.nx * h, c.y - c.ny * h); ctx.lineTo(d.x - d.nx * h, d.y - d.ny * h);
    ctx.closePath(); ctx.fill();
  }
  // volumen de tubo
  ctx.save(); ctx.lineWidth = 2.2; ctx.strokeStyle = 'rgba(255,255,255,0.45)'; _nvRR(ctx, px + 3.2, py + 3.2, pw - 6.4, ph - 6.4, Math.max(2, pr - 3.2)); ctx.stroke();
  ctx.strokeStyle = 'rgba(70,0,0,0.38)'; ctx.lineWidth = 1.6; _nvRR(ctx, px - 5.6, py - 5.6, pw + 11.2, ph + 11.2, pr + 5.6); ctx.stroke();
  ctx.strokeStyle = 'rgba(70,0,0,0.25)'; _nvRR(ctx, px + 5.6, py + 5.6, pw - 11.2, ph - 11.2, Math.max(2, pr - 5.6)); ctx.stroke();
  ctx.restore();
}

function _nvLazo(ctx, x, y, s, c1, c2) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const asa = (rot) => {
    ctx.save(); ctx.rotate(rot);
    const g = ctx.createLinearGradient(-14, -10, 14, 10); g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(-14, -4, 15, 9, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.restore();
  };
  asa(0); ctx.save(); ctx.scale(-1, 1); asa(0); ctx.restore();
  const g2 = ctx.createRadialGradient(-1, -2, 1, 0, 0, 6); g2.addColorStop(0, c1); g2.addColorStop(1, c2);
  ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, -2, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function _nvRegalo(ctx, x, y, w, h, cA, cB, cLazo, cLazo2) {
  ctx.save();
  ctx.fillStyle = 'rgba(30,60,110,0.35)'; ctx.beginPath(); ctx.ellipse(x + w / 2 + 6, y + 2, w * 0.62, 6, 0, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createLinearGradient(x, y - h, x + w, y); g.addColorStop(0, cA); g.addColorStop(1, cB);
  ctx.fillStyle = g; ctx.fillRect(x, y - h, w, h);
  // destellos
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 9; i++) { const sx = x + 5 + ((i * 37) % (w - 10)), sy = y - h + 6 + ((i * 53) % (h - 10)); ctx.beginPath(); ctx.arc(sx, sy, 1.3, 0, Math.PI * 2); ctx.fill(); }
  // tapa
  const g2 = ctx.createLinearGradient(x, y - h - 9, x + w, y - h); g2.addColorStop(0, cA); g2.addColorStop(1, cB);
  ctx.fillStyle = g2; ctx.fillRect(x - 3, y - h - 10, w + 6, 12);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x - 3, y - h + 1.5, w + 6, 1.5);
  // cintas
  const gc = ctx.createLinearGradient(x, 0, x + w, 0); gc.addColorStop(0, cLazo2); gc.addColorStop(0.5, cLazo); gc.addColorStop(1, cLazo2);
  ctx.fillStyle = gc; ctx.fillRect(x + w / 2 - 5, y - h - 10, 10, h + 10);
  ctx.fillRect(x - 3, y - h / 2 - 4, w + 6, 8);
  ctx.restore();
  _nvLazo(ctx, x + w / 2, y - h - 10, Math.max(0.55, w / 62), cLazo, cLazo2);
}

function _nvMunieco(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(30,60,110,0.3)'; ctx.beginPath(); ctx.ellipse(8, 0, 44, 7, 0, 0, Math.PI * 2); ctx.fill();
  const bola = (cx, cy, r) => {
    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r * 1.05);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.65, '#e9f2fc'); g.addColorStop(1, '#a9c4e6');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  };
  bola(0, -34, 34); bola(0, -80, 25); bola(0, -116, 20);
  // brazos
  ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(22, -86); ctx.lineTo(52, -104); ctx.moveTo(44, -99); ctx.lineTo(48, -111); ctx.moveTo(44, -99); ctx.lineTo(56, -97); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-22, -86); ctx.lineTo(-50, -70); ctx.stroke();
  // botones
  ctx.fillStyle = '#25282e'; [-90, -78, -66].forEach(by => { ctx.beginPath(); ctx.arc(0, by + 6, 2.6, 0, Math.PI * 2); ctx.fill(); });
  // bufanda a rayas
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -98, 23, 8, 0, 0, Math.PI * 2); ctx.clip();
  for (let i = -26; i < 26; i += 8) { ctx.fillStyle = ((i / 8) & 1) ? '#1f7a3d' : '#d0202a'; ctx.fillRect(i, -108, 8, 20); }
  ctx.restore();
  ctx.fillStyle = '#d0202a'; ctx.beginPath(); ctx.moveTo(10, -96); ctx.lineTo(24, -96); ctx.lineTo(24, -64); ctx.lineTo(14, -60); ctx.lineTo(10, -70); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1f7a3d'; ctx.fillRect(10, -84, 14, 5);
  // cara
  ctx.fillStyle = '#20232a'; ctx.beginPath(); ctx.arc(-7, -121, 2.4, 0, Math.PI * 2); ctx.arc(7, -121, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,120,120,0.55)'; ctx.beginPath(); ctx.arc(-13, -113, 4, 0, Math.PI * 2); ctx.arc(13, -113, 4, 0, Math.PI * 2); ctx.fill();
  const gn = ctx.createLinearGradient(0, -118, 20, -114); gn.addColorStop(0, '#ff9a3c'); gn.addColorStop(1, '#e0560c');
  ctx.fillStyle = gn; ctx.beginPath(); ctx.moveTo(0, -118); ctx.lineTo(19, -113); ctx.lineTo(0, -111); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#20232a'; for (let i = 0; i < 5; i++) { const a = 0.5 + i * 0.52; ctx.beginPath(); ctx.arc(Math.cos(a) * 9 - 9 + 9, -108 + Math.sin(a) * 4 - 1, 1.4, 0, Math.PI * 2); ctx.fill(); }
  // sombrero de copa
  ctx.fillStyle = '#16181d'; ctx.beginPath(); ctx.ellipse(0, -132, 26, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  const gs = ctx.createLinearGradient(-16, 0, 16, 0); gs.addColorStop(0, '#2a2d34'); gs.addColorStop(0.4, '#454a54'); gs.addColorStop(1, '#16181d');
  ctx.fillStyle = gs; ctx.fillRect(-16, -158, 32, 27);
  ctx.beginPath(); ctx.ellipse(0, -158, 16, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c4161c'; ctx.fillRect(-16, -142, 32, 8);
  ctx.fillStyle = '#1f7a3d'; ctx.beginPath(); ctx.ellipse(10, -139, 7, 3.2, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8262d'; [[15, -142], [18, -138], [13, -136]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(a, b, 1.9, 0, Math.PI * 2); ctx.fill(); });
  ctx.restore();
}

function _nvPapaNoelCuerpo(ctx, cx) {
  const g = ctx.createLinearGradient(0, 70, 0, 140); g.addColorStop(0, '#e22b2b'); g.addColorStop(1, '#a31414');
  ctx.fillStyle = g; ctx.beginPath();
  ctx.moveTo(cx - 132, 150); ctx.bezierCurveTo(cx - 128, 110, cx - 100, 88, cx - 60, 86);
  ctx.lineTo(cx + 60, 86); ctx.bezierCurveTo(cx + 100, 88, cx + 128, 110, cx + 132, 150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.ellipse(cx - 70, 104, 28, 9, -0.35, 0, Math.PI * 2); ctx.fill();
}
function _nvPapaNoel(ctx, cx) {
  const blanco = (x, y, rx, ry, rot) => {
    const g = ctx.createRadialGradient(x - rx * 0.2, y - ry * 0.3, 1, x, y, Math.max(rx, ry));
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#f4f8fd'); g.addColorStop(1, '#cfdcec');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); ctx.fill();
  };
  // barba (mejillas y mentón) — bolas superpuestas
  [[-40, 80, 20, 26, 0.2], [40, 80, 20, 26, -0.2], [-34, 100, 22, 22, 0], [34, 100, 22, 22, 0], [-18, 116, 22, 18, 0], [18, 116, 22, 18, 0], [0, 122, 24, 16, 0], [-46, 96, 14, 20, 0.3], [46, 96, 14, 20, -0.3]]
    .forEach(([dx, y, rx, ry, rot]) => blanco(cx + dx, y, rx, ry, rot));
  // cara
  const gf = ctx.createRadialGradient(cx - 10, 62, 3, cx, 70, 42); gf.addColorStop(0, '#ffe4cc'); gf.addColorStop(0.7, '#fbc4a2'); gf.addColorStop(1, '#ee9f82');
  ctx.fillStyle = gf; ctx.beginPath(); ctx.ellipse(cx, 70, 35, 30, 0, 0, Math.PI * 2); ctx.fill();
  // gorro
  const gh = ctx.createLinearGradient(cx - 50, 0, cx + 50, 50); gh.addColorStop(0, '#f23a3a'); gh.addColorStop(1, '#a81414');
  ctx.fillStyle = gh; ctx.beginPath();
  ctx.moveTo(cx - 42, 46); ctx.bezierCurveTo(cx - 48, 10, cx - 12, -6, cx + 22, 8);
  ctx.bezierCurveTo(cx + 46, 18, cx + 60, 38, cx + 68, 66);
  ctx.bezierCurveTo(cx + 54, 56, cx + 46, 50, cx + 42, 46); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.ellipse(cx - 20, 20, 16, 6, -0.5, 0, Math.PI * 2); ctx.fill();
  blanco(cx + 68, 72, 11, 11);
  // ribete de piel
  for (let i = -5; i <= 5; i++) blanco(cx + i * 9, 46 + Math.abs(i) * 0.6, 12, 11);
  blanco(cx, 44, 52, 9);
  // ceja, ojos, lentes
  ctx.fillStyle = '#fff'; [-1, 1].forEach(l => { ctx.beginPath(); ctx.ellipse(cx + l * 15, 62, 10, 4.2, l * -0.25, 0, Math.PI * 2); ctx.fill(); });
  [-1, 1].forEach(l => {
    const ex = cx + l * 15, ey = 70;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ex, ey, 7.5, 8.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a1a24'; ctx.beginPath(); ctx.ellipse(ex + l * 0.8, ey + 0.6, 5.4, 6.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex - 1.6, ey - 2, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d9a92f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ex, ey, 12, 0, Math.PI * 2); ctx.stroke();
  });
  ctx.strokeStyle = '#d9a92f'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cx - 3, 69); ctx.lineTo(cx + 3, 69); ctx.stroke();
  ctx.fillStyle = 'rgba(255,110,110,0.45)'; [-1, 1].forEach(l => { ctx.beginPath(); ctx.arc(cx + l * 26, 84, 8, 0, Math.PI * 2); ctx.fill(); });
  // nariz
  const gn = ctx.createRadialGradient(cx - 2, 80, 1, cx, 83, 9); gn.addColorStop(0, '#ffb3a8'); gn.addColorStop(1, '#e8685c');
  ctx.fillStyle = gn; ctx.beginPath(); ctx.arc(cx, 83, 8, 0, Math.PI * 2); ctx.fill();
  // boca
  ctx.fillStyle = '#8f1f2b'; ctx.beginPath(); ctx.ellipse(cx, 100, 12, 8, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#ee7a85'; ctx.beginPath(); ctx.ellipse(cx, 105, 6, 3.2, 0, 0, Math.PI * 2); ctx.fill();
  // bigote
  blanco(cx - 15, 93, 19, 9, 0.35); blanco(cx + 15, 93, 19, 9, -0.35);
  // manos con guantes sobre el marco
  [-1, 1].forEach(l => {
    const hx = cx + l * 66, hy = 118;
    blanco(hx, hy, 21, 14, l * 0.15);
    ctx.strokeStyle = 'rgba(150,170,200,0.9)'; ctx.lineWidth = 1;
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(hx + k * 7, hy - 3); ctx.lineTo(hx + k * 7, hy + 10); ctx.stroke(); }
  });
}

function _nvAcebo(ctx, x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s);
  for (const a of [-0.9, -0.2, 0.5, 1.2]) {
    ctx.save(); ctx.rotate(a);
    const g = ctx.createLinearGradient(0, -6, 26, 6); g.addColorStop(0, '#1d8a47'); g.addColorStop(1, '#0d4f28');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(10, -9, 26, 0); ctx.quadraticCurveTo(10, 9, 0, 0); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(22, 0); ctx.stroke();
    ctx.restore();
  }
  [[-3, 3], [3, 5], [1, -2]].forEach(([a, b]) => {
    const g = ctx.createRadialGradient(a - 1, b - 1, 0.5, a, b, 5); g.addColorStop(0, '#ff9a9a'); g.addColorStop(1, '#c4141c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(a, b, 4.2, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}
function _nvAgrupar(ctx, W, H, rnd) {
  // colinas nevadas
  const col = ctx.createLinearGradient(0, H - 120, 0, H);
  col.addColorStop(0, '#f6fbff'); col.addColorStop(1, '#bcd6f2');
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H - 62);
  ctx.bezierCurveTo(90, H - 92, 190, H - 54, 300, H - 70); ctx.bezierCurveTo(400, H - 86, 500, H - 52, W, H - 76);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(120,160,215,0.25)'; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H - 34);
  ctx.bezierCurveTo(120, H - 50, 260, H - 24, 380, H - 40); ctx.bezierCurveTo(470, H - 50, 540, H - 30, W, H - 42); ctx.lineTo(W, H); ctx.fill();
  for (let i = 0; i < 40; i++) { const x = rnd() * W, y = H - 90 + rnd() * 85; ctx.fillStyle = `rgba(255,255,255,${0.4 + rnd() * 0.5})`; ctx.beginPath(); ctx.arc(x, y, 0.8 + rnd() * 1.3, 0, Math.PI * 2); ctx.fill(); }
}

/** Dibuja la página completa (sin texto de la carta) y devuelve un dataURL JPEG. */
async function crearFondoCarta() {
  if (_cartaFondoCache) return _cartaFondoCache;
  const { W, H, S, panel: P } = _CARTA;
  try { await Promise.race([document.fonts && document.fonts.load('700 26px "Fraunces"'), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
  const c = _nvLienzo(Math.round(W * S), Math.round(H * S)), ctx = c.getContext('2d');
  ctx.scale(S, S);
  const rnd = _nvRng(2027);

  _nvCielo(ctx, W, H, rnd);
  _nvNieve(ctx, W, H, rnd);
  _nvAgrupar(ctx, W, H, rnd);

  // ramas de pino esquinas superiores (detrás del marco)
  _nvRama(ctx, -10, 40, 0.42, 250, rnd, 1.15);
  _nvRama(ctx, -10, 100, 0.78, 190, rnd, 1.0);
  _nvRama(ctx, W + 10, 36, Math.PI - 0.42, 250, rnd, 1.15);
  _nvRama(ctx, W + 10, 96, Math.PI - 0.78, 190, rnd, 1.0);
  _nvBola(ctx, 62, 62, 9, '#ff7b7b', '#b3141c'); _nvBola(ctx, 112, 82, 7.5, '#ffe28a', '#c8921a'); _nvBola(ctx, 28, 110, 8, '#9fd0ff', '#2a62b8');
  _nvBola(ctx, W - 62, 62, 9, '#ffe28a', '#c8921a'); _nvBola(ctx, W - 112, 84, 7.5, '#ff7b7b', '#b3141c'); _nvBola(ctx, W - 28, 112, 8, '#c6f0c8', '#238a45');

  _nvPapaNoelCuerpo(ctx, W / 2);

  // hoja de papel (panel)
  ctx.save(); ctx.shadowColor = 'rgba(5,15,50,0.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#fffdf6'; _nvRR(ctx, P.x, P.y, P.w, P.h, 16); ctx.fill(); ctx.restore();
  const gp = ctx.createLinearGradient(0, P.y, 0, P.y + P.h); gp.addColorStop(0, '#fffefa'); gp.addColorStop(1, '#fff6e6');
  ctx.fillStyle = gp; _nvRR(ctx, P.x, P.y, P.w, P.h, 16); ctx.fill();
  // marca de agua: copos muy tenues
  const r2 = _nvRng(7);
  for (let i = 0; i < 22; i++) _nvCopo(ctx, P.x + 24 + r2() * (P.w - 48), P.y + 40 + r2() * (P.h - 80), 8 + r2() * 12, 0.07);
  // filete dorado interior
  ctx.strokeStyle = 'rgba(205,160,40,0.75)'; ctx.lineWidth = 0.9; _nvRR(ctx, P.x + 11, P.y + 11, P.w - 22, P.h - 22, 9); ctx.stroke();

  _nvMarco(ctx, P.x, P.y, P.w, P.h, 16);
  _nvLuces(ctx, P.x, P.y, P.w, P.h, 16);

  // Papá Noel asomado sobre el marco
  _nvPapaNoel(ctx, W / 2);

  // encabezado dentro de la hoja
  const cx = W / 2;
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#b3121f'; ctx.font = '700 25px "Fraunces", Georgia, "Times New Roman", serif';
  ctx.fillText('Hermandad para la Vida', cx, 168);
  ctx.fillStyle = '#1f6b3a'; ctx.font = 'italic 600 12.5px "Fraunces", Georgia, serif';
  ctx.fillText('· ' + CAMPANA + ' ·', cx, 184, 330);
  // cinta roja
  const bw = 312, bh = 24, bx = cx - bw / 2, by = 194;
  ctx.fillStyle = '#7d0d14';
  ctx.beginPath(); ctx.moveTo(bx - 20, by + 5); ctx.lineTo(bx + 8, by + 5); ctx.lineTo(bx + 8, by + bh + 5); ctx.lineTo(bx - 20, by + bh + 5); ctx.lineTo(bx - 11, by + bh / 2 + 5); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(bx + bw + 20, by + 5); ctx.lineTo(bx + bw - 8, by + 5); ctx.lineTo(bx + bw - 8, by + bh + 5); ctx.lineTo(bx + bw + 20, by + bh + 5); ctx.lineTo(bx + bw + 11, by + bh / 2 + 5); ctx.closePath(); ctx.fill();
  const gr = ctx.createLinearGradient(0, by, 0, by + bh); gr.addColorStop(0, '#e0242f'); gr.addColorStop(1, '#b3121f');
  ctx.fillStyle = gr; ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(bx, by + 1.5, bw, 2.5);
  ctx.fillStyle = '#fff8e6'; ctx.font = '800 12px "Nunito", Arial, Helvetica, sans-serif';
  ctx.fillText('SOLICITUD DE COLABORACIÓN NAVIDEÑA', cx, by + 16.2);
  // acebo a ambos lados del título
  [-1, 1].forEach(l => {
    const hx = cx + l * 168, hy = 160;
    ctx.fillStyle = '#1b7a3e';
    for (const a of [-0.5, 0.5]) { ctx.save(); ctx.translate(hx, hy); ctx.rotate(a * l + (l > 0 ? 0 : Math.PI)); ctx.beginPath(); ctx.ellipse(8, 0, 9, 3.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = '#d0202a'; ctx.beginPath(); ctx.arc(hx - l * 1, hy + 1, 2.6, 0, Math.PI * 2); ctx.arc(hx + l * 3, hy + 2.5, 2.2, 0, Math.PI * 2); ctx.fill();
  });

  // muñeco de nieve y regalos (delante del marco)
  _nvMunieco(ctx, 44, H - 38, 0.92);
  _nvRegalo(ctx, 424, H - 38, 78, 64, '#dd2a33', '#9a1219', '#f5d36a', '#c99a2e');
  _nvRegalo(ctx, 506, H - 30, 60, 46, '#1f8a48', '#136233', '#ee3b45', '#a8141e');
  _nvRegalo(ctx, 370, H - 30, 46, 34, '#f2c14e', '#c9901e', '#2d7fd0', '#1a5499');
  _nvAcebo(ctx, 360, H - 66, 0.9, -2.6); _nvAcebo(ctx, 574, H - 76, 0.95, -0.5);
  // brillo de nieve delante
  const r3 = _nvRng(99);
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(W / 2, H - 6, 230, 12, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 26; i++) _nvCopo(ctx, r3() * W, r3() * H * 0.9, 3 + r3() * 4, 0.5);

  return (_cartaFondoCache = c.toDataURL('image/jpeg', 0.9));
}

/* ---------- Texto → bloques → PDF ---------- */
function _nvLimpiar(t) {
  // jsPDF (fuentes estándar) solo pinta Latin-1 + algunos signos; quitamos emojis u otros símbolos
  return String(t || '').replace(/\r/g, '').replace(/[\u2018\u2019]/g, '\u2019').replace(/[^\n\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2026\u2022\u20AC]/g, '');
}
function _nvBloques(texto) {
  const partes = _nvLimpiar(texto).split(/\n{2,}/).map(b => b.trim()).filter(Boolean);
  return partes.map((b, i) => {
    const una = b.replace(/\s*\n\s*/g, ' ');
    if (/^atentamente/i.test(b)) return { t: 'firma', lineas: b.split('\n').map(x => x.trim()).filter(Boolean) };
    if (/^recuerda que/i.test(una)) return { t: 'caja', txt: una };
    if (/^["\u201C\u00AB]/.test(una) && una.length < 220) return { t: 'frase', txt: una.replace(/^"/, '\u201C').replace(/"(\s*\(.*\))?$/, (m, a) => '\u201D' + (a || '')) };
    if (i === 0 && una.length < 70) return { t: 'fecha', txt: una };
    if (i <= 1 && /^estimad/i.test(una)) return { t: 'saludo', txt: una };
    return { t: 'parrafo', txt: una };
  });
}

function _nvMedir(d, bloques, fs, ancho) {
  const lh = fs * 1.38; let h = 0;
  bloques.forEach(b => {
    if (b.t === 'fecha' || b.t === 'saludo') { h += lh + 7; return; }
    if (b.t === 'parrafo') { d.setFont('helvetica', 'normal'); d.setFontSize(fs); h += d.splitTextToSize(b.txt, ancho).length * lh + 7; return; }
    if (b.t === 'caja') { d.setFont('helvetica', 'bold'); d.setFontSize(fs - 0.3); h += d.splitTextToSize(b.txt, ancho - 40).length * lh + 34; return; }
    if (b.t === 'frase') { d.setFont('times', 'italic'); d.setFontSize(fs + 0.8); h += d.splitTextToSize(b.txt, ancho - 30).length * lh + 14; return; }
    if (b.t === 'firma') { h += b.lineas.length * lh + 6; }
  });
  return h;
}

function _nvDibujarCarta(d, bloques, fondo, W, H) {
  const P = _CARTA.panel, x0 = P.x + 26, ancho = P.w - 52;
  d.addImage(fondo, 'JPEG', 0, 0, W, H, 'fondoCartaNavidad', 'FAST');
  const yIni = 246, yMax = P.y + P.h - 44;
  let fs = 11;
  while (fs > 8.2 && yIni + _nvMedir(d, bloques, fs, ancho) > yMax) fs -= 0.2;
  const lh = fs * 1.38; let y = yIni;
  const cx = P.x + P.w / 2;
  bloques.forEach(b => {
    if (b.t === 'fecha') {
      d.setFont('helvetica', 'bold'); d.setFontSize(fs); d.setTextColor(70, 70, 70);
      d.text(b.txt, x0 + ancho, y, { align: 'right' }); y += lh + 7;
    } else if (b.t === 'saludo') {
      d.setFont('helvetica', 'bold'); d.setFontSize(fs + 0.8); d.setTextColor(20, 84, 48);
      d.text(b.txt, x0, y); y += lh + 7;
    } else if (b.t === 'parrafo') {
      d.setFont('helvetica', 'normal'); d.setFontSize(fs); d.setTextColor(45, 42, 38);
      const ls = d.splitTextToSize(b.txt, ancho);
      ls.forEach(l => { d.text(l, x0, y); y += lh; });
      y += 7;
    } else if (b.t === 'caja') {
      d.setFont('helvetica', 'bold'); d.setFontSize(fs - 0.3);
      const ls = d.splitTextToSize(b.txt, ancho - 40), hb = ls.length * lh + 16;
      y += 2;
      d.setFillColor(255, 244, 214); d.setDrawColor(200, 32, 44); d.setLineWidth(1.1); d.setLineDashPattern([4, 3], 0);
      d.roundedRect(x0 + 6, y - 4, ancho - 12, hb, 8, 8, 'FD'); d.setLineDashPattern([], 0);
      d.setFillColor(200, 32, 44); d.circle(x0 + 6, y + hb / 2 - 4, 3.2, 'F'); d.circle(x0 + ancho - 6, y + hb / 2 - 4, 3.2, 'F');
      d.setTextColor(120, 20, 28);
      d.text(ls, cx, y + lh - 1 + 3, { align: 'center' });
      y += hb + 16;
    } else if (b.t === 'frase') {
      d.setFont('times', 'italic'); d.setFontSize(fs + 0.8); d.setTextColor(20, 84, 48);
      const ls = d.splitTextToSize(b.txt, ancho - 30);
      d.text(ls, cx, y + 2, { align: 'center' }); y += ls.length * lh + 14;
    } else if (b.t === 'firma') {
      b.lineas.forEach((l, i) => {
        if (i === 0) { d.setFont('helvetica', 'normal'); d.setTextColor(45, 42, 38); }
        else if (i === 1) { d.setFont('helvetica', 'bold'); d.setTextColor(179, 18, 31); }
        else { d.setFont('helvetica', 'italic'); d.setTextColor(20, 84, 48); }
        d.setFontSize(fs); d.text(l, cx, y, { align: 'center' }); y += lh;
      });
    }
  });
  // sello final
  d.setFont('times', 'bolditalic'); d.setFontSize(15); d.setTextColor(179, 18, 31);
  d.text('\u00A1Feliz Navidad!', cx, P.y + P.h - 22, { align: 'center' });
  d.setDrawColor(205, 160, 40); d.setLineWidth(1);
  d.line(cx - 110, P.y + P.h - 26, cx - 62, P.y + P.h - 26); d.line(cx + 62, P.y + P.h - 26, cx + 110, P.y + P.h - 26);
  d.setFillColor(205, 160, 40); d.circle(cx - 118, P.y + P.h - 26, 1.8, 'F'); d.circle(cx + 118, P.y + P.h - 26, 1.8, 'F');
}

/** cartas = [{ nombre, texto }]. Devuelve { doc, filename }. */
async function crearCartasPDF(cartas, nombreArchivo) {
  const J = window.jspdf && window.jspdf.jsPDF;
  if (!J) throw new Error('No se pudo cargar el generador de PDF.');
  const fondo = await crearFondoCarta();
  const d = new J({ unit: 'pt', format: 'a4', orientation: 'portrait' });
  const W = d.internal.pageSize.getWidth(), H = d.internal.pageSize.getHeight();
  cartas.forEach((c, i) => {
    if (i > 0) d.addPage();
    _nvDibujarCarta(d, _nvBloques(c.texto), fondo, W, H);
  });
  d.setProperties({ title: 'Solicitud de colaboración navideña — Hermandad para la Vida', author: 'Hermandad para la Vida' });
  return { doc: d, filename: nombreArchivo || 'Cartas_Navidad.pdf' };
}

/* ---------- Sellos realistas: se dibujan en canvas (degradados, relieve, brillo) y se incrustan como imagen en el PDF ---------- */
const _SELLO_ORO = {
  sombra: [96, 60, 8], oscuro: [156, 104, 20], medio: [213, 163, 52],
  claro: [246, 209, 102], brillo: [255, 243, 178]
};
const _selloCache = {};

function _selloLienzo(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function _selloMezcla(a, b, t) {
  t = Math.max(0, Math.min(1, t));
  return [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t));
}
function _selloRgb(c, a) { return `rgba(${c[0]},${c[1]},${c[2]},${a === undefined ? 1 : a})`; }

/** Relleno metálico tipo "gradiente cónico": franjas con destellos claros/oscuros + viñeta radial. */
function _selloMetal(ctx, cx, cy, r, trazar, fase) {
  const O = _SELLO_ORO;
  ctx.save();
  trazar(); ctx.clip();
  const N = 360;
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2;
    const a1 = ((i + 1.8) / N) * Math.PI * 2;
    const th = a0 + (fase || 0);
    const t = 0.5 + 0.30 * Math.cos(th * 2 - 0.9) + 0.17 * Math.cos(th * 4 + 0.5) + 0.06 * Math.cos(th * 7);
    const col = t < 0.5
      ? _selloMezcla(O.oscuro, O.medio, t * 2)
      : _selloMezcla(O.medio, O.brillo, (t - 0.5) * 2);
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r * 1.15, a0, a1); ctx.closePath();
    ctx.fillStyle = _selloRgb(col); ctx.fill();
  }
  const g = ctx.createRadialGradient(cx - r * 0.28, cy - r * 0.32, r * 0.05, cx, cy, r);
  g.addColorStop(0, 'rgba(255,246,196,0.55)');
  g.addColorStop(0.45, 'rgba(255,228,140,0.06)');
  g.addColorStop(1, 'rgba(84,50,4,0.38)');
  ctx.fillStyle = g;
  ctx.fillRect(cx - r * 1.2, cy - r * 1.2, r * 2.4, r * 2.4);
  ctx.restore();
}

/** Línea circular con bisel: luz arriba-izquierda, sombra abajo-derecha (o al revés = grabado). */
function _selloAnillo(ctx, cx, cy, r, ancho, grabado) {
  const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  const luz = 'rgba(255,246,196,1)', sombra = 'rgba(104,64,8,1)';
  g.addColorStop(0, grabado ? sombra : luz);
  g.addColorStop(1, grabado ? luz : sombra);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.lineWidth = ancho; ctx.strokeStyle = g; ctx.stroke();
}

function _selloEstrellaPath(ctx, x, y, R, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r : R;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.closePath();
}
/** Estrella grabada en el metal (luz abajo-derecha, sombra arriba-izquierda). */
function _selloEstrella(ctx, x, y, R) {
  const r = R * 0.42;
  const e = Math.max(1, R * 0.09);
  ctx.save();
  ctx.fillStyle = 'rgba(255,240,170,0.95)';
  _selloEstrellaPath(ctx, x + e, y + e, R, r); ctx.fill();
  ctx.fillStyle = 'rgba(86,52,6,0.7)';
  _selloEstrellaPath(ctx, x - e * 0.6, y - e * 0.6, R, r); ctx.fill();
  const g = ctx.createLinearGradient(x - R, y - R, x + R, y + R);
  g.addColorStop(0, '#c58f2a'); g.addColorStop(1, '#8d5d10');
  ctx.fillStyle = g;
  _selloEstrellaPath(ctx, x, y, R, r); ctx.fill();
  ctx.restore();
}

/** Letra grabada: borde de luz abajo-derecha + sombra interior arriba-izquierda. */
function _selloLetra(ctx, txt, x, y, e) {
  e = e || 1.6;
  ctx.fillStyle = 'rgba(255,240,170,0.95)'; ctx.fillText(txt, x + e, y + e);
  ctx.fillStyle = 'rgba(80,48,4,0.65)'; ctx.fillText(txt, x - e * 0.5, y - e * 0.5);
  ctx.fillStyle = '#a06c16'; ctx.fillText(txt, x, y);
}

/** Texto siguiendo un arco. abajo=false: arriba (letras hacia afuera); abajo=true: abajo (letras hacia el centro). */
function _selloTextoArco(ctx, txt, cx, cy, radio, abajo, fuente, espaciado) {
  ctx.font = fuente; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const chars = [...txt];
  const anchos = chars.map(ch => ctx.measureText(ch).width + espaciado);
  const total = anchos.reduce((a, b) => a + b, 0) - espaciado;
  let ang = abajo ? Math.PI / 2 + total / radio / 2 : -Math.PI / 2 - total / radio / 2;
  chars.forEach((ch, i) => {
    const paso = anchos[i] / radio;
    const mid = abajo ? ang - paso / 2 : ang + paso / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(mid) * radio, cy + Math.sin(mid) * radio);
    ctx.rotate(abajo ? mid - Math.PI / 2 : mid + Math.PI / 2);
    _selloLetra(ctx, ch, 0, 0, 1.4);
    ctx.restore();
    ang = abajo ? ang - paso : ang + paso;
  });
}

/**
 * Sello dentado tipo "CERTIFIED" (metal dorado, borde de dientes, anillos, texto en arco, banda central).
 * Devuelve un dataURL PNG cuadrado.
 */
function crearSelloDentado(banda) {
  const clave = 'dentado|' + banda;
  if (_selloCache[clave]) return _selloCache[clave];
  const S = 480, cx = S / 2, cy = S / 2;
  const c = _selloLienzo(S, S), ctx = c.getContext('2d');
  const Rpunta = 218, Rvalle = 199, dientes = 36;
  const trazarDientes = () => {
    ctx.beginPath();
    for (let i = 0; i < dientes * 2; i++) {
      const a = (i * Math.PI) / dientes - Math.PI / 2;
      const rr = i % 2 ? Rvalle : Rpunta;
      const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath();
  };

  // 1) Sombra proyectada
  ctx.save();
  ctx.shadowColor = 'rgba(60,35,0,0.45)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 7;
  ctx.fillStyle = '#c28f2a'; trazarDientes(); ctx.fill();
  ctx.restore();

  // 2) Plato exterior dentado (metal) + bisel
  _selloMetal(ctx, cx, cy, Rpunta, trazarDientes, 0.25);
  const gb = ctx.createLinearGradient(cx - Rpunta, cy - Rpunta, cx + Rpunta, cy + Rpunta);
  gb.addColorStop(0, 'rgba(255,248,205,0.95)'); gb.addColorStop(0.5, 'rgba(200,150,40,0.5)'); gb.addColorStop(1, 'rgba(96,58,6,0.95)');
  ctx.save(); trazarDientes(); ctx.lineJoin = 'miter'; ctx.lineWidth = 3.5; ctx.strokeStyle = gb; ctx.stroke(); ctx.restore();

  // 3) Plato interior (cara) separado, con otro destello
  const Rcara = 192;
  _selloMetal(ctx, cx, cy, Rcara, () => { ctx.beginPath(); ctx.arc(cx, cy, Rcara, 0, Math.PI * 2); }, 1.4);
  _selloAnillo(ctx, cx, cy, Rcara, 4, false);
  _selloAnillo(ctx, cx, cy, Rcara - 5, 2, true);

  // 4) Anillo de puntos (perlado)
  const Rpts = 178;
  for (let i = 0; i < 80; i++) {
    const a = (i / 80) * Math.PI * 2;
    const px = cx + Math.cos(a) * Rpts, py = cy + Math.sin(a) * Rpts;
    ctx.fillStyle = 'rgba(255,240,170,0.9)'; ctx.beginPath(); ctx.arc(px + 1, py + 1, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(122,78,10,0.9)'; ctx.beginPath(); ctx.arc(px, py, 2.1, 0, Math.PI * 2); ctx.fill();
  }
  _selloAnillo(ctx, cx, cy, 166, 2.6, true);
  _selloAnillo(ctx, cx, cy, 108, 3, false);

  // 5) Texto en arco (arriba / abajo)
  const fArco = 'bold 32px "Arial Black", Arial, Helvetica, sans-serif';
  _selloTextoArco(ctx, 'RESCATANDO', cx, cy, 128, false, fArco, 6);
  _selloTextoArco(ctx, 'UNA SONRISA', cx, cy, 148, true, fArco, 6);

  // 6) Banda central (franja en relieve)
  const bh = 60, by = cy - bh / 2;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, 166, 0, Math.PI * 2); ctx.clip();
  const gbanda = ctx.createLinearGradient(0, by, 0, by + bh);
  gbanda.addColorStop(0, '#f8de86'); gbanda.addColorStop(0.45, '#ecc660'); gbanda.addColorStop(1, '#c99530');
  ctx.fillStyle = gbanda; ctx.fillRect(cx - 170, by, 340, bh);
  ctx.fillStyle = 'rgba(255,248,205,0.95)'; ctx.fillRect(cx - 170, by, 340, 2.5);
  ctx.fillStyle = 'rgba(96,58,6,0.9)'; ctx.fillRect(cx - 170, by + bh - 2.5, 340, 2.5);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(cx - 170, by + 3, 340, bh * 0.28);
  ctx.restore();

  // Texto de la banda (se ajusta al ancho)
  let fs = 44;
  ctx.font = `bold ${fs}px "Arial Black", Arial, Helvetica, sans-serif`;
  const w1 = ctx.measureText(banda).width;
  const maxW = 238;
  if (w1 > maxW) { fs = Math.floor(fs * maxW / w1); }
  ctx.font = `bold ${fs}px "Arial Black", Arial, Helvetica, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  _selloLetra(ctx, banda, cx, cy + 2, 1.8);

  // 7) Estrellas arriba y abajo de la banda
  [[-26, 0, 11], [0, -5, 14], [26, 0, 11]].forEach(([dx, dy, R]) => {
    _selloEstrella(ctx, cx + dx, cy - 56 + dy, R);
    _selloEstrella(ctx, cx + dx, cy + 56 - dy, R);
  });

  return (_selloCache[clave] = c.toDataURL('image/png'));
}

/**
 * Roseta ondulada con cintas (estilo galardón dorado, aro azul y centro con estrella).
 * `azul` = color base RGB del aro/borde de las cintas. Devuelve dataURL PNG (proporción 440×620).
 */
function crearRosetaCinta(azul) {
  const clave = 'roseta|' + azul.join(',');
  if (_selloCache[clave]) return _selloCache[clave];
  const O = _SELLO_ORO;
  const W = 440, H = 620, cx = W / 2, cy = 215, R = 188;
  const c = _selloLienzo(W, H), ctx = c.getContext('2d');
  const azulClaro = _selloMezcla(azul, [255, 255, 255], 0.30);
  const azulOsc = _selloMezcla(azul, [0, 0, 0], 0.25);

  // --- Cintas (detrás de la roseta) ---
  function cola(lado) {
    const ang = lado * 0.27;
    const w = 118, L = 300, muesca = 52;
    ctx.save();
    ctx.translate(cx + lado * 30, cy + 58);
    ctx.rotate(ang);
    const x0 = -w / 2;
    const trazar = () => {
      ctx.beginPath();
      ctx.moveTo(x0, 0); ctx.lineTo(x0 + w, 0); ctx.lineTo(x0 + w, L);
      ctx.lineTo(0, L - muesca); ctx.lineTo(x0, L); ctx.closePath();
    };
    // sombra de la propia cinta sobre la otra
    ctx.save();
    ctx.shadowColor = 'rgba(50,30,0,0.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetX = -lado * 4; ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#c9972d'; trazar(); ctx.fill();
    ctx.restore();
    // satén: bandas claras/oscuras
    const g = ctx.createLinearGradient(x0, 0, x0 + w, 0);
    g.addColorStop(0, _selloRgb(O.oscuro)); g.addColorStop(0.16, _selloRgb(O.claro));
    g.addColorStop(0.34, _selloRgb(O.brillo)); g.addColorStop(0.52, _selloRgb(O.medio));
    g.addColorStop(0.78, _selloRgb(O.claro)); g.addColorStop(1, _selloRgb(O.oscuro));
    ctx.fillStyle = g; trazar(); ctx.fill();
    // sombra hacia arriba (donde la cinta entra bajo la roseta) y brillo suave abajo
    ctx.save(); trazar(); ctx.clip();
    const gv = ctx.createLinearGradient(0, 0, 0, L);
    gv.addColorStop(0, 'rgba(70,40,0,0.55)'); gv.addColorStop(0.35, 'rgba(70,40,0,0.0)');
    gv.addColorStop(0.8, 'rgba(255,255,255,0.0)'); gv.addColorStop(1, 'rgba(255,240,190,0.22)');
    ctx.fillStyle = gv; ctx.fillRect(x0, 0, w, L);
    ctx.restore();
    // borde azul en el corte en V (recortado dentro de la cinta, como el galardón de referencia)
    ctx.save(); trazar(); ctx.clip();
    const gaz = ctx.createLinearGradient(x0, L, x0 + w, L);
    gaz.addColorStop(0, _selloRgb(azulClaro)); gaz.addColorStop(1, _selloRgb(azulOsc));
    ctx.lineJoin = 'miter'; ctx.lineWidth = 20; ctx.strokeStyle = gaz;
    ctx.beginPath(); ctx.moveTo(x0 + w, L); ctx.lineTo(0, L - muesca); ctx.lineTo(x0, L); ctx.stroke();
    ctx.restore();
    // filos laterales
    ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(120,76,10,0.55)';
    ctx.beginPath(); ctx.moveTo(x0, 4); ctx.lineTo(x0, L); ctx.moveTo(x0 + w, 4); ctx.lineTo(x0 + w, L); ctx.stroke();
    ctx.restore();
  }
  cola(-1); cola(1);

  // --- Roseta ondulada ---
  ctx.save();
  ctx.shadowColor = 'rgba(50,28,0,0.5)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#b8862a';
  ctx.beginPath(); ctx.arc(cx, cy, R * 0.93, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  function capaPetalos(n, off, rIn, rOut, ancho, mezclaOscura) {
    for (let i = 0; i < n; i++) {
      const a = ((i + off) / n) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(a);
      const largo = (rOut - rIn) / 2;
      const cmed = rIn + largo;
      // gradiente a lo ancho del pétalo → efecto "pliegue" claro/oscuro
      const g = ctx.createLinearGradient(0, -ancho / 2, 0, ancho / 2);
      const o1 = _selloMezcla(O.oscuro, O.sombra, mezclaOscura);
      const m1 = _selloMezcla(O.medio, O.oscuro, mezclaOscura);
      const l1 = _selloMezcla(O.claro, O.medio, mezclaOscura);
      const b1 = _selloMezcla(O.brillo, O.claro, mezclaOscura);
      g.addColorStop(0, _selloRgb(o1)); g.addColorStop(0.22, _selloRgb(l1));
      g.addColorStop(0.42, _selloRgb(b1)); g.addColorStop(0.66, _selloRgb(m1));
      g.addColorStop(1, _selloRgb(o1));
      ctx.beginPath(); ctx.ellipse(cmed, 0, largo, ancho / 2, 0, 0, Math.PI * 2);
      ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(112,68,6,0.55)'; ctx.stroke();
      // filo de luz en el borde exterior
      ctx.beginPath(); ctx.ellipse(cmed, 0, largo - 2, ancho / 2 - 2, 0, -0.9, 0.2);
      ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(255,246,196,0.55)'; ctx.stroke();
      ctx.restore();
    }
  }
  const n = 19;
  capaPetalos(n, 0.5, R * 0.30, R * 0.97, 74, 0.55);  // capa trasera (más oscura)
  capaPetalos(n, 0, R * 0.30, R, 70, 0.0);            // capa delantera (brillante)

  // Sombra suave alrededor del aro (profundidad del centro)
  const rAzul = R * 0.60;
  ctx.save();
  ctx.shadowColor = 'rgba(40,22,0,0.55)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
  ctx.fillStyle = _selloRgb(azulOsc); ctx.beginPath(); ctx.arc(cx, cy, rAzul + 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Aro azul con degradado y bisel
  const gz = ctx.createLinearGradient(cx - rAzul, cy - rAzul, cx + rAzul, cy + rAzul);
  gz.addColorStop(0, _selloRgb(azulClaro)); gz.addColorStop(0.5, _selloRgb(azul)); gz.addColorStop(1, _selloRgb(azulOsc));
  ctx.beginPath(); ctx.arc(cx, cy, rAzul, 0, Math.PI * 2); ctx.lineWidth = 15; ctx.strokeStyle = gz; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, rAzul + 7.5, Math.PI * 0.95, Math.PI * 1.75); ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.stroke();

  // Disco central dorado
  const rDisco = rAzul - 8;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, rDisco, 0, Math.PI * 2); ctx.clip();
  const gd = ctx.createRadialGradient(cx - rDisco * 0.32, cy - rDisco * 0.38, rDisco * 0.05, cx, cy, rDisco * 1.05);
  gd.addColorStop(0, _selloRgb(O.brillo)); gd.addColorStop(0.3, _selloRgb(O.claro));
  gd.addColorStop(0.62, _selloRgb(O.medio)); gd.addColorStop(1, _selloRgb(O.oscuro));
  ctx.fillStyle = gd; ctx.fillRect(cx - rDisco, cy - rDisco, rDisco * 2, rDisco * 2);
  // brillo (reflejo) superior
  const gr = ctx.createLinearGradient(cx, cy - rDisco, cx, cy);
  gr.addColorStop(0, 'rgba(255,255,255,0.38)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gr;
  ctx.beginPath(); ctx.ellipse(cx - rDisco * 0.05, cy - rDisco * 0.42, rDisco * 0.78, rDisco * 0.5, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  _selloAnillo(ctx, cx, cy, rDisco, 4, true);
  _selloAnillo(ctx, cx, cy, rDisco * 0.78, 2.4, true);
  _selloEstrella(ctx, cx, cy + 2, rDisco * 0.5);

  return (_selloCache[clave] = c.toDataURL('image/png'));
}

/* ---------- QR de verificación del certificado (vectorial, azul marino, fondo transparente) ---------- */
const CERT_VERIFY_BASE = 'https://rescatandosonrisa.javierrubiojj11.workers.dev/';
function certUrlVerificacion(codigo) { return CERT_VERIFY_BASE + '?cert=' + encodeURIComponent(codigo); }
/** Matriz de módulos del QR (true = oscuro) o null si la librería qrcode.min.js no cargó. */
function certQrMatriz(url) {
  if (typeof qrcode !== 'function') return null;
  try {
    const q = qrcode(0, 'M'); q.addData(url); q.make();
    const n = q.getModuleCount(), m = [];
    for (let r = 0; r < n; r++) { const fila = []; for (let c = 0; c < n; c++) fila.push(!!q.isDark(r, c)); m.push(fila); }
    return m;
  } catch (e) { console.warn('QR:', e); return null; }
}
/** SVG en línea (sin fondo, #0F2544) para la vista previa y la ventana de impresión. */
function certQrSvg(codigo) {
  const m = codigo ? certQrMatriz(certUrlVerificacion(codigo)) : null;
  if (!m) return '';
  const n = m.length; let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m[r][c]) d += 'M' + c + ' ' + r + 'h1v1h-1z';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" shape-rendering="crispEdges" role="img" aria-label="Código QR de verificación"><path fill="#0F2544" d="' + d + '"/></svg>';
}

/** Genera un PDF visual del certificado (1 hoja, diseño agradable) */
function generarCertificadoPDF(autoDownload = true) {
  const J = window.jspdf?.jsPDF;
  if (!J) {
    alert('No se pudo cargar el generador de PDF. Revisa tu conexión e inténtalo de nuevo.');
    return null;
  }
  const data = datosCertificado();
  const { nombre, tipo, fecha, titulo, otorga, texto, frase, autor, doc, codigo } = data;
  if (!nombre || nombre === '—') {
    alert('Primero genera el documento.');
    return null;
  }

  const d = new J({ unit: 'pt', format: 'a4', orientation: 'landscape' });
  const W = d.internal.pageSize.getWidth();
  const H = d.internal.pageSize.getHeight();
  const isHonor = doc === 'honorifico';
  // Navy / teal + oro
  const navy = isHonor ? [12, 35, 75] : [10, 70, 90];
  const navyMid = isHonor ? [25, 55, 110] : [20, 100, 120];
  const gold = [201, 162, 39];
  const goldLt = [240, 220, 150];
  const goldDk = [150, 115, 20];

  // Cartulina hilada beige: SIN relleno de fondo (el papel aporta su tono natural; el interior queda blanco/sin tinta).
  // El marco azul se dibuja como 4 bandas, no como un bloque que luego se tapa.
  d.setFillColor(...navy);
  d.rect(0, 0, W, 14, 'F');
  d.rect(0, H - 14, W, 14, 'F');
  d.rect(0, 14, 14, H - 28, 'F');
  d.rect(W - 14, 14, 14, H - 28, 'F');

  // Triple marco dorado
  d.setDrawColor(...gold);
  d.setLineWidth(5);
  d.rect(20, 20, W - 40, H - 40, 'S');
  d.setDrawColor(...goldLt);
  d.setLineWidth(1.5);
  d.rect(28, 28, W - 56, H - 56, 'S');
  d.setDrawColor(...goldDk);
  d.setLineWidth(0.8);
  d.rect(34, 34, W - 68, H - 68, 'S');

  // === LISTÓN VERTICAL IZQUIERDO (da formalidad) ===
  const ribX = 42;
  const ribW = 38;
  // Cinta principal
  d.setFillColor(...navy);
  d.rect(ribX, 34, ribW, H - 100, 'F');
  // Bordes dorados del listón
  d.setFillColor(...gold);
  d.rect(ribX, 34, 3, H - 100, 'F');
  d.rect(ribX + ribW - 3, 34, 3, H - 100, 'F');
  // Franja central del listón
  d.setFillColor(...navyMid);
  d.rect(ribX + 10, 34, ribW - 20, H - 100, 'F');
  d.setFillColor(...gold);
  d.rect(ribX + 16, 34, 2, H - 100, 'F');
  d.rect(ribX + ribW - 18, 34, 2, H - 100, 'F');
  // Punta inferior del listón (cola en V)
  const tipY = H - 66;
  d.setFillColor(...navy);
  d.triangle(ribX, tipY, ribX + ribW, tipY, ribX + ribW / 2, tipY + 28, 'F');
  d.setFillColor(...gold);
  d.triangle(ribX + 3, tipY, ribX + ribW - 3, tipY, ribX + ribW / 2, tipY + 22, 'F');
  d.setFillColor(...navy);
  d.triangle(ribX + 8, tipY, ribX + ribW - 8, tipY, ribX + ribW / 2, tipY + 16, 'F');

  // === SELLO PRINCIPAL SOBRE EL LISTÓN (imagen realista: metal dorado, relieve y sombra) ===
  const sealX = ribX + ribW / 2;
  const sealY = 80;
  try {
    const sz = 70;
    d.addImage(crearSelloDentado(isHonor ? 'HONOR' : 'CERTIFICADO'), 'PNG',
      sealX - sz / 2, sealY - sz / 2, sz, sz, isHonor ? 'selloHonor' : 'selloCert', 'FAST');
  } catch (err) {
    console.warn('Sello realista no disponible, se usa el vectorial:', err);
    // Rayos de la medalla
    d.setDrawColor(...gold);
    d.setLineWidth(1.2);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      d.line(sealX + Math.cos(a) * 18, sealY + Math.sin(a) * 18, sealX + Math.cos(a) * 28, sealY + Math.sin(a) * 28);
    }
    // Círculos concéntricos
    d.setFillColor(...gold);
    d.circle(sealX, sealY, 26, 'F');
    d.setFillColor(...goldLt);
    d.circle(sealX, sealY, 22, 'F');
    d.setFillColor(...navy);
    d.circle(sealX, sealY, 17, 'F');
    d.setFillColor(...gold);
    d.circle(sealX, sealY, 13, 'F');
    d.setFillColor(255, 250, 230);
    d.circle(sealX, sealY, 10, 'F');
    // Estrellas pequeñas en la medalla (puntos)
    d.setFillColor(...goldDk);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      d.circle(sealX + Math.cos(a) * 6, sealY + Math.sin(a) * 6, 1.3, 'F');
    }
    d.setFillColor(...navy);
    d.circle(sealX, sealY, 3.5, 'F');
  }

  // === ONDA DECORATIVA INFERIOR DERECHA ===
  d.setFillColor(...navy);
  d.triangle(W - 34, H - 34, W - 34, H - 130, W - 180, H - 34, 'F');
  d.setFillColor(...gold);
  d.triangle(W - 34, H - 34, W - 34, H - 100, W - 140, H - 34, 'F');
  d.setFillColor(...navyMid);
  d.triangle(W - 34, H - 34, W - 34, H - 70, W - 100, H - 34, 'F');

  // === ROSETA CON CINTAS SUPERIOR DERECHA (imagen realista estilo galardón) ===
  const mx = W - 72;
  const my = 74;
  try {
    const rw = 56, rh = rw * 620 / 440;
    d.addImage(crearRosetaCinta(navy), 'PNG',
      mx - rw / 2, my - rh * (215 / 620), rw, rh, isHonor ? 'rosetaHonor' : 'rosetaCert', 'FAST');
  } catch (err) {
    console.warn('Roseta realista no disponible, se usa la vectorial:', err);
    d.setFillColor(...gold);
    d.circle(mx, my, 20, 'F');
    d.setFillColor(...goldLt);
    d.circle(mx, my, 16, 'F');
    d.setFillColor(...navy);
    d.circle(mx, my, 11, 'F');
    d.setFillColor(...gold);
    d.circle(mx, my, 7, 'F');
    // Cintas colgantes de la medalla derecha
    d.setFillColor(...navy);
    d.triangle(mx - 7, my + 16, mx - 1, my + 16, mx - 9, my + 38, 'F');
    d.triangle(mx + 1, my + 16, mx + 7, my + 16, mx + 9, my + 38, 'F');
    d.setFillColor(...gold);
    d.triangle(mx - 5, my + 16, mx - 1, my + 16, mx - 7, my + 32, 'F');
    d.triangle(mx + 1, my + 16, mx + 5, my + 16, mx + 7, my + 32, 'F');
  }

  // === CONTENIDO (desplazado a la derecha del listón) ===
  // Tinta azul marino profundo (#0F2544) con trazo ligeramente más firme (relleno + contorno fino)
  // para que los surcos de la cartulina hilada no corten las letras.
  const tinta = [15, 37, 68];
  const leftPad = 100;
  const cx = (leftPad + W - 50) / 2;
  const anchoTxt = W - leftPad - 70;
  const LH = 1.3;
  d.setLineHeightFactor(LH);
  const firme = (t, x, yy, lw) => {
    d.setDrawColor(...tinta);
    d.setLineWidth(lw || 0.3);
    d.setTextColor(...tinta);
    d.text(t, x, yy, { align: 'center', renderingMode: 'fillThenStroke' });
  };

  // Medidas de cada bloque (descriptivos +2 pt, nombre +4 pt). k reduce las fuentes solo si no cabe.
  const calc = (k) => {
    const f = {
      tit: isHonor ? 20 : 22, sub: 13, otorga: 14.5 - k, nombre: (isHonor ? 36 : 40), tipo: 14.5 - k,
      texto: (isHonor ? 14 : 15) - k, fecha: 14 - k, frase: 15.5 - k, autor: 12
    };
    d.setFont('times', 'bolditalic'); d.setFontSize(f.nombre);
    while (d.getTextWidth(nombre) > anchoTxt && f.nombre > 24) { f.nombre -= 1; d.setFontSize(f.nombre); }
    d.setFont('helvetica', 'normal'); d.setFontSize(f.otorga);
    const lOtorga = d.splitTextToSize(otorga || 'Otorga el presente reconocimiento a', anchoTxt);
    d.setFontSize(f.texto);
    const lTexto = d.splitTextToSize(texto || '', anchoTxt);
    d.setFont('times', 'italic'); d.setFontSize(f.frase);
    const lFrase = d.splitTextToSize(frase || '', anchoTxt);
    const h = {
      orn: 12, tit: f.tit * 1.1, sub: f.sub * LH, otorga: lOtorga.length * f.otorga * LH,
      nombre: f.nombre * 0.8 + 14, tipo: f.tipo * LH, texto: lTexto.length * f.texto * LH,
      fecha: f.fecha * LH, frase: lFrase.length * f.frase * LH + (autor ? 16 : 0),
      firma: 46 + 47   // 46 pt libres para firmar a mano + línea + tres renglones
    };
    const sum = Object.keys(h).reduce((a, n) => a + h[n], 0);
    return { f, h, sum, lOtorga, lTexto, lFrase };
  };
  const topY = 58, bottomY = H - 64, avail = bottomY - topY, nGaps = 10;
  let k = 0, L = calc(0);
  while (L.sum + nGaps * 8 > avail && k < 3) { k += 0.5; L = calc(k); }
  // Reparte la altura sobrante en partes iguales entre bloques: la página se aprovecha completa y no queda vacío abajo.
  const gap = Math.max(4, Math.min(34, (avail - L.sum) / nGaps));
  let y = topY + Math.max(0, (avail - L.sum - gap * nGaps) / 2);
  const f = L.f, h = L.h;

  // Ornamento superior
  d.setDrawColor(...gold);
  d.setLineWidth(1.4);
  d.line(cx - 110, y + 6, cx - 16, y + 6);
  d.line(cx + 16, y + 6, cx + 110, y + 6);
  d.setFillColor(...gold);
  d.circle(cx, y + 6, 5.5, 'F');
  d.setFillColor(...goldLt);
  d.circle(cx, y + 6, 2.6, 'F');
  y += h.orn + gap;

  d.setFont('helvetica', 'bold'); d.setFontSize(f.tit);
  firme((titulo || 'CERTIFICADO').toUpperCase(), cx, y + f.tit * 0.85, 0.35);
  y += h.tit + gap;

  d.setFont('helvetica', 'normal'); d.setFontSize(f.sub);
  firme('Hermandad para la Vida — ' + CAMPANA, cx, y + f.sub * 0.85, 0.25);
  y += h.sub + gap;

  d.setFont('helvetica', 'normal'); d.setFontSize(f.otorga);
  firme(L.lOtorga, cx, y + f.otorga * 0.85, 0.25);
  y += h.otorga + gap;

  // Nombre destacado (+4 pt)
  d.setFont('times', 'bolditalic'); d.setFontSize(f.nombre);
  firme(nombre, cx, y + f.nombre * 0.8, 0.5);
  const nameW = Math.min(anchoTxt, Math.max(120, d.getTextWidth(nombre) + 30));
  d.setDrawColor(...gold);
  d.setLineWidth(1.6);
  d.line(cx - nameW / 2, y + f.nombre * 0.8 + 8, cx + nameW / 2, y + f.nombre * 0.8 + 8);
  y += h.nombre + gap;

  d.setFont('helvetica', 'bold'); d.setFontSize(f.tipo);
  firme(tipo, cx, y + f.tipo * 0.85, 0.2);
  y += h.tipo + gap;

  d.setFont('helvetica', 'normal'); d.setFontSize(f.texto);
  firme(L.lTexto, cx, y + f.texto * 0.85, 0.28);
  y += h.texto + gap;

  d.setFont('helvetica', 'bold'); d.setFontSize(f.fecha);
  firme(fecha, cx, y + f.fecha * 0.85, 0.2);
  y += h.fecha + gap;

  d.setFont('times', 'italic'); d.setFontSize(f.frase);
  firme(L.lFrase, cx, y + f.frase * 0.85, 0.28);
  if (autor) {
    d.setFont('helvetica', 'normal'); d.setFontSize(f.autor);
    firme(autor, cx, y + L.lFrase.length * f.frase * LH + 10, 0.2);
  }
  y += h.frase + gap;

  // Firma: línea formal centrada con margen arriba para firmar a mano
  const lineaY = y + 46;
  d.setDrawColor(...tinta);
  d.setLineWidth(1);
  d.line(cx - 125, lineaY, cx + 125, lineaY);
  d.setFont('helvetica', 'bold'); d.setFontSize(13);
  firme('El equipo de Hermandad para la Vida', cx, lineaY + 16, 0.2);
  d.setFont('helvetica', 'normal'); d.setFontSize(12);
  firme(CAMPANA, cx, lineaY + 31, 0.2);
  d.setFont('helvetica', 'normal'); d.setFontSize(10);
  firme('Coordinación General · Quito, Ecuador', cx, lineaY + 45, 0.05);   // texto sutil: trazo mínimo

  // Código único de verificación (pie del documento): solo texto, sin fondo ni recuadro
  if (codigo) {
    d.setFont('helvetica', 'bold');
    d.setFontSize(10);
    firme('Código de verificación: ' + codigo, cx, H - 46, 0.2);
  }

  // QR de verificación: abajo a la izquierda, a la derecha del listón, fondo transparente y color #0F2544.
  // Queda fuera de la zona de texto (más a la izquierda que la firma y el código) y a >= 15 mm del borde inferior.
  if (codigo) {
    const mq = certQrMatriz(certUrlVerificacion(codigo));
    if (mq) {
      const qs = 54, nq = mq.length, mod = qs / nq, qx = 96, qy = H - 106;
      d.setFillColor(...tinta);
      for (let r = 0; r < nq; r++) for (let c = 0; c < nq; c++) if (mq[r][c]) d.rect(qx + c * mod, qy + r * mod, mod + 0.15, mod + 0.15, 'F');
      d.setFont('helvetica', 'bold'); d.setFontSize(5.5);
      firme('Verificar autenticidad', qx + qs / 2, H - 44, 0.05);
    } else {
      console.warn('QR no disponible (qrcode.min.js no cargó): el PDF se genera sin QR.');
    }
  }

  const safeName = nombre.replace(/[^\w\sáéíóúñÁÉÍÓÚÑ-]/g, '').trim().replace(/\s+/g, '_') || 'documento';
  const prefix = isHonor ? 'Reconocimiento_Honorifico' : 'Certificado';
  const filename = `${prefix}_${safeName}_${codigo || new Date().getFullYear()}.pdf`;
  if (autoDownload) d.save(filename);
  return { doc: d, filename };
}

document.getElementById('btnDescargarCertPDF')?.addEventListener('click', () => {
  generarCertificadoPDF(true);
});

document.getElementById('btnCertMail')?.addEventListener('click', () => {
  const { nombre } = datosCertificado();
  if (!nombre || nombre === '—') { alert('Primero genera el certificado.'); return; }
  // Descargar PDF primero para que puedan adjuntarlo
  generarCertificadoPDF(true);
  const a = buscarAuspiciantePorNombre(nombre);
  const email = (a && a.email) ? a.email : '';
  const { titulo } = datosCertificado();
  const asunto = `${titulo} — ${nombre} — Hermandad para la Vida`;
  const cuerpo = `Estimado/a ${nombre},

Con mucho aprecio te compartimos tu ${titulo} de Hermandad para la Vida (${CAMPANA}).

Por favor adjunta el PDF que acabamos de descargar.

${textoCertificadoCompleto()}

Con gratitud,
El equipo de Hermandad para la Vida
${CAMPANA}`;
  setTimeout(() => {
    window.location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
  }, 400);
  alert('📄 Se descargó el PDF del certificado.\n\nEn el correo que se abrirá, adjunta ese archivo PDF para que el destinatario vea el diseño completo.');
});

document.getElementById('btnCertWA')?.addEventListener('click', () => {
  const { nombre } = datosCertificado();
  if (!nombre || nombre === '—') { alert('Primero genera el certificado.'); return; }
  generarCertificadoPDF(true);
  const a = buscarAuspiciantePorNombre(nombre);
  let tel = (a && a.telefono) ? a.telefono.replace(/[^0-9]/g, '') : '';
  if (tel && !tel.startsWith('593') && tel.length <= 10) tel = '593' + tel.replace(/^0/, '');
  const { titulo } = datosCertificado();
  const texto = `Hola ${nombre} 🎄\n\nTe enviamos tu *${titulo}* de Hermandad para la Vida (${CAMPANA}).\n\n📎 Por favor revisa el PDF adjunto (diseño oficial).\n\n¡Gracias por tu generosidad y por ayudar a rescatar sonrisas!`;
  const url = tel
    ? `https://wa.me/${tel}?text=${encodeURIComponent(texto)}`
    : `https://wa.me/?text=${encodeURIComponent(texto)}`;
  setTimeout(() => window.open(url, '_blank'), 500);
  alert('📄 Se descargó el PDF del certificado.\n\nEn WhatsApp:\n1) Abre el chat que se abrirá\n2) Adjunta el PDF descargado (clip 📎)\n3) Envía el mensaje\n\nAsí el auspiciante verá el certificado con el diseño completo.');
});

/* ============================================================
   MÓDULO DE INGRESOS / EGRESOS / ARQUEO
   ============================================================ */
let movimientos = JSON.parse(localStorage.getItem('movimientos_v1') || '[]');

function guardarMovimientos() {
  localStorage.setItem('movimientos_v1', JSON.stringify(movimientos));
  renderMovimientos();
  actualizarCaja();
  actualizarBarrasPresupuesto();
}

/** Mapeo categorías de egreso → barras públicas */
const CAT_BARRAS = {
  juguetes: { key: 'juguetes', label: '🎁 Juguetes y sorpresas', match: ['juguetes'] },
  caramelos: { key: 'caramelos', label: '🍬 Fundas de caramelos y golosinas', match: ['caramelos', 'golosinas'] },
  transporte: { key: 'transporte', label: '🚌 Transporte y logística', match: ['transporte', 'logística', 'logistica'] },
  materiales: { key: 'materiales', label: '🎨 Materiales (pinturas, juegos, música)', match: ['materiales', 'pinturas'] },
  registro: { key: 'registro', label: '📸 Registro y comunicación', match: ['registro', 'comunicación', 'comunicacion'] }
};
const BARRAS_DEFAULT = { juguetes: 40, caramelos: 20, transporte: 20, materiales: 15, registro: 5 };

function clasificarCategoria(cat) {
  const c = (cat || '').toLowerCase();
  for (const [key, def] of Object.entries(CAT_BARRAS)) {
    if (def.match.some(m => c.includes(m))) return key;
  }
  return null;
}

function calcularDistribucionEgresos() {
  const totals = { juguetes: 0, caramelos: 0, transporte: 0, materiales: 0, registro: 0 };
  let otros = 0;
  movimientos.filter(m => m.tipo === 'egreso').forEach(m => {
    const k = clasificarCategoria(m.categoria);
    const mon = Number(m.monto) || 0;
    if (k) totals[k] += mon; else otros += mon;
  });
  const suma = Object.values(totals).reduce((a, b) => a + b, 0);
  return { totals, suma, otros };
}

function actualizarBarrasPresupuesto() {
  if (esEquipo()) return;   // el modo equipo solo conoce sus propios registros: no debe cambiar las barras de la página
  const { totals, suma, otros } = calcularDistribucionEgresos();
  const usaReal = suma > 0;
  const pcts = {};
  if (usaReal) {
    for (const k of Object.keys(BARRAS_DEFAULT)) {
      pcts[k] = Math.round((totals[k] / suma) * 1000) / 10; // 1 decimal
    }
    // Ajuste residual al mayor para sumar ~100
    const sumP = Object.values(pcts).reduce((a, b) => a + b, 0);
    if (Math.abs(sumP - 100) > 0.05) {
      const mayor = Object.keys(pcts).sort((a, b) => pcts[b] - pcts[a])[0];
      pcts[mayor] = Math.round((pcts[mayor] + (100 - sumP)) * 10) / 10;
    }
  } else {
    Object.assign(pcts, BARRAS_DEFAULT);
  }
  document.querySelectorAll('[data-cat-bar]').forEach(bar => {
    const k = bar.getAttribute('data-cat-bar');
    const p = pcts[k] ?? 0;
    const fill = bar.querySelector('.barra-fill');
    const label = bar.querySelector('.barra-pct');
    if (fill) {
      fill.dataset.width = String(p);
      // si ya se animó o está visible, actualiza ya
      fill.style.width = p + '%';
    }
    if (label) label.textContent = (Number.isInteger(p) ? p : p.toFixed(1)) + '%';
  });
  const nota = document.getElementById('barrasOrigenNota');
  if (nota) {
    nota.textContent = usaReal
      ? `Actualizado con egresos registrados (total categorías: $${suma.toFixed(2)}${otros ? `; otros: $${otros.toFixed(2)}` : ''}).`
      : 'Distribución orientativa. Se actualiza automáticamente cuando registres egresos en Admin → Informes.';
  }
  // Admin preview
  const lista = document.getElementById('adminDistLista');
  const totEl = document.getElementById('adminDistTotal');
  if (lista) {
    lista.innerHTML = Object.keys(CAT_BARRAS).map(k => {
      const mon = totals[k];
      const p = pcts[k];
      return `<div style="display:flex;justify-content:space-between;gap:1rem;padding:.35rem 0;border-bottom:1px solid rgba(45,42,38,.06)">
        <span>${CAT_BARRAS[k].label}</span>
        <span style="font-weight:800;white-space:nowrap">${usaReal ? '$' + mon.toFixed(2) + ' · ' : ''}${Number.isInteger(p) ? p : p.toFixed(1)}%</span>
      </div>`;
    }).join('');
  }
  if (totEl) {
    totEl.textContent = usaReal
      ? `Total egresos en categorías de las barras: $${suma.toFixed(2)}` + (otros ? ` · Otros egresos (no en barras): $${otros.toFixed(2)}` : '')
      : 'Sin egresos aún → se muestran porcentajes por defecto (40 / 20 / 20 / 15 / 5).';
  }
}

function actualizarCaja() {
  const ingresos = movimientos.filter(m => m.tipo === 'ingreso').reduce((s, m) => s + Number(m.monto), 0);
  const egresos = movimientos.filter(m => m.tipo === 'egreso').reduce((s, m) => s + Number(m.monto), 0);
  const saldo = ingresos - egresos;
  const fmt = n => '$' + n.toFixed(2);
  const elI = document.getElementById('cajaIngresos');
  const elE = document.getElementById('cajaEgresos');
  const elS = document.getElementById('cajaSaldo');
  const elA = document.getElementById('arqueoSistema');
  if (elI) elI.textContent = fmt(ingresos);
  if (elE) elE.textContent = fmt(egresos);
  if (elS) elS.textContent = fmt(saldo);
  if (elA) elA.textContent = fmt(saldo);
  return { ingresos, egresos, saldo };
}

const $ = id => document.getElementById(id);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const usd = n => '$' + Number(n).toFixed(2);
const fdate = d => d ? d.split('-').reverse().join('/') : 's/f';
/* ---------- Responsables del equipo (con edición y múltiples cargos) ---------- */
const EQ_CARGOS = ['Presidencia', 'Tesorería', 'Coordinación general', 'Logística', 'Compras', 'Voluntario/a'];
// Compatibilidad: los registros antiguos solo tienen "cargo" (texto). Ahora cada persona tiene "cargos" (lista) y "cargo" = unión legible.
function eqNormalizar(e) {
  const cargos = Array.isArray(e.cargos) && e.cargos.length
    ? e.cargos.map(String)
    : String(e.cargo || '').split(' / ').map(s => s.trim()).filter(Boolean);
  return { ...e, cargos, cargo: cargos.join(' / ') };
}
let equipo = JSON.parse(localStorage.getItem('equipo_v1') || '[]').map(eqNormalizar);
let eqEditIdx = -1;
function guardarEquipo() { localStorage.setItem('equipo_v1', JSON.stringify(equipo)); }

function renderEquipo() {
  const opts = ph => `<option value="">${ph}</option>` + equipo.map(e => `<option value="${esc(e.nombre)}">${esc(e.nombre)} — ${esc(e.cargo)}</option>`).join('');
  [['movResp','— Selecciona —'],['movAprob','— Selecciona —'],['arqueoResp','— Selecciona —'],['arqueoTestigo','— Selecciona —'],['filtroResp','Todos los responsables']].forEach(([id, ph]) => {
    const el = $(id); if (!el) return; const v = el.value; el.innerHTML = opts(ph); el.value = v;
  });
  const l = $('listaEquipo'); if (!l) return;
  l.innerHTML = equipo.length ? equipo.map((e, k) => `<span class="chip-eq"><b>${esc(e.nombre)}</b> · ${esc(e.cargo)} <button type="button" class="eq-edit" data-edit="${k}" title="Editar nombre y cargos" aria-label="Editar a ${esc(e.nombre)}">✏️</button><button type="button" data-k="${k}" title="Quitar">×</button></span>`).join('') : '<span style="font-size:.82rem;color:var(--gris)">Aún no hay responsables. Agrega al menos uno para registrar movimientos.</span>';
  l.querySelectorAll('button[data-k]').forEach(b => b.addEventListener('click', () => {
    if (confirm('¿Quitar a esta persona de la lista? Sus movimientos anteriores se conservan.')) {
      equipo.splice(+b.dataset.k, 1); guardarEquipo(); cerrarEditorEquipo(); renderEquipo();
    }
  }));
  l.querySelectorAll('button[data-edit]').forEach(b => b.addEventListener('click', () => abrirEditorEquipo(+b.dataset.edit)));
}

function cerrarEditorEquipo() {
  eqEditIdx = -1;
  const p = $('eqEditor'); if (p) p.style.display = 'none';
}
function abrirEditorEquipo(k) {
  const e = equipo[k], p = $('eqEditor'); if (!e || !p) return;
  eqEditIdx = k;
  $('eqEdTitulo').textContent = 'Editando a: ' + e.nombre;
  $('eqEdNombre').value = e.nombre;
  const todos = EQ_CARGOS.concat(e.cargos.filter(c => !EQ_CARGOS.includes(c)));   // incluye cargos personalizados ya asignados
  $('eqEdCargos').innerHTML = todos.map(c => `<label class="eq-chk"><input type="checkbox" value="${esc(c)}"${e.cargos.includes(c) ? ' checked' : ''}> ${esc(c)}</label>`).join('');
  $('eqEdOtro').value = '';
  p.style.display = 'block';
  p.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  $('eqEdNombre').focus();
}
$('btnEqGuardar')?.addEventListener('click', () => {
  const e = equipo[eqEditIdx]; if (!e) return;
  const nombre = $('eqEdNombre').value.trim();
  if (!nombre) { alert('Escribe el nombre de la persona.'); return; }
  if (equipo.some((x, i) => i !== eqEditIdx && x.nombre.toLowerCase() === nombre.toLowerCase())) { alert('Ya existe otra persona con ese nombre.'); return; }
  const cargos = [...document.querySelectorAll('#eqEdCargos input:checked')].map(i => i.value);
  const otro = $('eqEdOtro').value.trim();
  if (otro && !cargos.some(c => c.toLowerCase() === otro.toLowerCase())) cargos.push(otro);
  if (!cargos.length) { alert('Elige al menos un cargo o rol.'); return; }
  const viejo = e.nombre, cargo = cargos.join(' / ');
  // Propaga el cambio a los movimientos y cierres ya registrados para que todo siga cuadrando por persona
  let cambios = false;
  const _cambiados = [];
  movimientos.forEach(m => {
    if (m.responsable === viejo) { m.responsable = nombre; m.responsableCargo = cargo; cambios = true; _cambiados.push(m); }
    if (m.aprobadoPor === viejo) { m.aprobadoPor = nombre; cambios = true; _cambiados.push(m); }
  });
  try {
    const cs = JSON.parse(localStorage.getItem('cierres_caja_v1') || '[]'); let ch = false;
    cs.forEach(c => { if (c.responsable === viejo) { c.responsable = nombre; ch = true; } if (c.testigo === viejo) { c.testigo = nombre; ch = true; } });
    if (ch) localStorage.setItem('cierres_caja_v1', JSON.stringify(cs));
  } catch (_) {}
  equipo[eqEditIdx] = { ...e, nombre, cargos, cargo };
  guardarEquipo();
  cerrarEditorEquipo();
  renderEquipo();
  if (cambios) { guardarMovimientos(); movActualizarNube(_cambiados); } else renderMovimientos();
  alert('✅ Datos de ' + nombre + ' actualizados.');
});
$('btnEqCancelar')?.addEventListener('click', cerrarEditorEquipo);

$('btnAddEquipo')?.addEventListener('click', () => {
  const nombre = $('eqNombre').value.trim();
  if (!nombre) { alert('Escribe el nombre de la persona.'); return; }
  if (equipo.some(e => e.nombre.toLowerCase() === nombre.toLowerCase())) { alert('Esa persona ya está en la lista.'); return; }
  equipo.push(eqNormalizar({ nombre, cargo: $('eqCargo').value }));
  guardarEquipo();
  $('eqNombre').value = ''; renderEquipo();
});

function renderMovimientos() {
  renderSelectorInforme();
  try { if (typeof actualizarListaCert === 'function') actualizarListaCert(); } catch (_) {}   // lista de destinatarios de Certificados
  const cont = $('listaMovimientos');
  if (!cont) return;
  const ft = $('filtroTipo')?.value, fr = $('filtroResp')?.value;
  const lista = movimientos.filter(m => (!ft || m.tipo === ft) && (!fr || m.responsable === fr)).sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
  if (!lista.length) { cont.innerHTML = '<p style="color:var(--gris);font-size:.9rem">No hay movimientos para mostrar.</p>'; return; }
  cont.innerHTML = lista.map(m => {
    const ing = m.tipo === 'ingreso';
    const color = ing ? 'var(--verde)' : 'var(--rojo)';
    const sinResp = m.respaldo === 'Sin respaldo';
    const pendAprob = m.tipo === 'egreso' && !m.aprobadoPor;
    const badgePend = pendAprob ? ' <span class="badge-r" style="background:rgba(255,183,3,.22);color:#9a7200">⏳ Pendiente de aprobación</span>' : '';
    const badge = `<span class="badge-r" style="background:${sinResp ? 'rgba(230,57,70,.12);color:var(--rojo)' : 'rgba(27,154,170,.12);color:var(--verde-osc)'}">${esc(m.respaldo || 'Sin dato')}</span>`;
    const meta = [
      `📅 ${fdate(m.fecha)}`,
      `👤 ${esc(m.responsable || 'Sin asignar')}${m.responsableCargo ? ' (' + esc(m.responsableCargo) + ')' : ''}`,
      m.aprobadoPor ? `✔ Aprobó: ${esc(m.aprobadoPor)}` : '',
      m.metodo ? `💳 ${esc(m.metodo)}` : '',
      m.tercero ? `🏢 ${esc(m.tercero)}${m.ruc ? ' · ' + esc(m.ruc) : ''}` : '',
      m.factura ? `Fact: ${esc(m.factura)}` : '',
      m.archivoNombre ? `📎 ${esc(m.archivoNombre)}` : '',
      m.registradoPor === 'equipo' ? '📱 Registrado por el equipo' : ''
    ].filter(Boolean).join(' · ');
    const editando = movEditId === m.id;
    return `<div class="mov-card${editando ? ' mov-editando' : ''}" data-mov-id="${esc(m.id)}" style="display:flex;align-items:flex-start;gap:.8rem;padding:.7rem .9rem;background:#fff;border-radius:12px;margin-bottom:.5rem;border:1px solid rgba(45,42,38,.07)">
      <div style="font-weight:800;color:${color};min-width:78px">${ing ? '+' : '−'}${usd(m.monto)}</div>
      <div style="flex:1;min-width:0">
        <div style="font-weight:700;font-size:.9rem">${esc(m.categoria)} ${badge}${badgePend}</div>
        <div style="font-size:.82rem">${esc(m.descripcion)}</div>
        <div style="font-size:.74rem;color:var(--gris)">${meta}</div>
        ${m.observaciones ? `<div style="font-size:.74rem;color:var(--gris);font-style:italic">Obs.: ${esc(m.observaciones)}</div>` : ''}
      </div>
      ${pendAprob ? `<button data-aprobar="${m.id}" class="btn-aprobar-mov" style="background:rgba(27,154,170,.14);border:none;border-radius:8px;padding:0 .6rem;height:32px;cursor:pointer;color:var(--verde-osc);font-weight:800;font-size:.78rem;white-space:nowrap" title="Aprobar este egreso">✔ Aprobar</button>` : ''}
      ${esAdmin() ? `<button type="button" data-edit-id="${esc(m.id)}" class="btn-edit-mov" title="Editar este movimiento">✏️ Editar</button>` : ''}
      <button data-id="${m.id}" class="btn-del-mov" style="background:rgba(230,57,70,.1);border:none;border-radius:8px;width:32px;height:32px;cursor:pointer;color:var(--rojo)" title="Eliminar">🗑</button>
    </div>`;
  }).join('');
  cont.querySelectorAll('.btn-del-mov').forEach(btn => btn.addEventListener('click', () => {
    if (confirm('¿Eliminar este movimiento? (También se elimina de la central.)')) {
      const id = btn.dataset.id;
      if (movEditId === id) salirEdicionMov();
      movimientos = movimientos.filter(x => x.id !== id); guardarMovimientos(); movEliminarNube(id);
    }
  }));
  cont.querySelectorAll('.btn-aprobar-mov').forEach(btn => btn.addEventListener('click', () => movAprobar(btn.dataset.aprobar)));
  cont.querySelectorAll('.btn-edit-mov').forEach(btn => btn.addEventListener('click', () => iniciarEdicionMov(btn.dataset.editId)));
}
$('filtroTipo')?.addEventListener('change', renderMovimientos);
$('filtroResp')?.addEventListener('change', renderMovimientos);

// Fecha de hoy por defecto
const movFechaEl = document.getElementById('movFecha');
if (movFechaEl && !movFechaEl.value) {
  movFechaEl.value = new Date().toISOString().slice(0, 10);
}

/** Extrae texto de un tag (soporta con o sin namespace) */
function xmlTag(xml, tag) {
  const re = new RegExp(`<(?:[\\w]+:)?${tag}[^>]*>([^<]*)</(?:[\\w]+:)?${tag}>`, 'i');
  const m = xml.match(re);
  return m ? m[1].trim() : '';
}

/** Parsea factura electrónica Ecuador (RIDE / XML SRI) */
function parseFacturaEcuador(xmlText) {
  const result = { monto: null, fecha: null, numero: '', razonSocial: '', concepto: '' };
  try {
    // A veces el XML viene envuelto en CDATA o autorizacion
    let xml = xmlText;
    const cdata = xmlText.match(/<!\[CDATA\[([\s\S]*?)\]\]>/);
    if (cdata) xml = cdata[1];

    // Importe total
    let total = xmlTag(xml, 'importeTotal') || xmlTag(xml, 'valorTotal') || xmlTag(xml, 'total');
    if (!total) {
      // Buscar cualquier número con decimales cerca de "total"
      const m = xml.match(/importeTotal[^>]*>([0-9]+\.?[0-9]*)/i) || xml.match(/>([0-9]+\.[0-9]{2})</);
      if (m) total = m[1];
    }
    if (total) result.monto = parseFloat(total);

    // Fecha emisión (dd/mm/yyyy o yyyy-mm-dd)
    let fecha = xmlTag(xml, 'fechaEmision') || xmlTag(xml, 'fecha');
    if (fecha) {
      if (fecha.includes('/')) {
        const [d, m, y] = fecha.split('/');
        result.fecha = `${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`;
      } else {
        result.fecha = fecha.slice(0, 10);
      }
    }

    // Número de factura: estab-ptoEmi-secuencial
    const estab = xmlTag(xml, 'estab');
    const pto = xmlTag(xml, 'ptoEmi');
    const sec = xmlTag(xml, 'secuencial');
    if (estab && pto && sec) {
      result.numero = `${estab}-${pto}-${sec.padStart(9, '0')}`;
    } else {
      result.numero = xmlTag(xml, 'claveAcceso') || '';
    }

    // Razón social del emisor
    result.razonSocial = xmlTag(xml, 'razonSocial') || xmlTag(xml, 'nombreComercial') || '';

    // Primer detalle / descripción
    const desc = xmlTag(xml, 'descripcion') || xmlTag(xml, 'detalle');
    result.concepto = desc || (result.razonSocial ? `Compra a ${result.razonSocial}` : 'Gasto según factura electrónica');

  } catch (e) {
    console.warn('Error parseando XML', e);
  }
  return result;
}

/** Al seleccionar archivo: intenta leer XML/TXT y autocompletar */
document.getElementById('movArchivo')?.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  const nombre = file.name.toLowerCase();
  const esXml = nombre.endsWith('.xml') || nombre.endsWith('.ride') || file.type.includes('xml');
  const esTxt = nombre.endsWith('.txt') || file.type.includes('text');

  if (!esXml && !esTxt) {
    // PDF o imagen: solo dejamos el nombre; el usuario completa monto manualmente
    if (!document.getElementById('movDesc').value) {
      document.getElementById('movDesc').value = `Documento adjunto: ${file.name}`;
    }
    document.getElementById('movTipo').value = 'egreso';
    return;
  }

  try {
    const texto = await file.text();
    let datos = { monto: null, fecha: null, numero: '', concepto: '', razonSocial: '' };

    if (esXml) {
      datos = parseFacturaEcuador(texto);
    } else {
      // TXT: buscar patrones simples de monto y fecha
      const montoM = texto.match(/(?:total|importe|valor)[^\d]*([0-9]+[.,][0-9]{2})/i) || texto.match(/([0-9]+[.,][0-9]{2})/);
      if (montoM) datos.monto = parseFloat(montoM[1].replace(',', '.'));
      const fechaM = texto.match(/(\d{2}\/\d{2}\/\d{4})/);
      if (fechaM) {
        const [d, m, y] = fechaM[1].split('/');
        datos.fecha = `${y}-${m}-${d}`;
      }
      datos.concepto = texto.split('\n').find(l => l.trim().length > 10)?.trim().slice(0, 120) || file.name;
    }

    // Autocompletar formulario
    document.getElementById('movTipo').value = 'egreso';
    if (esXml) { document.getElementById('movRespaldo').value = 'Factura / RIDE'; if (datos.razonSocial) document.getElementById('movTercero').value = datos.razonSocial; const rc = texto.match(/<(?:\w+:)?ruc>(\d{10,13})</i); if (rc) document.getElementById('movRuc').value = rc[1]; }
    if (datos.monto && !isNaN(datos.monto)) {
      document.getElementById('movMonto').value = datos.monto.toFixed(2);
    }
    if (datos.fecha) {
      document.getElementById('movFecha').value = datos.fecha;
    }
    if (datos.numero) {
      document.getElementById('movFactura').value = datos.numero;
    }
    if (datos.concepto) {
      document.getElementById('movDesc').value = datos.concepto + (datos.razonSocial && !datos.concepto.includes(datos.razonSocial) ? ` — ${datos.razonSocial}` : '');
    }
    // Sugerir categoría de gasto
    const cat = document.getElementById('movCategoria');
    if (cat && cat.value.startsWith('Donación')) {
      cat.value = 'Juguetes y sorpresas';
    }

    const msg = datos.monto
      ? `✅ Factura leída automáticamente\n\nMonto: $${datos.monto.toFixed(2)}\nFactura: ${datos.numero || '—'}\nFecha: ${datos.fecha || '—'}\n\nRevisa los datos y pulsa «Guardar movimiento».`
      : `Archivo cargado. No se pudo detectar el monto automáticamente.\nCompleta el monto manualmente y guarda.`;
    alert(msg);

  } catch (err) {
    console.error(err);
    alert('No se pudo leer el archivo. Completa los datos manualmente.');
  }
});

$('btnGuardarMov')?.addEventListener('click', async () => {
  const g = id => $(id).value.trim();
  const tipo = g('movTipo'), monto = parseFloat($('movMonto').value), descripcion = g('movDesc');
  const responsable = g('movResp'), aprobadoPor = esEquipo() ? '' : g('movAprob'), respaldo = g('movRespaldo'), observaciones = g('movObs');
  if (!monto || monto <= 0) { alert('Ingresa un monto válido (mayor a 0).'); return; }
  if (!descripcion) { alert('Escribe una descripción o concepto.'); return; }
  if (!responsable) { alert(equipo.length ? 'Selecciona el responsable del movimiento.' : 'Primero agrega a los responsables del equipo (sección superior).'); return; }
  if (tipo === 'egreso' && !esEquipo()) {   // en modo equipo el egreso queda «pendiente de aprobación» por el administrador
    if (!aprobadoPor) { alert('Todo egreso debe tener una persona que lo apruebe.'); return; }
    if (aprobadoPor === responsable && !confirm('Quien gasta y quien aprueba es la misma persona. Por control interno se recomienda que sean distintas. ¿Guardar de todas formas?')) return;
  }
  if (respaldo === 'Sin respaldo' && !observaciones) { alert('Si no hay factura ni comprobante, explica el motivo en Observaciones.'); return; }

  const fileInput = $('movArchivo');
  let archivoNombre = '', archivoData = '';
  if (fileInput?.files?.[0]) {
    const file = fileInput.files[0]; archivoNombre = file.name;
    if (file.size <= 800000) {
      try { archivoData = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); }); } catch {}
    }
  }
  if (movEditId) {   // ---- MODO EDICIÓN: actualiza el registro existente en su misma posición (sin duplicar) ----
    const idx = movimientos.findIndex(x => x.id === movEditId);
    if (idx < 0) { alert('El movimiento que editabas ya no existe (¿se eliminó o se sincronizó?). Se sale del modo edición.'); salirEdicionMov(); return; }
    if (!esAdmin()) { alert('Solo el administrador puede editar movimientos.'); return; }
    const ant = movimientos[idx];
    const act = Object.assign({}, ant, {
      tipo, fecha: $('movFecha').value || ant.fecha, monto: Math.round(monto * 100) / 100, categoria: $('movCategoria').value, descripcion,
      factura: g('movFactura'), responsable, responsableCargo: equipo.find(e => e.nombre === responsable)?.cargo || ant.responsableCargo || '',
      aprobadoPor, metodo: $('movMetodo').value, respaldo, tercero: g('movTercero'), ruc: g('movRuc'), observaciones,
      archivoNombre: archivoNombre || ant.archivoNombre || '', archivoData: archivoNombre ? archivoData : (ant.archivoData || '')
    });
    movimientos[idx] = act;                    // misma posición, mismo ID
    salirEdicionMov();
    guardarMovimientos();                      // recalcula caja, barras públicas, arqueo y lista
    const btnA = $('btnGuardarMov'); if (btnA) { btnA.disabled = true; btnA.textContent = 'Actualizando en la central…'; }
    const okNube = await movActualizarNube([act]);
    if (btnA) { btnA.disabled = false; btnA.textContent = 'Guardar movimiento'; }
    movPintarEstado();
    alert(okNube
      ? '✅ Movimiento actualizado y sincronizado con la central. Totales, transparencia y arqueo recalculados.'
      : '⚠️ Movimiento actualizado en este equipo (totales recalculados). Aún no llegó a la central: se reintentará al sincronizar o al pulsar «Publicar cambios ahora».');
    return;
  }
  const nuevo = {
    id: crypto.randomUUID(), tipo, fecha: $('movFecha').value, monto, categoria: $('movCategoria').value, descripcion,
    factura: g('movFactura'), responsable, responsableCargo: equipo.find(e => e.nombre === responsable)?.cargo || '',
    aprobadoPor, metodo: $('movMetodo').value, respaldo, tercero: g('movTercero'), ruc: g('movRuc'), observaciones,
    registradoEn: new Date().toISOString(), archivoNombre, archivoData,
    registradoPor: adminRol() || 'admin', sincronizado: false
  };
  movimientos.push(nuevo);
  guardarMovimientos();                       // 1) se guarda localmente
  limpiarForm();
  const btnG = $('btnGuardarMov'), txtG = btnG ? btnG.textContent : '';
  if (btnG) { btnG.disabled = true; btnG.textContent = 'Enviando a la central…'; }
  const enviado = await movEnviarNuevo(nuevo);  // 2) y se envía solo a la central (Google Sheets)
  if (btnG) { btnG.disabled = false; btnG.textContent = txtG || 'Guardar movimiento'; }
  movPintarEstado();
  alert(enviado
    ? '✅ Registrado y sincronizado con la central'
    : '⚠️ Guardado en este teléfono, pero aún no llegó a la central (sin conexión o servidor ocupado). Se enviará automáticamente cuando haya conexión; no lo vuelvas a registrar.');
});

function limpiarForm() {
  ['movMonto','movDesc','movFactura','movTercero','movRuc','movObs'].forEach(id => $(id).value = '');
  if ($('movArchivo')) $('movArchivo').value = '';
}
/* ---------- EDICIÓN DE MOVIMIENTOS (solo administrador) ---------- */
let movEditId = null;
const MOV_EDIT_KEY = 'mov_editar_pend_v1';   // IDs editados cuyo cambio aún no llegó a la central
function movAsegurarOpcion(id, valor) {   // si el valor guardado no está en la lista (p. ej. persona quitada), se agrega para no perderlo
  const sel = $(id); if (!sel || valor === undefined || valor === null || valor === '') return;
  if (![...sel.options].some(o => o.value === valor || o.text === valor)) { const o = document.createElement('option'); o.value = valor; o.textContent = valor; sel.appendChild(o); }
  sel.value = valor;
}
function iniciarEdicionMov(id) {
  if (!esAdmin()) return;
  const m = movimientos.find(x => x.id === id); if (!m) { alert('No se encontró ese movimiento.'); return; }
  movEditId = id;
  const set = (k, v) => { const el = $(k); if (el) el.value = v == null ? '' : v; };
  set('movTipo', m.tipo); set('movFecha', m.fecha || ''); set('movMonto', Number(m.monto).toFixed(2));
  movAsegurarOpcion('movCategoria', m.categoria); movAsegurarOpcion('movResp', m.responsable);
  if ($('movAprob')) { $('movAprob').disabled = false; if (m.aprobadoPor) movAsegurarOpcion('movAprob', m.aprobadoPor); else $('movAprob').value = ''; }
  movAsegurarOpcion('movMetodo', m.metodo); movAsegurarOpcion('movRespaldo', m.respaldo);
  set('movTercero', m.tercero); set('movRuc', m.ruc); set('movDesc', m.descripcion); set('movFactura', m.factura); set('movObs', m.observaciones);
  if ($('movArchivo')) $('movArchivo').value = '';
  movPintarBannerEdicion(m);
  const btn = $('btnGuardarMov'); if (btn) btn.textContent = '💾 Actualizar movimiento';
  const cancel = $('btnCancelarEdicionMov'); if (cancel) cancel.style.display = '';
  const bloque = $('bloqueRegistroMov'); if (bloque) { bloque.classList.add('mov-form-editando'); bloque.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  renderMovimientos();
}
function movPintarBannerEdicion(m) {
  let b = $('bannerEdicionMov');
  if (!b) {
    b = document.createElement('div'); b.id = 'bannerEdicionMov'; b.className = 'mov-banner-edicion'; b.setAttribute('role', 'status');
    const bloque = $('bloqueRegistroMov'); const h3 = bloque && bloque.querySelector('h3');
    if (h3) h3.insertAdjacentElement('afterend', b); else if (bloque) bloque.prepend(b);
  }
  b.innerHTML = '✏️ <b>Editando movimiento seleccionado</b>' + (m ? ' · ' + esc(m.categoria || '') + ' · ' + usd(m.monto) : '') +
    '<small>Los cambios reemplazan este registro (no se crea uno nuevo). El archivo adjunto se conserva salvo que subas otro.</small>';
  b.style.display = '';
}
function salirEdicionMov() {
  movEditId = null;
  $('bannerEdicionMov') && ($('bannerEdicionMov').style.display = 'none');
  $('bloqueRegistroMov')?.classList.remove('mov-form-editando');
  const btn = $('btnGuardarMov'); if (btn) btn.textContent = 'Guardar movimiento';
  const cancel = $('btnCancelarEdicionMov'); if (cancel) cancel.style.display = 'none';
  limpiarForm();
  ['movDesc','movFactura','movTercero','movRuc','movObs'].forEach(k => { if ($(k)) $(k).value = ''; });
  ['movTipo','movCategoria','movMetodo','movRespaldo'].forEach(k => { if ($(k)) $(k).selectedIndex = 0; });
  ['movResp','movAprob'].forEach(k => { if ($(k)) $(k).value = ''; });
  if ($('movFecha')) $('movFecha').value = new Date().toISOString().slice(0, 10);
  renderMovimientos();
}
(function movPrepararBotonCancelar() {
  const guardar = $('btnGuardarMov'); if (!guardar || $('btnCancelarEdicionMov')) return;
  const c = document.createElement('button'); c.type = 'button'; c.id = 'btnCancelarEdicionMov'; c.className = 'btn btn-ghost btn-cancelar-edicion'; c.style.display = 'none';
  c.textContent = 'Cancelar edición'; c.addEventListener('click', salirEdicionMov);
  guardar.insertAdjacentElement('afterend', c);
})();
$('btnLimpiarMov')?.addEventListener('click', () => { if (movEditId) salirEdicionMov(); else limpiarForm(); });

$('btnArqueo')?.addEventListener('click', () => {
  const { saldo } = actualizarCaja();
  const diff = (parseFloat($('arqueoFisico').value) || 0) - saldo;
  const el = $('arqueoDiff');
  el.textContent = (diff >= 0 ? '+' : '') + '$' + diff.toFixed(2);
  el.style.color = Math.abs(diff) < 0.01 ? 'var(--verde)' : 'var(--rojo)';
});

$('btnCerrarCaja')?.addEventListener('click', () => {
  const { ingresos, egresos, saldo } = actualizarCaja();
  const fisico = parseFloat($('arqueoFisico').value);
  if (isNaN(fisico)) { alert('Ingresa el efectivo físico contado antes de cerrar.'); return; }
  const responsable = $('arqueoResp').value, testigo = $('arqueoTestigo').value;
  if (!responsable || !testigo) { alert('Indica quién realiza el arqueo y quién actúa como testigo.'); return; }
  if (responsable === testigo) { alert('El responsable del arqueo y el testigo deben ser personas distintas.'); return; }
  const diff = fisico - saldo, ok = Math.abs(diff) < 0.01, fecha = new Date().toLocaleString('es-EC');
  const res = $('cierreResultado');
  res.style.display = 'block';
  res.innerHTML = `<div style="background:${ok ? 'rgba(27,154,170,.12);color:var(--verde-osc)' : 'rgba(230,57,70,.1);color:var(--rojo)'};padding:1rem;border-radius:12px"><b>${ok ? '✅ Caja cuadrada' : '⚠️ Diferencia detectada'}</b><br>Ingresos: ${usd(ingresos)} · Egresos: ${usd(egresos)} · Saldo sistema: ${usd(saldo)}<br>Físico: ${usd(fisico)} · Diferencia: ${diff < 0 ? '-' : ''}${usd(Math.abs(diff))}<br>Arqueo: ${esc(responsable)} · Testigo: ${esc(testigo)}<br><small>${fecha}</small></div>`;
  const cierres = JSON.parse(localStorage.getItem('cierres_caja_v1') || '[]');
  cierres.push({ fecha, ingresos, egresos, saldo, fisico, diff, ok, responsable, testigo });
  localStorage.setItem('cierres_caja_v1', JSON.stringify(cierres));
});

/* ============================================================
   SINCRONIZACIÓN DE MOVIMIENTOS CON LA CENTRAL + MODO DE ACCESO
   · Equipo (Clave de Registro): solo registra; cada movimiento se envía a «Movimientos_Caja».
   · Administrador (Clave Maestra): descarga todo lo consolidado, aprueba egresos, arqueo e Informes PDF.
   ============================================================ */
const EQUIPO_BASE = ['Henry Rubio', 'Deysi', 'Jenny', 'Lorena', 'Mary', 'Melany', 'Jennifer'];
const MOV_BORRAR_KEY = 'mov_borrar_pend_v1';
let _movSyncOcupado = false, _movEnvioOcupado = false, _movTxtAdmin = '', _modoAplicado = '';

/** Si este equipo aún no tiene lista de responsables, se precarga con las 7 personas del equipo. */
function movSembrarEquipo() {
  if (equipo.length) return;
  equipo = EQUIPO_BASE.map(n => eqNormalizar({ nombre: n, cargo: 'Voluntario/a' }));
  guardarEquipo();
}
function movGuardarLocal() { try { localStorage.setItem('movimientos_v1', JSON.stringify(movimientos)); } catch (e) { console.warn('Movimientos/local:', e); } }
function movParaNube(m) {
  return { id: m.id, tipo: m.tipo, fecha: m.fecha, monto: m.monto, categoria: m.categoria, descripcion: m.descripcion,
    factura: m.factura, responsable: m.responsable, aprobadoPor: m.aprobadoPor, metodo: m.metodo, respaldo: m.respaldo,
    tercero: m.tercero, ruc: m.ruc, observaciones: m.observaciones, registradoEn: m.registradoEn };
}
function movDesdeNube(s, l) {
  l = l || {};
  return { id: s.id, tipo: s.tipo, fecha: s.fecha, monto: Number(s.monto) || 0, categoria: s.categoria, descripcion: s.descripcion,
    factura: s.factura, responsable: s.responsable,
    responsableCargo: (equipo.find(e => e.nombre === s.responsable) || {}).cargo || l.responsableCargo || '',
    aprobadoPor: s.aprobadoPor, metodo: s.metodo, respaldo: s.respaldo, tercero: s.tercero, ruc: s.ruc,
    observaciones: s.observaciones, registradoEn: s.fechaRegistro || l.registradoEn || '',
    archivoNombre: l.archivoNombre || '', archivoData: l.archivoData || '',
    registradoPor: s.rol || l.registradoPor || '', sincronizado: true };
}
function movPendientes() { return movimientos.filter(m => m.sincronizado === false); }
function movPintarEstado(extra) {
  const el = $('movSyncEstado'); if (!el) return;
  if (extra !== undefined) _movTxtAdmin = extra;
  if (esEquipo()) {
    const n = movPendientes().length;
    el.textContent = n ? '📤 ' + n + ' movimiento(s) guardado(s) en este teléfono, pendiente(s) de enviar a la central.' : '✅ Todo lo que registraste en este teléfono ya está en la central.';
  } else el.textContent = _movTxtAdmin;
}

/** Envía UN movimiento a la central. El servidor evita duplicados por ID, así que reintentar es seguro. */
async function movEnviarNuevo(m) {
  try {
    await _nubePost({ accion: 'guardarMovimiento', movimiento: movParaNube(m) });
    m.sincronizado = true; movGuardarLocal();
    return true;
  } catch (e) { console.warn('Movimientos/enviar:', e); return false; }
}
/** Reenvía lo que quedó guardado solo en este teléfono (sin conexión, servidor ocupado…). */
async function movReintentarPendientes() {
  if (_movEnvioOcupado || !estaDesbloqueado()) return 0;
  const pend = movPendientes();
  if (!pend.length) { movPintarEstado(); return 0; }
  _movEnvioOcupado = true; let n = 0;
  try { for (const m of pend) { if (await movEnviarNuevo(m)) n++; else break; } }
  finally { _movEnvioOcupado = false; movPintarEstado(); }
  return n;
}

/** Administrador: descarga TODO lo consolidado (7 personas), sube lo que solo estaba en este equipo y actualiza totales, gráficos y tabla. */
async function movSincronizarAdmin() {
  if (_movSyncOcupado || !esAdmin()) return;
  _movSyncOcupado = true;
  const btn = $('btnSyncMov'); if (btn) btn.disabled = true;
  movPintarEstado('⏳ Descargando los movimientos de la central…');
  try {
    // a) Eliminaciones que quedaron pendientes por falta de conexión
    let borrar = []; try { borrar = JSON.parse(localStorage.getItem(MOV_BORRAR_KEY) || '[]'); } catch (e) {}
    const restantes = [];
    for (const id of borrar) { try { await _nubePost({ accion: 'eliminarMovimiento', id }); } catch (e) { restantes.push(id); } }
    try { localStorage.setItem(MOV_BORRAR_KEY, JSON.stringify(restantes)); } catch (e) {}
    // a2) Ediciones pendientes (para que la descarga no sobrescriba el cambio local con datos viejos)
    await movFlushEdiciones();
    // b) Lo que hay en la central
    const j = await _nubePost({ accion: 'listarMovimientos' });
    const servidor = Array.isArray(j.movimientos) ? j.movimientos : [];
    const idsServ = new Set(servidor.map(x => x.id));
    const locales = new Map(movimientos.map(m => [m.id, m]));
    // c) Lo que solo existe en este equipo se sube (así el historial previo del administrador también queda consolidado)
    const aSubir = movimientos.filter(m => !idsServ.has(m.id) && !restantes.includes(m.id));
    const subidos = new Set();
    for (let i = 0; i < aSubir.length; i += 100) {
      try {
        const r = await _nubePost({ accion: 'importarMovimientos', movimientos: aSubir.slice(i, i + 100).map(movParaNube) });
        (r.ids || []).forEach(id => subidos.add(id));
      } catch (e) { console.warn('Movimientos/importar:', e); break; }
    }
    // d) Resultado: central + lo local que aún no pudo subirse
    let editPend = []; try { editPend = JSON.parse(localStorage.getItem(MOV_EDIT_KEY) || '[]'); } catch (e) {}
    const fus = servidor.filter(x => !restantes.includes(x.id)).map(x => (editPend.includes(x.id) && locales.get(x.id)) ? locales.get(x.id) : movDesdeNube(x, locales.get(x.id)));
    aSubir.forEach(m => { if (subidos.has(m.id)) m.sincronizado = true; fus.push(m); });
    movimientos = fus;
    movGuardarLocal();
    renderMovimientos(); actualizarCaja(); actualizarBarrasPresupuesto();
    const hora = new Date().toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' });
    movPintarEstado('☁️ Central sincronizada · ' + fus.length + ' movimiento(s) de todo el equipo · ' + hora +
      (subidos.size ? ' · se subieron ' + subidos.size + ' que estaban solo en este equipo' : '') +
      (aSubir.length > subidos.size ? ' · ⚠️ ' + (aSubir.length - subidos.size) + ' sin poder subir (se reintentará)' : ''));
  } catch (e) {
    console.warn('Movimientos/sincronizar:', e);
    movPintarEstado('⚠️ No se pudo sincronizar con la central ahora; se muestran los datos de este equipo. Pulsa «Sincronizar movimientos» para reintentar.');
  } finally { _movSyncOcupado = false; if (btn) btn.disabled = false; }
}
async function movEliminarNube(id) {
  if (!esAdmin()) return;
  try { await _nubePost({ accion: 'eliminarMovimiento', id }); }
  catch (e) {
    try { const l = JSON.parse(localStorage.getItem(MOV_BORRAR_KEY) || '[]'); l.push(id); localStorage.setItem(MOV_BORRAR_KEY, JSON.stringify(l)); } catch (_) {}
    movPintarEstado('⚠️ El movimiento se quitó aquí, pero no se pudo quitar de la central todavía; se reintentará al sincronizar.');
  }
}
function _movEditPend(op, ids) {
  let l = []; try { l = JSON.parse(localStorage.getItem(MOV_EDIT_KEY) || '[]'); } catch (e) {}
  if (op === 'add') ids.forEach(i => { if (!l.includes(i)) l.push(i); });
  else if (op === 'del') l = l.filter(i => !ids.includes(i));
  try { localStorage.setItem(MOV_EDIT_KEY, JSON.stringify(l)); } catch (e) {}
  return l;
}
/** Envía a la central los cambios de movimientos existentes. Devuelve true si todo llegó. Si falla, queda pendiente y se reintenta. */
async function movActualizarNube(lista) {
  if (!esAdmin() || !lista || !lista.length) return false;
  const unicos = [...new Map(lista.map(m => [m.id, m])).values()];
  _movEditPend('add', unicos.map(m => m.id));
  try {
    for (let i = 0; i < unicos.length; i += 100) await _nubePost({ accion: 'actualizarMovimientos', movimientos: unicos.slice(i, i + 100).map(movParaNube) });
    _movEditPend('del', unicos.map(m => m.id));
    return true;
  } catch (e) {
    console.warn('Movimientos/actualizar:', e);
    movPintarEstado('⚠️ El cambio se guardó aquí, pero no se pudo actualizar en la central; se reintentará al sincronizar.');
    return false;
  }
}
/** Reenvía ediciones pendientes (antes de descargar de la central, para no pisar el cambio local con datos viejos). */
async function movFlushEdiciones() {
  if (!esAdmin()) return true;
  let ids = []; try { ids = JSON.parse(localStorage.getItem(MOV_EDIT_KEY) || '[]'); } catch (e) {}
  if (!ids.length) return true;
  const lista = movimientos.filter(m => ids.includes(m.id));
  _movEditPend('del', ids.filter(i => !lista.some(m => m.id === i)));   // ya no existen localmente
  if (!lista.length) return true;
  return await movActualizarNube(lista);
}
/** Solo administrador: aprueba un egreso que registró el equipo. */
function movAprobar(id) {
  if (!esAdmin()) return;
  const m = movimientos.find(x => x.id === id); if (!m) return;
  const sug = (equipo.find(e => /presidencia/i.test(e.cargo)) || equipo.find(e => e.nombre === 'Henry Rubio') || {}).nombre || 'Henry Rubio';
  const quien = (prompt('¿Quién aprueba este egreso de ' + usd(m.monto) + ' (' + (m.descripcion || m.categoria) + ')?', sug) || '').trim();
  if (!quien) return;
  if (quien === m.responsable && !confirm('Quien gasta y quien aprueba es la misma persona. Por control interno se recomienda que sean distintas. ¿Aprobar de todas formas?')) return;
  m.aprobadoPor = quien;
  guardarMovimientos();
  movActualizarNube([m]);
}

/** Aplica el nivel de acceso: equipo = solo «Registrar movimiento» + «Galería»; administrador = todo. Es idempotente. */
function aplicarModoAcceso() {
  if (!estaDesbloqueado()) return;
  const rol = adminRol();
  movSembrarEquipo();
  const ban = $('bannerModo'), txt = $('bannerModoTexto');
  const setT = (id, t) => { const el = $(id); if (el) el.textContent = t; };
  if (ban) ban.style.display = 'block';
  if (rol === 'equipo') {
    // Se RETIRAN de la página (no solo se ocultan) todas las secciones que no son de registro en campo.
    document.querySelectorAll('[data-solo-admin]').forEach(n => n.remove());
    setT('adminKicker', 'Modo Equipo'); setT('adminTitulo', 'Registro de movimientos');
    setT('adminLead', 'Registra aquí los ingresos y egresos y sube las fotos de las visitas. Cada movimiento se envía solo a la central.');
    setT('infHeadTitulo', 'Registrar ingresos y egresos'); setT('infHeadTexto', 'Completa el formulario y pulsa «Guardar movimiento».');
    if (ban) { ban.style.background = '#FFF3E0'; ban.style.border = '1.5px solid #FFB703'; ban.style.color = '#5c4a2a'; }
    if (txt) txt.textContent = '👥 Modo Equipo (Solo Registro)';
    const bs = $('btnCerrarSesionEquipo'); if (bs) bs.style.display = '';
    const bsync = $('btnSyncMov'); if (bsync) bsync.style.display = 'none';
    setT('lblMovAprob', 'Aprobación (la realiza el administrador)');
    renderEquipo();
    const ap = $('movAprob'); if (ap) { ap.value = ''; ap.disabled = true; }
    if (_modoAplicado !== 'equipo') document.querySelector('.admin-tab[data-tab="tab-informes"]')?.click();
    _modoAplicado = 'equipo';
    movPintarEstado();
    movReintentarPendientes();
  } else {
    if (ban) { ban.style.background = '#EEF6FF'; ban.style.border = '1.5px solid #4A90D9'; ban.style.color = '#1f3a5c'; }
    if (txt) txt.textContent = '🔑 Modo Administrador (Clave Maestra)';
    const bsync = $('btnSyncMov'); if (bsync) bsync.style.display = '';
    renderEquipo();
    _modoAplicado = 'admin';
    movSincronizarAdmin();
  }
}
$('btnSyncMov')?.addEventListener('click', movSincronizarAdmin);
$('nubePublicarBtn')?.addEventListener('click', () => { if (esAdmin()) movFlushEdiciones().catch(e => console.warn('Movimientos/pendientes:', e)); });
window.addEventListener('online', () => { if (!estaDesbloqueado()) return; if (esAdmin()) movSincronizarAdmin(); else movReintentarPendientes(); });
window.addEventListener('load', () => { try { aplicarModoAcceso(); } catch (e) { console.warn('Modo de acceso:', e); } });

/* ---------- Terceros (aliados + proveedores/donantes usados antes) ---------- */
const normTxt = t => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const escRe = t => String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function aliadosSeguros() { try { return typeof loadAliados === 'function' ? loadAliados() : []; } catch (_) { return []; } }
/** Dos nombres son el mismo tercero si son iguales o si uno (≥4 letras) aparece como palabra completa dentro del otro: «Javtefa» = «Javtefa Consulting». */
function mismoTercero(a, b) {
  const x = normTxt(a), y = normTxt(b); if (!x || !y) return false;
  if (x === y) return true;
  const [c, l] = x.length <= y.length ? [x, y] : [y, x];
  return c.length >= 4 && new RegExp('(^|[^a-z0-9])' + escRe(c) + '([^a-z0-9]|$)').test(l);
}
/** Lista única: primero los aliados de la pestaña «Aliados», luego lo ya escrito en movimientos anteriores (con su RUC si existe). */
function listaTerceros() {
  const out = [];
  const add = (nombre, ruc, origen, desc) => {
    nombre = String(nombre || '').trim(); if (!nombre) return;
    const ex = out.find(o => mismoTercero(o.nombre, nombre));
    if (ex) { if (!ex.ruc && ruc) ex.ruc = String(ruc).trim(); return; }
    out.push({ nombre, ruc: ruc ? String(ruc).trim() : '', origen, desc: desc || '' });
  };
  aliadosSeguros().forEach(a => add(a.nombre, a.ruc, 'aliado', a.desc));
  movimientos.slice().sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '')).forEach(m => add(m.tercero, m.ruc, 'previo'));
  return out.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}
/** Todos los nombres conocidos (sin fusionar) — sirven para ocultarlos dentro de textos libres. */
function todosNombresTerceros() {
  const vistos = new Set(), out = [];
  [...aliadosSeguros().map(a => a.nombre), ...movimientos.map(m => m.tercero)].forEach(n => {
    n = String(n || '').trim(); const k = normTxt(n);
    if (n && !vistos.has(k)) { vistos.add(k); out.push(n); }
  });
  return out;
}

/* ---------- Lista flotante (autocompletado) de Proveedor / Donante ---------- */
(function initAutocompleteTercero() {
  const inp = $('movTercero'), box = $('movTerceroLista'); if (!inp || !box) return;
  let items = [], activo = -1;
  const cerrar = () => { box.style.display = 'none'; activo = -1; };
  const marcar = () => box.querySelectorAll('.ac-item').forEach((el, i) => { el.classList.toggle('on', i === activo); if (i === activo) el.scrollIntoView({ block: 'nearest' }); });
  const elegir = it => {
    if (!it) return;
    inp.value = it.nombre;
    const ruc = $('movRuc'); if (ruc && it.ruc) ruc.value = it.ruc;
    cerrar();
  };
  const pintar = () => {
    const q = normTxt(inp.value);
    items = listaTerceros().filter(t => !q || normTxt(t.nombre).includes(q)).slice(0, 8);
    activo = -1;
    if (!items.length) {
      if (!q) { cerrar(); return; }
      box.innerHTML = `<div class="ac-vacio">➕ Se registrará como nuevo proveedor / donante: <b>${esc(inp.value.trim())}</b></div>`;
      box.style.display = 'block'; return;
    }
    box.innerHTML = items.map((t, i) => `<div class="ac-item" role="option" data-i="${i}"><span class="ac-n">${esc(t.nombre)}</span><span class="ac-m">${t.origen === 'aliado' ? '🤝 Aliado' : '🕘 Usado antes'}${t.ruc ? ' · ' + esc(t.ruc) : ''}</span></div>`).join('');
    box.style.display = 'block';
  };
  inp.addEventListener('focus', pintar);
  inp.addEventListener('input', pintar);
  inp.addEventListener('keydown', e => {
    if (box.style.display === 'none') { if (e.key === 'ArrowDown') pintar(); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); if (items.length) { activo = (activo + 1) % items.length; marcar(); } }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (items.length) { activo = (activo - 1 + items.length) % items.length; marcar(); } }
    else if (e.key === 'Enter' && activo >= 0) { e.preventDefault(); elegir(items[activo]); }
    else if (e.key === 'Escape') cerrar();
  });
  // mousedown (no click) para que el campo no pierda el foco antes de elegir
  box.addEventListener('mousedown', e => { const el = e.target.closest('.ac-item'); if (!el) return; e.preventDefault(); elegir(items[+el.dataset.i]); });
  inp.addEventListener('blur', () => {
    setTimeout(cerrar, 120);
    // Si escribió el nombre completo de un aliado/proveedor conocido y dejó el RUC vacío, se completa solo
    const ruc = $('movRuc'), ex = listaTerceros().find(t => normTxt(t.nombre) === normTxt(inp.value));
    if (ruc && ex?.ruc && !ruc.value.trim()) ruc.value = ex.ruc;
  });
})();

/* ---------- Informe: selector de privacidad, vista previa y filas del detalle ---------- */
function renderSelectorInforme() {
  try {
    const sel = $('repPrivacidad'); if (!sel) return;
    const v = sel.value;
    sel.innerHTML = '<option value="">Uso interno / Todos los nombres visibles</option>' +
      listaTerceros().map(t => `<option value="${esc(t.nombre)}">${esc(t.nombre)}${t.origen === 'aliado' ? ' (aliado)' : ''}</option>`).join('');
    sel.value = [...sel.options].some(o => o.value === v) ? v : '';
  } catch (_) {}
}
function movimientosInforme() {
  if (esEquipo()) return [];   // el equipo no genera informes
  const desde = $('repDesde')?.value, hasta = $('repHasta')?.value;
  return movimientos.filter(m => (!desde || (m.fecha || '') >= desde) && (!hasta || (m.fecha || '') <= hasta)).sort((a, b) => (a.fecha || '').localeCompare(b.fecha || ''));
}
/** Texto normalizado (sin tildes, minúsculas) conservando el índice original de cada carácter, para poder reemplazar en el texto real. */
function _normConMapa(t) {
  t = String(t ?? ''); let n = ''; const mapa = [];
  for (let i = 0; i < t.length; i++) {
    const c = t[i].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    for (const ch of c) { n += ch; mapa.push(i); }
  }
  return { n, mapa };
}
const _STOP_TERCERO = new Set(['los', 'las', 'del', 'por', 'para', 'con', 'sin', 'y', 'e', 'de', 'la', 'el', 'grupo', 'empresa', 'fundacion', 'corporacion', 'compania', 'cia', 'sociedad', 'asociacion', 'asociados', 'consulting', 'consultores', 'servicios', 'ecuador']);
/** Patrones (sin tildes, espacios flexibles) con los que se detecta un tercero dentro de un texto: nombre completo y, si tiene varias palabras, su primera palabra distintiva (ej. «CJM» de «CJM & Asociados»). */
function _patronesTercero(nombre, sel) {
  const base = normTxt(nombre); if (base.length < 3) return [];
  const out = [base];
  const toks = base.split(/[^a-z0-9]+/).filter(Boolean), tokSel = new Set(normTxt(sel).split(/[^a-z0-9]+/).filter(Boolean));
  const primera = toks[0];
  if (toks.length > 1 && primera && primera.length >= 3 && !_STOP_TERCERO.has(primera) && !tokSel.has(primera)) out.push(primera);
  return out.map(p => p.split(/\s+/).map(escRe).join('\\s+'));
}
/** Reemplaza por `etiqueta` toda mención de los patrones dados, sin importar tildes, mayúsculas ni espacios múltiples. */
function _ocultarEnTexto(texto, patrones, etiqueta) {
  texto = String(texto ?? ''); if (!texto || !patrones.length) return texto;
  const { n, mapa } = _normConMapa(texto), rangos = [];
  patrones.forEach(p => {
    const re = new RegExp('(?<![a-z0-9])' + p + '(?![a-z0-9])', 'g'); let m;
    while ((m = re.exec(n))) { if (!m[0].length) { re.lastIndex++; continue; } rangos.push([mapa[m.index], mapa[m.index + m[0].length - 1] + 1]); }
  });
  if (!rangos.length) return texto;
  rangos.sort((x, y) => x[0] - y[0] || y[1] - x[1]);
  const fus = [];
  rangos.forEach(r => { const u = fus[fus.length - 1]; if (u && r[0] <= u[1]) u[1] = Math.max(u[1], r[1]); else fus.push([...r]); });
  let res = '', pos = 0;
  fus.forEach(([i, f]) => { res += texto.slice(pos, i) + etiqueta; pos = f; });
  return res + texto.slice(pos);
}
/** Devuelve cómo se ve cada movimiento en el informe (vista previa Y PDF usan esta misma regla). Con un donante elegido, los nombres de los demás se reservan; los montos NO se tocan. */
function privacidadInforme(sel) {
  sel = String(sel || '').trim();
  if (!sel) return { activa: false, sel: '', fila: m => ({ descripcion: m.descripcion || '', tercero: m.tercero || '', ruc: m.ruc || '', observaciones: m.observaciones || '', respaldo: m.respaldo || '', factura: m.factura || '' }) };
  const ocultar = todosNombresTerceros().filter(n => n.length >= 3 && !mismoTercero(n, sel)).sort((a, b) => b.length - a.length)
    .flatMap(n => _patronesTercero(n, sel));
  return {
    activa: true, sel,
    fila: m => {
      const etiqueta = m.tipo === 'egreso' ? 'Proveedor reservado' : 'Donante reservado';
      const limpio = t => _ocultarEnTexto(t, ocultar, etiqueta);
      const mio = m.tercero && mismoTercero(m.tercero, sel);
      return {
        descripcion: limpio(m.descripcion),
        tercero: !m.tercero ? '' : (mio ? m.tercero : etiqueta),
        ruc: mio ? (m.ruc || '') : '',
        observaciones: limpio(m.observaciones),
        respaldo: limpio(m.respaldo),
        factura: limpio(m.factura)
      };
    }
  };
}
const DETALLE_HEAD = ['Fecha', 'Tipo', 'Categoría', 'Descripción / Proveedor-Donante', 'Respaldo', 'Responsable / Aprobó', 'Pago', 'Monto'];
function filaDetalle(m, P) {
  const v = P.fila(m);
  return [fdate(m.fecha), m.tipo === 'ingreso' ? 'Ingreso' : 'Egreso', m.categoria,
    v.descripcion + (v.tercero ? '\n' + v.tercero + (v.ruc ? ' (' + v.ruc + ')' : '') : ''),
    (v.respaldo || '—') + (v.factura ? '\n' + v.factura : ''),
    (m.responsable || '—') + (m.aprobadoPor ? '\nAprobó: ' + m.aprobadoPor : ''), m.metodo || '—',
    (m.tipo === 'ingreso' ? '+' : '-') + usd(m.monto)];
}
const notaPrivacidad = P => `Informe personalizado para ${P.sel}: los nombres de los demás donantes y proveedores aparecen como «reservado». Todos los montos y totales se mantienen completos.`;

function renderVistaInforme() {
  const cont = $('repVistaPrevia'); if (!cont) return;
  const lista = movimientosInforme();
  cont.style.display = 'block';
  if (!lista.length) { cont.innerHTML = '<p class="rep-vacio">No hay movimientos en el periodo seleccionado.</p>'; return; }
  const P = privacidadInforme($('repPrivacidad')?.value || '');
  const sum = f => lista.filter(f).reduce((t, m) => t + Number(m.monto), 0);
  const ing = sum(m => m.tipo === 'ingreso'), egr = sum(m => m.tipo === 'egreso'), saldo = ing - egr;
  const celda = t => esc(t).replace(/\n/g, '<br>');
  cont.innerHTML = `<h4>Detalle de movimientos <small>(vista previa)</small></h4>
    ${P.activa ? `<p class="rep-nota-priv">🔒 ${esc(notaPrivacidad(P))}</p>` : ''}
    <div class="rep-scroll"><table class="rep-tabla"><thead><tr>${DETALLE_HEAD.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${
      lista.map(m => { const f = filaDetalle(m, P); return '<tr>' + f.map((c, i) => `<td${i === 7 ? ` class="rep-monto ${m.tipo === 'ingreso' ? 'ing' : 'egr'}"` : ''}>${celda(c)}</td>`).join('') + '</tr>'; }).join('')
    }</tbody></table></div>
    <p class="rep-tot"><span>Ingresos: <b>${usd(ing)}</b></span><span>Egresos: <b>${usd(egr)}</b></span><span>Saldo: <b>${saldo < 0 ? '-' : ''}${usd(Math.abs(saldo))}</b></span></p>`;
}
$('btnVistaInforme')?.addEventListener('click', renderVistaInforme);
['repPrivacidad', 'repDesde', 'repHasta'].forEach(id => $(id)?.addEventListener('change', () => { if ($('repVistaPrevia')?.style.display === 'block') renderVistaInforme(); }));

/* ---------- Exportación a PDF ---------- */
function generarInformePDF() {
  const J = window.jspdf?.jsPDF;
  if (!J) { alert('No se pudo cargar el generador de PDF. Revisa tu conexión a internet y vuelve a intentarlo.'); return; }
  const desde = $('repDesde').value, hasta = $('repHasta').value;
  const lista = movimientosInforme();
  if (!lista.length) { alert('No hay movimientos en el periodo seleccionado.'); return; }
  const P = privacidadInforme($('repPrivacidad')?.value || '');   // P.activa = informe personalizado (nombres de otros donantes reservados)
  const sum = f => lista.filter(f).reduce((t, m) => t + Number(m.monto), 0);
  const ing = sum(m => m.tipo === 'ingreso'), egr = sum(m => m.tipo === 'egreso'), saldo = ing - egr;
  const doc = new J({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 40;
  const periodo = desde || hasta ? `${desde ? fdate(desde) : 'inicio'} al ${hasta ? fdate(hasta) : 'hoy'}` : 'Todos los movimientos';

  doc.setFillColor(27, 154, 170); doc.rect(0, 0, W, 76, 'F');
  doc.setFillColor(255, 183, 3); doc.rect(0, 76, W, 4, 'F');
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(19); doc.text('Informe económico', M, 34);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
  doc.text('Hermandad para la Vida — ' + CAMPANA, M, 54);
  doc.text('Generado: ' + new Date().toLocaleString('es-EC'), W - M, 34, { align: 'right' });
  doc.text('Periodo: ' + periodo, W - M, 54, { align: 'right' });
  if (P.activa) { doc.setFontSize(8); doc.text('Versión personalizada para: ' + P.sel, M, 69); doc.setFontSize(10); }

  const bw = (W - 2 * M - 24) / 3;
  [['INGRESOS', ing, [27, 154, 170]], ['EGRESOS', egr, [230, 57, 70]], ['SALDO', saldo, [154, 114, 0]]].forEach(([t, v, c], k) => {
    const x = M + k * (bw + 12);
    doc.setDrawColor(...c); doc.setLineWidth(1.2); doc.roundedRect(x, 98, bw, 54, 8, 8);
    doc.setTextColor(...c); doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.text(t, x + 12, 116);
    doc.setFontSize(18); doc.text((v < 0 ? '-' : '') + usd(Math.abs(v)), x + 12, 140);
  });
  let y = 178;

  const titulo = t => {
    if (y > H - 130) { doc.addPage(); y = 50; }
    doc.setTextColor(45, 42, 38); doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text(t, M, y);
    doc.setDrawColor(255, 183, 3); doc.setLineWidth(2); doc.line(M, y + 5, M + 40, y + 5); y += 16;
  };
  const tabla = (head, body, extra = {}) => {
    doc.autoTable({ startY: y, head: [head], body, margin: { left: M, right: M }, theme: 'striped',
      styles: { font: 'helvetica', fontSize: 8, cellPadding: 4, overflow: 'linebreak' },
      headStyles: { fillColor: [27, 154, 170], textColor: 255 }, alternateRowStyles: { fillColor: [255, 249, 240] }, ...extra });
    y = doc.lastAutoTable.finalY + 22;
  };

  // Resumen por categoría
  const cat = {};
  lista.forEach(m => { const k = m.tipo + '|' + m.categoria; cat[k] = cat[k] || { tipo: m.tipo, c: m.categoria, n: 0, t: 0 }; cat[k].n++; cat[k].t += Number(m.monto); });
  titulo('Resumen por categoría');
  tabla(['Tipo', 'Categoría', 'Nº mov.', 'Total', '% del tipo'],
    Object.values(cat).sort((a, b) => a.tipo.localeCompare(b.tipo) || b.t - a.t).map(r => {
      const base = r.tipo === 'ingreso' ? ing : egr;
      return [r.tipo === 'ingreso' ? 'Ingreso' : 'Egreso', r.c, r.n, usd(r.t), (base ? (r.t / base * 100).toFixed(1) : '0.0') + '%'];
    }), { columnStyles: { 2: { halign: 'center' }, 3: { halign: 'right' }, 4: { halign: 'right' } } });

  // Resumen por responsable
  const rs = {};
  lista.forEach(m => { const k = m.responsable || 'Sin asignar'; rs[k] = rs[k] || { cargo: m.responsableCargo || '—', i: 0, e: 0, n: 0 }; rs[k].n++; rs[k][m.tipo === 'ingreso' ? 'i' : 'e'] += Number(m.monto); });
  titulo('Responsabilidad por persona');
  tabla(['Responsable', 'Cargo', 'Nº mov.', 'Ingresos recibidos', 'Egresos ejecutados'],
    Object.entries(rs).map(([n, r]) => [n, r.cargo, r.n, usd(r.i), usd(r.e)]),
    { columnStyles: { 2: { halign: 'center' }, 3: { halign: 'right' }, 4: { halign: 'right' } } });

  // Alertas de control
  const alertas = lista.filter(m => m.respaldo === 'Sin respaldo' || (m.tipo === 'egreso' && m.aprobadoPor && m.aprobadoPor === m.responsable));
  if (alertas.length) {
    titulo('Puntos de control a revisar');
    tabla(['Fecha', 'Concepto', 'Monto', 'Responsable', 'Motivo de alerta'], alertas.map(m => [fdate(m.fecha), P.fila(m).descripcion, usd(m.monto), m.responsable || '—',
      [m.respaldo === 'Sin respaldo' ? 'Sin respaldo' + (P.fila(m).observaciones ? ': ' + P.fila(m).observaciones : '') : '', m.tipo === 'egreso' && m.aprobadoPor === m.responsable ? 'Mismo responsable y aprobador' : ''].filter(Boolean).join(' / ')]),
      { headStyles: { fillColor: [230, 57, 70], textColor: 255 }, columnStyles: { 2: { halign: 'right' } } });
  }

  // Detalle
  titulo('Detalle de movimientos');
  if (P.activa) {
    const nota = doc.splitTextToSize(notaPrivacidad(P), W - 2 * M);
    doc.setFont('helvetica', 'italic'); doc.setFontSize(8); doc.setTextColor(110);
    doc.text(nota, M, y); y += nota.length * 10 + 4;
  }
  tabla(DETALLE_HEAD,
    lista.map(m => filaDetalle(m, P)),
    { styles: { font: 'helvetica', fontSize: 7.5, cellPadding: 3.5, overflow: 'linebreak' }, columnStyles: { 7: { halign: 'right', fontStyle: 'bold' } },
      didParseCell: d => { if (d.section === 'body' && d.column.index === 7) d.cell.styles.textColor = d.cell.raw.startsWith('+') ? [20, 122, 138] : [193, 18, 31]; } });

  // Cierres de caja
  const cierres = JSON.parse(localStorage.getItem('cierres_caja_v1') || '[]').slice(-10);
  if (cierres.length) {
    titulo('Cierres de caja registrados');
    tabla(['Fecha', 'Saldo sistema', 'Efectivo físico', 'Diferencia', 'Arqueo realizado por', 'Testigo', 'Estado'],
      cierres.map(c => [c.fecha, usd(c.saldo), usd(c.fisico), (c.diff < 0 ? '-' : '') + usd(Math.abs(c.diff)), c.responsable || '—', c.testigo || '—', c.ok ? 'Cuadrada' : 'Con diferencia']),
      { columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' } } });
  }

  // Firmas
  if (y > H - 120) { doc.addPage(); y = 60; }
  y += 40; doc.setDrawColor(45, 42, 38); doc.setLineWidth(.6); doc.setTextColor(45, 42, 38); doc.setFontSize(8.5);
  const fw = (W - 2 * M - 40) / 3;
  ['Elaborado por (Tesorería)', 'Revisado por', 'Aprobado por (Presidencia)'].forEach((t, k) => {
    const x = M + k * (fw + 20); doc.line(x, y, x + fw, y); doc.setFont('helvetica', 'bold'); doc.text(t, x + fw / 2, y + 12, { align: 'center' });
    doc.setFont('helvetica', 'normal'); doc.text('Nombre y firma', x + fw / 2, y + 23, { align: 'center' });
  });

  const n = doc.getNumberOfPages();
  for (let p = 1; p <= n; p++) {
    doc.setPage(p); doc.setFontSize(8); doc.setTextColor(120);
    doc.text('Hermandad para la Vida — Informe económico', M, H - 22);
    doc.text(`Página ${p} de ${n}`, W - M, H - 22, { align: 'right' });
  }
  const sufijo = P.activa ? '_' + normTxt(P.sel).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : '';
  doc.save(`informe_economico${sufijo}_${new Date().toISOString().slice(0, 10)}.pdf`);
}

/* ---------- Ventana flotante «¿Para quién está destinado este informe?» ---------- */
(function initModalInforme() {
  let elegido = '', origenFoco = null;
  const modal = () => $('repModal'), lista = () => $('repModalLista');

  function pintar() {
    const cont = lista(); if (!cont) return;
    const q = normTxt($('repModalBuscar')?.value || '');
    const items = [{ nombre: '', etiqueta: 'Uso interno / Todos los nombres visibles', tag: '' }]
      .concat(listaTerceros().map(t => ({ nombre: t.nombre, etiqueta: t.nombre, tag: t.origen === 'aliado' ? 'Aliado' : 'Donante / proveedor' })))
      .filter(it => !q || it.nombre === '' && normTxt(it.etiqueta).includes(q) || normTxt(it.nombre).includes(q));
    cont.innerHTML = items.length ? items.map(it =>
      `<button type="button" class="rep-op" role="radio" aria-checked="${it.nombre === elegido}" data-v="${esc(it.nombre)}"><span class="rep-op-punto"></span><span class="rep-op-nombre">${esc(it.etiqueta)}</span>${it.tag ? `<span class="rep-op-tag">${esc(it.tag)}</span>` : ''}</button>`
    ).join('') : '<p class="rep-modal-vacio">No hay coincidencias.</p>';
  }
  function abrir() {
    const m = modal(); if (!m) { generarInformePDF(); return; }   // si el modal no existe, se conserva el comportamiento anterior
    if (!movimientosInforme().length) { alert('No hay movimientos en el periodo seleccionado.'); return; }
    renderSelectorInforme();                      // refresca la lista con los aliados/donantes actuales
    elegido = $('repPrivacidad')?.value || '';    // preselecciona lo que ya estaba elegido en la página
    origenFoco = document.activeElement;
    if ($('repModalBuscar')) $('repModalBuscar').value = '';
    pintar();
    m.hidden = false; document.body.style.overflow = 'hidden';
    (lista().querySelector('[aria-checked="true"]') || $('repModalGenerar'))?.scrollIntoView({ block: 'nearest' });
    $('repModalGenerar')?.focus();
  }
  function cerrar() {
    const m = modal(); if (!m || m.hidden) return;
    m.hidden = true; document.body.style.overflow = '';
    try { origenFoco?.focus(); } catch (_) {}
  }
  function confirmar() {
    const sel = $('repPrivacidad');
    if (sel) {
      if (![...sel.options].some(o => o.value === elegido)) elegido = '';
      sel.value = elegido;
      sel.dispatchEvent(new Event('change', { bubbles: true }));   // sincroniza la vista previa si estaba abierta
    }
    cerrar();
    generarInformePDF();
  }

  $('btnExportarInforme')?.addEventListener('click', abrir);
  $('repModalCancelar')?.addEventListener('click', cerrar);
  $('repModalX')?.addEventListener('click', cerrar);
  $('repModalGenerar')?.addEventListener('click', confirmar);
  $('repModalBuscar')?.addEventListener('input', pintar);
  modal()?.addEventListener('mousedown', e => { if (e.target === modal()) cerrar(); });
  lista()?.addEventListener('click', e => {
    const b = e.target.closest('.rep-op'); if (!b) return;
    elegido = b.dataset.v || '';
    lista().querySelectorAll('.rep-op').forEach(x => x.setAttribute('aria-checked', String(x === b)));
  });
  $('repModalBuscar')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); const p = lista().querySelector('.rep-op'); if (p && normTxt($('repModalBuscar').value)) { elegido = p.dataset.v || ''; pintar(); } }
  });
  document.addEventListener('keydown', e => {
    const m = modal(); if (!m || m.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); cerrar(); return; }
    if (e.key === 'Tab') {    // el foco se queda dentro de la ventana
      const f = [...m.querySelectorAll('button, input')].filter(x => !x.disabled && x.offsetParent !== null);
      if (!f.length) return;
      const p = f[0], u = f[f.length - 1];
      if (e.shiftKey && document.activeElement === p) { e.preventDefault(); u.focus(); }
      else if (!e.shiftKey && document.activeElement === u) { e.preventDefault(); p.focus(); }
    }
  });
})();

// Inicializar caja al cargar
renderEquipo();
actualizarCaja();
renderMovimientos();

/* ============================================================
   NAVIDAD · AUSPICIOS · MÚSICA
   ============================================================ */
const WA_NUM = '593990556585'; // 0990556585 Ecuador
const MUSICA_PUBLICA = [
  // { nombre: 'Mi villancico', url: 'audio/villancico-1.mp3' },
];
const PAQUETES = [
  { icono: '🎁', nombre: 'Regalo', lema: 'Para empezar a sumar', items: ['Tu nombre en la sección de aliados de la web', 'Certificado digital de gratitud', 'Agradecimiento en nuestras redes', 'Informe de campaña al cierre (enero)'] },
  { icono: '⭐', nombre: 'Estrella', lema: 'Para estar en primera fila', top: true, items: ['Todo lo del paquete Regalo', 'Tu logo en la web y en el material del evento', 'Informe con el destino de tu aporte', 'Imágenes de la entrega (privacidad de los niños)'] },
  { icono: '🎄', nombre: 'Árbol', lema: 'Para dejar una huella grande', items: ['Todo lo del paquete Estrella', 'Logo destacado en la web', 'Tu equipo puede acompañarnos como voluntarios', 'Mención especial en el cierre de campaña'] }
];

(function festivo() {
  const hoy = new Date(); let nav = new Date(hoy.getFullYear(), 11, 25);
  if (hoy > nav) nav = new Date(hoy.getFullYear() + 1, 11, 25);
  $('diasNav').textContent = Math.ceil((nav - hoy) / 864e5);
  const l = $('luces'), cols = ['#E63946', '#FFB703', '#4ECDC4', '#7BC47F'];
  for (let k = 0; k < Math.ceil(Math.max(innerWidth, screen.width) / 38); k++) {
    const i = document.createElement('i'); i.style.setProperty('--c', cols[k % 4]); i.style.setProperty('--d', (k % 5) * .5 + 's'); l.appendChild(i);
  }
  $('paquetes').innerHTML = PAQUETES.map(p => {
    return `<article class="paq${p.top ? ' top' : ''}">${p.top ? '<span class="cinta-top">Recomendado</span>' : ''}<div style="font-size:1.8rem">${p.icono}</div><h3>${esc(p.nombre)}</h3><div class="lema">${esc(p.lema)}</div><ul>${p.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul><button type="button" class="btn ${p.top ? 'btn-dorado' : 'btn-primary'} btn-elegir-paquete" data-paquete="${esc(p.nombre)}">Quiero este paquete</button></article>`;
  }).join('');

  // Al elegir paquete → ir a Contacto con el formulario listo
  document.querySelectorAll('.btn-elegir-paquete').forEach(btn => {
    btn.addEventListener('click', () => {
      const nombrePaq = btn.dataset.paquete || '';
      const motivo = document.getElementById('motivo');
      const mensaje = document.getElementById('mensaje');
      if (motivo) {
        const val = 'Paquete ' + nombrePaq;
        // Buscar la option correspondiente
        let found = false;
        Array.from(motivo.options).forEach(opt => {
          if (opt.value === val || opt.textContent.includes(nombrePaq)) {
            motivo.value = opt.value;
            found = true;
          }
        });
        if (!found) motivo.value = 'Auspicio general';
      }
      if (mensaje && !mensaje.value.trim()) {
        mensaje.value = `Hola, quiero sumarme como auspiciante con el paquete ${nombrePaq} para la Navidad 2026. Me gustaría recibir más información sobre cómo colaborar.\n\nEntiendo que al final recibiré certificado digital e informe de campaña.`;
      }
      const contacto = document.getElementById('contacto');
      if (contacto) {
        contacto.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => document.getElementById('nombre')?.focus(), 450);
      }
    });
  });
})();

/* ---------- Meta campaña 2026 (portada) ---------- */
const META_DEFAULT = { ausp: 6, parro: 9, parroMeta: 15, ninos: '1.500' };
function loadMeta() {
  try {
    const d = JSON.parse(nubeGet('meta_campana_2026') || 'null');
    if (d && typeof d === 'object') return { ...META_DEFAULT, ...d };
  } catch (_) {}
  return { ...META_DEFAULT };
}
function saveMeta(m) { nubeMarcarCambios(); localStorage.setItem('meta_campana_2026', JSON.stringify(m)); }
function renderMetaPublica() {
  const m = loadMeta();
  const elA = document.getElementById('metaAuspActual');
  const elP = document.getElementById('metaParroActual');
  const elPM = document.getElementById('metaParroMeta');
  const elN = document.getElementById('metaNinosMeta');
  const fill = document.getElementById('metaBarraFill');
  const pctL = document.getElementById('metaPctLabel');
  if (elA) elA.textContent = m.ausp;
  if (elP) elP.textContent = m.parro;
  if (elPM) elPM.textContent = m.parroMeta;
  if (elN) elN.textContent = m.ninos;
  const pct = m.parroMeta > 0 ? Math.min(100, Math.round((m.parro / m.parroMeta) * 100)) : 0;
  if (pctL) pctL.textContent = pct + '%';
  if (fill) {
    fill.style.width = '0%';
    requestAnimationFrame(() => { requestAnimationFrame(() => { fill.style.width = pct + '%'; }); });
  }
  // Admin inputs
  const iA = document.getElementById('metaInAusp');
  const iP = document.getElementById('metaInParro');
  const iPM = document.getElementById('metaInParroMeta');
  const iN = document.getElementById('metaInNinos');
  if (iA) iA.value = m.ausp;
  if (iP) iP.value = m.parro;
  if (iPM) iPM.value = m.parroMeta;
  if (iN) iN.value = m.ninos;
}
document.getElementById('btnGuardarMeta')?.addEventListener('click', () => {
  const m = {
    ausp: parseInt(document.getElementById('metaInAusp')?.value, 10) || 0,
    parro: parseInt(document.getElementById('metaInParro')?.value, 10) || 0,
    parroMeta: parseInt(document.getElementById('metaInParroMeta')?.value, 10) || 1,
    ninos: (document.getElementById('metaInNinos')?.value || '1.500').trim()
  };
  saveMeta(m);
  renderMetaPublica();
  alert('✅ Meta actualizada en la portada.');
  document.getElementById('meta2026')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
});
renderMetaPublica();

/* ---------- Informe público 2025 (PDF de ejemplo / plantilla) ---------- */
document.getElementById('btnDescargarInforme2025')?.addEventListener('click', () => {
  const J = window.jspdf?.jsPDF;
  if (!J) { alert('No se pudo cargar el generador de PDF. Revisa tu conexión.'); return; }
  const d = new J({ unit: 'pt', format: 'a4' });
  const W = d.internal.pageSize.getWidth();
  const M = 48;
  let y = 56;

  d.setFillColor(230, 57, 70);
  d.rect(0, 0, W, 8, 'F');
  d.setFont('helvetica', 'bold');
  d.setFontSize(18);
  d.setTextColor(45, 42, 38);
  d.text('Informe de campana — Navidad 2025', M, y); y += 22;
  d.setFont('helvetica', 'normal');
  d.setFontSize(11);
  d.setTextColor(100, 100, 100);
  d.text('Hermandad para la Vida — ' + CAMPANA, M, y); y += 16;
  d.text('Quito, Ecuador', M, y); y += 28;

  d.setDrawColor(230, 57, 70);
  d.setLineWidth(1.5);
  d.line(M, y, W - M, y); y += 24;

  const bloque = (titulo, lineas) => {
    d.setFont('helvetica', 'bold');
    d.setFontSize(13);
    d.setTextColor(230, 57, 70);
    d.text(titulo, M, y); y += 16;
    d.setFont('helvetica', 'normal');
    d.setFontSize(10.5);
    d.setTextColor(45, 42, 38);
    lineas.forEach(t => {
      const L = d.splitTextToSize(t, W - 2 * M);
      d.text(L, M, y);
      y += L.length * 14 + 6;
    });
    y += 8;
  };

  bloque('1. Resumen de la campana', [
    'En diciembre de 2025 visitamos parroquias urbanas y rurales de Quito y alrededores donde la Navidad casi no llega. El equipo de voluntarios organizo mananas deportivas, caritas pintadas, musica y entrega de juguetes y caramelos.',
    'Este documento resume de forma sencilla a donde fue el apoyo de familias y empresas aliadas.'
  ]);
  bloque('2. Alcance (cifras orientativas)', [
    '• Parroquias / sectores visitados: varias zonas de dificil acceso',
    '• Ninos y ninas beneficiados: cientos de sonrisas en un solo dia de entrega por sector',
    '• Voluntarios y aliados: equipo local + auspiciantes que hicieron posible el traslado y los regalos'
  ]);
  bloque('3. Uso de los aportes', [
    '• Juguetes y sorpresas — prioridad del gasto',
    '• Fundas de caramelos y golosinas',
    '• Transporte y logistica hacia parroquias alejadas',
    '• Materiales para juegos, pintura facial y ambiente',
    '• Registro fotografico (respetando la privacidad de los menores)'
  ]);
  bloque('4. Transparencia', [
    'Cada aporte se orienta a la manana de Navidad de los ninos. No mantenemos estructura de oficinas: el trabajo es 100% voluntario. Quien desee el detalle de una visita puntual puede escribirnos y lo compartimos con gusto.'
  ]);
  bloque('5. Agradecimiento', [
    'Gracias a cada familia y empresa que confio en nosotros. Su apoyo se convirtio en un juguete, una carcajada y la certeza de que alguien se acordo de esos rincones.',
    'En la campana 2026 seguiremos el mismo camino: cuentas claras, certificado de gratitud e informe al cierre.'
  ]);

  y += 10;
  d.setFont('helvetica', 'italic');
  d.setFontSize(10);
  d.setTextColor(230, 57, 70);
  d.text('"Compartir una sonrisa es una combinacion de bondad y sabiduria."', M, y); y += 20;
  d.setFont('helvetica', 'normal');
  d.setFontSize(10);
  d.setTextColor(80, 80, 80);
  d.text('Contacto: rescatandosonrisas11@gmail.com  ·  WhatsApp: +593 99 055 6585', M, y);

  d.save('Informe_Navidad_2025_Hermandad_para_la_Vida.pdf');
});

/* ---------- Propuesta para empresas (PDF) ---------- */
$('btnPropuesta')?.addEventListener('click', () => {
  const J = window.jspdf?.jsPDF;
  if (!J) { alert('No se pudo cargar el generador de PDF. Revisa tu conexión a internet y vuelve a intentarlo.'); return; }
  const d = new J({ unit: 'pt', format: 'a4' }), W = d.internal.pageSize.getWidth(), M = 48; let y = 190;
  d.setFillColor(30, 91, 62); d.rect(0, 0, W, 150, 'F'); d.setFillColor(230, 57, 70); d.rect(0, 150, W, 6, 'F');
  d.setTextColor(255); d.setFont('helvetica', 'bold'); d.setFontSize(26); d.text('Auspicia la Navidad 2026', M, 70);
  d.setFont('helvetica', 'normal'); d.setFontSize(12); d.text('Propuesta para empresas y familias aliadas', M, 96); d.text('Hermandad para la Vida — ' + CAMPANA, M, 116);
  const h = t => { if (y > 730) { d.addPage(); y = 60; } d.setTextColor(30, 91, 62); d.setFont('helvetica', 'bold'); d.setFontSize(14); d.text(t, M, y); y += 20; };
  const par = t => { d.setTextColor(45, 42, 38); d.setFont('helvetica', 'normal'); d.setFontSize(10.5); const L = d.splitTextToSize(t, W - 2 * M); d.text(L, M, y); y += L.length * 14 + 16; };
  h('Quiénes somos');
  par('Somos un grupo de voluntarios que cada diciembre lleva juguetes, caramelos y alegría a las parroquias más alejadas de Quito y su provincia. Llevamos más de diez años haciéndolo con trabajo 100% voluntario y cuentas claras.');
  h('Nuestro impacto');
  const st = [...document.querySelectorAll('.impacto .stat')].map(e => [e.querySelector('[data-target]').dataset.target + (e.querySelector('.num').textContent.includes('+') ? '+' : ''), e.querySelector('.lbl').textContent]);
  const bw = (W - 2 * M - 30) / 4;
  st.forEach(([n, l], k) => { const x = M + k * (bw + 10); d.setDrawColor(230, 57, 70); d.setLineWidth(1); d.roundedRect(x, y - 6, bw, 52, 8, 8); d.setTextColor(230, 57, 70); d.setFont('helvetica', 'bold'); d.setFontSize(18); d.text(n, x + 10, y + 18); d.setTextColor(90); d.setFont('helvetica', 'normal'); d.setFontSize(8); d.text(l, x + 10, y + 34); });
  y += 72;
  h('Paquetes de auspicio');
  d.autoTable({ startY: y, head: [['Paquete', 'Qué recibes']], body: PAQUETES.map(p => [p.nombre + '\n' + p.lema, p.items.map(i => '• ' + i).join('\n')]), margin: { left: M, right: M }, styles: { fontSize: 9, cellPadding: 6 }, headStyles: { fillColor: [30, 91, 62] }, alternateRowStyles: { fillColor: [255, 249, 240] }, columnStyles: { 0: { fontStyle: 'bold', cellWidth: 130 } } });
  y = d.lastAutoTable.finalY + 26;
  h('Transparencia');
  par('Cada aporte se registra con su responsable, aprobador y respaldo (factura o comprobante). Al cierre de la campaña entregamos un informe económico en PDF y un certificado de reconocimiento.');
  h('Hablemos');
  par(`WhatsApp: +${WA_NUM}   ·   Correo: ${CORREO_ORG}\nAportes: Cta. Ahorros 2201925043 · Henry Rubio · Banco Pichincha`);
  d.save('propuesta_auspicio_navidad_2026.pdf');
});

/* ---------- Música: Web Audio API + YouTube ---------- */
const audDB = () => new Promise((ok, ko) => {
  const r = indexedDB.open('rs_audio', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('audios', { keyPath: 'id' });
  r.onsuccess = () => ok(r.result);
  r.onerror = () => ko(r.error);
});
const audOp = async (modo, fn) => {
  if (modo === 'readwrite') nubeMarcarCambios();
  const db = await audDB();
  return new Promise((ok, ko) => {
    const t = db.transaction('audios', modo);
    const rq = fn(t.objectStore('audios'));
    t.oncomplete = () => ok(rq && rq.result);
    t.onerror = () => ko(t.error);
  });
};
const audUrls = () => {
  try { return JSON.parse(nubeGet('audios_url_v1') || '[]'); }
  catch { return []; }
};

let pistas = [];
let pIdx = 0;
const plA = document.getElementById('plAudio'); // respaldo HTML5
const plBox = document.getElementById('player');

/* ---- Web Audio ---- */
let audioCtx = null;
let waSource = null;
let waGain = null;
let waBuffer = null;
let waStartedAt = 0;
let waPauseOffset = 0;
let waPlaying = false;
const bufferCache = new Map(); // url/id -> AudioBuffer

function ensureAudioCtx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
    waGain = audioCtx.createGain();
    const vol = parseFloat((document.getElementById('plVol') || {}).value || '0.6');
    waGain.gain.value = isNaN(vol) ? 0.6 : vol;
    waGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function waStop() {
  if (waSource) {
    try { waSource.onended = null; waSource.stop(0); } catch (e) {}
    try { waSource.disconnect(); } catch (e) {}
    waSource = null;
  }
  if (waPlaying && audioCtx) {
    waPauseOffset = Math.max(0, (audioCtx.currentTime - waStartedAt) + waPauseOffset);
  }
  waPlaying = false;
}

function waResetOffset() {
  waPauseOffset = 0;
}

async function decodeArrayBuffer(ab) {
  const ctx = ensureAudioCtx();
  if (!ctx) throw new Error('Web Audio no disponible');
  // copy for Safari
  const copy = ab.slice(0);
  return await new Promise((resolve, reject) => {
    const p = ctx.decodeAudioData(copy, resolve, reject);
    if (p && p.then) p.then(resolve).catch(reject);
  });
}

async function loadBufferForPista(p) {
  if (!p) return null;
  const key = p.id || p.url;
  if (bufferCache.has(key)) return bufferCache.get(key);

  let ab = null;
  if (p.origen === 'local' && p.blob) {
    ab = await p.blob.arrayBuffer();
  } else if (p.url && String(p.url).startsWith('blob:')) {
    const res = await fetch(p.url);
    ab = await res.arrayBuffer();
  } else if (p.url && /^https?:\/\//i.test(p.url) && !ytIdFrom(p.url)) {
    const res = await fetch(p.url, { mode: 'cors' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    ab = await res.arrayBuffer();
  } else if (p.url && String(p.url).startsWith('audio/')) {
    const res = await fetch(p.url);
    ab = await res.arrayBuffer();
  } else {
    return null;
  }
  const buf = await decodeArrayBuffer(ab);
  bufferCache.set(key, buf);
  return buf;
}

function waPlayBuffer(buf) {
  const ctx = ensureAudioCtx();
  if (!ctx || !buf) return false;
  waStop();
  // waStop actualiza offset; si empezamos de cero en pista nueva, llamar waResetOffset antes
  waSource = ctx.createBufferSource();
  waSource.buffer = buf;
  waSource.connect(waGain || ctx.destination);
  const offset = Math.min(waPauseOffset, Math.max(0, buf.duration - 0.05));
  waSource.onended = () => {
    if (!waPlaying) return;
    waPlaying = false;
    waPauseOffset = 0;
    const b = document.getElementById('plPlay'); if (b) b.textContent = '🎵';
    // siguiente
    pIdx = (pIdx + 1) % Math.max(pistas.length, 1);
    cargarPista(pIdx);
    setTimeout(() => reproducir(false), 120);
  };
  waSource.start(0, offset);
  waStartedAt = ctx.currentTime;
  waPlaying = true;
  waBuffer = buf;
  const b = document.getElementById('plPlay'); if (b) b.textContent = '⏸';
  return true;
}

/* ---- YouTube ---- */
let ytPlayer = null;
let ytReady = false;
let ytPlaying = false;

function ytIdFrom(url) {
  if (!url) return '';
  const s = String(url).trim();
  let m = s.match(/(?:youtu\.be\/)([A-Za-z0-9_-]{6,11})/);
  if (m) return m[1];
  m = s.match(/youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{6,11})/);
  if (m) return m[1];
  m = s.match(/[?&]v=([A-Za-z0-9_-]{6,11})/);
  if (m) return m[1];
  return '';
}
function esYT(p) { return !!(p && ytIdFrom(p.url)); }

window.onYouTubeIframeAPIReady = function () {
  ytReady = true;
  try {
    ytPlayer = new YT.Player('ytPlayer', {
      height: '180', width: '320',
      playerVars: { autoplay: 0, controls: 0, rel: 0, playsinline: 1, modestbranding: 1 },
      events: {
        onReady: function () { ytReady = true; },
        onStateChange: function (e) {
          if (!window.YT) return;
          if (e.data === YT.PlayerState.PLAYING) {
            ytPlaying = true;
            const b = document.getElementById('plPlay'); if (b) b.textContent = '⏸';
          } else if (e.data === YT.PlayerState.PAUSED) {
            ytPlaying = false;
            const b = document.getElementById('plPlay'); if (b) b.textContent = '🎵';
          } else if (e.data === YT.PlayerState.ENDED) {
            ytPlaying = false;
            const b = document.getElementById('plPlay'); if (b) b.textContent = '🎵';
            pIdx = (pIdx + 1) % Math.max(pistas.length, 1);
            cargarPista(pIdx);
            setTimeout(() => reproducir(false), 200);
          }
        }
      }
    });
  } catch (e) { console.warn('YT', e); }
};
if (window.YT && window.YT.Player && !ytPlayer) {
  try { window.onYouTubeIframeAPIReady(); } catch (e) {}
}

function sonando() {
  if (pistas[pIdx] && esYT(pistas[pIdx])) return ytPlaying;
  if (waPlaying) return true;
  return !!(plA && !plA.paused && !plA.ended && plA.currentTime > 0);
}

function pausarTodo() {
  // Web Audio
  if (waPlaying) waStop();
  // HTML5 fallback
  try { if (plA) plA.pause(); } catch (e) {}
  // YouTube
  try { if (ytPlayer && ytPlayer.pauseVideo) ytPlayer.pauseVideo(); } catch (e) {}
  ytPlaying = false;
  const b = document.getElementById('plPlay'); if (b) b.textContent = '🎵';
}

function cargarPista(i) {
  if (!pistas.length) return;
  pIdx = (i + pistas.length) % pistas.length;
  const p = pistas[pIdx];
  const info = document.getElementById('plInfo');
  if (info) info.textContent = '🎶 ' + (p.nombre || 'Audio');
  // al cambiar de pista, reiniciar offset WA
  waResetOffset();
  waStop();
  try { if (plA) plA.pause(); } catch (e) {}
  if (esYT(p)) {
    const id = ytIdFrom(p.url);
    if (ytPlayer && ytPlayer.cueVideoById) {
      try { ytPlayer.cueVideoById(id); } catch (e) {}
    }
  } else if (plA && p.url && !p.blob) {
    // preparar HTML5 por si WA falla (CORS)
    try { plA.src = p.url; plA.load(); } catch (e) {}
  }
}

async function cargarPistas() {
  pistas.forEach(x => {
    if (x.origen === 'local' && x.url && String(x.url).startsWith('blob:')) {
      try { URL.revokeObjectURL(x.url); } catch (e) {}
    }
  });
  bufferCache.clear();

  const locales = [];
  try {
    const all = await audOp('readonly', st => st.getAll());
    (all || []).forEach(a => {
      if (!a || !a.blob) return;
      locales.push({
        id: a.id,
        nombre: a.nombre || 'Villancico',
        url: URL.createObjectURL(a.blob),
        blob: a.blob,
        origen: 'local'
      });
    });
  } catch (e) { console.warn('IndexedDB audio:', e); }

  const enlaces = audUrls().map(x => ({ ...x, origen: 'url' }));
  pistas = (typeof MUSICA_PUBLICA !== 'undefined' ? MUSICA_PUBLICA : []).map(x => ({ ...x, origen: 'publica' }))
    .concat(locales)
    .concat(enlaces);

  pausarTodo();
  waResetOffset();
  if (plBox) plBox.hidden = pistas.length === 0;
  if (pistas.length) cargarPista(0);
  renderListaAudios();
}

async function reproducir(manual) {
  if (!plBox) return;
  plBox.hidden = false;
  plBox.classList.add('open');
  if (!pistas.length) {
    if (manual) alert('No hay música. Sube un archivo o pega un enlace en Administrador → Música.');
    return;
  }

  const p = pistas[pIdx];

  // YouTube
  if (esYT(p)) {
    const id = ytIdFrom(p.url);
    const tryPlay = () => {
      if (!ytPlayer) return false;
      try {
        if (ytPlayer.loadVideoById) ytPlayer.loadVideoById(id);
        if (ytPlayer.playVideo) ytPlayer.playVideo();
        const vol = Math.round(parseFloat((document.getElementById('plVol') || {}).value || '0.6') * 100);
        if (ytPlayer.setVolume) ytPlayer.setVolume(vol);
        ytPlaying = true;
        const b = document.getElementById('plPlay'); if (b) b.textContent = '⏸';
        if (typeof ambienteIniciado !== 'undefined') ambienteIniciado = true;
        return true;
      } catch (e) { return false; }
    };
    if (tryPlay()) return;
    let n = 0;
    const t = setInterval(() => {
      n++;
      if (tryPlay() || n > 30) {
        clearInterval(t);
        if (n > 30 && manual) alert('YouTube no cargó. Revisa internet e inténtalo de nuevo.');
      }
    }, 200);
    return;
  }

  // Web Audio API (archivos locales y MP3)
  try {
    ensureAudioCtx();
    const buf = await loadBufferForPista(p);
    if (buf && waPlayBuffer(buf)) {
      if (typeof ambienteIniciado !== 'undefined') ambienteIniciado = true;
      return;
    }
  } catch (err) {
    console.warn('Web Audio falló, pruebo HTML5:', err);
  }

  // Respaldo HTML5 <audio>
  if (plA) {
    try {
      if (p.url) {
        plA.src = p.url;
        plA.load();
      }
      await plA.play();
      const b = document.getElementById('plPlay'); if (b) b.textContent = '⏸';
      if (typeof ambienteIniciado !== 'undefined') ambienteIniciado = true;
      return;
    } catch (err2) {
      console.warn('HTML5 audio falló:', err2);
    }
  }

  if (manual) {
    alert('No se pudo reproducir.\n\n• Archivo PC: bórralo y súbelo otra vez (MP3/WAV/OGG)\n• Enlace MP3: debe ser directo y permitir CORS\n• YouTube: pega el enlace completo del video');
  }
}

document.getElementById('plPlay')?.addEventListener('click', () => {
  ensureAudioCtx(); // gesto de usuario desbloquea AudioContext
  if (sonando()) pausarTodo();
  else reproducir(true);
});
document.getElementById('plNext')?.addEventListener('click', () => {
  const on = sonando();
  pausarTodo();
  waResetOffset();
  cargarPista(pIdx + 1);
  if (on) setTimeout(() => reproducir(true), 120);
});
document.getElementById('plPrev')?.addEventListener('click', () => {
  const on = sonando();
  pausarTodo();
  waResetOffset();
  cargarPista(pIdx - 1);
  if (on) setTimeout(() => reproducir(true), 120);
});
document.getElementById('plVol')?.addEventListener('input', e => {
  const v = +e.target.value;
  if (waGain) waGain.gain.value = v;
  if (plA) plA.volume = v;
  try { if (ytPlayer && ytPlayer.setVolume) ytPlayer.setVolume(Math.round(v * 100)); } catch (err) {}
});
if (plA) {
  plA.volume = 0.6;
  plA.addEventListener('ended', () => {
    cargarPista(pIdx + 1);
    reproducir(false);
  });
}

function renderListaAudios() {
  const c = document.getElementById('listaAudios');
  if (!c) return;
  const tag = { publica: 'Publicada en el sitio', url: 'Enlace · solo en este navegador', local: 'Subida · solo en este navegador' };
  if (!pistas.length) {
    c.innerHTML = '<p style="color:var(--gris);font-size:.9rem">Aún no hay audios. Sube un archivo del PC o pega un enlace (MP3 o YouTube).</p>';
    return;
  }
  c.innerHTML = pistas.map((x, i) => {
    const extra = esYT(x) ? ' · YouTube' : (x.origen === 'local' ? ' · Web Audio' : '');
    return `<div style="display:flex;gap:.6rem;align-items:center;padding:.6rem .8rem;background:#fff;border:1px solid rgba(45,42,38,.08);border-radius:12px;margin-bottom:.45rem">
      <button class="btn btn-ghost" type="button" data-play="${i}" style="padding:.3rem .8rem">▶</button>
      <div style="flex:1;min-width:0"><b style="font-size:.9rem">${esc(x.nombre)}</b>
      <div style="font-size:.74rem;color:var(--gris)">${tag[x.origen] || ''}${extra}</div></div>
      ${x.origen === 'publica' ? '' : `<button data-del="${i}" type="button" style="background:rgba(230,57,70,.1);border:none;border-radius:8px;width:32px;height:32px;cursor:pointer;color:var(--rojo)" title="Eliminar">🗑</button>`}
    </div>`;
  }).join('');

  c.querySelectorAll('[data-play]').forEach(btn => {
    btn.addEventListener('click', () => {
      ensureAudioCtx();
      pausarTodo();
      waResetOffset();
      cargarPista(+btn.dataset.play);
      setTimeout(() => reproducir(true), 80);
    });
  });
  c.querySelectorAll('[data-del]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const x = pistas[+btn.dataset.del];
      if (!confirm('¿Eliminar «' + x.nombre + '»?')) return;
      if (x.origen === 'local') {
        try { await audOp('readwrite', st => st.delete(x.id)); } catch (e) {}
      } else {
        nubeMarcarCambios(); localStorage.setItem('audios_url_v1', JSON.stringify(audUrls().filter(u => u.id !== x.id)));
      }
      cargarPistas();
    });
  });
}

document.getElementById('audioFiles')?.addEventListener('change', async e => {
  let n = 0;
  for (const f of [...e.target.files]) {
    const okType = (f.type && f.type.startsWith('audio/')) || /\.(mp3|wav|ogg|m4a|aac)$/i.test(f.name);
    if (!okType) { alert('«' + f.name + '» no parece un audio.'); continue; }
    if (f.size > 50 * 1024 * 1024) { alert('«' + f.name + '» supera 50 MB.'); continue; }
    try {
      await audOp('readwrite', st => st.put({
        id: (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()) + Math.random(),
        nombre: f.name.replace(/\.[^.]+$/, ''),
        blob: f
      }));
      n++;
    } catch (err) {
      console.error(err);
      alert('No se pudo guardar el audio. Prueba en Chrome.');
      break;
    }
  }
  e.target.value = '';
  if (n) {
    await cargarPistas();
    alert('✅ ' + n + ' audio(s) listo(s). Pulsa ▶ para escuchar.');
  }
});

(function () {
  const zone = document.getElementById('audioDropZone');
  const input = document.getElementById('audioFiles');
  if (!zone || !input) return;
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.style.borderColor = 'var(--verde)'; });
  zone.addEventListener('dragleave', () => { zone.style.borderColor = ''; });
  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.style.borderColor = '';
    const files = [...(e.dataTransfer && e.dataTransfer.files || [])];
    if (!files.length) return;
    const dt = new DataTransfer();
    files.forEach(f => dt.items.add(f));
    input.files = dt.files;
    input.dispatchEvent(new Event('change'));
  });
})();

document.getElementById('btnAudioUrl')?.addEventListener('click', () => {
  const url = (document.getElementById('audioUrl') || {}).value.trim();
  let nombre = (document.getElementById('audioNombre') || {}).value.trim();
  if (!url) { alert('Pega un enlace de YouTube o un MP3.'); return; }
  const id = ytIdFrom(url);
  if (!id && !/^https?:\/\//i.test(url) && !/^audio\//i.test(url)) {
    alert('Enlace no válido.\nEjemplos:\nhttps://youtu.be/XXXX\nhttps://www.youtube.com/watch?v=XXXX\nhttps://sitio.com/villancico.mp3');
    return;
  }
  if (!nombre) nombre = id ? 'Villancico YouTube' : 'Villancico';
  const lista = audUrls();
  lista.push({ id: (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()), nombre, url });
  nubeMarcarCambios(); localStorage.setItem('audios_url_v1', JSON.stringify(lista));
  const u = document.getElementById('audioUrl'); if (u) u.value = '';
  const n = document.getElementById('audioNombre'); if (n) n.value = '';
  cargarPistas();
  alert(id ? '✅ YouTube agregado. Pulsa ▶' : '✅ Enlace agregado. Pulsa ▶');
});

cargarPistas();

/* ---------- Ambiente navideño interactivo ---------- */
let ambienteIniciado = false;
let audioDesbloqueado = false;
let enGaleria = false;

// El navegador solo permite audio tras un gesto del usuario (clic/toque)
function desbloquearAudio() {
  if (audioDesbloqueado) return;
  audioDesbloqueado = true;
  try { if (typeof ensureAudioCtx === 'function') ensureAudioCtx(); } catch (e) {}
  try { if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume(); } catch (e) {}
}

['click', 'touchstart', 'keydown'].forEach(ev => {
  document.addEventListener(ev, desbloquearAudio, { once: false, passive: true });
});

function iniciarAmbienteNavideno(motivo) {
  if (!plBox) return;
  plBox.hidden = false;
  plBox.classList.add('open');
  if (!pistas.length) {
    const info = document.getElementById('plInfo');
    if (info) info.textContent = '🎵 Sube un villancico en Administrador → Música';
    return;
  }
  if (sonando()) return;

  // Si aún no hubo gesto, mostramos el player y pedimos un clic
  if (!audioDesbloqueado && motivo === 'galeria') {
    const b = document.getElementById('plPlay');
    if (b) {
      b.classList.add('pulse-play');
      setTimeout(() => b.classList.remove('pulse-play'), 5000);
    }
    const info = document.getElementById('plInfo');
    if (info && !info.dataset.hint) {
      info.dataset.hint = '1';
      info.textContent = '🎶 Toca ▶ para la música navideña';
    }
    return;
  }

  desbloquearAudio();
  reproducir(false);
}

/** “Toca para ver”: alterna la foto protegida entre desenfocada (CSS) y 100 % nítida EN SU MISMO RECUADRO (sin visor ni cambio de tamaño). */
function _figProteger(fig) {
  fig.classList.remove('revelada');
  fig.classList.add('mostrar-privacidad');
  fig.setAttribute('aria-pressed', 'false');
}
function _figRevelar(fig) {
  fig.classList.remove('mostrar-privacidad');
  fig.classList.add('revelada');
  fig.setAttribute('aria-pressed', 'true');
}
function alternarFotoProtegida(fig) {
  if (fig.classList.contains('revelada')) _figProteger(fig); else _figRevelar(fig);
}

// Música SOLO mientras se ve la sección Galería
(function observarGaleriaMusica() {
  const sec = document.getElementById('galeria');
  if (!sec) return;

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting && en.intersectionRatio > 0.08) {
          enGaleria = true;
          iniciarAmbienteNavideno('galeria');
        } else if (!en.isIntersecting) {
          enGaleria = false;
          if (typeof pausarTodo === 'function') pausarTodo();
        }
      });
    }, { threshold: [0, 0.08, 0.2], rootMargin: '0px 0px -5% 0px' });
    io.observe(sec);
  }

  // Clic en la galería = gesto + música + privacidad
  sec.addEventListener('click', e => {
    desbloquearAudio();
    iniciarAmbienteNavideno('foto');
    const fig = e.target.closest('.galeria-item');
    if (!fig) return;
    const protegida = fig.classList.contains('mostrar-privacidad'), revelada = fig.classList.contains('revelada');
    if (!protegida && !revelada) return;                                // foto sin protección: ya se ve nítida, no hace nada
    if (protegida && fig.dataset.reveal !== '1') return;                // sin versión nítida autorizada: sigue protegida
    alternarFotoProtegida(fig);                                         // toca = se ve · vuelve a tocar = se difumina
  });

  // Teclado: Enter o Espacio sobre una tarjeta protegida hace lo mismo que tocarla
  sec.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const fig = e.target.closest ? e.target.closest('.galeria-item[role="button"]') : null;
    if (!fig || e.target !== fig) return;
    e.preventDefault();
    const protegida = fig.classList.contains('mostrar-privacidad'), revelada = fig.classList.contains('revelada');
    if ((protegida && fig.dataset.reveal === '1') || revelada) alternarFotoProtegida(fig);
  });
})();

/* ---------- Galería por proyectos + destacadas + hero ---------- */
/* Almacenamiento: metadatos en localStorage, fotos en IndexedDB (más capacidad) */
const PROY_DB_NAME = 'rs_galeria';
const PROY_STORE = 'fotos';
function proyDB() {
  return new Promise((ok, ko) => {
    const r = indexedDB.open(PROY_DB_NAME, 1);
    r.onupgradeneeded = () => {
      const db = r.result;
      if (!db.objectStoreNames.contains(PROY_STORE)) db.createObjectStore(PROY_STORE, { keyPath: 'id' });
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ko(r.error);
  });
}
async function proyPutBlob(id, blobOrDataUrl) {
  nubeMarcarCambios();
  const db = await proyDB();
  return new Promise((ok, ko) => {
    const t = db.transaction(PROY_STORE, 'readwrite');
    t.objectStore(PROY_STORE).put({ id, data: blobOrDataUrl });
    t.oncomplete = () => ok();
    t.onerror = () => ko(t.error);
  });
}
async function proyGetBlob(id) {
  const db = await proyDB();
  return new Promise((ok, ko) => {
    const t = db.transaction(PROY_STORE, 'readonly');
    const rq = t.objectStore(PROY_STORE).get(id);
    rq.onsuccess = () => ok(rq.result?.data || '');
    rq.onerror = () => ko(rq.error);
  });
}
async function proyDelBlob(id) {
  try {
    const db = await proyDB();
    return new Promise((ok, ko) => {
      const t = db.transaction(PROY_STORE, 'readwrite');
      t.objectStore(PROY_STORE).delete(id);
      t.oncomplete = () => ok();
      t.onerror = () => ko(t.error);
    });
  } catch {}
}

const PROYECTOS_DEFAULT = [];
function loadProyectosMeta() {
  try {
    const d = JSON.parse(nubeGet('proyectos_meta_v2') || 'null');
    if (d && Array.isArray(d)) return d;
  } catch {}
  return [];
}
function saveProyectosMeta(data) {
  nubeMarcarCambios();
  localStorage.setItem('proyectos_meta_v2', JSON.stringify(data));
}

/* Destacadas (galería general de intriga — 6 espacios) */
const DESTACADAS_DEFAULT = [
  { id: 'd1', caption: 'Entrega de juguetes', privacy: false, blobId: '' },
  { id: 'd2', caption: 'Caritas pintadas', privacy: false, blobId: '' },
  { id: 'd3', caption: 'La mañana deportiva', privacy: false, blobId: '' },
  { id: 'd4', caption: 'Compartiendo caramelos', privacy: false, blobId: '' },
  { id: 'd5', caption: 'Sonrisas que inspiran', privacy: false, blobId: '' },
  { id: 'd6', caption: 'Navidad en comunidad', privacy: false, blobId: '' }
];
function loadDestacadas() {
  try {
    const d = JSON.parse(nubeGet('destacadas_v1') || 'null');
    if (d && Array.isArray(d)) {
      // Migrar de 4 a 6 manteniendo las que ya tenía
      if (d.length >= 6) return d.slice(0, 6);
      if (d.length > 0) {
        const base = DESTACADAS_DEFAULT.map(x => ({ ...x }));
        for (let i = 0; i < d.length && i < 6; i++) base[i] = { ...base[i], ...d[i], id: base[i].id };
        return base;
      }
    }
  } catch {}
  return DESTACADAS_DEFAULT.map(x => ({ ...x }));
}
function saveDestacadas(data) { nubeMarcarCambios(); localStorage.setItem('destacadas_v1', JSON.stringify(data)); }

const _blobUrlCache = {};
async function resolveFotoSrc(blobId) {
  if (!blobId) return '';
  if (/^(https?:|data:)/i.test(blobId)) return blobId;   // foto publicada en la nube
  if (_blobUrlCache[blobId]) return _blobUrlCache[blobId];
  try {
    const data = await proyGetBlob(blobId);
    if (!data) return '';
    _blobUrlCache[blobId] = data;
    return data;
  } catch (err) {
    console.warn('No se pudo leer foto', blobId, err);
    return '';
  }
}

function loadHeroImg() { return nubeGet('hero_img_v1') || ''; }
function saveHeroImg(src) {
  nubeMarcarCambios();
  if (src) localStorage.setItem('hero_img_v1', src);
  else localStorage.removeItem('hero_img_v1');
}
function renderHeroPublico() {
  const slot = document.querySelector('.marco .foto-slot');
  if (!slot) return;
  const src = loadHeroImg();
  if (src) {
    slot.innerHTML = `<img src="${src}" alt="Manos intercambiando un regalo de Navidad — el símbolo de Hermandad para la Vida" style="width:100%;height:100%;object-fit:cover">`;
  }
}

/* Estado de protección de una foto: SOLO si privacy === true se aplica el desenfoque CSS y el “Toca para ver”. */
function galeriaPrivInfo(f) {
  const local = !!(f && f.blobId) && !/^https?:\/\//i.test(f.blobId);
  const priv = !!(f && f.privacy);
  return { local, priv, nitida: '', puede: priv };
}
function galeriaPrivClases(f) {
  return galeriaPrivInfo(f).priv ? ' mostrar-privacidad puede-revelar' : '';
}
function galeriaPrivAttrs(f) {
  return galeriaPrivInfo(f).priv ? ' data-reveal="1"' : '';
}
/** La imagen publicada ya es nítida. Solo para datos antiguos: si existe copia nítida (nitidaId) se prefiere a la versión que se subió difuminada. */
function galeriaBlobVisible(f) {
  if (f && f.nitidaId && /^https?:\/\//i.test(f.nitidaId) && (!f.blobId || /^https?:\/\//i.test(f.blobId))) return f.nitidaId;
  return f ? f.blobId : '';
}
function _escAttr(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
/** Accesibilidad del “toca para ver”: solo las fotos protegidas que se pueden revelar son pulsables. */
function galeriaA11yAttrs(f, titulo) {
  const i = galeriaPrivInfo(f);
  if (!i.puede) return '';
  return ' tabindex="0" role="button" aria-pressed="false" aria-label="Toca para ver la foto: ' + _escAttr(titulo || 'foto') + '"';
}
function galeriaOverlayHtml(f) {
  const i = galeriaPrivInfo(f);
  if (!i.priv) return '';   // sin protección: ninguna capa ni etiqueta sobre la foto
  const txt = '👁 Toca para ver';
  return '<div class="privacidad-overlay" aria-hidden="true"><span class="etiqueta-foto">' + txt + '</span></div>';
}

/* Segunda imagen de portada: banda panorámica entre la meta de campaña y “Quiénes somos” */
function loadHero2Img() { return nubeGet('hero2_img_v1') || ''; }
function saveHero2Img(src) {
  nubeMarcarCambios();
  if (src) localStorage.setItem('hero2_img_v1', src);
  else localStorage.removeItem('hero2_img_v1');
}
function renderHero2Publico() {
  const sec = document.getElementById('hero2');
  const foto = document.getElementById('hero2Foto');
  if (!sec || !foto) return;
  const src = loadHero2Img();
  if (src) {
    foto.innerHTML = `<img src="${src}" alt="Imagen destacada de la Navidad solidaria de Hermandad para la Vida" loading="lazy">`;
    sec.hidden = false;
  } else {
    foto.innerHTML = '';
    sec.hidden = true;     // sin imagen no se muestra ninguna banda vacía a los visitantes
  }
}

let _galSeq = 0;
async function renderGaleriaPublica() {
  const _mi = ++_galSeq;
  const wrap = document.getElementById('galeriaProyectos');
  if (!wrap) return;
  // Eliminar cualquier galería estática residual
  document.querySelectorAll('#galeria > .wrap > .galeria').forEach(el => el.remove());
  const aviso = document.querySelector('#galeria .aviso-fotos');

  // Destacadas (intriga)
  const dest = loadDestacadas();
  const destHtmlParts = [];
  for (let i = 0; i < dest.length; i++) {
    const f = dest[i];
    const src = await resolveFotoSrc(galeriaBlobVisible(f));
    const priv = galeriaPrivClases(f), attrsPriv = galeriaPrivAttrs(f) + galeriaA11yAttrs(f, f.caption || '');
    const img = src
      ? `<img src="${src}" alt="${(f.caption||'').replace(/"/g,'&quot;')}">`
      : `<div class="foto-slot" style="position:absolute;inset:0;border-radius:0"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M4 17l4.5-4.5 3.5 3.5 3-2.5L20 17"/></svg><span>Foto</span></div>`;
    destHtmlParts.push(`<figure class="galeria-item${priv}"${attrsPriv}>
      ${img}
      ${galeriaOverlayHtml(f)}
      <figcaption>${(f.caption||'').replace(/</g,'&lt;')}</figcaption>
    </figure>`);
  }

  // Proyectos
  const proyectos = loadProyectosMeta();
  let proyHtml = '';
  for (const p of proyectos) {
    const fotosParts = [];
    for (const f of (p.fotos || [])) {
      const src = await resolveFotoSrc(galeriaBlobVisible(f));
      const priv = galeriaPrivClases(f), attrsPriv = galeriaPrivAttrs(f) + galeriaA11yAttrs(f, f.caption || p.nombre || '');
      const img = src
        ? `<img src="${src}" alt="${(f.caption||'').replace(/"/g,'&quot;')}">`
        : `<div class="foto-slot" style="position:absolute;inset:0;border-radius:0"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M4 17l4.5-4.5 3.5 3.5 3-2.5L20 17"/></svg><span>Foto</span></div>`;
      fotosParts.push(`<figure class="galeria-item${priv}"${attrsPriv}>
        ${img}
        ${galeriaOverlayHtml(f)}
        <figcaption>${(f.caption||p.nombre||'').replace(/</g,'&lt;')}</figcaption>
      </figure>`);
    }
    proyHtml += `<div class="proy-bloque" style="margin-bottom:2.2rem">
      <div style="margin-bottom:1rem">
        <h3 style="font-family:Fraunces,serif;font-size:1.35rem;margin:0 0 .25rem">${(p.nombre||'').replace(/</g,'&lt;')}</h3>
        <p style="margin:0;font-size:.9rem;color:var(--gris);font-weight:700">${[p.lugar, p.anio].filter(Boolean).join(' · ')} · ${(p.fotos||[]).length} foto(s)</p>
      </div>
      <div class="galeria">${fotosParts.join('') || '<p style="color:var(--gris)">Sin fotos aún.</p>'}</div>
    </div>`;
  }

  if (_mi !== _galSeq) return;   // llegó un pintado más nuevo
  wrap.innerHTML = `
    <div style="margin-bottom:2.4rem">
      <h3 style="font-family:Fraunces,serif;font-size:1.35rem;margin:0 0 .35rem">Momentos que invitan a mirar</h3>
      <p style="margin:0 0 1rem;font-size:.92rem;color:var(--gris)">Una muestra de lo que vivimos. Entra a cada visita para ver el resto.</p>
      <div class="galeria">${destHtmlParts.join('')}</div>
    </div>
    ${proyHtml ? `<div style="margin-top:1rem"><h3 style="font-family:Fraunces,serif;font-size:1.35rem;margin:0 0 1.2rem">Visitas y proyectos</h3>${proyHtml}</div>` : ''}`;
}

let proyPendingFiles = []; // [{ src: dataURL, privacy: bool }] temporales antes de crear proyecto
let _galAdminInited = false;

function readFileAsDataURL(f) {
  return new Promise((ok, ko) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = ko;
    r.readAsDataURL(f);
  });
}

function renderProyPreview() {
  const box = document.getElementById('proyPreview');
  if (!box) return;
  box.innerHTML = proyPendingFiles.map((it, i) => `
    <div data-pend-card="${i}" style="width:96px">
      <div style="aspect-ratio:1;border-radius:8px;overflow:hidden;position:relative;background:#eee">
        <img src="${it.src}" style="width:100%;height:100%;object-fit:cover">
        <span data-pend-badge style="position:absolute;left:4px;bottom:4px;background:rgba(0,0,0,.65);color:#fff;font-size:.62rem;font-weight:800;padding:.1rem .4rem;border-radius:999px;display:${it.privacy ? 'inline-block' : 'none'}">🔒 Protegida</span>
      </div>
      <label style="display:flex;align-items:center;gap:.25rem;font-size:.7rem;font-weight:800;margin-top:.3rem;cursor:pointer">
        <input type="checkbox" data-pend-priv="${i}" ${it.privacy ? 'checked' : ''}> Rostros protegidos
      </label>
    </div>`
  ).join('');
  box.querySelectorAll('[data-pend-priv]').forEach(inp => {
    inp.addEventListener('change', () => {
      const i = +inp.dataset.pendPriv;
      if (!proyPendingFiles[i]) return;
      proyPendingFiles[i].privacy = inp.checked;
      const badge = inp.closest('[data-pend-card]')?.querySelector('[data-pend-badge]');
      if (badge) badge.style.display = inp.checked ? 'inline-block' : 'none';
    });
  });
}

async function addPendingFiles(fileList) {
  for (const f of fileList) {
    if (!f.type.startsWith('image/')) continue;
    if (f.size > 6 * 1024 * 1024) { alert(`«${f.name}» supera 6 MB. Comprime un poco e inténtalo de nuevo.`); continue; }
    try {
      // Cada foto nueva entra NÍTIDA (1200 px, 0.85); solo se protege si marcas la casilla
      proyPendingFiles.push({ src: await fotoNitidaDeArchivo(f), privacy: document.getElementById('proyPrivacy')?.checked === true });
    } catch (err) {
      console.warn(err);
      alert('No se pudo leer «' + f.name + '»');
    }
  }
  renderProyPreview();
}

async function renderAdminProyectos() {
  const lista = document.getElementById('adminProyectosLista');
  if (!lista) return;
  const proyectos = loadProyectosMeta();
  if (!proyectos.length) {
    lista.innerHTML = '<p style="color:var(--gris);font-size:.9rem">Aún no hay proyectos. Crea el primero arriba con tus fotos.</p>';
    return;
  }
  const blocks = [];
  for (const p of proyectos) {
    const thumbs = [];
    for (let i = 0; i < (p.fotos || []).length; i++) {
      const f = p.fotos[i];
      const src = await resolveFotoSrc(f.blobId);
      thumbs.push(`
        <div data-foto-card style="width:108px;position:relative">
          <div style="aspect-ratio:1;border-radius:10px;overflow:hidden;background:#eee;position:relative">
            ${src ? `<img src="${src}" style="width:100%;height:100%;object-fit:cover">` : '<div style="display:grid;place-items:center;height:100%;font-size:.65rem;color:#999">…</div>'}
            <span data-foto-badge style="position:absolute;left:4px;bottom:4px;background:rgba(0,0,0,.65);color:#fff;font-size:.62rem;font-weight:800;padding:.1rem .4rem;border-radius:999px;display:${f.privacy ? 'inline-block' : 'none'}">🔒 Protegida</span>
          </div>
          <button type="button" data-del-foto="${p.id}" data-fi="${i}" title="Quitar" style="position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;border:none;background:var(--rojo);color:#fff;font-size:.7rem;cursor:pointer">×</button>
          <label style="display:flex;align-items:center;gap:.25rem;font-size:.7rem;font-weight:800;margin-top:.3rem;cursor:pointer;line-height:1.15">
            <input type="checkbox" data-priv-foto="${p.id}" data-fi="${i}" ${f.privacy ? 'checked' : ''}> Rostros protegidos (toca para ver)
          </label>
          <label class="btn btn-ghost" style="display:block;text-align:center;margin-top:.35rem;padding:.3rem .4rem;font-size:.7rem;cursor:pointer;line-height:1.2">
            📷 Subir foto nítida
            <input type="file" accept="image/*" data-repl-foto="${p.id}" data-fi="${i}" style="display:none">
          </label>
        </div>`);
    }
    blocks.push(`
    <div style="background:#fff;border:1px solid rgba(45,42,38,.08);border-radius:16px;padding:1rem;margin-bottom:.9rem;box-shadow:var(--sombra-suave)">
      <div style="display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;justify-content:space-between;margin-bottom:.7rem">
        <div>
          <b style="font-size:1.05rem">${(p.nombre||'').replace(/</g,'&lt;')}</b>
          <div style="font-size:.8rem;color:var(--gris)">${[p.lugar,p.anio].filter(Boolean).join(' · ')} · ${(p.fotos||[]).length} foto(s)</div>
        </div>
        <div style="display:flex;gap:.4rem;flex-wrap:wrap">
          <label class="btn btn-ghost" style="padding:.4rem .8rem;font-size:.8rem;cursor:pointer">
            + Fotos
            <input type="file" accept="image/*" multiple data-add-proy="${p.id}" style="display:none">
          </label>
          <button type="button" class="btn btn-ghost" data-priv-todas="${p.id}" data-val="1" style="padding:.4rem .8rem;font-size:.8rem">🔒 Proteger todas</button>
          <button type="button" class="btn btn-ghost" data-priv-todas="${p.id}" data-val="0" style="padding:.4rem .8rem;font-size:.8rem">🔓 Todas nítidas</button>
          <button type="button" class="btn btn-ghost" data-del-proy="${p.id}" style="padding:.4rem .8rem;font-size:.8rem;color:var(--rojo)">Eliminar</button>
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:.45rem">${thumbs.join('')}</div>
    </div>`);
  }
  lista.innerHTML = blocks.join('');

  lista.querySelectorAll('[data-del-proy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm('¿Eliminar este proyecto y todas sus fotos?')) return;
      const data = loadProyectosMeta();
      const p = data.find(x => x.id === btn.dataset.delProy);
      if (p) for (const f of (p.fotos || [])) if (f.blobId) await proyDelBlob(f.blobId);
      saveProyectosMeta(data.filter(x => x.id !== btn.dataset.delProy));
      await renderAdminProyectos();
      await renderGaleriaPublica();
    });
  });
  lista.querySelectorAll('[data-del-foto]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const data = loadProyectosMeta();
      const p = data.find(x => x.id === btn.dataset.delFoto);
      if (!p) return;
      const fi = +btn.dataset.fi;
      const foto = p.fotos[fi];
      if (foto?.blobId) await proyDelBlob(foto.blobId);
      p.fotos.splice(fi, 1);
      saveProyectosMeta(data);
      await renderAdminProyectos();
      await renderGaleriaPublica();
    });
  });
  lista.querySelectorAll('[data-priv-foto]').forEach(inp => {
    inp.addEventListener('change', async () => {
      const data = loadProyectosMeta();
      const p = data.find(x => x.id === inp.dataset.privFoto);
      const foto = p && p.fotos[+inp.dataset.fi];
      if (!foto) return;
      foto.privacy = inp.checked;
      delete foto.reveal;
      saveProyectosMeta(data);
      const badge = inp.closest('[data-foto-card]')?.querySelector('[data-foto-badge]');
      if (badge) badge.style.display = inp.checked ? 'inline-block' : 'none';
      await renderGaleriaPublica();
    });
  });
  // Reemplazar una foto: se procesa nítida (1200 px · 0.85) y la vista previa se actualiza al instante
  lista.querySelectorAll('[data-repl-foto]').forEach(inp => {
    inp.addEventListener('change', async e => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file || !file.type.startsWith('image/')) return;
      if (file.size > 6 * 1024 * 1024) { alert('Máx. 6 MB'); return; }
      try {
        const src = await fotoNitidaDeArchivo(file);
        const prev = inp.closest('[data-foto-card]')?.querySelector('img');
        if (prev) prev.src = src;                                  // vista previa nítida inmediata
        const data = loadProyectosMeta();
        const p = data.find(x => x.id === inp.dataset.replFoto);
        const foto = p && p.fotos[+inp.dataset.fi];
        if (!foto) return;
        const viejo = foto.blobId;
        const blobId = crypto.randomUUID();                        // id nuevo: evita que se siga viendo la foto anterior en caché
        await proyPutBlob(blobId, src);
        if (viejo && !/^https?:\/\//i.test(viejo)) { await proyDelBlob(viejo); delete _blobUrlCache[viejo]; }
        foto.blobId = blobId;
        delete foto.nitidaId; delete foto.difuminada; delete foto.sharp; delete foto.reveal;
        saveProyectosMeta(data);
        await renderAdminProyectos();
        await renderGaleriaPublica();
      } catch (err) {
        console.error(err);
        alert('No se pudo guardar la foto. Prueba con una más liviana.');
      }
    });
  });
  lista.querySelectorAll('[data-priv-todas]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.val === '1';
      if (!val && !confirm('Se publicarán TODAS las fotos de este proyecto SIN difuminar rostros.\n\nHazlo solo si cuentas con la autorización del representante legal de los menores que aparecen (LOPDP).\n\n¿Continuar?')) return;
      const data = loadProyectosMeta();
      const p = data.find(x => x.id === btn.dataset.privTodas);
      if (!p) return;
      (p.fotos || []).forEach(f => { f.privacy = val; delete f.reveal; });
      saveProyectosMeta(data);
      await renderAdminProyectos();
      await renderGaleriaPublica();
    });
  });
  lista.querySelectorAll('[data-add-proy]').forEach(inp => {
    inp.addEventListener('change', async e => {
      const files = [...(e.target.files || [])];
      if (!files.length) return;
      const data = loadProyectosMeta();
      const p = data.find(x => x.id === inp.dataset.addProy);
      if (!p) return;
      try {
        for (const f of files) {
          if (!f.type.startsWith('image/') || f.size > 6*1024*1024) continue;
          const src = await fotoNitidaDeArchivo(f);
          const blobId = crypto.randomUUID();
          await proyPutBlob(blobId, src);
          p.fotos.push({ caption: f.name.replace(/\.[^.]+$/, ''), privacy: false, blobId });
        }
        saveProyectosMeta(data);
        await renderAdminProyectos();
        await renderGaleriaPublica();
        alert('✅ Fotos agregadas al proyecto');
      } catch (err) {
        console.error(err);
        alert('No se pudieron guardar algunas fotos. Prueba con menos o más livianas.');
      }
      e.target.value = '';
    });
  });
}

async function renderAdminDestacadas() {
  const cont = document.getElementById('adminDestacadas');
  if (!cont) return;
  const dest = loadDestacadas();
  const parts = [];
  for (let i = 0; i < dest.length; i++) {
    const f = dest[i];
    const src = await resolveFotoSrc(f.blobId);
    parts.push(`
    <div style="background:var(--crema);border-radius:14px;padding:.9rem;border:1px solid rgba(45,42,38,.08)">
      <div data-dest-drop="${i}" style="aspect-ratio:1;border-radius:12px;overflow:hidden;background:#eee;margin-bottom:.5rem;display:grid;place-items:center;border:2px dashed rgba(176,139,110,.4);cursor:pointer">
        ${src ? `<img src="${src}" style="width:100%;height:100%;object-fit:cover">` : '<span style="font-size:.78rem;color:#999;text-align:center;padding:.5rem">Arrastra o clic</span>'}
      </div>
      <label class="btn btn-ghost" style="display:block;text-align:center;margin-bottom:.5rem;padding:.45rem .6rem;font-size:.82rem;cursor:pointer">
        📷 Subir foto nítida
        <input type="file" accept="image/*" data-dest-file="${i}" style="display:none">
      </label>
      <input type="text" class="f-in" data-dest-cap="${i}" value="${(f.caption||'').replace(/"/g,'&quot;')}" placeholder="Leyenda" style="margin-bottom:.4rem;font-size:.85rem">
      <label style="font-size:.8rem;font-weight:700;display:flex;align-items:center;gap:.35rem">
        <input type="checkbox" data-dest-priv="${i}" ${f.privacy?'checked':''}> Rostros protegidos (difuminar y «Toca para ver»)
      </label>
    </div>`);
  }
  cont.innerHTML = parts.join('');

  async function setDest(i, file) {
    if (!file?.type.startsWith('image/')) return;
    if (file.size > 6*1024*1024) { alert('Máx. 6 MB'); return; }
    const data = loadDestacadas();
    const src = await fotoNitidaDeArchivo(file);
    const zona = cont.querySelector(`[data-dest-drop="${i}"]`);
    if (zona) zona.innerHTML = `<img src="${src}" style="width:100%;height:100%;object-fit:cover">`;   // vista previa nítida inmediata
    const viejo = data[i].blobId;
    const blobId = crypto.randomUUID();                            // id nuevo: evita que se siga viendo la foto anterior en caché
    await proyPutBlob(blobId, src);
    if (viejo && !/^https?:\/\//i.test(viejo)) { await proyDelBlob(viejo); delete _blobUrlCache[viejo]; }
    data[i].blobId = blobId;
    delete data[i].nitidaId; delete data[i].difuminada; delete data[i].sharp; delete data[i].reveal;
    saveDestacadas(data);
    await renderAdminDestacadas();
    await renderGaleriaPublica();
  }

  cont.querySelectorAll('[data-dest-drop]').forEach(zone => {
    const i = +zone.dataset.destDrop;
    const inp = cont.querySelector(`[data-dest-file="${i}"]`);
    zone.addEventListener('click', () => inp?.click());
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.style.borderColor = 'var(--verde)'; });
    zone.addEventListener('dragleave', () => { zone.style.borderColor = ''; });
    zone.addEventListener('drop', async e => {
      e.preventDefault(); zone.style.borderColor = '';
      const f = e.dataTransfer?.files?.[0];
      if (f) await setDest(i, f);
    });
    inp?.addEventListener('change', async e => {
      const f = e.target.files?.[0];
      if (f) await setDest(i, f);
      e.target.value = '';
    });
  });
  cont.querySelectorAll('[data-dest-cap]').forEach(inp => {
    inp.addEventListener('change', async () => {
      const data = loadDestacadas();
      data[+inp.dataset.destCap].caption = inp.value.trim();
      saveDestacadas(data);
      await renderGaleriaPublica();
    });
  });
  cont.querySelectorAll('[data-dest-priv]').forEach(inp => {
    inp.addEventListener('change', async () => {
      const data = loadDestacadas();
      const d = data[+inp.dataset.destPriv];
      d.privacy = inp.checked;
      delete d.reveal;
      saveDestacadas(data);
      await renderGaleriaPublica();
    });
  });
}

function initGaleriaAdminUI() {
  if (_galAdminInited) return;
  _galAdminInited = true;

  const drop = document.getElementById('proyDrop');
  const files = document.getElementById('proyFiles');
  if (drop && files) {
    drop.addEventListener('click', () => files.click());
    drop.addEventListener('dragover', e => { e.preventDefault(); drop.style.background = 'rgba(196,92,38,.08)'; });
    drop.addEventListener('dragleave', () => { drop.style.background = ''; });
    drop.addEventListener('drop', async e => {
      e.preventDefault(); drop.style.background = '';
      await addPendingFiles([...(e.dataTransfer?.files || [])]);
    });
    files.addEventListener('change', async e => {
      await addPendingFiles([...(e.target.files || [])]);
      e.target.value = '';
    });
  }

  document.getElementById('proyPrivacy')?.addEventListener('change', e => {
    proyPendingFiles.forEach(it => { it.privacy = e.target.checked; });
    renderProyPreview();
  });

  document.getElementById('btnCrearProyecto')?.addEventListener('click', async () => {
    const nombre = document.getElementById('proyNombre')?.value.trim() || 'Visita sin nombre';
    const lugar = document.getElementById('proyLugar')?.value.trim() || '';
    const anio = document.getElementById('proyAnio')?.value.trim() || '';
    if (!proyPendingFiles.length) {
      alert('Agrega al menos una foto (arrastrando o eligiendo archivos).');
      return;
    }
    const btn = document.getElementById('btnCrearProyecto');
    if (btn) { btn.disabled = true; btn.textContent = 'Guardando…'; }
    try {
      const fotos = [];
      for (let i = 0; i < proyPendingFiles.length; i++) {
        const blobId = crypto.randomUUID();
        await proyPutBlob(blobId, proyPendingFiles[i].src);
        fotos.push({ caption: `Foto ${i + 1}`, privacy: !!proyPendingFiles[i].privacy, blobId });
      }
      const data = loadProyectosMeta();
      data.unshift({ id: crypto.randomUUID(), nombre, lugar, anio, fotos });
      saveProyectosMeta(data);
      proyPendingFiles = [];
      renderProyPreview();
      if (document.getElementById('proyNombre')) document.getElementById('proyNombre').value = '';
      if (document.getElementById('proyLugar')) document.getElementById('proyLugar').value = '';
      await renderAdminProyectos();
      await renderGaleriaPublica();
      alert('✅ Proyecto «' + nombre + '» creado con ' + fotos.length + ' foto(s).');
    } catch (err) {
      console.error(err);
      alert('No se pudo guardar el proyecto. Prueba con menos fotos o más livianas (el navegador tiene límite de espacio).');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Crear proyecto con estas fotos'; }
    }
  });

  document.getElementById('btnResetGaleria')?.addEventListener('click', async () => {
    if (!confirm('¿Borrar todos los proyectos? Las 6 fotos destacadas se mantienen.')) return;
    const data = loadProyectosMeta();
    for (const p of data) for (const f of (p.fotos || [])) if (f.blobId) await proyDelBlob(f.blobId);
    saveProyectosMeta([]);
    await renderAdminProyectos();
    await renderGaleriaPublica();
  });

  document.getElementById('btnGuardarYVer')?.addEventListener('click', async () => {
    try {
      await renderAdminDestacadas();
      await renderAdminProyectos();
      await renderGaleriaPublica();
      renderHeroPublico();
      renderHero2Publico();
      alert('✅ Cambios aplicados. Revisa la sección Galería en la página.');
      document.getElementById('galeria')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      console.error(err);
      alert('Hubo un problema al actualizar la vista. Recarga la página.');
    }
  });

  // Hero
  const heroDrop = document.getElementById('heroDrop');
  const heroFile = document.getElementById('heroFile');
  const heroBox = document.getElementById('heroPreviewBox');
  function showHeroPrev() {
    const src = loadHeroImg();
    if (heroBox) {
      heroBox.innerHTML = src
        ? `<img src="${src}" style="width:100%;height:100%;object-fit:cover">`
        : '<span style="color:#999;font-size:.8rem">Sin imagen personalizada</span>';
    }
  }
  showHeroPrev();
  async function setHeroFile(f) {
    if (!f.type.startsWith('image/')) { alert('Solo imágenes'); return; }
    if (f.size > 5 * 1024 * 1024) { alert('Máximo 5 MB para el hero'); return; }
    try {
      const crudo = await readFileAsDataURL(f);
      saveHeroImg(await nubeReducirDataUrl(crudo, 1600, 0.86));   // se reduce para no llenar el almacenamiento del navegador
    } catch (err) {
      console.error(err);
      alert('No se pudo guardar la imagen de portada (el almacenamiento del navegador está lleno). Prueba con una imagen más liviana.');
      return;
    }
    showHeroPrev();
    renderHeroPublico();
    alert('✅ Imagen del recuadro actualizada. Recuerda pulsar “Publicar cambios ahora” para que la vean los visitantes.');
  }
  if (heroDrop && heroFile) {
    heroDrop.addEventListener('click', () => heroFile.click());
    heroDrop.addEventListener('dragover', e => { e.preventDefault(); heroDrop.style.background = 'rgba(255,183,3,.12)'; });
    heroDrop.addEventListener('dragleave', () => { heroDrop.style.background = ''; });
    heroDrop.addEventListener('drop', async e => {
      e.preventDefault(); heroDrop.style.background = '';
      const f = e.dataTransfer?.files?.[0];
      if (f) await setHeroFile(f);
    });
    heroFile.addEventListener('change', async e => {
      const f = e.target.files?.[0];
      if (f) await setHeroFile(f);
      e.target.value = '';
    });
  }
  document.getElementById('btnResetHero')?.addEventListener('click', () => {
    saveHeroImg('');
    showHeroPrev();
    renderHeroPublico();
  });

  // Hero 2 (banda panorámica) — independiente del recuadro del inicio
  const hero2Drop = document.getElementById('hero2Drop');
  const hero2File = document.getElementById('hero2File');
  const hero2Box = document.getElementById('hero2PreviewBox');
  function showHero2Prev() {
    const src = loadHero2Img();
    if (hero2Box) {
      hero2Box.innerHTML = src
        ? `<img src="${src}" style="width:100%;height:100%;object-fit:cover">`
        : '<span style="color:#999;font-size:.8rem">Sin imagen: la banda no se muestra en la página</span>';
    }
  }
  showHero2Prev();
  async function setHero2File(f) {
    if (!f.type.startsWith('image/')) { alert('Solo imágenes'); return; }
    if (f.size > 6 * 1024 * 1024) { alert('Máximo 6 MB para la segunda imagen'); return; }
    try {
      const crudo = await readFileAsDataURL(f);
      saveHero2Img(await nubeReducirDataUrl(crudo, 1800, 0.86));   // se reduce para no llenar el almacenamiento del navegador
    } catch (err) {
      console.error(err);
      alert('No se pudo guardar la imagen (el almacenamiento del navegador está lleno). Prueba con una imagen más liviana.');
      return;
    }
    showHero2Prev();
    renderHero2Publico();
    alert('✅ Segunda imagen de portada actualizada. Recuerda pulsar “Publicar cambios ahora” para que la vean los visitantes.');
  }
  if (hero2Drop && hero2File) {
    hero2Drop.addEventListener('click', () => hero2File.click());
    hero2Drop.addEventListener('dragover', e => { e.preventDefault(); hero2Drop.style.background = 'rgba(255,183,3,.12)'; });
    hero2Drop.addEventListener('dragleave', () => { hero2Drop.style.background = ''; });
    hero2Drop.addEventListener('drop', async e => {
      e.preventDefault(); hero2Drop.style.background = '';
      const f = e.dataTransfer?.files?.[0];
      if (f) await setHero2File(f);
    });
    hero2File.addEventListener('change', async e => {
      const f = e.target.files?.[0];
      if (f) await setHero2File(f);
      e.target.value = '';
    });
  }
  document.getElementById('btnResetHero2')?.addEventListener('click', () => {
    saveHero2Img('');
    showHero2Prev();
    renderHero2Publico();
  });
}

async function renderAdminGaleria() {
  initGaleriaAdminUI();
  await renderAdminDestacadas();
  await renderAdminProyectos();
}

/* ---------- Videos (admin + render público) ---------- */
const VIDEOS_DEFAULT = [
  { title: 'Así planificamos la Navidad', desc: 'Conoce el proceso detrás de cada visita.', yt: '' },
  { title: 'La visita del 2024', desc: 'Un resumen de la mañana deportiva y la entrega de regalos.', yt: '' },
  { title: 'Testimonios de voluntarios', desc: 'Ellos cuentan por qué vuelven cada diciembre.', yt: '' }
];
/* ---- Conversión de enlaces de YouTube ----
   Acepta: watch?v=ID · youtu.be/ID · /shorts/ID · /live/ID · /embed/ID · youtube-nocookie.com · código <iframe> completo · ID suelto.
   Devuelve { id, embed, watch } o null si no es un enlace reconocible. */
const YT_ALLOW = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
function ytParse(entrada) {
  let s = String(entrada == null ? '' : entrada).trim();
  if (!s) return null;
  const mk = id => ({ id, embed: 'https://www.youtube-nocookie.com/embed/' + id, watch: 'https://www.youtube.com/watch?v=' + id });
  // Código <iframe ...>: se toma solo su src
  if (/<iframe/i.test(s)) {
    const m1 = s.match(/\bsrc\s*=\s*(["'])(.*?)\1/i), m2 = s.match(/\bsrc\s*=\s*([^\s>]+)/i);
    s = m1 ? m1[2] : (m2 ? m2[1] : '');
    s = s.trim();
    if (!s) return null;
  }
  s = s.replace(/&amp;/gi, '&');
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return mk(s);           // solo el ID
  let u;
  try { u = new URL(/^https?:\/\//i.test(s) ? s : (s.indexOf('//') === 0 ? 'https:' + s : 'https://' + s)); }
  catch (e) { return null; }
  const host = u.hostname.toLowerCase().replace(/^(www\.|m\.|music\.)/, '');
  const partes = u.pathname.split('/').filter(Boolean);
  let id = '';
  if (host === 'youtu.be') id = partes[0] || '';
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (partes[0] === 'watch') id = u.searchParams.get('v') || '';
    else if (['embed', 'shorts', 'live', 'v'].indexOf(partes[0]) >= 0) id = partes[1] || '';
  }
  return /^[A-Za-z0-9_-]{11}$/.test(id) ? mk(id) : null;
}
function extractYT(idOrUrl) { const r = ytParse(idOrUrl); return r ? r.id : ''; }

/** Iframe limpio y seguro (nunca da “error de reproducción” por referrer). */
function ytCrearIframe(parsed, titulo) {
  const f = document.createElement('iframe');
  f.src = parsed.embed;
  f.title = titulo || 'Video de YouTube';
  f.setAttribute('allow', YT_ALLOW);
  f.setAttribute('allowfullscreen', '');
  f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
  f.setAttribute('loading', 'lazy');
  f.setAttribute('frameborder', '0');
  return f;
}

function loadVideos() {
  let d = null;
  try { d = JSON.parse(nubeGet('videos_v1') || 'null'); } catch (e) { d = null; }
  if (!Array.isArray(d)) d = [];
  return VIDEOS_DEFAULT.map((def, i) => ({ ...def, ...((d[i] && typeof d[i] === 'object') ? d[i] : {}) }));
}
function saveVideos(data) { nubeMarcarCambios(); localStorage.setItem('videos_v1', JSON.stringify(data)); }

function renderVideosPublicos() {
  const data = loadVideos();
  const cards = document.querySelectorAll('#videos .video-card');
  cards.forEach((card, i) => {
    if (!data[i]) return;
    const wrap = card.querySelector('.video-wrap');
    const h3 = card.querySelector('h3');
    const p = card.querySelector('.info p');
    if (h3) h3.textContent = data[i].title || '';
    if (p) p.textContent = data[i].desc || '';
    if (!wrap) return;
    const yt = ytParse(data[i].yt);
    wrap.textContent = '';
    if (yt) {
      wrap.appendChild(ytCrearIframe(yt, data[i].title));
    } else {
      const ph = document.createElement('div');
      ph.className = 'video-placeholder';
      ph.innerHTML = 'Video ' + (i + 1) + '<br><small style="font-weight:400;text-transform:none;letter-spacing:0">Próximamente</small>';
      wrap.appendChild(ph);
    }
  });
}

function _vidEstadoHtml(raw) {
  const t = String(raw || '').trim();
  if (!t) return '<span style="color:var(--gris)">Sin video todavía.</span>';
  const r = ytParse(t);
  return r
    ? '<span style="color:#1b7a3a;font-weight:800">✅ Video reconocido</span> · <a href="' + r.watch + '" target="_blank" rel="noopener">Abrir en YouTube</a>'
    : '<span style="color:#b3261e;font-weight:800">⚠️ No reconozco este enlace.</span> Usa <code>youtu.be/…</code>, <code>watch?v=…</code>, <code>/shorts/…</code> o el código <code>&lt;iframe&gt;</code>.';
}
function vidActualizarAviso(extra) {
  const el = document.getElementById('vidAvisoEstado');
  if (!el) return;
  let pend = false;
  try { pend = localStorage.getItem('nube_pend_v1') === '1'; } catch (e) {}
  el.innerHTML = (extra ? extra + ' ' : '') + (pend
    ? '<b>Hay cambios sin publicar:</b> los visitantes todavía NO los ven.'
    : 'No hay cambios pendientes de publicar.');
  el.dataset.pend = pend ? '1' : '0';
}
function renderAdminVideos() {
  const cont = document.getElementById('adminVideosSlots');
  if (!cont) return;
  const data = loadVideos();
  cont.innerHTML = data.map((v, i) => `
    <div style="background:var(--crema);border-radius:16px;padding:1.2rem;border:1px solid rgba(45,42,38,.08)">
      <div style="font-weight:800;margin-bottom:.6rem;color:var(--verde-osc)">Video ${i+1}</div>
      <label class="f-lb">Título</label>
      <input type="text" class="f-in" data-vid-title="${i}" value="${_escAttr(v.title)}" style="margin-bottom:.5rem">
      <label class="f-lb">Descripción corta</label>
      <input type="text" class="f-in" data-vid-desc="${i}" value="${_escAttr(v.desc)}" style="margin-bottom:.5rem">
      <label class="f-lb">Enlace de YouTube (watch, youtu.be, shorts, iframe o ID)</label>
      <input type="text" class="f-in" data-vid-yt="${i}" value="${_escAttr(v.yt)}" placeholder="https://youtu.be/… · https://www.youtube.com/watch?v=… · /shorts/… · &lt;iframe…&gt;">
      <div data-vid-estado="${i}" style="font-size:.82rem;margin-top:.45rem">${_vidEstadoHtml(v.yt)}</div>
    </div>`).join('');
  vidActualizarAviso();
}

/** Lee el formulario, convierte cada enlace a su URL de inserción limpia y guarda en localStorage. */
function guardarVideosDesdeForm() {
  const data = loadVideos();
  const malos = [];
  data.forEach((v, i) => {
    const t = document.querySelector('[data-vid-title="' + i + '"]');
    const d = document.querySelector('[data-vid-desc="' + i + '"]');
    const y = document.querySelector('[data-vid-yt="' + i + '"]');
    if (t) v.title = t.value.trim();
    if (d) v.desc = d.value.trim();
    if (y) {
      const raw = y.value.trim(), r = ytParse(raw);
      if (r) { v.yt = r.embed; y.value = r.embed; }          // se guarda ya convertida
      else { v.yt = raw; if (raw) malos.push(i + 1); }       // se conserva el texto para que lo corrijas
      const est = document.querySelector('[data-vid-estado="' + i + '"]');
      if (est) est.innerHTML = _vidEstadoHtml(y.value);
    }
  });
  saveVideos(data);
  renderVideosPublicos();
  vidActualizarAviso();
  return { data, malos };
}

(function vidInitAdmin() {
  const cont = document.getElementById('adminVideosSlots');
  if (cont) {
    // Estado en vivo al pegar el enlace
    cont.addEventListener('input', e => {
      const y = e.target.closest ? e.target.closest('[data-vid-yt]') : null;
      if (!y) return;
      const est = cont.querySelector('[data-vid-estado="' + y.dataset.vidYt + '"]');
      if (est) est.innerHTML = _vidEstadoHtml(y.value);
    });
    // Autoguardado local al salir de un campo: no se pierde nada aunque no pulses “Guardar”
    cont.addEventListener('change', () => { try { guardarVideosDesdeForm(); } catch (err) { console.warn('Videos/autoguardado:', err); } });
  }
  document.getElementById('btnGuardarVideos')?.addEventListener('click', () => {
    const { malos } = guardarVideosDesdeForm();
    let msg = '✅ Videos guardados en ESTE navegador.';
    if (malos.length) msg += '\n\n⚠️ No pude reconocer el enlace del video ' + malos.join(', ') + '. Revísalo (no se mostrará hasta corregirlo).';
    msg += '\n\n📣 ÚLTIMO PASO: pulsa “🚀 Publicar cambios ahora” para que los visitantes vean los videos.';
    alert(msg);
    vidActualizarAviso('✅ Guardado.');
  });
  document.getElementById('btnVidIrPublicar')?.addEventListener('click', () => {
    try { guardarVideosDesdeForm(); } catch (err) {}
    const b = document.getElementById('nubePublicarBtn');
    if (b) { b.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => b.click(), 350); }
  });
  document.getElementById('btnResetVideos')?.addEventListener('click', () => {
    if (!confirm('¿Quitar todos los embeds de YouTube?')) return;
    saveVideos(VIDEOS_DEFAULT.map(x => ({...x})));
    renderAdminVideos();
    renderVideosPublicos();
  });
})();

// Inicializar renders públicos
Promise.resolve()
  .then(() => renderGaleriaPublica())
  .then(() => renderHeroPublico())
  .then(() => renderHero2Publico())
  .then(() => renderVideosPublicos())
  .catch(err => console.error('Error cargando galería/medios:', err));

/* ---------- Estado ---------- */
/* ============================================================
   ALIADOS PÚBLICOS (sección Aliados de la web)
   ============================================================ */
const ALIADOS_DEFAULT = [];
const ALIADOS_FIJOS_IDS = [];
function loadAliados() {
  try {
    const raw = nubeGet('aliados_publicos_v1');
    if (raw === null || raw === undefined) {
      const def = ALIADOS_DEFAULT.map(x => ({ ...x }));
      localStorage.setItem('aliados_publicos_v1', JSON.stringify(def));
      return def;
    }
    const d = JSON.parse(raw);
    if (Array.isArray(d) && d.length) {
      // Migrar registros viejos sin email/telefono
      return d.map(a => ({ email: '', telefono: '', ...a, fijo: a.fijo === true || ALIADOS_FIJOS_IDS.includes(a.id) }));
    }
  } catch (_) {}
  return ALIADOS_DEFAULT.map(x => ({ ...x }));
}
function saveAliados(list) {
  nubeMarcarCambios();
  localStorage.setItem('aliados_publicos_v1', JSON.stringify(list));
}

/* ---------- Aliados ↔ Auspiciantes (Carta de solicitud 2026) ---------- */
/** Lo que se publica para TODOS los dispositivos: solo id, nombre, descripción y marca "fijo" (nunca correo ni teléfono). */
function aliadosParaPublicar() {
  return loadAliados().map(a => {
    const o = { id: a.id, nombre: a.nombre, desc: a.desc || '' };
    if (a.fijo) o.fijo = true;
    return o;
  });
}
function _claveNombre(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}
/** Mismo aliado si el nombre coincide, o si uno empieza con el otro ("Vidrio Templado Acero Inox" / "… Inox Mjg"). */
function mismoNombreAliado(a, b) {
  const x = _claveNombre(a), y = _claveNombre(b);
  if (!x || !y) return false;
  if (x === y) return true;
  return Math.min(x.length, y.length) >= 10 && (x.startsWith(y) || y.startsWith(x));
}
/** Une los contactos (correo/WhatsApp) que este equipo ya tenía con la lista publicada, que no los trae. */
function _aliadosConContactosLocales(txtNube) {
  try {
    const nube = JSON.parse(txtNube);
    if (!Array.isArray(nube)) return txtNube;
    let local = [];
    try { local = JSON.parse(localStorage.getItem('aliados_publicos_v1') || '[]'); } catch (e) {}
    if (!Array.isArray(local)) local = [];
    return JSON.stringify(nube.map(a => {
      const l = local.find(x => x && x.id === a.id) || local.find(x => x && mismoNombreAliado(x.nombre, a.nombre));
      return { email: '', telefono: '', ...a, email: (l && l.email) || a.email || '', telefono: (l && l.telefono) || a.telefono || '' };
    }));
  } catch (e) { return txtNube; }
}
function mostrarSyncAusp(msg) {
  const el = document.getElementById('auspSyncMsg');
  if (el) el.textContent = msg || '';
}
/** Agrega al auspiciante a "Nuestros aliados del corazón" (si no es anónimo). Devuelve 'publicado' | 'ya' | 'anonimo'. */
function publicarAuspEnAliados(ausp) {
  if (!ausp || ausp.anonimo) return 'anonimo';
  const list = loadAliados();
  const idx = list.findIndex(al => mismoNombreAliado(al.nombre, ausp.nombre));
  if (idx >= 0) {
    // Ya aparece (p. ej. un aliado fijo): solo se completan los contactos que faltaban, sin duplicar.
    let cambio = false;
    if (!list[idx].email && ausp.email) { list[idx].email = ausp.email; cambio = true; }
    if (!list[idx].telefono && ausp.telefono) { list[idx].telefono = ausp.telefono; cambio = true; }
    if (cambio) saveAliados(list);
    return 'ya';
  }
  list.push({ id: crypto.randomUUID(), nombre: ausp.nombre, desc: 'Auspiciante Navidad ' + new Date().getFullYear(), email: ausp.email || '', telefono: ausp.telefono || '' });
  saveAliados(list);
  return 'publicado';
}
/** Retira al auspiciante de Aliados. Los aliados fijos no se tocan. Devuelve 'retirado' | 'fijo' | 'no-estaba'. */
function retirarAuspDeAliados(ausp) {
  const list = loadAliados();
  const idx = list.findIndex(al => mismoNombreAliado(al.nombre, ausp.nombre));
  if (idx < 0) return 'no-estaba';
  if (list[idx].fijo) return 'fijo';
  list.splice(idx, 1);
  saveAliados(list);
  return 'retirado';
}
function refrescarAliadosTodo() {
  renderAliadosPublicos();
  renderAliadosAdmin();
  renderLista();
}
function alternarPublicacionAusp(id) {
  const a = auspiciantes.find(x => x.id === id);
  if (!a) return;
  if (a.anonimo) { mostrarSyncAusp('🕶️ ' + a.nombre + ' prefiere el anonimato: no se publica. Quita la marca 🕶️ si cambió de opinión.'); return; }
  const publicado = loadAliados().some(al => mismoNombreAliado(al.nombre, a.nombre));
  if (!publicado) {
    publicarAuspEnAliados(a);
    mostrarSyncAusp('✅ ' + a.nombre + ' ya aparece en “Nuestros aliados del corazón”. Pulsa “Publicar cambios ahora” para verlo en todos los dispositivos.');
  } else {
    const r = retirarAuspDeAliados(a);
    mostrarSyncAusp(r === 'fijo'
      ? '📌 ' + a.nombre + ' es un aliado fijo: se mantiene. Para quitarlo usa la pestaña 🤝 Aliados.'
      : '↩️ ' + a.nombre + ' se retiró de Aliados. Pulsa “Publicar cambios ahora” para actualizar todos los dispositivos.');
  }
  refrescarAliadosTodo();
}
function alternarAnonimatoAusp(id) {
  const a = auspiciantes.find(x => x.id === id);
  if (!a) return;
  a.anonimo = !a.anonimo;
  guardar();
  if (a.anonimo) {
    const r = retirarAuspDeAliados(a);
    mostrarSyncAusp(r === 'fijo'
      ? '🕶️ ' + a.nombre + ' quedó marcado como anónimo, pero es un aliado fijo y sigue visible. Retíralo desde la pestaña 🤝 Aliados si corresponde.'
      : '🕶️ ' + a.nombre + ' prefiere el anonimato: ' + (r === 'retirado' ? 'se retiró de Aliados. ' : 'no se publica. ') + 'Pulsa “Publicar cambios ahora” para actualizar.');
  } else {
    mostrarSyncAusp('ℹ️ ' + a.nombre + ' ya no está marcado como anónimo. Usa “Publicar en Aliados” si quieres mostrarlo.');
  }
  refrescarAliadosTodo();
}
function limpiarFormAliado() {
  const ids = ['aliadoNombre', 'aliadoDesc', 'aliadoEmail', 'aliadoTelefono', 'aliadoEditId'];
  ids.forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  const btn = document.getElementById('btnAgregarAliado');
  if (btn) btn.textContent = '➕ Agregar aliado';
  const cancel = document.getElementById('btnCancelarEditAliado');
  if (cancel) cancel.style.display = 'none';
}
function renderAliadosPublicos() {
  const cont = document.getElementById('listaAliadosPublica');
  if (!cont) return;
  const list = loadAliados();
  const cta = cont.querySelector('.cta-aliado');
  cont.querySelectorAll('.aliado:not(.cta-aliado)').forEach(el => el.remove());
  list.forEach(a => {
    const div = document.createElement('div');
    div.className = 'aliado reveal in';
    div.innerHTML = `<strong>${esc(a.nombre)}</strong><span>${esc(a.desc || '')}</span>`;
    if (cta) cont.insertBefore(div, cta);
    else cont.appendChild(div);
  });
}
function renderAliadosAdmin() {
  renderSelectorInforme();
  try { if (typeof actualizarListaCert === 'function') actualizarListaCert(); } catch (_) {}   // lista de destinatarios de Certificados
  const cont = document.getElementById('listaAliadosAdmin');
  if (!cont) return;
  const list = loadAliados();
  if (!list.length) {
    cont.innerHTML = '<p style="color:var(--gris);font-size:.9rem">Aún no hay aliados. Agrega el primero arriba.</p>';
    return;
  }
  cont.innerHTML = list.map((a, i) => {
    const contacto = [a.email, a.telefono].filter(Boolean).join(' · ');
    return `
    <div style="display:flex;align-items:center;gap:.65rem;background:#fff;border:1px solid rgba(45,42,38,.08);border-radius:12px;padding:.75rem 1rem;flex-wrap:wrap">
      <div style="flex:1;min-width:140px">
        <b style="display:block;color:var(--rojo)">${esc(a.nombre)}</b>
        <span style="font-size:.85rem;color:var(--gris)">${esc(a.desc || '')}</span>
        ${contacto ? `<span style="display:block;font-size:.78rem;color:var(--verde-osc);margin-top:.2rem;font-weight:700">${esc(contacto)}</span>` : '<span style="display:block;font-size:.75rem;color:#b08b6e;margin-top:.2rem">Sin correo ni WhatsApp</span>'}
      </div>
      <div style="display:flex;gap:.35rem;flex-wrap:wrap">
        <button type="button" class="btn btn-ghost" data-edit-aliado="${i}" style="padding:.4rem .65rem;font-size:.8rem" title="Editar">✏️</button>
        ${a.email ? `<button type="button" class="btn btn-ghost" data-mail-aliado="${i}" style="padding:.4rem .65rem;font-size:.8rem" title="Correo">✉️</button>` : ''}
        ${a.telefono ? `<button type="button" class="btn btn-ghost" data-wa-aliado="${i}" style="padding:.4rem .65rem;font-size:.8rem" title="WhatsApp">💬</button>` : ''}
        <button type="button" class="btn btn-ghost" data-del-aliado="${i}" style="padding:.4rem .65rem;font-size:.8rem" title="Eliminar">🗑️</button>
      </div>
    </div>`;
  }).join('');
  cont.querySelectorAll('[data-del-aliado]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!confirm('¿Eliminar este aliado de la lista pública?')) return;
      const list2 = loadAliados();
      list2.splice(+btn.dataset.delAliado, 1);
      saveAliados(list2);
      renderAliadosAdmin();
      renderAliadosPublicos();
    });
  });
  cont.querySelectorAll('[data-edit-aliado]').forEach(btn => {
    btn.addEventListener('click', () => {
      const list2 = loadAliados();
      const a = list2[+btn.dataset.editAliado];
      if (!a) return;
      document.getElementById('aliadoEditId').value = a.id || '';
      document.getElementById('aliadoNombre').value = a.nombre || '';
      document.getElementById('aliadoDesc').value = a.desc || '';
      document.getElementById('aliadoEmail').value = a.email || '';
      document.getElementById('aliadoTelefono').value = a.telefono || '';
      const b = document.getElementById('btnAgregarAliado');
      if (b) b.textContent = '💾 Guardar cambios';
      const c = document.getElementById('btnCancelarEditAliado');
      if (c) c.style.display = 'inline-flex';
      document.getElementById('aliadoNombre')?.focus();
    });
  });
  cont.querySelectorAll('[data-mail-aliado]').forEach(btn => {
    btn.addEventListener('click', () => {
      const a = loadAliados()[+btn.dataset.mailAliado];
      if (!a?.email) return;
      const asunto = `Reconocimiento — ${a.nombre} — Hermandad para la Vida`;
      const cuerpo = `Estimado/a ${a.nombre},\n\nCon mucho aprecio te compartimos el reconocimiento de Hermandad para la Vida (${CAMPANA}).\n\nPor favor adjunta el PDF del certificado.\n\nUn abrazo solidario,\nEl equipo de Hermandad para la Vida`;
      window.location.href = `mailto:${encodeURIComponent(a.email)}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
    });
  });
  cont.querySelectorAll('[data-wa-aliado]').forEach(btn => {
    btn.addEventListener('click', () => {
      const a = loadAliados()[+btn.dataset.waAliado];
      if (!a?.telefono) return;
      let tel = (a.telefono || '').replace(/[^0-9]/g, '');
      if (tel && !tel.startsWith('593') && tel.length <= 10) tel = '593' + tel.replace(/^0/, '');
      const texto = `Hola ${a.nombre}, te compartimos el reconocimiento de Hermandad para la Vida (${CAMPANA}). (Adjunta el PDF del certificado.)`;
      window.open(`https://wa.me/${tel}?text=${encodeURIComponent(texto)}`, '_blank');
    });
  });
}
document.getElementById('btnAgregarAliado')?.addEventListener('click', () => {
  const nombre = document.getElementById('aliadoNombre')?.value.trim();
  const desc = document.getElementById('aliadoDesc')?.value.trim();
  const email = document.getElementById('aliadoEmail')?.value.trim() || '';
  const telefono = document.getElementById('aliadoTelefono')?.value.trim() || '';
  const editId = document.getElementById('aliadoEditId')?.value.trim();
  if (!nombre) { alert('Escribe el nombre del aliado o empresa.'); return; }
  const list = loadAliados();
  if (editId) {
    const idx = list.findIndex(x => x.id === editId);
    if (idx >= 0) {
      list[idx] = { ...list[idx], nombre, desc, email, telefono };
      saveAliados(list);
      limpiarFormAliado();
      renderAliadosAdmin();
      renderAliadosPublicos();
      alert('✅ Aliado actualizado.');
      return;
    }
  }
  list.push({ id: crypto.randomUUID(), nombre, desc, email, telefono });
  saveAliados(list);
  limpiarFormAliado();
  renderAliadosAdmin();
  renderAliadosPublicos();
  alert('✅ Aliado agregado. Ya se ve en la sección pública Aliados.');
});
document.getElementById('btnCancelarEditAliado')?.addEventListener('click', () => {
  limpiarFormAliado();
});
document.getElementById('btnRestaurarAliados')?.addEventListener('click', () => {
  if (!confirm('¿Restaurar la lista de aliados por defecto? Se reemplazará la lista actual.')) return;
  saveAliados(ALIADOS_DEFAULT.map(x => ({ ...x, id: crypto.randomUUID() })));
  limpiarFormAliado();
  renderAliadosAdmin();
  renderAliadosPublicos();
  alert('✅ Aliados restaurados y visibles en la página pública.');
});
// Render inicial
renderAliadosPublicos();
renderAliadosAdmin();

let auspiciantes = JSON.parse(localStorage.getItem('auspiciantes_v1') || '[]');
// Sin datos de prueba: la lista se llena desde el panel de administrador
const AUSPICIANTES_INICIALES = [];
if (auspiciantes.length === 0) {
  auspiciantes = AUSPICIANTES_INICIALES;
  localStorage.setItem('auspiciantes_v1', JSON.stringify(auspiciantes));
}
let seleccionadoId = null;

function guardar() { localStorage.setItem('auspiciantes_v1', JSON.stringify(auspiciantes)); }

function renderLista() {
  const cont = document.getElementById('listaAuspiciantes');
  cont.innerHTML = '';
  if (auspiciantes.length === 0) {
    cont.innerHTML = '<p style="font-size:.9rem;color:var(--gris);padding:.8rem">No hay auspiciantes aún. Agrega el primero arriba.</p>';
    return;
  }
  const lista = loadAliados();
  auspiciantes.forEach(a => {
    const publicado = lista.some(al => mismoNombreAliado(al.nombre, a.nombre));
    const anon = !!a.anonimo;
    const row = document.createElement('div');
    row.className = 'ausp-row';
    row.innerHTML = `
      <span class="nombre" title="${esc(a.nombre)}">${esc(a.nombre)}<small class="ausp-estado">${anon ? '🕶️ Anónimo · no se publica' : (publicado ? '🤝 Publicado en Aliados' : 'Sin publicar')}</small></span>
      <div class="acciones">
        <button class="pub" type="button" aria-pressed="${publicado}" ${anon ? 'disabled' : ''} title="${publicado ? 'Retirar de Aliados' : 'Publicar en Aliados'}" data-id="${a.id}" data-accion="pub">${publicado ? '✅ En Aliados' : '🤝 Publicar en Aliados'}</button>
        <button class="anon" type="button" aria-pressed="${anon}" title="${anon ? 'Quitar anonimato' : 'Marcar como anónimo (no publicar)'}" data-id="${a.id}" data-accion="anon">🕶️</button>
        <button class="mail" title="Enviar por correo" data-id="${a.id}" data-accion="mail">✉️</button>
        <button class="wa" title="Enviar por WhatsApp" data-id="${a.id}" data-accion="wa">💬</button>
        <button class="del" title="Eliminar" data-id="${a.id}" data-accion="del">🗑️</button>
      </div>`;
    row.querySelector('.nombre').addEventListener('click', () => seleccionar(a.id));
    row.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const accion = btn.dataset.accion;
        const id = btn.dataset.id;
        if (accion === 'pub') { alternarPublicacionAusp(id); return; }
        if (accion === 'anon') { alternarAnonimatoAusp(id); return; }
        if (accion === 'del') {
          auspiciantes = auspiciantes.filter(x => x.id !== id);
          if (seleccionadoId === id) { seleccionadoId = null; document.getElementById('cartaPreview').textContent = 'Selecciona un auspiciante de la lista para ver su carta personalizada aquí.'; }
          guardar(); renderLista();
        } else { enviar(id, accion); }
      });
    });
    cont.appendChild(row);
  });
}

function seleccionar(id) {
  seleccionadoId = id;
  const a = auspiciantes.find(x => x.id === id);
  if (!a) return;
  const prev = document.getElementById('cartaPreview');
  if (prev) {
    prev.textContent = generarCarta(a.nombre);
    prev.scrollTop = 0;
  }
}

function enviar(id, via) {
  const a = auspiciantes.find(x => x.id === id);
  if (!a) return;
  // Si este auspiciante está seleccionado, usamos el texto editado del preview
  let texto;
  if (seleccionadoId === id) {
    const prev = document.getElementById('cartaPreview');
    texto = prev ? prev.innerText.trim() : generarCarta(a.nombre);
  } else {
    texto = generarCarta(a.nombre);
  }
  const asunto = `Solicitud de colaboración navideña — ${ORG}`;
  if (via === 'mail') {
    const email = a.email || '';
    window.location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(texto)}`;
  } else if (via === 'wa') {
    const tel = (a.telefono || '').replace(/[^0-9]/g, '');
    // Prefijo Ecuador si no tiene
    let numero = tel;
    if (numero && !numero.startsWith('593') && numero.length <= 10) numero = '593' + numero.replace(/^0/, '');
    const url = numero ? `https://wa.me/${numero}?text=${encodeURIComponent(texto)}` : `https://wa.me/?text=${encodeURIComponent(texto)}`;
    window.open(url, '_blank');
  }
}

function agregar() {
  const nombre = document.getElementById('nuevoNombre').value.trim();
  const email = document.getElementById('nuevoEmail').value.trim();
  const telefono = document.getElementById('nuevoTelefono').value.trim();
  if (!nombre) { alert('Escribe el nombre del auspiciante.'); return; }
  const anonimo = !!document.getElementById('nuevoAnonimo')?.checked;
  const nuevo = { id: crypto.randomUUID(), nombre, email, telefono, anonimo };
  auspiciantes.push(nuevo);
  guardar();
  // Todo auspiciante nuevo que NO sea anónimo se agrega solo a “Nuestros aliados del corazón”.
  const r = publicarAuspEnAliados(nuevo);
  mostrarSyncAusp(r === 'anonimo'
    ? '🕶️ ' + nombre + ' se registró como anónimo: no se publica en Aliados.'
    : r === 'ya'
      ? '✅ ' + nombre + ' ya estaba en Aliados; no se duplicó.'
      : '✅ ' + nombre + ' se agregó a “Nuestros aliados del corazón”. Pulsa “Publicar cambios ahora” para verlo en todos los dispositivos.');
  document.getElementById('nuevoNombre').value = '';
  document.getElementById('nuevoEmail').value = '';
  document.getElementById('nuevoTelefono').value = '';
  const chkAnon = document.getElementById('nuevoAnonimo'); if (chkAnon) chkAnon.checked = false;
  renderAliadosPublicos();
  renderAliadosAdmin();
  renderLista();
  seleccionar(auspiciantes[auspiciantes.length - 1].id);
}

document.getElementById('btnAgregar')?.addEventListener('click', agregar);
document.getElementById('nuevoNombre')?.addEventListener('keypress', (e) => { if (e.key === 'Enter') agregar(); });

// Botón Regenerar plantilla (vuelve al texto base con fecha actual)
document.getElementById('btnActualizar')?.addEventListener('click', () => {
  if (!seleccionadoId) {
    alert('Primero selecciona un auspiciante de la lista.');
    return;
  }
  seleccionar(seleccionadoId); // regenera desde la plantilla
  alert('✅ Carta regenerada con la plantilla y la fecha de hoy.\nPuedes seguir editándola manualmente haciendo clic en el texto.');
});

// Copiar toma el texto que esté actualmente en el editor (incluye ediciones manuales)
document.getElementById('btnCopiar')?.addEventListener('click', async () => {
  const prev = document.getElementById('cartaPreview');
  const texto = prev ? prev.innerText.trim() : '';
  if (!texto || texto.startsWith('Selecciona')) { alert('Primero selecciona un auspiciante o escribe el texto.'); return; }
  try { await navigator.clipboard.writeText(texto); alert('✅ Carta copiada al portapapeles (incluye tus ediciones).'); }
  catch {
    const ta = document.createElement('textarea');
    ta.value = texto;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    alert('✅ Carta copiada.');
  }
});

document.getElementById('btnDescargar')?.addEventListener('click', () => {
  if (auspiciantes.length === 0) { alert('No hay auspiciantes para generar cartas.'); return; }
  let contenido = 'CARTAS DE SOLICITUD — ' + ORG + '\n\n========================================\n\n';
  auspiciantes.forEach((a, i) => {
    contenido += `--- CARTA ${i + 1}: ${a.nombre} ---\n\n` + generarCarta(a.nombre) + '\n\n========================================\n\n';
  });
  const blob = new Blob([contenido], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'cartas_solicitud_' + new Date().getFullYear() + '.txt';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

/* Cartas navideñas en PDF (una carta por hoja, con ilustración) */
function textoCartaDe(a) {
  if (seleccionadoId === a.id) {
    const prev = document.getElementById('cartaPreview');
    if (prev) return prev.innerText.trim();
  }
  return generarCarta(a.nombre);
}
async function descargarCartasPDF(lista, archivo, btn) {
  const txt = btn ? btn.textContent : '';
  if (btn) { btn.disabled = true; btn.textContent = '⏳ Preparando PDF…'; }
  try {
    const r = await crearCartasPDF(lista, archivo);
    r.doc.save(r.filename);
  } catch (err) {
    console.error(err);
    alert('No se pudo generar el PDF: ' + ((err && err.message) || err) + '\n\nAlternativa: usa el botón “TXT”.');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = txt; }
  }
}
document.getElementById('btnDescargarPDF')?.addEventListener('click', (ev) => {
  if (auspiciantes.length === 0) { alert('No hay auspiciantes para generar cartas.'); return; }
  descargarCartasPDF(auspiciantes.map(a => ({ nombre: a.nombre, texto: textoCartaDe(a) })), 'Cartas_Navidad_' + new Date().getFullYear() + '.pdf', ev.currentTarget);
});
document.getElementById('btnPDFUna')?.addEventListener('click', (ev) => {
  const a = auspiciantes.find(x => x.id === seleccionadoId);
  if (!a) { alert('Primero selecciona un auspiciante de la lista.'); return; }
  descargarCartasPDF([{ nombre: a.nombre, texto: textoCartaDe(a) }], 'Carta_' + a.nombre.replace(/[^A-Za-z0-9\u00C0-\u00FF]+/g, '_') + '.pdf', ev.currentTarget);
});

// Envío masivo por WhatsApp
document.getElementById('btnMasivoWA')?.addEventListener('click', async () => {
  if (auspiciantes.length === 0) {
    alert('No hay auspiciantes en la lista.');
    return;
  }
  const conTelefono = auspiciantes.filter(a => a.telefono && a.telefono.replace(/[^0-9]/g, '').length >= 8);
  const sinTelefono = auspiciantes.length - conTelefono.length;

  let msg = `Se van a abrir ${conTelefono.length} chats de WhatsApp (uno por cada auspiciante con número).\n\n`;
  if (sinTelefono > 0) msg += `⚠️ ${sinTelefono} auspiciante(s) no tienen número de WhatsApp y se saltarán.\n\n`;
  msg += 'El navegador puede bloquear ventanas emergentes. Si ocurre, permite los pop-ups para este sitio.\n\n¿Continuar?';

  if (!confirm(msg)) return;

  // Abrimos uno por uno con un pequeño retraso para evitar bloqueos
  for (let i = 0; i < conTelefono.length; i++) {
    const a = conTelefono[i];
    const texto = generarCarta(a.nombre);
    const tel = a.telefono.replace(/[^0-9]/g, '');
    const url = `https://wa.me/${tel}?text=${encodeURIComponent(texto)}`;
    window.open(url, '_blank');
    // Pequeña pausa entre aperturas
    if (i < conTelefono.length - 1) {
      await new Promise(r => setTimeout(r, 700));
    }
  }

  if (conTelefono.length === 0) {
    alert('Ningún auspiciante tiene número de WhatsApp registrado. Agrégalos en la lista.');
  } else {
    alert(`✅ Se abrieron ${conTelefono.length} chats de WhatsApp.\nRevisa las pestañas y envía cada mensaje.`);
  }
});

// Solo inicializamos la lista si ya está desbloqueado como administrador
if (esAdmin()) {
  renderLista();
  if (auspiciantes.length > 0) seleccionar(auspiciantes[0].id);
}

/* ============================================================
   COMENTARIOS
   ============================================================ */
const COMENTARIOS_KEY = 'comentarios_v1';
function loadComentarios() {
  try { return JSON.parse(localStorage.getItem(COMENTARIOS_KEY) || '[]'); } catch { return []; }
}
function saveComentarios(list) { localStorage.setItem(COMENTARIOS_KEY, JSON.stringify(list)); }
function renderComentarios() {
  const cont = document.getElementById('listaComentarios');
  if (!cont) return;
  const list = loadComentarios();
  if (!list.length) {
    cont.innerHTML = '<p style="color:var(--gris);font-size:.95rem;background:#fff;border-radius:16px;padding:1.2rem;border:1px solid rgba(45,42,38,.07)">Sé el primero en dejar un mensaje de apoyo 🎄</p>';
    return;
  }
  cont.innerHTML = list.slice().reverse().map(c => `
    <article style="background:#fff;border-radius:16px;padding:1.1rem 1.2rem;margin-bottom:.75rem;border:1px solid rgba(45,42,38,.07);box-shadow:var(--sombra-suave)">
      <div style="display:flex;justify-content:space-between;gap:.5rem;align-items:baseline;margin-bottom:.4rem">
        <b style="font-family:Fraunces,serif;font-size:1.05rem">${esc(c.nombre)}</b>
        <span style="font-size:.75rem;color:var(--gris);font-weight:700">${esc(c.fecha)}</span>
      </div>
      <p style="margin:0;font-size:.95rem;color:var(--tinta);line-height:1.5">${esc(c.mensaje)}</p>
    </article>
  `).join('');
}
document.getElementById('formComentario')?.addEventListener('submit', e => {
  e.preventDefault();
  const nombre = document.getElementById('comNombre')?.value.trim();
  const mensaje = document.getElementById('comMsg')?.value.trim();
  if (!nombre || !mensaje) { alert('Escribe tu nombre y un mensaje.'); return; }
  const list = loadComentarios();
  const ahora = new Date();
  const fecha = ahora.toLocaleDateString('es-EC', { day: 'numeric', month: 'short', year: 'numeric' });
  list.push({ id: crypto.randomUUID(), nombre, mensaje, fecha });
  saveComentarios(list);
  e.target.reset();
  renderComentarios();
  alert('✅ ¡Gracias por tu mensaje!');
});
renderComentarios();

/* ============================================================
   FORMULARIO CONTACTO
   ============================================================ */
const form = document.getElementById('formulario');
const formMsg = document.getElementById('formMsg');
function construirMensajeForm() {
  const nombre = form.nombre.value.trim();
  const email = form.email.value.trim();
  const telefono = form.telefono?.value.trim() || '';
  const ciudad = form.ciudad?.value.trim() || '';
  const motivo = form.motivo.value;
  const mensaje = form.mensaje.value.trim();
  if (!nombre || !email || !mensaje) { alert('Por favor completa tu nombre, correo y mensaje.'); return null; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { alert('Revisa tu correo electrónico: parece incompleto.'); form.email.focus(); return null; }
  const aparecer = leerAparecer();
  if (!aparecer) {
    const g = document.getElementById('grupoAparecer');
    g?.classList.add('ct-error'); g?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    alert('Cuéntanos si deseas que tu nombre/marca aparezca en “Nuestros Aliados del Corazón” o prefieres conservar el anonimato.');
    return null;
  }
  if (!document.getElementById('consentContacto')?.checked) { alert('Para enviar tu mensaje necesitamos tu autorización para usar tus datos (casilla “He leído la Política de Privacidad”).'); return null; }
  const cuerpo = `Nombre: ${nombre}\nCorreo: ${email}\nTeléfono: ${telefono}\nCiudad: ${ciudad}\nMotivo: ${motivo}\nAparecer en Aliados: ${aparecer === 'si' ? 'Sí' : 'No, prefiero anonimato'}\n\n${mensaje}\n`;
  return { nombre, email, telefono, ciudad, motivo, mensaje, aparecer, cuerpo, asunto: `Contacto web — ${motivo || 'Consulta'}` };
}
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = construirMensajeForm();
  if (!data) return;
  procesarContacto(data, 'correo');
});
document.getElementById('btnWAForm')?.addEventListener('click', () => {
  const data = construirMensajeForm();
  if (!data) return;
  const texto = `Hola, soy ${data.nombre} (${data.ciudad || 'Ecuador'}).\n${data.motivo}\n\n${data.mensaje}\n\nMi correo: ${data.email}${data.telefono ? '\nTel: ' + data.telefono : ''}\nAparecer en Aliados: ${data.aparecer === 'si' ? 'Sí, quiero aparecer' : 'Prefiero conservar el anonimato'}`;
  window.open(`https://wa.me/${WA_NUM}?text=${encodeURIComponent(texto)}`, '_blank');   // primero, dentro del clic (evita el bloqueo de ventanas)
  procesarContacto(data, 'whatsapp');
});

/* ---------- Respuesta inmediata de Contáctanos: modal + correo automático ---------- */
const RESPUESTA_CONTACTO = [
  'Saludos, gracias por tu gran interés de apoyar en esta campaña es un verdadero gusto. ',
  '💳 Si deseas colaborar con un aporte económico estas son las cuentas a las cuales puedes transferir:',
  '',
  '- Banco: Banco Pichincha',
  'Tipo de cuenta: Ahorros',
  'Número: 2201925043',
  'Nombre: Henry Rubio',
  '',
  '- Banco: Banco Guayaquil',
  'Tipo de cuenta: Ahorros',
  'Número: 9692962',
  'Nombre: Deysi Rubio',
  '',
  'Nos compartes tus datos como: ',
  'Nombre, correo, WhatsApp, para agregarte en nuestra página o prefieres conservar el anonimato.'
].join('\n');

function leerAparecer() {
  return form?.querySelector('input[name="aparecer"]:checked')?.value || '';
}
form?.querySelectorAll('input[name="aparecer"]').forEach(r => r.addEventListener('change', () => {
  document.getElementById('grupoAparecer')?.classList.remove('ct-error');
}));

let _contactoEnCurso = false;
let _ctFocoPrevio = null;

function _ctEstado(texto, error) {
  const el = document.getElementById('ctModalEstado'); if (!el) return;
  el.textContent = texto || '';
  el.classList.toggle('err', !!error);
}
function abrirModalContacto(estadoInicial) {
  const m = document.getElementById('ctModal'); if (!m) return;
  const msg = document.getElementById('ctModalMsg'); if (msg) msg.textContent = RESPUESTA_CONTACTO;
  _ctEstado(estadoInicial || '');
  _ctFocoPrevio = document.activeElement;
  m.hidden = false;
  document.body.style.overflow = 'hidden';
  document.getElementById('ctModalCerrar')?.focus();
}
function cerrarModalContacto() {
  const m = document.getElementById('ctModal'); if (!m || m.hidden) return;
  m.hidden = true;
  document.body.style.overflow = '';
  try { _ctFocoPrevio?.focus(); } catch (e) {}
}
async function _copiarTexto(txt) {
  try { await navigator.clipboard.writeText(txt); return true; } catch (e) { /* sigue con el método antiguo */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = txt; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy');
    ta.remove(); return ok;
  } catch (e) { return false; }
}
function _ctFeedback(btn, ok, textoOk) {
  if (!btn) return;
  const original = btn.dataset.txtOriginal || (btn.dataset.txtOriginal = btn.textContent);
  btn.textContent = ok ? textoOk : '⚠️ No se pudo copiar';
  clearTimeout(btn._ctT);
  btn._ctT = setTimeout(() => { btn.textContent = original; }, 2200);
}
document.getElementById('ctModal')?.addEventListener('click', async (e) => {
  if (e.target.id === 'ctModal' || e.target.closest('#ctModalX, #ctModalCerrar')) { cerrarModalContacto(); return; }
  const cta = e.target.closest('[data-copiar-cuenta]');
  if (cta) { _ctFeedback(cta, await _copiarTexto(cta.dataset.copiarCuenta), '✅ Copiada: ' + cta.dataset.copiarCuenta); return; }
  const todo = e.target.closest('#ctModalCopiarTodo');
  if (todo) _ctFeedback(todo, await _copiarTexto(RESPUESTA_CONTACTO), '✅ Mensaje copiado');
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarModalContacto(); });

/** Envía el contacto al Apps Script (guarda, avisa al equipo y responde por correo al visitante). Devuelve el JSON o null. */
async function enviarContactoNube(data, canal) {
  if (!nubeUrl()) return null;
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 25000);
  try {
    const j = await _nubeFetchPost({
      accion: 'contacto', canal, nombre: data.nombre, email: data.email, telefono: data.telefono,
      ciudad: data.ciudad, motivo: data.motivo, mensaje: data.mensaje, aparecer: data.aparecer
    }, ctl.signal);
    return (j && j.ok) ? j : null;
  } catch (err) { console.warn('Contacto/nube:', err); return null; }
  finally { clearTimeout(t); }
}

/** Muestra YA el modal de confirmación y, en segundo plano, dispara el correo automático. */
function procesarContacto(data, canal) {
  const hayCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email || '');
  abrirModalContacto(hayCorreo ? '⏳ Enviando esta información a ' + data.email + '…' : '');
  if (_contactoEnCurso) return;
  _contactoEnCurso = true;
  enviarContactoNube(data, canal).then(j => {
    const r = String((j && j.respuesta) || '');
    if (j && r === 'Enviada') {
      _ctEstado('✅ Te enviamos este mensaje a ' + data.email + ' (si no lo ves, revisa spam). También avisamos al equipo.');
    } else if (j && r.indexOf('Omitida') === 0) {
      _ctEstado('✅ Recibimos tu mensaje. Ya te hablábamos por correo hace poco: revisa tu bandeja (o spam).');
    } else if (j) {
      _ctEstado('✅ Recibimos tu mensaje, pero no pudimos enviar el correo automático. Aquí tienes la información; te escribiremos pronto.', true);
    } else if (canal === 'correo') {
      // Sin conexión con el servidor: se abre el correo del visitante como respaldo para no perder el mensaje.
      _ctEstado('No pudimos enviar el correo automático. Abrimos tu app de correo para que nos escribas; aquí tienes la información.', true);
      window.location.href = `mailto:${CORREO_ORG}?subject=${encodeURIComponent(data.asunto)}&body=${encodeURIComponent(data.cuerpo)}`;
    } else {
      _ctEstado('Tu mensaje se envió por WhatsApp. No pudimos enviarte el correo automático, pero aquí tienes la información.', true);
    }
    if (j) { formMsg?.classList.add('ok'); setTimeout(() => formMsg?.classList.remove('ok'), 7000); }
  }).finally(() => { _contactoEnCurso = false; });
}

/* ============================================================
   NIEVE NAVIDEÑA (hero + página completa)
   ============================================================ */
(function nieveNavidad() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function crearSistema(canvas, opciones) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, copos = [];
    const {
      cantidad = 55,
      radioMin = 1.2,
      radioMax = 3.8,
      velMin = 0.25,
      velMax = 0.85,
      doradoProb = 0.4,
      opacidadBase = 0.35
    } = opciones || {};

    const crear = (inicial = false) => {
      const r = Math.random() * (radioMax - radioMin) + radioMin;
      return {
        x: Math.random() * W,
        y: inicial ? Math.random() * H : -16,
        r,
        vy: Math.random() * (velMax - velMin) + velMin,
        vx: Math.random() * 0.5 - 0.25,
        a: Math.random() * 0.45 + opacidadBase,
        dorado: Math.random() < doradoProb,
        fase: Math.random() * Math.PI * 2
      };
    };

    const ajustar = () => {
      const rect = canvas.parentElement === document.body || canvas.id === 'nieve-global'
        ? { width: window.innerWidth, height: window.innerHeight }
        : canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, Math.floor(rect.width));
      H = Math.max(1, Math.floor(rect.height));
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      copos = Array.from({ length: cantidad }, () => crear(true));
    };

    const dibujar = () => {
      ctx.clearRect(0, 0, W, H);
      for (const c of copos) {
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fillStyle = c.dorado
          ? `rgba(255, 183, 3, ${c.a})`
          : `rgba(255, 255, 255, ${c.a})`;
        ctx.fill();
        // brillo suave en copos más grandes
        if (c.r > 2.6) {
          ctx.beginPath();
          ctx.arc(c.x - c.r * 0.25, c.y - c.r * 0.25, c.r * 0.35, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,255,255,${c.a * 0.45})`;
          ctx.fill();
        }
        c.fase += 0.02;
        c.y += c.vy;
        c.x += c.vx + Math.sin(c.y * 0.012 + c.fase) * 0.35;
        if (c.y > H + 16) Object.assign(c, crear(false));
        if (c.x < -20) c.x = W + 10;
        if (c.x > W + 20) c.x = -10;
      }
      requestAnimationFrame(dibujar);
    };

    ajustar();
    dibujar();
    let t;
    window.addEventListener('resize', () => {
      clearTimeout(t);
      t = setTimeout(ajustar, 180);
    });
    return true;
  }

  // Nieve intensa en el hero
  const hero = document.querySelector('.hero');
  const canvasHero = document.getElementById('nieve');
  if (hero && canvasHero) {
    crearSistema(canvasHero, {
      cantidad: 70,
      radioMin: 1.3,
      radioMax: 4.2,
      velMin: 0.28,
      velMax: 0.95,
      doradoProb: 0.42,
      opacidadBase: 0.32
    });
  }

  // Nieve suave en toda la página
  const canvasGlobal = document.getElementById('nieve-global');
  if (canvasGlobal) {
    crearSistema(canvasGlobal, {
      cantidad: 48,
      radioMin: 1,
      radioMax: 3.2,
      velMin: 0.18,
      velMax: 0.55,
      doradoProb: 0.28,
      opacidadBase: 0.22
    });
  }
})();

/* ============================================================
   KPI ANÓNIMOS + PESTAÑA «ESTADÍSTICAS»
   Sin cookies, sin localStorage, sin IP ni datos personales: el ID de visita es un texto
   aleatorio que vive solo en memoria y desaparece al cerrar la pestaña.
   No mide a quien envía «No rastrear» ni al administrador con sesión abierta.
   ============================================================ */
const KPI = (() => {
  const SECS = [['hero', 'inicio'], ['nosotros', 'nosotros'], ['trayectoria', 'trayectoria'], ['transparencia', 'transparencia'], ['galeria', 'galeria'], ['videos', 'videos'], ['aliados', 'aliados']];
  const ETIQ_CLICS = {
    auspiciar: 'Auspiciar', colaborar: 'Colaborar', contacto: 'Contacto', transparencia: 'Ver transparencia',
    whatsapp: 'WhatsApp', correo: 'Correo', informe2025: 'Informe 2025 (PDF)', propuesta: 'Propuesta para empresas (PDF)',
    wa_form: 'Formulario → WhatsApp', wa_derechos: 'Derechos → WhatsApp'
  };
  const MAX_ENVIOS = 40;
  const st = { id: '', total: 0, sec: SECS.map(() => 0), scroll: 0, clics: {}, sucio: false, marca: 0, envios: 0, ref: 'directo', iniciado: false };

  /* ---------- Medición ---------- */
  function aleatorio(n) {
    const a = new Uint8Array(n); crypto.getRandomValues(a);
    return Array.from(a, b => (b % 36).toString(36)).join('');
  }
  function permitido() {
    if (!nubeUrl()) return false;
    const dnt = navigator.doNotTrack || window.doNotTrack;
    if (dnt === '1' || dnt === 'yes') return false;
    if (estaDesbloqueado()) return false;
    return true;
  }
  function leerRef() {
    const tomar = (q) => { try { return new URLSearchParams(q).get('ref') || ''; } catch (e) { return ''; } };
    let r = tomar(location.search);
    if (!r && document.referrer && document.referrer.indexOf('?') >= 0) r = tomar(document.referrer.slice(document.referrer.indexOf('?')));
    r = String(r).replace(/[^A-Za-z0-9_.:-]/g, '_').slice(0, 40);
    return r || 'directo';
  }
  function dispositivo() {
    const ua = /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(navigator.userAgent || '');
    const tactil = !!(window.matchMedia && matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 820);
    return (ua || tactil) ? 'movil' : 'escritorio';
  }
  function medirScroll() {
    const de = document.documentElement;
    const alto = Math.max(de.scrollHeight, document.body ? document.body.scrollHeight : 0);
    const pos = (window.scrollY || de.scrollTop || 0) + window.innerHeight;
    const pct = alto > 0 ? pos * 100 / alto : 0;
    const b = pct >= 98 ? 100 : pct >= 75 ? 75 : pct >= 50 ? 50 : pct >= 25 ? 25 : 0;
    if (b > st.scroll) { st.scroll = b; st.sucio = true; }
  }
  function tick() {
    const ahora = Date.now(), dt = Math.min(2000, ahora - st.marca) / 1000;
    st.marca = ahora;
    if (document.visibilityState !== 'visible') return;
    st.total += dt;
    const y = window.innerHeight * 0.4;
    for (let i = 0; i < SECS.length; i++) {
      const el = document.getElementById(SECS[i][1]); if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) { st.sec[i] += dt; break; }
    }
    st.sucio = true;
    medirScroll();
  }
  function claveClic(el) {
    const id = el.id || '', href = el.getAttribute('href') || '';
    if (id === 'btnDescargarInforme2025') return 'informe2025';
    if (id === 'btnPropuesta') return 'propuesta';
    if (id === 'btnWAForm') return 'wa_form';
    if (id === 'btnWADerechos') return 'wa_derechos';
    if (/^https?:\/\/wa\.me\//i.test(href)) return 'whatsapp';
    if (/^mailto:/i.test(href)) return 'correo';
    const esBoton = el.classList.contains('btn') || el.classList.contains('cta-aliado') || !!el.closest('.cinta, .hero-acciones');
    if (esBoton) {
      if (href === '#auspicia') return 'auspiciar';
      if (href === '#colaborar') return 'colaborar';
      if (href === '#contacto') return 'contacto';
      if (href === '#transparencia') return 'transparencia';
    }
    return '';
  }
  function enviar() {
    if (!st.sucio || st.total < 1 || st.envios >= MAX_ENVIOS || !permitido()) return;
    st.sucio = false; st.envios++;
    const url = nubeUrl();
    const cuerpo = JSON.stringify({ accion: 'kpi', id: st.id, d: dispositivo(), ref: st.ref, t: Math.round(st.total), s: st.scroll, sec: st.sec.map(Math.round), c: st.clics });
    try {
      if (typeof fetch === 'function') {
        fetch(url, { method: 'POST', mode: 'no-cors', redirect: 'follow', keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: cuerpo }).catch(() => {});
        return;
      }
    } catch (e) {}
    try { if (navigator.sendBeacon) navigator.sendBeacon(url, new Blob([cuerpo], { type: 'text/plain;charset=UTF-8' })); } catch (e) {}
  }
  function iniciar() {
    if (st.iniciado) return; st.iniciado = true;
    document.getElementById('kpiRefrescar')?.addEventListener('click', cargarEstadisticas);
    st.id = aleatorio(16); st.ref = leerRef(); st.marca = Date.now();
    document.addEventListener('click', (e) => {
      const el = e.target && e.target.closest ? e.target.closest('a,button') : null;
      if (!el) return;
      const k = claveClic(el); if (!k) return;
      st.clics[k] = Math.min(99, (st.clics[k] || 0) + 1); st.sucio = true;
    }, true);
    window.addEventListener('scroll', medirScroll, { passive: true });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') enviar(); else st.marca = Date.now(); });
    window.addEventListener('pagehide', enviar);
    setInterval(tick, 1000);
    setTimeout(enviar, 20000); setTimeout(enviar, 120000);
  }

  /* ---------- Pestaña «Estadísticas» ---------- */
  const fmtTiempo = (s) => s >= 60 ? Math.floor(s / 60) + ' min ' + (s % 60) + ' s' : s + ' s';
  const num = (v) => { const n = Number(v); return isFinite(n) ? n : 0; };
  const fila = (nombre, pct, texto, color) =>
    '<div class="kpi-fila"><b>' + esc(nombre) + '</b><div class="kpi-pista ' + (color || '') + '"><i style="width:' + Math.max(0, Math.min(100, num(pct))) + '%"></i></div><span>' + esc(texto) + '</span></div>';

  function renderizar(d) {
    const cont = document.getElementById('kpiContenido'); if (!cont) return;
    const hoja = document.getElementById('kpiHoja');
    if (hoja) { if (d.hoja && /^https:\/\/docs\.google\.com\//.test(d.hoja)) { hoja.href = d.hoja; hoja.style.display = ''; } else hoja.style.display = 'none'; }
    const n = num(d.visitas);
    if (!n) {
      cont.innerHTML = '<div class="kpi-vacio"><b>Aún no hay visitas registradas.</b><br>Las métricas aparecen cuando alguien abre la página. Tus propias visitas como administrador no se cuentan.</div>';
      return;
    }
    const sc = d.scroll || {}, tot = n;
    const alcanza = (m) => Math.round((['25', '50', '75', '100'].filter(k => num(k) >= m).reduce((a, k) => a + num(sc[k]), 0)) * 100 / tot);
    const secs = d.secciones || [], maxSec = Math.max(1, ...secs.map(x => num(x.promedioSeg)));
    const clics = d.clics || {}, listaClics = Object.keys(ETIQ_CLICS).filter(k => num(clics[k]) > 0).sort((a, b) => num(clics[b]) - num(clics[a]));
    const maxClic = Math.max(1, ...listaClics.map(k => num(clics[k])));
    const refs = d.refs || [], maxRef = Math.max(1, ...refs.map(r => num(r.visitas)));
    const dias = d.dias || [], maxDia = Math.max(1, ...dias.map(x => num(x.visitas)));

    cont.innerHTML =
      '<div class="kpi-grid">' +
        '<div class="kpi-tile"><div class="num">' + n + '</div><span class="lbl">Visitas registradas</span></div>' +
        '<div class="kpi-tile"><div class="num">' + esc(fmtTiempo(num(d.tiempoProm))) + '</div><span class="lbl">Tiempo promedio en la página</span></div>' +
        '<div class="kpi-tile"><div class="num">' + num(d.pctMas60s) + '%</div><span class="lbl">Se quedan más de 1 minuto</span></div>' +
        '<div class="kpi-tile"><div class="num">' + num(d.pctScroll75) + '%</div><span class="lbl">Llegan al 75% de la página</span></div>' +
      '</div>' +
      '<div class="kpi-cards">' +
        '<article class="informe-card"><h3>Dispositivo</h3><p>Desde dónde nos visitan.</p>' +
          fila('Móvil', d.pctMovil, num(d.pctMovil) + '%', '') + fila('Escritorio', d.pctEscritorio, num(d.pctEscritorio) + '%', 'dorado') +
          '<p class="kpi-nota">Salen en menos de 10 s: <b>' + num(d.pctRebote) + '%</b></p></article>' +
        '<article class="informe-card"><h3>Hasta dónde bajan</h3><p>Visitas que llegaron al menos hasta…</p>' +
          [25, 50, 75, 100].map(m => fila(m + '% de la página', alcanza(m), alcanza(m) + '%', m >= 75 ? 'rojo' : '')).join('') + '</article>' +
        '<article class="informe-card"><h3>Tiempo por sección</h3><p>Segundos promedio y % de visitas que se detienen al menos 3 s.</p>' +
          secs.map(x => fila(x.nombre, num(x.promedioSeg) * 100 / maxSec, num(x.promedioSeg) + ' s · ' + num(x.alcancePct) + '%', '')).join('') + '</article>' +
        '<article class="informe-card"><h3>Clics en botones clave</h3><p>Veces que se pulsó cada uno.</p>' +
          (listaClics.length ? listaClics.map(k => fila(ETIQ_CLICS[k], num(clics[k]) * 100 / maxClic, String(num(clics[k])), 'dorado')).join('') : '<p class="kpi-nota">Todavía no hay clics registrados.</p>') + '</article>' +
        '<article class="informe-card"><h3>Origen del enlace (?ref=)</h3><p>Usa por ejemplo <code>?ref=whatsapp</code> o <code>?ref=carta-empresa</code>.</p>' +
          refs.map(r => fila(r.ref, num(r.visitas) * 100 / maxRef, String(num(r.visitas)), '')).join('') + '</article>' +
        '<article class="informe-card"><h3>Visitas por día</h3><p>Últimos 14 días.</p><div class="kpi-dias">' +
          dias.map(x => '<div title="' + esc(x.dia) + ': ' + num(x.visitas) + '"><span>' + num(x.visitas) + '</span><i style="height:' + Math.round(num(x.visitas) * 100 / maxDia) + '%"></i></div>').join('') +
        '</div></article>' +
      '</div>';
  }

  async function cargarEstadisticas() {
    const est = document.getElementById('kpiEstado'); if (!est) return;
    if (!nubeUrl()) { est.textContent = '⚪ Conecta primero la nube (URL del Apps Script).'; return; }
    est.textContent = '⏳ Cargando…';
    try {
      const d = await _nubePost({ accion: 'estadisticas' });
      renderizar(d);
      est.textContent = '🟢 Actualizado ' + new Date().toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' }) + ' · ' + num(d.visitas) + ' visitas';
    } catch (e) {
      est.textContent = '❌ No se pudieron cargar: ' + ((e && e.message) || e);
    }
  }
  return { iniciar, cargarEstadisticas };
})();

/* ---- Inicialización de la nube (antes segundo bloque <script>) ---- */
  /* Nube: tarjeta del panel, imagen de regalo de respaldo y carga de lo publicado */
  try { nubeInitPanel(); } catch (e) { console.warn(e); }
  try { nubeArreglarImagenesRotas(); } catch (e) { console.warn(e); }
  nubeCargar();
  try { KPI.iniciar(); } catch (e) { console.warn(e); }
  /* Páginas legales internas (#legal-*) */
  (function legalPages() {
    const ids = ['legal-privacidad','legal-ninos','legal-derechos','legal-condiciones','legal-aviso'];
    const open = (id) => {
      ids.forEach(i => document.getElementById(i)?.classList.remove('open'));
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.add('open');
      document.body.style.overflow = 'hidden';
      el.scrollTop = 0;
    };
    const close = () => {
      ids.forEach(i => document.getElementById(i)?.classList.remove('open'));
      document.body.style.overflow = '';
      if (location.hash.indexOf('#legal-') === 0) {
        history.replaceState(null, '', location.pathname + location.search);
      }
    };
    const sync = () => {
      const h = (location.hash || '').slice(1);
      if (ids.includes(h)) open(h); else close();
    };
    window.addEventListener('hashchange', sync);
    document.addEventListener('click', (e) => {
      const closeBtn = e.target.closest('[data-legal-close]');
      if (closeBtn) { e.preventDefault(); close(); return; }
      const a = e.target.closest('a[href^="#legal-"]');
      if (a) {
        const id = a.getAttribute('href').slice(1);
        if (ids.includes(id)) {
          e.preventDefault();
          history.pushState(null, '', '#' + id);
          open(id);
        }
      }
    });
    sync();
    // Formulario derechos
    const CORREO = (typeof CORREO_ORG !== 'undefined') ? CORREO_ORG : 'rescatandosonrisas11@gmail.com';
    const WA = (typeof WA_NUM !== 'undefined') ? WA_NUM : '593990556585';
    const armar = () => {
      const g = id => (document.getElementById(id)?.value || '').trim();
      const nombre = g('derNombre'), contacto = g('derContacto');
      if (!nombre || !contacto) { alert('Completa tu nombre y un correo o WhatsApp.'); return null; }
      const cuerpo = 'Solicitud de ejercicio de derechos (LOPDP)\n\nNombre: ' + nombre + '\nContacto: ' + contacto + '\nEscribo como: ' + g('derCalidad') + '\nSolicitud: ' + g('derTipo') + '\n\nDetalle:\n' + (g('derDetalle') || '—') + '\n';
      return { asunto: 'Datos personales — ' + g('derTipo'), cuerpo };
    };
    document.getElementById('formDerechos')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = armar();
      if (d) window.location.href = 'mailto:' + CORREO + '?subject=' + encodeURIComponent(d.asunto) + '&body=' + encodeURIComponent(d.cuerpo);
    });
    document.getElementById('btnWADerechos')?.addEventListener('click', () => {
      const d = armar();
      if (d) window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(d.asunto + '\n\n' + d.cuerpo), '_blank');
    });
  })();



/* ============================================================
   CHATBOT NAVIDEÑO · «¿Hablamos?»
   · Respuestas INMEDIATAS: base de conocimiento local (sin IA externa y sin esperar al servidor).
   · Solo si la persona deja sus datos (y acepta la política de privacidad) se envían EN SEGUNDO PLANO
     a Publicador-Nube.gs con la acción pública "contacto" (canal "chatbot"): se guarda en
     Contactos_Web, se avisa al equipo y se le responde por correo con las cuentas.
     Reutiliza enviarContactoNube(), _copiarTexto(), RESPUESTA_CONTACTO, WA_NUM y CORREO_ORG.
   · Sin cookies ni localStorage: la conversación vive solo en memoria.
   Marcado: index.html (#hpvChatFab, #hpvChat…) · Estilos: styles.css (.hpv-*)
   ============================================================ */
(function chatbotNavideno() {
  'use strict';
  const fab = document.getElementById('hpvChatFab');
  const panel = document.getElementById('hpvChat');
  const cuerpo = document.getElementById('hpvChatBody');
  const faq = document.getElementById('hpvChatFaq');
  const formChat = document.getElementById('hpvChatForm');
  const input = document.getElementById('hpvChatInput');
  const btnX = document.getElementById('hpvChatX');
  if (!fab || !panel || !cuerpo || !faq || !formChat || !input) return;

  const WA = (typeof WA_NUM !== 'undefined') ? String(WA_NUM) : '593990556585';
  const CORREO = (typeof CORREO_ORG !== 'undefined') ? CORREO_ORG : 'rescatandosonrisas11@gmail.com';
  const WA_VISIBLE = /^593\d{9}$/.test(WA) ? WA.replace(/^(593)(\d{2})(\d{3})(\d{4})$/, '+$1 $2 $3 $4') : '+' + WA;
  const REDUCIR = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const TXT_WA_BASE = 'Hola, quiero ayudar en la campaña navideña «Rescatando una Sonrisa» de Hermandad para la Vida. ¿Me pueden orientar?';

  /* Cuentas para aportar (mismas del modal de Contáctanos y del correo automático) */
  const CUENTAS = [
    { banco: 'Banco Pichincha', corto: 'Pichincha', tipo: 'Ahorros', numero: '2201925043', titular: 'Henry Rubio' },
    { banco: 'Banco Guayaquil', corto: 'Guayaquil', tipo: 'Ahorros', numero: '9692962', titular: 'Deysi Rubio' }
  ];

  /* ---------- Acciones (botones dentro de las burbujas) ---------- */
  const A = (act, label, arg, cls) => ({ act, label, arg: arg || '', cls: cls || '' });
  const L = (label, href, cls) => ({ href, label, cls: cls || '' });
  const W = (label, texto) => ({ act: 'wa', label, texto: texto || TXT_WA_BASE, cls: 'hpv-act-wa' });

  /* ---------- Base de conocimiento (todo sale de lo que ya dice el sitio) ----------
     kw: raíces SIN tildes ni ñ (se comparan contra el texto normalizado, al inicio de palabra).
     El orden importa: en un empate gana el primero. */
  const INTENTS = {
    ayuda: {
      q: '¿Cómo puedo ayudar?', chip: '¿Cómo ayudar?',
      kw: ['como ayud', 'ayud', 'colabor', 'apoy', 'sumar', 'particip', 'donar', 'donac', 'contribu'],
      p: ['¡Gracias por querer sumarte! 💛 Hay cuatro formas de ayudar:',
        '💳 **Aporte económico** — por transferencia a nuestras cuentas.',
        '🧸 **Juguetes nuevos o fundas de caramelos** — nosotros los llevamos hasta el último rincón.',
        '🤲 **Tu tiempo** — como voluntario el día de la entrega.',
        '🏢 **Auspicio** — para empresas y personas que quieran sumar su nombre a la campaña.'],
      acts: [A('q', '💳 Cuentas para aportar', 'cuentas', 'hpv-act-oro'), A('q', '🧸 Juguetes', 'juguetes'), A('q', '🤲 Voluntariado', 'voluntario'), A('q', '🏢 Auspiciar', 'auspicio')]
    },
    cuentas: {
      q: '¿A qué cuentas puedo aportar?', chip: '💳 Aportar con dinero',
      kw: ['cuenta', 'transfer', 'deposit', 'donar dinero', 'dinero', 'aport', 'econom', 'banco', 'pichincha', 'guayaquil', 'pagar', 'dolar', 'efectivo'],
      p: ['💳 Si deseas colaborar con un aporte económico, estas son las cuentas a las que puedes transferir:'],
      cuentas: true,
      p2: ['Cuando aportes, cuéntanos tus datos (nombre, correo y WhatsApp) para agregarte en nuestra página, o dinos si prefieres conservar el **anonimato**.'],
      acts: [A('lead', '✍️ Dejar mis datos', '', 'hpv-act-oro'), A('copiar-todo', '📋 Copiar mensaje completo', '', 'hpv-act-lite'), A('q', '¿A dónde va mi aporte?', 'transparencia', 'hpv-act-lite')]
    },
    auspicio: {
      q: '¿Cómo puede auspiciar mi empresa?', chip: '🎁 Auspiciar',
      kw: ['auspic', 'empresa', 'marca', 'logo', 'patrocin', 'paquete', 'negocio', 'propuesta', 'sponsor', 'corporativ'],
      p: ['Auspiciar es **sumar tu nombre a una tradición de más de 10 años** 🎄. No hay tarifas fijas: conversamos según lo que puedas aportar.',
        'Al sumarte recibes: certificado digital de gratitud, mención en la web y redes, y el informe de campaña al finalizar (en enero).'],
      acts: [L('Ver paquetes de auspicio', '#auspicia', 'hpv-act-oro'), A('lead', '✍️ Que me contacten'), W('💬 Hablar por WhatsApp', 'Hola, quiero auspiciar la Navidad 2026 de Hermandad para la Vida. ¿Me pueden contar las opciones?')]
    },
    certificado: {
      q: '¿Qué recibe un auspiciante?', chip: '',
      kw: ['certificad', 'diploma', 'reconocimiento', 'constancia', 'agradecimiento'],
      p: ['Cada auspiciante recibe un **certificado digital de gratitud** y un mensaje de agradecimiento 🏅.',
        'Además: mención en la web y redes, y al cierre de la campaña (enero 2027) un informe con el destino de los aportes.'],
      acts: [L('Ver paquetes de auspicio', '#auspicia', 'hpv-act-oro'), A('lead', '✍️ Que me contacten')]
    },
    juguetes: {
      q: 'Quiero donar juguetes o caramelos', chip: '🧸 Donar juguetes',
      kw: ['juguete', 'caramelo', 'funda', 'golosina', 'regalo', 'ropa', 'donar cosa', 'en especie'],
      p: ['¡Qué lindo gesto! 🧸 Puedes donar **juguetes nuevos** o **fundas de caramelos**. Nosotros nos encargamos de llevarlos hasta el último rincón.',
        'Para coordinar la entrega escríbenos por WhatsApp o déjanos tus datos y te contactamos.'],
      acts: [W('💬 Coordinar por WhatsApp', 'Hola, quiero donar juguetes / fundas de caramelos para la campaña navideña de Hermandad para la Vida. ¿Cómo coordinamos la entrega?'), A('lead', '✍️ Que me contacten')]
    },
    voluntario: {
      q: 'Quiero ser voluntario', chip: '🤝 Ser voluntario',
      kw: ['voluntari', 'mi tiempo', 'tiempo', 'manos', 'acompan', 'unirme', 'unirse'],
      p: ['¡Siempre necesitamos más brazos y corazones dispuestos! 🤲 Si quieres venir con nosotros el día de la entrega, cuéntanos y te explicamos cómo sumarte.',
        'Somos un grupo 100% voluntario y nos organizamos por WhatsApp.'],
      acts: [W('💬 Quiero ser voluntario', 'Hola, quiero ser voluntario/a en la campaña navideña de Hermandad para la Vida. ¿Cómo me sumo?'), A('lead', '✍️ Que me contacten')]
    },
    transparencia: {
      q: '¿A dónde va mi aporte?', chip: '🔎 ¿A dónde va mi aporte?',
      kw: ['transparen', 'a donde va', 'destino', 'cuentas claras', 'informe', 'rendicion', 'rendir', 'cuanto se usa', 'porcentaje', 'gasto', 'en que se usa', 'en que se gasta', 'uso del dinero', 'distribucion'],
      p: ['Cada aporte se destina a que la mañana de Navidad sea inolvidable para los niños. Distribución orientativa:',
        '🎁 **40%** juguetes y sorpresas · 🍬 **20%** caramelos y golosinas · 🚌 **20%** transporte y logística · 🎨 **15%** materiales (pinturas, juegos, música) · 📸 **5%** registro y comunicación.',
        'Documentamos cada visita y rendimos cuentas: puedes descargar el informe de la Navidad 2025 en la sección Transparencia.'],
      acts: [L('Ver transparencia', '#transparencia', 'hpv-act-oro'), A('q', '💳 Cuentas para aportar', 'cuentas')]
    },
    quienes: {
      q: '¿Quiénes son ustedes?', chip: '',
      kw: ['quienes son', 'quienes somos', 'quien es', 'fundacion', 'ong', 'confiable', 'confiar', 'confianza', 'estafa', 'seguro', 'legal', 'ruc', 'afilia', 'sin fines', 'historia', 'trayectoria', 'desde cuando'],
      p: ['Somos **Hermandad para la Vida**, una iniciativa ciudadana solidaria e independiente con sede en Quito. Empezamos como familia hace más de 10 años y hoy somos un grupo 100% voluntario, sin fines de lucro.',
        'No somos una fundación grande ni tenemos oficinas, y no tenemos relación ni afiliación con organizaciones que usen nombres parecidos. Hemos llegado a más de 1.200 niños y niñas en más de 40 parroquias.'],
      acts: [L('Conocer nuestra historia', '#nosotros', 'hpv-act-oro'), L('Ver transparencia', '#transparencia')]
    },
    cuando: {
      q: '¿Cuándo y dónde es la entrega?', chip: '📅 ¿Cuándo es?',
      kw: ['cuando', 'fecha', 'donde', 'lugar', 'parroqui', 'hora', 'entreg', 'diciembre', 'sector', 'ubicacion'],
      p: ['Llevamos la Navidad **cada diciembre** a las parroquias más alejadas de Quito y su provincia 🎄',
        () => { const d = String((document.getElementById('diasNav') || {}).textContent || '').trim(); return /^\d+$/.test(d) ? 'Faltan **' + d + '** días para Navidad.' : ''; },
        () => { const p = String((document.getElementById('metaParroMeta') || {}).textContent || '').trim(), n = String((document.getElementById('metaNinosMeta') || {}).textContent || '').trim(); return (p && n) ? 'Nuestra meta 2026: **' + p + ' parroquias** y **' + n + ' niños**.' : ''; },
        'Las fechas y parroquias exactas se confirman con el equipo y se coordinan por WhatsApp. Escríbenos y te contamos cómo sumarte.'],
      acts: [W('💬 Preguntar por WhatsApp', 'Hola, quisiera saber la fecha y el lugar de la entrega navideña de Hermandad para la Vida.'), A('lead', '✍️ Que me contacten'), L('Ver trayectoria', '#trayectoria', 'hpv-act-lite')]
    },
    quehacemos: {
      q: '¿Qué hacen el día de la entrega?', chip: '',
      kw: ['que hacen', 'que hacemos', 'actividad', 'en que consiste', 'como es el evento', 'programa', 'caritas', 'deportiv', 'musica', 'concurso'],
      p: ['Armamos una **mañana completa de Navidad** 🎄:',
        '🎁 un juguete para cada niño · 🍬 fundas de caramelos · ⚽ mañana deportiva · 🎨 caritas pintadas · 🎶 música y villancicos · 🏆 concursos y premios.'],
      acts: [L('Ver qué hacemos', '#hacemos', 'hpv-act-oro'), L('Ver galería', '#galeria')]
    },
    aliados: {
      q: '¿Puedo aparecer como aliado o prefiero anonimato?', chip: '',
      kw: ['aliado', 'aparecer', 'anonim', 'mencion', 'mi nombre en', 'publicar mi nombre'],
      p: ['En «Nuestros aliados del corazón» mostramos a quienes nos apoyan. Si quieres aparecer, indícalo al dejar tus datos; si prefieres, tu aporte puede ser **anónimo**.',
        'Solo se publican el nombre y una breve descripción: nunca tu correo ni tu teléfono.'],
      acts: [A('lead', '✍️ Dejar mis datos', '', 'hpv-act-oro'), L('Ver aliados', '#aliados')]
    },
    privacidad: {
      q: '¿Cómo protegen mis datos?', chip: '',
      kw: ['privacidad', 'datos personales', 'proteccion de datos', 'foto', 'imagen', 'borrar', 'eliminar', 'derechos', 'lopdp', 'consentimiento', 'difumin', 'rostro'],
      p: ['🔒 Los datos que dejes aquí los usamos **solo para responderte**.',
        'Las fotos de niños se publican con el rostro protegido mientras no tengamos la autorización de su representante legal, como exige la ley. Puedes pedir acceso, corrección o eliminación de tus datos cuando quieras.'],
      acts: [L('Política de privacidad', '#legal-privacidad', 'hpv-act-oro'), L('Ejercer mis derechos', '#legal-derechos')]
    },
    contacto: {
      q: 'Quiero hablar con el equipo', chip: '💬 Hablar con el equipo',
      kw: ['contacto', 'whatsapp', 'telefono', 'celular', 'correo', 'email', 'mail', 'escribir', 'llamar', 'hablar con', 'comunicar', 'persona real', 'humano', 'equipo'],
      p: ['Con gusto te atiende el equipo 💬',
        '📱 WhatsApp: **' + WA_VISIBLE + '**',
        '✉️ Correo: **' + CORREO + '**'],
      acts: [W('💬 Escribir por WhatsApp'), A('mail', '✉️ Enviar correo', '', 'hpv-act-lite'), A('lead', '✍️ Que me contacten')]
    },
    lead: {
      q: 'Quiero que me contacten', chip: '', lead: true,
      kw: ['dejar mis datos', 'dejar datos', 'dejo mis datos', 'que me contacten', 'contactenme', 'llamenme', 'que me escriban', 'registrar mis datos', 'inscrib', 'anotarme', 'anotarse']
    },
    saludo: {
      q: 'Hola', chip: '',
      kw: ['hola', 'buenas', 'buenos dias', 'buen dia', 'saludos', 'hey', 'que tal'],
      p: ['¡Hola! 🎄 Qué alegría tenerte por aquí. Somos el equipo de Hermandad para la Vida.', '¿De qué manera te gustaría sumarte esta Navidad?'],
      acts: [A('q', '💳 Aportar con dinero', 'cuentas', 'hpv-act-oro'), A('q', '🤝 Ser voluntario', 'voluntario'), A('q', '🎁 Auspiciar', 'auspicio'), A('q', '🧸 Donar juguetes', 'juguetes')]
    },
    gracias: {
      q: 'Gracias', chip: '',
      kw: ['gracias', 'muy amable', 'genial', 'excelente', 'perfecto'],
      p: ['¡A ti! 💛 Gracias por pensar en los niños de las parroquias más olvidadas. Si necesitas algo más, aquí estamos para ti.'],
      acts: [A('q', '¿Cómo ayudar?', 'ayuda', 'hpv-act-lite'), W('💬 Hablar con el equipo')]
    },
    fallback: {
      q: '', chip: '', kw: [],
      p: ['Gracias por escribirnos 💛 Queremos responderte bien y no logramos entender del todo tu mensaje. Con gusto te contamos cómo aportar, donar juguetes, ser voluntario, auspiciar o a dónde va tu ayuda.',
        'Elige una opción o escríbenos directamente por WhatsApp:'],
      acts: [A('q', '¿Cómo ayudar?', 'ayuda', 'hpv-act-oro'), A('q', '💳 Cuentas', 'cuentas'), W('💬 Escribir por WhatsApp'), A('lead', '✍️ Que me contacten')]
    }
  };
  /* Opciones rápidas, en este orden exacto ("Donar juguetes" siempre al final) */
  const CHIPS = ['cuentas', 'voluntario', 'auspicio', 'juguetes'];

  /* ---------- Utilidades de DOM (todo con textContent: nada del usuario entra como HTML) ---------- */
  function el(tag, cls, texto) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto != null && texto !== '') n.textContent = texto;
    return n;
  }
  /** Convierte **negrita** en <b> sin usar innerHTML. */
  function rico(txt) {
    const f = document.createDocumentFragment();
    String(txt).split('**').forEach((t, i) => {
      if (!t) return;
      if (i % 2) { const b = document.createElement('b'); b.textContent = t; f.appendChild(b); }
      else f.appendChild(document.createTextNode(t));
    });
    return f;
  }
  function bajar() { requestAnimationFrame(() => { cuerpo.scrollTop = cuerpo.scrollHeight; }); }
  function limitar() { while (cuerpo.children.length > 80) cuerpo.removeChild(cuerpo.firstChild); }
  function agregarParrafo(cont, t) {
    const txt = typeof t === 'function' ? t() : t;
    if (!txt) return;
    const p = el('p'); p.appendChild(rico(txt)); cont.appendChild(p);
  }
  function msgBot() { const w = el('div', 'hpv-msg hpv-bot'), b = el('div', 'hpv-b'); w.appendChild(b); cuerpo.appendChild(w); limitar(); return b; }
  function msgUsuario(t) {
    const w = el('div', 'hpv-msg hpv-user'); w.appendChild(el('div', 'hpv-b', t)); cuerpo.appendChild(w); limitar();
    ultimaPregunta = String(t).slice(0, 200); bajar();
  }
  function msgSistema(t, err) { const d = el('div', 'hpv-sys' + (err ? ' err' : ''), t); cuerpo.appendChild(d); limitar(); bajar(); return d; }
  function setSistema(n, t, err) { n.textContent = t; n.classList.toggle('err', !!err); bajar(); }

  function acciones(lista) {
    const c = el('div', 'hpv-acts');
    lista.forEach(a => {
      let n;
      if (a.href) {
        n = el('a', 'hpv-act' + (a.cls ? ' ' + a.cls : ''), a.label);
        n.href = a.href;
        if (/^#(?!legal-)/.test(a.href)) n.dataset.hpvCerrar = '1';   // salta a la sección y despeja la pantalla
      } else {
        n = el('button', 'hpv-act' + (a.cls ? ' ' + a.cls : ''), a.label);
        n.type = 'button'; n.dataset.hpvAct = a.act;
        if (a.arg) n.dataset.arg = a.arg;
        if (a.texto) n.dataset.texto = a.texto;
      }
      c.appendChild(n);
    });
    return c;
  }
  function bloqueCuentas() {
    const g = el('div', 'hpv-cuentas');
    CUENTAS.forEach(c => {
      const d = el('div', 'hpv-cuenta');
      d.appendChild(el('b', '', c.banco));
      d.appendChild(el('span', '', c.tipo + ' · ' + c.titular));
      d.appendChild(el('code', '', c.numero));
      const bt = el('button', 'hpv-act hpv-act-oro', '📋 Copiar cuenta ' + c.corto);
      bt.type = 'button'; bt.dataset.hpvAct = 'copiar'; bt.dataset.copiar = c.numero;
      d.appendChild(bt); g.appendChild(d);
    });
    return g;
  }
  function textoCuentas() {
    if (typeof RESPUESTA_CONTACTO === 'string' && RESPUESTA_CONTACTO) return RESPUESTA_CONTACTO;   // texto oficial ya definido arriba
    const l = ['Saludos, gracias por tu gran interés de apoyar en esta campaña es un verdadero gusto.', '💳 Si deseas colaborar con un aporte económico estas son las cuentas a las cuales puedes transferir:', ''];
    CUENTAS.forEach(c => { l.push('- Banco: ' + c.banco, 'Tipo de cuenta: ' + c.tipo, 'Número: ' + c.numero, 'Nombre: ' + c.titular, ''); });
    l.push('Nos compartes tus datos como: ', 'Nombre, correo, WhatsApp, para agregarte en nuestra página o prefieres conservar el anonimato.');
    return l.join('\n');
  }
  async function copiar(txt) {
    if (typeof _copiarTexto === 'function') return _copiarTexto(txt);
    try { await navigator.clipboard.writeText(txt); return true; } catch (e) { return false; }
  }
  function feedback(btn, ok, okTxt) {
    const orig = btn.dataset.txtOriginal || (btn.dataset.txtOriginal = btn.textContent);
    btn.textContent = ok ? okTxt : '⚠️ No se pudo copiar';
    clearTimeout(btn._t); btn._t = setTimeout(() => { btn.textContent = orig; }, 2200);
  }

  /* ---------- Motor de respuestas ---------- */
  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function detectar(texto) {
    const t = ' ' + norm(texto) + ' ';
    let mejor = '', max = 0;
    Object.keys(INTENTS).forEach(id => {
      let s = 0;
      INTENTS[id].kw.forEach(k => { if (t.indexOf(' ' + k) >= 0) s += (k.length >= 6 ? 2 : 1) + (k.indexOf(' ') >= 0 ? 1 : 0); });
      if (s > max) { max = s; mejor = id; }
    });
    return mejor || 'fallback';
  }
  let ultimaPregunta = '', iniciado = false;
  function preguntar(texto, id) {
    msgUsuario(texto);
    const destino = id || detectar(texto);
    setTimeout(() => responder(destino), REDUCIR ? 0 : 280);
  }
  function responder(id) {
    const it = INTENTS[id] || INTENTS.fallback;
    if (it.lead) { mostrarLead(); return; }
    const b = msgBot();
    (it.p || []).forEach(t => agregarParrafo(b, t));
    if (it.cuentas) b.appendChild(bloqueCuentas());
    (it.p2 || []).forEach(t => agregarParrafo(b, t));
    if (it.acts && it.acts.length) b.appendChild(acciones(it.acts));
    bajar();
  }
  function bienvenida() {
    const b = msgBot();
    agregarParrafo(b, '¡Hola! Qué alegría tenerte por aquí 🎄 Somos el equipo de Hermandad para la Vida. Cada diciembre llevamos juguetes, caramelos y una mañana llena de sonrisas a los niños de las parroquias más alejadas. Cuéntanos, ¿de qué manera te gustaría sumarte esta Navidad?');
    b.appendChild(acciones([A('q', '💳 Aportar con dinero', 'cuentas', 'hpv-act-oro'), A('q', '🤝 Ser voluntario', 'voluntario'), A('q', '🎁 Auspiciar', 'auspicio'), A('q', '🧸 Donar juguetes', 'juguetes')]));
    bajar();
  }

  /* ---------- Dejar mis datos → envío en segundo plano a Publicador-Nube.gs ---------- */
  let leadEl = null, leadEnviado = false, enviando = false;

  function mostrarLead() {
    if (leadEnviado) {
      const b = msgBot();
      agregarParrafo(b, 'Ya recibimos tus datos 💛. Si quieres corregir algo o añadir un mensaje, escríbenos por WhatsApp y lo resolvemos enseguida.');
      b.appendChild(acciones([W('💬 Escribir por WhatsApp')]));
      bajar(); return;
    }
    if (leadEl && cuerpo.contains(leadEl)) { leadEl.scrollIntoView({ block: 'nearest' }); const i = leadEl.querySelector('input'); if (i) i.focus({ preventScroll: true }); return; }
    const b = msgBot();
    agregarParrafo(b, '¡Con gusto! ✍️ Déjanos tus datos y **te respondemos a tu correo**. Enseguida te mostramos aquí las cuentas para aportar y también te las enviamos por email.');
    const f = document.createElement('form');
    f.className = 'hpv-lead'; f.noValidate = true;
    f.innerHTML =
      '<input type="text" name="nombre" placeholder="Tu nombre (o el de tu empresa)" maxlength="100" autocomplete="name" aria-label="Tu nombre o el de tu empresa">' +
      '<input type="email" name="email" placeholder="Tu correo electrónico" maxlength="120" autocomplete="email" inputmode="email" aria-label="Tu correo electrónico">' +
      '<input type="tel" name="telefono" placeholder="WhatsApp (opcional)" maxlength="40" autocomplete="tel" aria-label="Tu WhatsApp (opcional)">' +
      '<input type="text" name="interes" placeholder="¿En qué te gustaría ayudar? (opcional)" maxlength="150" aria-label="¿En qué te gustaría ayudar? (opcional)">' +
      '<label class="hpv-chk"><input type="checkbox" name="aparecer"><span>Quiero que mi nombre aparezca en «Nuestros aliados del corazón». Si no marcas, quedas en <b>anonimato</b>.</span></label>' +
      '<label class="hpv-chk"><input type="checkbox" name="consent"><span>He leído la <a href="#legal-privacidad">Política de Privacidad</a> y autorizo usar mis datos para responderme.</span></label>' +
      '<div class="hpv-err" role="alert"></div>' +
      '<div class="hpv-acts"><button type="submit" class="hpv-act hpv-act-oro">Enviar mis datos</button><button type="button" class="hpv-act hpv-act-lite" data-hpv-act="lead-cancelar">Cancelar</button></div>';
    b.appendChild(f); leadEl = f;
    f.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const v = (n) => String((f.elements[n] && f.elements[n].value) || '').trim();
      const err = f.querySelector('.hpv-err');
      const falla = (m, campo) => { err.textContent = m; const c = f.elements[campo]; if (c) c.focus(); };
      const nombre = v('nombre'), email = v('email'), telefono = v('telefono'), interes = v('interes');
      if (!nombre) return falla('Escribe tu nombre o el de tu empresa.', 'nombre');
      if (!EMAIL_RE.test(email)) return falla('Revisa tu correo: parece incompleto.', 'email');
      if (!f.elements.consent.checked) return falla('Necesitamos tu autorización para usar tus datos (marca la casilla).', 'consent');
      err.textContent = '';
      enviarLead({
        nombre, email, telefono, ciudad: '',
        motivo: 'Chatbot — ' + (interes || '¿Cómo ayudar?'),
        mensaje: (interes ? 'Quiero ayudar con: ' + interes + '.' : 'Quiero ayudar.') + ' (Mensaje enviado desde el chat de la web.)' + (ultimaPregunta ? '\nÚltima pregunta en el chat: ' + ultimaPregunta : ''),
        aparecer: f.elements.aparecer.checked ? 'si' : 'anonimo'
      }, f);
    });
    bajar();
    const primero = f.elements.nombre; if (primero && !(window.matchMedia && matchMedia('(pointer:coarse)').matches)) primero.focus({ preventScroll: true });
  }

  function enviarLead(data, f) {
    if (enviando) return;
    enviando = true;
    // 1) Respuesta INMEDIATA: se reemplaza el formulario por el agradecimiento y se muestran las cuentas
    const burbuja = f.parentNode;
    f.remove(); leadEl = null;
    const p0 = el('p'); p0.appendChild(document.createTextNode('✅ Gracias, ')); p0.appendChild(el('b', '', data.nombre)); p0.appendChild(document.createTextNode('. Ya registramos tu mensaje.'));
    burbuja.appendChild(p0);
    const b2 = msgBot();
    agregarParrafo(b2, '🎄 ¡Gracias por tu gran interés en apoyar esta campaña, es un verdadero gusto! 💳 Si deseas colaborar con un aporte económico, estas son las cuentas a las que puedes transferir:');
    b2.appendChild(bloqueCuentas());
    b2.appendChild(acciones([A('copiar-todo', '📋 Copiar mensaje completo', '', 'hpv-act-lite')]));
    const sis = msgSistema('⏳ Enviando esta información a ' + data.email + '…');
    // 2) EN SEGUNDO PLANO: guarda el contacto, avisa al equipo y responde por correo (Publicador-Nube.gs · acción "contacto")
    const tarea = (typeof enviarContactoNube === 'function') ? enviarContactoNube(data, 'chatbot') : Promise.resolve(null);
    Promise.resolve(tarea).then(j => {
      const r = String((j && j.respuesta) || '');
      if (j && r === 'Enviada') { leadEnviado = true; setSistema(sis, '✅ Te enviamos este mensaje a ' + data.email + ' (si no lo ves, revisa spam). También avisamos al equipo.'); }
      else if (j && r.indexOf('Omitida') === 0) { leadEnviado = true; setSistema(sis, '✅ Recibimos tus datos. Ya te habíamos escrito hace poco: revisa tu bandeja (o spam).'); }
      else if (j) { leadEnviado = true; setSistema(sis, '✅ Recibimos tus datos, pero no pudimos enviarte el correo todavía. Aquí tienes la información; te escribiremos pronto.', true); }
      else {
        setSistema(sis, 'No pudimos enviar tus datos desde aquí (sin conexión con el servidor). No los pierdas: mándalos por WhatsApp con un toque.', true);
        const b3 = msgBot();
        b3.appendChild(acciones([W('💬 Enviar por WhatsApp', 'Hola, quiero ayudar en la campaña navideña de Hermandad para la Vida.\nNombre: ' + data.nombre + '\nCorreo: ' + data.email + (data.telefono ? '\nWhatsApp: ' + data.telefono : '') + '\nAparecer en Aliados: ' + (data.aparecer === 'si' ? 'Sí, quiero aparecer' : 'Prefiero conservar el anonimato') + '\n' + data.mensaje)]));
        bajar();
      }
    }).catch(() => { setSistema(sis, 'No pudimos enviar tus datos desde aquí. Escríbenos por WhatsApp y lo resolvemos.', true); })
      .finally(() => { enviando = false; });
  }

  /* ---------- Abrir / cerrar ---------- */
  function abrir() {
    if (!panel.hidden) return;
    panel.hidden = false;
    fab.classList.add('hpv-oculto'); fab.setAttribute('aria-expanded', 'true');
    if (!iniciado) { iniciado = true; bienvenida(); }
    bajar();
    if (!(window.matchMedia && matchMedia('(pointer:coarse)').matches)) setTimeout(() => input.focus({ preventScroll: true }), 60);   // en móvil no se fuerza el teclado
  }
  function cerrar(devolverFoco) {
    if (panel.hidden) return;
    panel.hidden = true;
    fab.classList.remove('hpv-oculto'); fab.setAttribute('aria-expanded', 'false');
    if (devolverFoco) { try { fab.focus({ preventScroll: true }); } catch (e) {} }
  }

  /* ---------- Eventos ---------- */
  fab.addEventListener('click', abrir);
  /* Botón «Quiero colaborar →» de la portada: mantiene el desplazamiento a #colaborar y, además, abre el chat para dar la bienvenida */
  const btnHeroColaborar = document.getElementById('btnHeroColaborar');
  if (btnHeroColaborar) btnHeroColaborar.addEventListener('click', () => { setTimeout(abrir, REDUCIR ? 0 : 250); });
  if (btnX) btnX.addEventListener('click', () => cerrar(true));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) cerrar(true); });
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-abrir-chat]')) { e.preventDefault(); abrir(); } });
  formChat.addEventListener('submit', (e) => {
    e.preventDefault();
    const t = input.value.trim(); if (!t) return;
    input.value = ''; preguntar(t);
  });
  panel.addEventListener('click', (e) => {
    if (e.target.closest('a[data-hpv-cerrar]')) { cerrar(false); return; }   // el enlace sigue su curso hacia la sección
    const n = e.target.closest('[data-hpv-act]'); if (!n) return;
    const act = n.dataset.hpvAct;
    if (act === 'q') { const it = INTENTS[n.dataset.arg]; if (it) preguntar(it.q, n.dataset.arg); }
    else if (act === 'lead') { preguntar(INTENTS.lead.q, 'lead'); }
    else if (act === 'lead-cancelar') {
      const w = leadEl && leadEl.closest ? leadEl.closest('.hpv-msg') : null;
      if (w) w.remove();
      leadEl = null;
      const b = msgBot(); agregarParrafo(b, 'Sin problema 😊. Aquí estamos por si necesitas algo más.');
    }
    else if (act === 'wa') window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(n.dataset.texto || TXT_WA_BASE), '_blank', 'noopener');
    else if (act === 'mail') window.location.href = 'mailto:' + CORREO + '?subject=' + encodeURIComponent('Quiero ayudar — Campaña Navideña') + '&body=' + encodeURIComponent(TXT_WA_BASE);
    else if (act === 'copiar') copiar(n.dataset.copiar).then(ok => feedback(n, ok, '✅ Copiada: ' + n.dataset.copiar));
    else if (act === 'copiar-todo') copiar(textoCuentas()).then(ok => feedback(n, ok, '✅ Mensaje copiado'));
  });

  /* Preguntas frecuentes (chips) */
  CHIPS.forEach(id => {
    const it = INTENTS[id]; if (!it || !it.chip) return;
    const c = el('button', 'hpv-chip', it.chip);
    c.type = 'button'; c.dataset.hpvAct = 'q'; c.dataset.arg = id;
    faq.appendChild(c);
  });

  window.HPVChat = { abrir, cerrar };
})();


/* ============================================================
   VERIFICACIÓN POR QR · ?cert=HPV-AAAA-NNN
   Al abrir la web con ese parámetro (QR impreso en el certificado) se muestra una tarjeta con el código consultado.
   OJO: la comprobación es solo de FORMATO; no hay un registro en el servidor que confirme a nombre de quién se emitió.
   Todo se pinta con textContent (el valor de la URL nunca entra como HTML).
   ============================================================ */
(function verificacionCertificadoQR() {
  'use strict';
  function leerCodigo() {
    try { return String(new URLSearchParams(location.search).get('cert') || '').trim(); } catch (e) { return ''; }
  }
  function limpiarUrl() {
    try {
      const p = new URLSearchParams(location.search); p.delete('cert');
      const q = p.toString();
      history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash);
    } catch (e) {}
  }
  function mostrar() {
    const crudo = leerCodigo();
    if (!crudo || document.getElementById('certVerifOverlay')) return;
    const codigo = crudo.toUpperCase().slice(0, 40);
    const valido = /^HPV-\d{4}-\d{3,5}$/.test(codigo);
    const AZUL = '#0F2544', ORO = '#c9a227', ROJO = '#9a1f2b';

    const el = (tag, css, txt) => { const n = document.createElement(tag); if (css) n.style.cssText = css; if (txt) n.textContent = txt; return n; };
    const ov = el('div', 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:1rem;background:rgba(10,20,40,.62);backdrop-filter:blur(3px)');
    ov.id = 'certVerifOverlay';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'certVerifTitulo');

    const card = el('div', 'position:relative;max-width:440px;width:100%;background:#fff;border-radius:18px;padding:2rem 1.6rem 1.5rem;text-align:center;box-shadow:0 30px 70px -20px rgba(0,0,0,.55);border:3px solid ' + (valido ? ORO : ROJO) + ';font-family:Nunito,system-ui,sans-serif;color:' + AZUL);
    const sello = el('div', 'width:62px;height:62px;margin:0 auto .8rem;border-radius:50%;display:grid;place-items:center;font-size:1.9rem;font-weight:900;color:#fff;background:' + (valido ? 'radial-gradient(circle at 35% 30%,#ffe9a0,' + ORO + ' 55%,#8a7010)' : ROJO), valido ? '✓' : '!');
    const kicker = el('div', 'font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;font-weight:800;opacity:.75', 'Hermandad para la Vida');
    const titulo = el('h2', 'font-family:Fraunces,Georgia,serif;font-size:1.45rem;margin:.25rem 0 .9rem;color:' + AZUL, valido ? 'Certificado Oficial Verificado' : 'Código no reconocido');
    titulo.id = 'certVerifTitulo';
    const lbl = el('div', 'font-size:.78rem;font-weight:700;opacity:.7;margin-bottom:.25rem', 'Código consultado');
    const cod = el('div', 'display:inline-block;font-family:ui-monospace,Consolas,monospace;font-size:1.25rem;font-weight:800;letter-spacing:.06em;padding:.35rem .9rem;border:1.5px solid ' + AZUL + ';border-radius:10px;margin-bottom:1rem;word-break:break-all', codigo);
    const cuerpo = el('p', 'font-size:.95rem;line-height:1.55;margin:0 0 .8rem', valido
      ? 'Este código corresponde a un documento emitido por Hermandad para la Vida (Campaña Navideña: Rescatando una Sonrisa), iniciativa ciudadana solidaria con sede en Quito, Ecuador, que respalda su autenticidad.'
      : 'El código no tiene el formato de un certificado emitido por Hermandad para la Vida (HPV-AAAA-NNN). Revisa que el QR esté completo o escríbenos.');
    const nota = el('p', 'font-size:.8rem;line-height:1.5;margin:0 0 1.1rem;opacity:.75', 'Para confirmar el nombre del destinatario y la fecha de emisión, escríbenos' + (typeof CORREO_ORG !== 'undefined' ? ' a ' + CORREO_ORG : '') + ' indicando este código.');
    const cerrar = el('button', 'cursor:pointer;border:0;border-radius:999px;padding:.65rem 1.6rem;font-weight:800;font-size:.9rem;color:#fff;background:' + AZUL, 'Cerrar');
    cerrar.type = 'button';
    const x = el('button', 'position:absolute;top:.5rem;right:.7rem;cursor:pointer;border:0;background:transparent;font-size:1.5rem;line-height:1;color:' + AZUL, '×');
    x.type = 'button'; x.setAttribute('aria-label', 'Cerrar');

    [sello, kicker, titulo, lbl, cod, cuerpo, nota, cerrar, x].forEach(n => card.appendChild(n));
    ov.appendChild(card);
    document.body.appendChild(ov);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const cerrarTodo = () => {
      ov.remove(); document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey); limpiarUrl();
    };
    const onKey = (e) => { if (e.key === 'Escape') cerrarTodo(); };
    cerrar.addEventListener('click', cerrarTodo);
    x.addEventListener('click', cerrarTodo);
    ov.addEventListener('click', (e) => { if (e.target === ov) cerrarTodo(); });
    document.addEventListener('keydown', onKey);
    cerrar.focus();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mostrar);
  else mostrar();
})();
