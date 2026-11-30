/**
 * PUBLICADOR EN LA NUBE v3 — Hermandad para la Vida · Rescatando una Sonrisa
 * ---------------------------------------------------------------------------
 * Qué hace:
 *  1) Guarda en TU Google Drive las fotos, audios y configuración que publicas desde el
 *     panel de administrador, para que TODOS los visitantes los vean.
 *  2) Valida la clave de administrador EN EL SERVIDOR (la clave ya no está en la página)
 *     y entrega un token de sesión que caduca a las 2 horas.
 *  3) Registra métricas anónimas de visitas en la hoja "KPI_Visitas" y las resume
 *     para la pestaña "📈 Estadísticas" del panel.
 *
 * CONFIGURACIÓN (una sola vez, ~7 minutos):
 *  1. Entra a https://script.google.com con la cuenta de Google de la Hermandad.
 *     Abre tu proyecto (o crea "Proyecto nuevo") y pega TODO este archivo.
 *  2. Ícono de engranaje "Configuración del proyecto" → sección "Propiedades de la secuencia
 *     de comandos" → "Añadir propiedad":
 *         Propiedad: CLAVE_ADMIN        Valor: (una clave NUEVA y larga; no uses la antigua)
 *     La clave NO se escribe en este código ni en la página web.
 *  3. En el editor, elige la función "autorizar" y pulsa "Ejecutar". Acepta los permisos de
 *     Drive y Hojas de cálculo (se crea la hoja de KPI automáticamente).
 *  4. "Implementar" → "Administrar implementaciones" → lápiz → Versión: "Nueva versión" →
 *     Implementar. (Si es la primera vez: "Nueva implementación" → Aplicación web →
 *     Ejecutar como: Yo · Quién tiene acceso: Cualquier persona.) La URL /exec no cambia.
 *
 * Prueba rápida: abre la URL /exec en el navegador; debe mostrar {"ok":true,...}.
 * Para cambiar la clave: edita la propiedad CLAVE_ADMIN. Para cerrar todas las sesiones
 * abiertas: ejecuta la función "cerrarTodasLasSesiones".
 */

const NOMBRE_CARPETA = 'Rescatando una Sonrisa - medios publicados';
const NOMBRE_JSON = 'contenido-publico.json';
const PREFIJO_HISTORIAL = 'historial-';
const MAX_HISTORIAL = 15;
const MAX_BYTES_ARCHIVO = 14 * 1024 * 1024;       // límite por archivo subido (≈14 MB)
const MAX_VALOR_CHARS = 1500000;                  // límite por sección publicada
const CLAVES_PERMITIDAS = ['hero_img_v1', 'hero2_img_v1', 'destacadas_v1', 'proyectos_meta_v2',
  'videos_v1', 'audios_url_v1', 'aliados_publicos_v1', 'meta_campana_2026'];

// Sesión y bloqueo
const SESION_MS = 2 * 60 * 60 * 1000;             // el token dura 2 horas
const MAX_FALLOS = 3;                             // intentos fallidos consecutivos
const BLOQUEO_MS = 5 * 60 * 1000;                 // bloqueo de 5 minutos
const MAX_SESIONES = 10;

// KPI
const HOJA_KPI = 'KPI_Visitas';
const KPI_MAX_POR_MINUTO = 120;                   // tope global anti-spam
const KPI_ZONA = 'America/Guayaquil';
const KPI_SECCIONES = ['hero', 'nosotros', 'trayectoria', 'transparencia', 'galeria', 'videos', 'aliados'];
const KPI_NOMBRES = ['Hero', 'Quiénes somos', 'Trayectoria', 'Transparencia', 'Galería', 'Videos', 'Aliados'];
const KPI_CLICS = ['auspiciar', 'colaborar', 'contacto', 'transparencia', 'whatsapp', 'correo',
  'informe2025', 'propuesta', 'wa_form', 'wa_derechos'];
const KPI_ENCABEZADOS = ['Fecha', 'ID visita', 'Dispositivo', 'Ref', 'Tiempo total (s)', 'Scroll máx (%)']
  .concat(KPI_NOMBRES.map(n => n + ' (s)')).concat(['Clics', 'Actualizado']);
const KPI_COLS = KPI_ENCABEZADOS.length;          // 15

/* =========================================================================
 *  ENTRADAS WEB
 * ========================================================================= */

/**
 * GET.
 *  · Sin parámetros → lectura pública del contenido publicado (sin datos sensibles).
 *  · ?accion=verificarClave&clave=...  → respaldo de verificarClave (si el navegador bloquea el POST).
 *  · ?accion=estadisticas&token=...    → respaldo de estadisticas (exige token de sesión válido).
 * Nota: en GET los valores viajan en la URL; úsalo solo como respaldo.
 */
function doGet(e) {
  try {
    const q = (e && e.parameter) || {};
    const a = String(q.accion || '').trim();
    if (a === 'verificarClave') return respuesta_(verificarClave(q.clave));
    if (a === 'estadisticas') {
      if (!sesionValida_(q.token)) {
        return respuesta_({ ok: false, codigo: 'SESION', error: 'Sesión no válida o vencida. Vuelve a entrar al panel.' });
      }
      return respuesta_(estadisticasSeguras_());
    }
    const cache = CacheService.getScriptCache();
    const hit = cache.get('contenido');
    if (hit) return respuesta_(JSON.parse(hit));
    const datos = leerContenido_();
    try { const txt = JSON.stringify(datos); if (txt.length < 90000) cache.put('contenido', txt, 60); } catch (err) {}
    return respuesta_(datos);
  } catch (err) {
    Logger.log('doGet: ' + err);
    return respuesta_({ ok: false, error: 'Error interno' });
  }
}

/** Lee el cuerpo del POST. El cliente envía JSON como text/plain;charset=utf-8 (petición simple, sin preflight CORS). */
function cuerpoPost_(e) {
  if (e && e.postData && typeof e.postData.contents === 'string' && e.postData.contents.length) {
    let txt = e.postData.contents.replace(/^\uFEFF/, '').trim();
    try { const p = JSON.parse(txt); if (p && typeof p === 'object') return p; } catch (err) { /* se intenta con parámetros */ }
  }
  // Respaldo: si llegara como formulario (?accion=...&token=...), se usan los parámetros.
  if (e && e.parameter && e.parameter.accion) return e.parameter;
  return null;
}

/**
 * Escritura. Rutas públicas: "kpi" (métricas anónimas) y "verificarClave".
 * Todo lo demás exige un token de sesión válido.
 */
function doPost(e) {
  try {
    const p = cuerpoPost_(e);
    if (!p) return respuesta_({ ok: false, error: 'Solicitud vacía o con formato no válido' });
    const a = String(p.accion || '').trim();
    if (a === 'kpi') return respuesta_(registrarVisita_(p));
    if (a === 'verificarClave') return respuesta_(verificarClave(p.clave));

    if (!sesionValida_(p.token)) {
      return respuesta_({ ok: false, codigo: 'SESION', error: 'Sesión no válida o vencida. Vuelve a entrar al panel.' });
    }
    if (a === 'ping') return respuesta_({ ok: true });
    if (a === 'cerrarSesion') return respuesta_(cerrarSesion_(p.token));
    if (a === 'subir') return respuesta_(subirArchivo_(p));
    if (a === 'guardar') return respuesta_(guardarContenido_(p));
    if (a === 'restaurar') return respuesta_(restaurarAnterior_());
    if (a === 'limpiar') return respuesta_(limpiarArchivos_());
    if (a === 'estadisticas') return respuesta_(estadisticasSeguras_());
    return respuesta_({ ok: false, error: 'Acción desconocida' });
  } catch (err) {
    Logger.log('doPost: ' + err);
    return respuesta_({ ok: false, error: 'Error interno' });
  }
}

/** Estadísticas que SIEMPRE devuelven un objeto (nunca una página de error HTML de Google). */
function estadisticasSeguras_() {
  try { return estadisticas_(); }
  catch (err) {
    Logger.log('estadisticas: ' + err);
    return { ok: false, error: 'No se pudo leer la hoja de KPI. Ejecuta la función "autorizar" en el editor de Apps Script y publica una nueva versión.' };
  }
}

/** Respuesta JSON pura (sin HTML). */
function respuesta_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* =========================================================================
 *  AUTENTICACIÓN
 * ========================================================================= */

function props_() { return PropertiesService.getScriptProperties(); }
function leerJson_(txt, def) { try { const x = JSON.parse(txt); return x == null ? def : x; } catch (e) { return def; } }
function huella_(s) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8));
}
/** Comparación sin atajos (no revela en qué carácter falló). */
function iguales_(a, b) {
  const x = huella_(a), y = huella_(b);
  let d = x.length ^ y.length;
  for (let i = 0; i < Math.min(x.length, y.length); i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return d === 0;
}

/**
 * Valida la clave contra la propiedad privada CLAVE_ADMIN del script.
 * 3 fallos seguidos → bloqueo de 5 minutos. Si es correcta, devuelve un token con expiración.
 */
function verificarClave(clave) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return { ok: false, error: 'Servidor ocupado. Intenta de nuevo en unos segundos.' };
  try {
    const props = props_();
    const ahora = Date.now();
    let est = leerJson_(props.getProperty('LOGIN_ESTADO'), { fallos: 0, hasta: 0 });
    if (est.hasta && ahora < est.hasta) {
      return { ok: false, bloqueado: true, restanteSeg: Math.ceil((est.hasta - ahora) / 1000),
        error: 'Demasiados intentos. Espera unos minutos antes de volver a intentar.' };
    }
    if (est.hasta && ahora >= est.hasta) est = { fallos: 0, hasta: 0 };

    const real = String(props.getProperty('CLAVE_ADMIN') || '').trim();
    if (!real) return { ok: false, error: 'El servidor aún no tiene clave configurada (propiedad CLAVE_ADMIN).' };

    if (typeof clave !== 'string' || !clave || clave.length > 200 || !iguales_(clave, real)) {
      est.fallos = (est.fallos || 0) + 1;
      Utilities.sleep(700);
      if (est.fallos >= MAX_FALLOS) {
        props.setProperty('LOGIN_ESTADO', JSON.stringify({ fallos: 0, hasta: ahora + BLOQUEO_MS }));
        return { ok: false, bloqueado: true, restanteSeg: Math.round(BLOQUEO_MS / 1000),
          error: 'Demasiados intentos. Espera unos minutos antes de volver a intentar.' };
      }
      props.setProperty('LOGIN_ESTADO', JSON.stringify(est));
      return { ok: false, error: 'Clave incorrecta', intentosRestantes: MAX_FALLOS - est.fallos };
    }

    props.deleteProperty('LOGIN_ESTADO');
    const token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
    let ses = leerJson_(props.getProperty('SESIONES'), {});
    Object.keys(ses).forEach(k => { if (ses[k] <= ahora) delete ses[k]; });
    const claves = Object.keys(ses).sort((a, b) => ses[a] - ses[b]);
    while (claves.length >= MAX_SESIONES) delete ses[claves.shift()];
    ses[huella_(token)] = ahora + SESION_MS;
    props.setProperty('SESIONES', JSON.stringify(ses));
    return { ok: true, token: token, expira: ahora + SESION_MS, vigenciaMs: SESION_MS };
  } finally { lock.releaseLock(); }
}

function sesionValida_(token) {
  if (typeof token !== 'string' || token.length < 40 || token.length > 100) return false;
  const ses = leerJson_(props_().getProperty('SESIONES'), {});
  const exp = ses[huella_(token)];
  return !!exp && Date.now() < exp;
}

function cerrarSesion_(token) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return { ok: true };
  try {
    const ses = leerJson_(props_().getProperty('SESIONES'), {});
    delete ses[huella_(token)];
    props_().setProperty('SESIONES', JSON.stringify(ses));
  } finally { lock.releaseLock(); }
  return { ok: true };
}

/** Ejecutar a mano desde el editor si sospechas que alguien tuvo acceso. */
function cerrarTodasLasSesiones() { props_().deleteProperty('SESIONES'); props_().deleteProperty('LOGIN_ESTADO'); }

/** Ejecutar una vez desde el editor para conceder permisos y crear la carpeta y la hoja de KPI. */
function autorizar() {
  carpeta_();
  const sh = hojaKpi_();
  Logger.log('Listo. Hoja de KPI: ' + sh.getParent().getUrl());
}

/* =========================================================================
 *  DRIVE: SUBIR, PUBLICAR, DESHACER, LIMPIAR
 * ========================================================================= */

function carpeta_() {
  const it = DriveApp.getFoldersByName(NOMBRE_CARPETA);
  return it.hasNext() ? it.next() : DriveApp.createFolder(NOMBRE_CARPETA);
}

function subirArchivo_(p) {
  if (!p.b64 || typeof p.b64 !== 'string') return { ok: false, error: 'Archivo vacío' };
  const mime = String(p.mime || '');
  if (!/^(image|audio)\/[a-z0-9.+-]{1,40}$/i.test(mime)) return { ok: false, error: 'Tipo de archivo no permitido' };
  const bytes = Utilities.base64Decode(p.b64);
  if (bytes.length > MAX_BYTES_ARCHIVO) return { ok: false, error: 'El archivo supera el límite permitido' };
  const nombre = String(p.nombre || 'archivo').replace(/[^\w.\- ]+/g, '_').slice(0, 80);
  const blob = Utilities.newBlob(bytes, mime, nombre);
  const f = carpeta_().createFile(blob);
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { ok: true, id: f.getId() };
}

function archivosHistorial_(carpeta) {
  const lista = [];
  const it = carpeta.getFiles();
  while (it.hasNext()) { const f = it.next(); if (f.getName().indexOf(PREFIJO_HISTORIAL) === 0) lista.push(f); }
  lista.sort((a, b) => (a.getName() < b.getName() ? 1 : -1));   // el más nuevo primero
  return lista;
}

function guardarContenido_(p) {
  if (!p.datos || typeof p.datos !== 'object') return { ok: false, error: 'Faltan los datos' };
  const limpio = {};
  for (const k of CLAVES_PERMITIDAS) {
    if (!Object.prototype.hasOwnProperty.call(p.datos, k)) continue;
    const v = p.datos[k];
    if (typeof v !== 'string') return { ok: false, error: 'Dato inválido en ' + k };
    if (v.length > MAX_VALOR_CHARS) return { ok: false, error: 'La sección ' + k + ' es demasiado grande' };
    limpio[k] = v;
  }
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return { ok: false, error: 'Servidor ocupado. Intenta de nuevo.' };
  try {
    const carpeta = carpeta_();
    const actualizado = new Date().toISOString();
    const txt = JSON.stringify({ actualizado: actualizado, datos: limpio });
    const it = carpeta.getFilesByName(NOMBRE_JSON);
    if (it.hasNext()) {
      const actual = it.next();
      carpeta.createFile(PREFIJO_HISTORIAL + Date.now() + '.json', actual.getBlob().getDataAsString(), 'application/json');
      actual.setContent(txt);
      archivosHistorial_(carpeta).slice(MAX_HISTORIAL).forEach(f => f.setTrashed(true));
    } else {
      carpeta.createFile(NOMBRE_JSON, txt, 'application/json');
    }
    try { CacheService.getScriptCache().remove('contenido'); } catch (e) {}
    return { ok: true, actualizado: actualizado };
  } finally { lock.releaseLock(); }
}

/** Intercambia la publicación actual con la anterior (pulsarlo otra vez vuelve a la actual). */
function restaurarAnterior_() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return { ok: false, error: 'Servidor ocupado. Intenta de nuevo.' };
  try {
    const carpeta = carpeta_();
    const hist = archivosHistorial_(carpeta);
    const it = carpeta.getFilesByName(NOMBRE_JSON);
    if (!hist.length || !it.hasNext()) return { ok: false, error: 'No hay una publicación anterior para restaurar.' };
    const actual = it.next(), previa = hist[0];
    const txtActual = actual.getBlob().getDataAsString();
    const objPrevio = leerJson_(previa.getBlob().getDataAsString(), null);
    if (!objPrevio || typeof objPrevio !== 'object') return { ok: false, error: 'La copia anterior está dañada.' };
    objPrevio.actualizado = new Date().toISOString();
    actual.setContent(JSON.stringify(objPrevio));
    previa.setContent(txtActual);
    try { CacheService.getScriptCache().remove('contenido'); } catch (e) {}
    return { ok: true, actualizado: objPrevio.actualizado };
  } finally { lock.releaseLock(); }
}

/**
 * Envía a la papelera las fotos/audios que no aparecen en lo publicado ni en la copia anterior
 * (así "Deshacer" nunca queda con imágenes rotas). Ignora archivos de la última hora
 * (pueden ser subidas en curso).
 */
function limpiarArchivos_() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return { ok: false, error: 'Servidor ocupado. Intenta de nuevo.' };
  try {
    const carpeta = carpeta_();
    const it = carpeta.getFilesByName(NOMBRE_JSON);
    if (!it.hasNext()) return { ok: true, eliminados: 0, ids: [] };
    let protegido = it.next().getBlob().getDataAsString();
    const hist = archivosHistorial_(carpeta);
    if (hist.length) protegido += hist[0].getBlob().getDataAsString();
    const limite = Date.now() - 60 * 60 * 1000;
    const ids = [];
    const todos = carpeta.getFiles();
    while (todos.hasNext()) {
      const f = todos.next();
      const mime = String(f.getMimeType() || '');
      if (!/^(image|audio)\//.test(mime)) continue;
      if (f.getDateCreated().getTime() > limite) continue;
      const id = f.getId();
      if (protegido.indexOf(id) >= 0) continue;
      f.setTrashed(true);
      ids.push(id);
    }
    return { ok: true, eliminados: ids.length, ids: ids };
  } finally { lock.releaseLock(); }
}

function leerContenido_() {
  const it = carpeta_().getFilesByName(NOMBRE_JSON);
  if (!it.hasNext()) return { ok: true, actualizado: null, datos: {} };
  const o = JSON.parse(it.next().getBlob().getDataAsString());
  return { ok: true, actualizado: o.actualizado, datos: o.datos || {} };
}

/* =========================================================================
 *  KPI ANÓNIMOS (hoja "KPI_Visitas")
 *  Sin cookies, sin IP, sin identificadores personales. Un ID aleatorio por visita
 *  solo sirve para actualizar la misma fila cuando el visitante vuelve a la pestaña.
 * ========================================================================= */

function hojaKpi_() {
  const props = props_();
  let ss = null;
  const id = props.getProperty('KPI_SHEET_ID');
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create('Rescatando una Sonrisa - KPI');
    props.setProperty('KPI_SHEET_ID', ss.getId());
  }
  let sh = ss.getSheetByName(HOJA_KPI);
  if (!sh) {
    sh = ss.insertSheet(HOJA_KPI);
    sh.getRange(1, 1, 1, KPI_COLS).setValues([KPI_ENCABEZADOS]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange('A:D').setNumberFormat('@');        // texto plano: nada se interpreta como fórmula
    sh.getRange('N:O').setNumberFormat('@');
    ss.getSheets().forEach(h => {
      if (h.getName() !== HOJA_KPI && /^(Hoja ?1|Sheet ?1)$/i.test(h.getName()) && ss.getSheets().length > 1) ss.deleteSheet(h);
    });
  }
  return sh;
}

/** Neutraliza inyección de fórmulas (=, +, -, @) y caracteres de control antes de escribir en Sheets. */
function celdaSegura_(v, max) {
  let s = String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F-\u009F\u2028\u2029]/g, ' ').trim().slice(0, max || 60);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}
function entero_(v, min, max) {
  const n = Math.round(Number(v));
  if (!isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function registrarVisita_(p) {
  const id = String(p.id || '');
  if (!/^[a-z0-9]{10,32}$/.test(id)) return { ok: false };

  // Tope global por minuto (ventana fija) contra spam
  const cache = CacheService.getScriptCache();
  const clave = 'kpi_' + Math.floor(Date.now() / 60000);
  const n = Number(cache.get(clave) || 0);
  if (n >= KPI_MAX_POR_MINUTO) return { ok: false };
  cache.put(clave, String(n + 1), 120);

  const dispositivo = p.d === 'movil' ? 'Móvil' : 'Escritorio';
  const ref = celdaSegura_(String(p.ref || '').replace(/[^A-Za-z0-9_.:\-]/g, '_').slice(0, 40) || 'directo', 40);
  const total = entero_(p.t, 0, 86400);
  const scroll = [0, 25, 50, 75, 100].indexOf(Number(p.s)) >= 0 ? Number(p.s) : 0;
  const secs = KPI_SECCIONES.map((_, i) => entero_(Array.isArray(p.sec) ? p.sec[i] : 0, 0, 86400));
  const cl = (p.c && typeof p.c === 'object') ? p.c : {};
  const clics = KPI_CLICS.filter(k => Number(cl[k]) > 0).map(k => k + ':' + entero_(cl[k], 0, 99)).join('|');
  const ahora = new Date().toISOString();

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return { ok: false };
  try {
    const sh = hojaKpi_();
    const ultima = sh.getLastRow();
    let fila = 0;
    if (ultima > 1) {
      const desde = Math.max(2, ultima - 399);
      const ids = sh.getRange(desde, 2, ultima - desde + 1, 1).getValues();
      for (let i = ids.length - 1; i >= 0; i--) if (ids[i][0] === id) { fila = desde + i; break; }
    }
    const resto = [dispositivo, ref, total, scroll].concat(secs).concat([clics, ahora]);   // columnas C..O
    if (fila) {
      sh.getRange(fila, 3, 1, KPI_COLS - 2).setValues([resto]);
    } else {
      if (ultima + 1 > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 500);
      sh.getRange(ultima + 1, 1, 1, KPI_COLS).setValues([[ahora, id].concat(resto)]);
    }
    return { ok: true };
  } finally { lock.releaseLock(); }
}

function estadisticas_() {
  const sh = hojaKpi_();
  const ultima = sh.getLastRow();
  const base = { ok: true, visitas: 0, hoja: sh.getParent().getUrl() };
  if (ultima < 2) return base;
  const desde = Math.max(2, ultima - 4999);
  const filas = sh.getRange(desde, 1, ultima - desde + 1, KPI_COLS).getValues();

  let sumaT = 0, movil = 0, largas = 0, rebotes = 0, profundos = 0;
  const scroll = { '0': 0, '25': 0, '50': 0, '75': 0, '100': 0 };
  const sumaSec = KPI_SECCIONES.map(() => 0), alcance = KPI_SECCIONES.map(() => 0);
  const refs = {}, clics = {}, porDia = {};
  let primera = null, ultimaF = null;

  filas.forEach(r => {
    const t = Number(r[4]) || 0, s = Number(r[5]) || 0;
    sumaT += t;
    if (r[2] === 'Móvil') movil++;
    if (t >= 60) largas++;
    if (t < 10) rebotes++;
    if (s >= 75) profundos++;
    scroll[String(s)] = (scroll[String(s)] || 0) + 1;
    KPI_SECCIONES.forEach((_, i) => { const v = Number(r[6 + i]) || 0; sumaSec[i] += v; if (v >= 3) alcance[i]++; });
    const ref = String(r[3] || 'directo').replace(/^'/, '');
    refs[ref] = (refs[ref] || 0) + 1;
    String(r[13] || '').split('|').forEach(par => {
      const kv = par.split(':');
      if (kv.length === 2 && KPI_CLICS.indexOf(kv[0]) >= 0) clics[kv[0]] = (clics[kv[0]] || 0) + (Number(kv[1]) || 0);
    });
    const f = new Date(String(r[0]));
    if (!isNaN(f.getTime())) {
      const dia = Utilities.formatDate(f, KPI_ZONA, 'yyyy-MM-dd');
      porDia[dia] = (porDia[dia] || 0) + 1;
      if (!primera || f < primera) primera = f;
      if (!ultimaF || f > ultimaF) ultimaF = f;
    }
  });

  const n = filas.length;
  const dias = [];
  for (let i = 13; i >= 0; i--) {
    const d = Utilities.formatDate(new Date(Date.now() - i * 86400000), KPI_ZONA, 'yyyy-MM-dd');
    dias.push({ dia: d, visitas: porDia[d] || 0 });
  }
  return {
    ok: true, hoja: base.hoja, visitas: n,
    desde: primera ? primera.toISOString() : null, hasta: ultimaF ? ultimaF.toISOString() : null,
    tiempoProm: Math.round(sumaT / n),
    pctMovil: Math.round(movil * 100 / n), pctEscritorio: Math.round((n - movil) * 100 / n),
    pctMas60s: Math.round(largas * 100 / n), pctRebote: Math.round(rebotes * 100 / n),
    pctScroll75: Math.round(profundos * 100 / n),
    scroll: scroll,
    secciones: KPI_SECCIONES.map((id, i) => ({ id: id, nombre: KPI_NOMBRES[i],
      promedioSeg: Math.round(sumaSec[i] / n), alcancePct: Math.round(alcance[i] * 100 / n) })),
    refs: Object.keys(refs).map(k => ({ ref: k, visitas: refs[k] })).sort((a, b) => b.visitas - a.visitas).slice(0, 8),
    clics: clics,
    dias: dias
  };
}
