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
 *  4) ACCESO EN DOS NIVELES:
 *       · CLAVE_ADMIN  → Clave Maestra (rol "admin"): todo el panel, historial de caja, aprobaciones.
 *       · CLAVE_EQUIPO → Clave de Registro (rol "equipo"): solo registrar movimientos de caja.
 *  5) Guarda cada movimiento de caja que registra el equipo en la pestaña PRIVADA "Movimientos_Caja"
 *     de la misma hoja de cálculo. Solo el rol "admin" puede leer el historial consolidado.
 *
 *  6) CONTÁCTANOS (v4): el formulario público envía la acción "contacto" (sin clave). El script:
 *       · guarda el mensaje en la pestaña PRIVADA "Contactos_Web",
 *       · te avisa por correo (MailApp) a CORREO_AVISO (propiedad opcional; por defecto
 *         rescatandosonrisas11@gmail.com) y
 *       · responde AL INSTANTE al visitante con el mensaje de gracias y las cuentas para aportar.
 *     MailApp pide un permiso nuevo (enviar correo): tras pegar esta versión ejecuta "autorizar"
 *     otra vez, acepta el permiso y publica una NUEVA VERSIÓN de la implementación.
 *     Cuota de Google: ≈100 correos/día en cuentas gratuitas (1.500 en Workspace); cada contacto gasta 2.
 *  7) ALIADOS: la lista pública "aliados_publicos_v1" se limpia en el servidor al publicar:
 *     solo se guardan nombre y descripción (nunca correo ni teléfono).
 *
 * CONFIGURACIÓN (una sola vez, ~7 minutos):
 *  1. Entra a https://script.google.com con la cuenta de Google de la Hermandad.
 *     Abre tu proyecto (o crea "Proyecto nuevo") y pega TODO este archivo.
 *  2. Ícono de engranaje "Configuración del proyecto" → sección "Propiedades de la secuencia
 *     de comandos" → "Añadir propiedad":
 *         Propiedad: CLAVE_ADMIN        Valor: (una clave NUEVA y larga; no uses la antigua)
 *     La clave NO se escribe en este código ni en la página web.
 *     (Opcional) Propiedad: CLAVE_EQUIPO   Valor: la clave que usarán las 7 personas del equipo.
 *     Si no la creas, la función "autorizar" la crea con el valor provisional "equipo2026":
 *     CÁMBIALA en las propiedades del script apenas termines de configurar.
 *  3. En el editor, elige la función "autorizar" y pulsa "Ejecutar". Acepta los permisos de
 *     Drive y Hojas de cálculo (se crea la hoja de KPI automáticamente).
 *  4. "Implementar" → "Administrar implementaciones" → lápiz → Versión: "Nueva versión" →
 *     Implementar. (Si es la primera vez: "Nueva implementación" → Aplicación web →
 *     Ejecutar como: Yo · Quién tiene acceso: Cualquier persona.) La URL /exec no cambia.
 *
 * Prueba rápida: abre la URL /exec en el navegador; debe mostrar {"ok":true,...}.
 * Después de pegar esta versión: ejecuta "autorizar" otra vez (crea CLAVE_EQUIPO y la pestaña
 * Movimientos_Caja) y publica una NUEVA VERSIÓN de la implementación.
 * Para cambiar las claves: edita CLAVE_ADMIN / CLAVE_EQUIPO. Para cerrar todas las sesiones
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
const MAX_SESIONES = 30;                          // admin + equipo (7 personas, varios dispositivos)
const CLAVE_EQUIPO_DEFECTO = 'equipo2026';        // solo se usa si CLAVE_EQUIPO no existe (la crea autorizar())

// Movimientos de caja
const HOJA_MOV = 'Movimientos_Caja';
const MOV_ENCABEZADOS = ['ID', 'FechaRegistro', 'RolUsuario', 'Tipo', 'FechaMovimiento', 'Monto', 'Categoria',
  'Responsable', 'AprobadoPor', 'MetodoPago', 'Respaldo', 'ProveedorDonante', 'RucCedula', 'Descripcion',
  'NumFactura', 'Observaciones'];
const MOV_COLS = MOV_ENCABEZADOS.length;          // 16
const MOV_MAX_POR_MINUTO = 90;                    // tope global anti-spam
const MOV_MAX_FILAS = 20000;                      // filas que puede devolver listarMovimientos
const MOV_MAX_LOTE = 200;                         // movimientos por petición de importar/actualizar

// Contáctanos (formulario público)
const HOJA_CONTACTOS = 'Contactos_Web';
const CONTACTOS_ENCABEZADOS = ['Fecha', 'Nombre', 'Correo', 'Telefono', 'Ciudad', 'Motivo', 'Mensaje',
  'AparecerEnAliados', 'Canal', 'RespuestaAutomatica'];
const CONTACTOS_COLS = CONTACTOS_ENCABEZADOS.length;   // 10
const CONTACTO_MAX_POR_MINUTO = 20;                 // tope global anti-spam
const CONTACTO_REPETIR_RESPUESTA_S = 6 * 60 * 60;   // misma dirección: 1 respuesta automática cada 6 h
const CORREO_AVISO_DEFECTO = 'rescatandosonrisas11@gmail.com';
const ASUNTO_RESPUESTA = 'Gracias por tu interés — Hermandad para la Vida';
const MAX_ALIADOS = 200;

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
      if (rolDeToken_(q.token) !== 'admin') return respuesta_(sinPermiso_());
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
 * Escritura. Rutas públicas: "kpi" (métricas anónimas), "contacto" (formulario Contáctanos) y "verificarClave".
 * Todo lo demás exige un token de sesión válido. Con token de rol "equipo" solo se permiten
 * "ping", "cerrarSesion" y "guardarMovimiento"; el resto exige rol "admin".
 */
function doPost(e) {
  try {
    const p = cuerpoPost_(e);
    if (!p) return respuesta_({ ok: false, error: 'Solicitud vacía o con formato no válido' });
    const a = String(p.accion || '').trim();
    if (a === 'kpi') return respuesta_(registrarVisita_(p));
    if (a === 'verificarClave') return respuesta_(verificarClave(p.clave));
    if (a === 'contacto') return respuesta_(registrarContacto_(p));   // formulario público (sin clave)

    if (!sesionValida_(p.token)) {
      return respuesta_({ ok: false, codigo: 'SESION', error: 'Sesión no válida o vencida. Vuelve a entrar al panel.' });
    }
    const rol = rolDeToken_(p.token);
    if (!rol) return respuesta_({ ok: false, codigo: 'SESION', error: 'Sesión sin nivel de acceso. Vuelve a entrar al panel.' });

    // Acciones permitidas para ambos niveles (equipo y admin)
    if (a === 'ping') return respuesta_({ ok: true, rol: rol });
    if (a === 'cerrarSesion') return respuesta_(cerrarSesion_(p.token));
    if (a === 'guardarMovimiento') return respuesta_(guardarMovimiento_(p, rol));

    // Todo lo demás es EXCLUSIVO de la Clave Maestra
    if (rol !== 'admin') return respuesta_(sinPermiso_());
    if (a === 'listarMovimientos') return respuesta_(listarMovimientos_());
    if (a === 'importarMovimientos') return respuesta_(importarMovimientos_(p));
    if (a === 'actualizarMovimientos') return respuesta_(actualizarMovimientos_(p));
    if (a === 'eliminarMovimiento') return respuesta_(eliminarMovimiento_(p));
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

/** Respuesta estándar cuando el nivel de acceso no permite la acción. */
function sinPermiso_() {
  return { ok: false, codigo: 'PERMISO', error: 'Tu nivel de acceso (Registro) no permite esta acción. Solo la Clave Maestra.' };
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
 * Valida la clave contra las propiedades privadas CLAVE_ADMIN (rol "admin") y CLAVE_EQUIPO (rol "equipo").
 * 3 fallos seguidos → bloqueo de 5 minutos. Si es correcta, devuelve un token con expiración y el rol.
 * El rol del token se guarda en CacheService (rápido) y en la propiedad SESIONES_ROL (respaldo).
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

    const realAdmin = String(props.getProperty('CLAVE_ADMIN') || '').trim();
    const realEquipo = String(props.getProperty('CLAVE_EQUIPO') || '').trim();
    if (!realAdmin && !realEquipo) {
      return { ok: false, sinConfigurar: true, error: 'El servidor aún no tiene clave configurada (propiedad CLAVE_ADMIN).' };
    }

    let rol = '';
    if (typeof clave === 'string' && clave && clave.length <= 200) {
      // Se comparan ambas sin cortar el flujo; si coincidieran, manda la Clave Maestra.
      const esAdmin = !!realAdmin && iguales_(clave, realAdmin);
      const esEquipo = !!realEquipo && iguales_(clave, realEquipo);
      rol = esAdmin ? 'admin' : (esEquipo ? 'equipo' : '');
    }

    if (!rol) {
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
    const h = huella_(token);
    let ses = leerJson_(props.getProperty('SESIONES'), {});
    let roles = leerJson_(props.getProperty('SESIONES_ROL'), {});
    Object.keys(ses).forEach(k => { if (ses[k] <= ahora) delete ses[k]; });
    const claves = Object.keys(ses).sort((a, b) => ses[a] - ses[b]);
    while (claves.length >= MAX_SESIONES) delete ses[claves.shift()];
    ses[h] = ahora + SESION_MS;
    roles[h] = rol;
    Object.keys(roles).forEach(k => { if (!ses[k]) delete roles[k]; });
    props.setProperty('SESIONES', JSON.stringify(ses));
    props.setProperty('SESIONES_ROL', JSON.stringify(roles));
    try { CacheService.getScriptCache().put('rol_' + h, rol, 21600); } catch (e) { /* queda el respaldo en propiedades */ }
    return { ok: true, token: token, rol: rol, expira: ahora + SESION_MS, vigenciaMs: SESION_MS };
  } finally { lock.releaseLock(); }
}

/** Rol ("admin" | "equipo") asociado a un token ya validado, o '' si no se conoce. */
function rolDeToken_(token) {
  if (typeof token !== 'string' || !token) return '';
  const h = huella_(token);
  let rol = '';
  try { rol = String(CacheService.getScriptCache().get('rol_' + h) || ''); } catch (e) { rol = ''; }
  if (rol !== 'admin' && rol !== 'equipo') {
    const roles = leerJson_(props_().getProperty('SESIONES_ROL'), {});
    rol = String(roles[h] || '');
  }
  return (rol === 'admin' || rol === 'equipo') ? rol : '';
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
    const h = huella_(token);
    const ses = leerJson_(props_().getProperty('SESIONES'), {});
    delete ses[h];
    props_().setProperty('SESIONES', JSON.stringify(ses));
    const roles = leerJson_(props_().getProperty('SESIONES_ROL'), {});
    delete roles[h];
    props_().setProperty('SESIONES_ROL', JSON.stringify(roles));
    try { CacheService.getScriptCache().remove('rol_' + h); } catch (e) {}
  } finally { lock.releaseLock(); }
  return { ok: true };
}

/** Ejecutar a mano desde el editor si sospechas que alguien tuvo acceso. */
function cerrarTodasLasSesiones() { props_().deleteProperty('SESIONES'); props_().deleteProperty('SESIONES_ROL'); props_().deleteProperty('LOGIN_ESTADO'); }

/** Ejecutar una vez desde el editor para conceder permisos y crear la carpeta y la hoja de KPI. */
function autorizar() {
  carpeta_();
  const sh = hojaKpi_();
  // Clave de Registro del equipo: se crea con un valor provisional si aún no existe.
  if (!String(props_().getProperty('CLAVE_EQUIPO') || '').trim()) {
    props_().setProperty('CLAVE_EQUIPO', CLAVE_EQUIPO_DEFECTO);
    Logger.log('Se creó CLAVE_EQUIPO con el valor provisional "' + CLAVE_EQUIPO_DEFECTO + '". Cámbiala en Propiedades del script.');
  }
  hojaMov_();   // crea la pestaña privada Movimientos_Caja
  hojaContactos_();   // crea la pestaña privada Contactos_Web
  // Referencia a MailApp: hace que Google pida el permiso de enviar correo (respuesta automática de Contáctanos).
  Logger.log('Cuota de correo disponible hoy: ' + MailApp.getRemainingDailyQuota());
  Logger.log('Listo. Hoja de cálculo: ' + sh.getParent().getUrl() + ' (pestañas KPI_Visitas y ' + HOJA_MOV + ').');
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
    limpio[k] = (k === 'aliados_publicos_v1') ? limpiarAliados_(v) : v;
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

/**
 * Lista pública de "Nuestros aliados del corazón": solo se conserva lo que se muestra en la web
 * (id, nombre, descripción y la marca "fijo"). Correo, teléfono y cualquier otro dato NUNCA se publican.
 */
function limpiarAliados_(txt) {
  const lista = leerJson_(txt, []);
  if (!Array.isArray(lista)) return '[]';
  const t = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F-\u009F\u2028\u2029]/g, ' ').trim().slice(0, max);
  const salida = [];
  lista.slice(0, MAX_ALIADOS).forEach(a => {
    if (!a || typeof a !== 'object') return;
    const nombre = t(a.nombre, 120);
    if (!nombre) return;
    const o = { id: t(a.id, 64) || Utilities.getUuid(), nombre: nombre, desc: t(a.desc, 200) };
    if (a.fijo === true) o.fijo = true;
    salida.push(o);
  });
  return JSON.stringify(salida);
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
 *  CONTÁCTANOS (pestaña privada "Contactos_Web" + respuesta automática por correo)
 * ========================================================================= */

function hojaContactos_() {
  const ss = libro_();
  let sh = ss.getSheetByName(HOJA_CONTACTOS);
  if (!sh) {
    sh = ss.insertSheet(HOJA_CONTACTOS);
    sh.getRange(1, 1, 1, CONTACTOS_COLS).setValues([CONTACTOS_ENCABEZADOS]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange('A:J').setNumberFormat('@');         // texto plano: nada se interpreta como fórmula
  }
  return sh;
}

/** Texto plano para correos: quita caracteres de control (conserva saltos de línea) y limita el largo. */
function textoPlano_(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u2028\u2029]/g, ' ').trim().slice(0, max || 500);
}
function correoValido_(s) {
  return s.length <= 120 && /^[^\s@,;:<>()\[\]"']+@[^\s@,;:<>()\[\]"']+\.[^\s@,;:<>()\[\]"']{2,}$/.test(s);
}
function escHtml_(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Mensaje de respuesta inmediata (texto exacto acordado). */
function textoRespuestaAutomatica_() {
  return [
    'Saludos, gracias por tu gran interés de apoyar en esta campaña es un verdadero gusto. ',
    '💳 Si deseas colaborar con un aporte económico estas son las cuentas a las cuales puedes transferir:',
    '',
    '- Banco: Banco Pichincha',
    'Tipo de cuenta: Ahorros',
    'Número: 2201925043',
    'Nombre: Henry Rubio',
    'CI: 1720018009',
    '',
    '- Banco: Banco Guayaquil',
    'Tipo de cuenta: Ahorros',
    'Número: 9692962',
    'Nombre: Deysi Rubio',
    'CI: 1713617155',
    '',
    'Nos compartes tus datos como: ',
    'Nombre, correo, WhatsApp, para agregarte en nuestra página o prefieres conservar el anonimato.'
  ].join('\n');
}

/**
 * Público (sin clave). Registra el mensaje de Contáctanos, avisa al equipo y responde al visitante al instante.
 * Defensas: validación del correo, tope global por minuto, una respuesta automática por dirección cada 6 h
 * (para que nadie use el formulario para llenar de correo a un tercero) y celdas a prueba de fórmulas.
 */
function registrarContacto_(p) {
  const nombre = textoPlano_(p.nombre, 100);
  const correo = textoPlano_(p.email, 120).toLowerCase();
  const mensaje = textoPlano_(p.mensaje, 1500);
  if (!nombre || !mensaje) return { ok: false, error: 'Faltan el nombre o el mensaje.' };
  if (!correoValido_(correo)) return { ok: false, error: 'Correo no válido.' };

  const cache = CacheService.getScriptCache();
  const clave = 'ct_' + Math.floor(Date.now() / 60000);
  const n = Number(cache.get(clave) || 0);
  if (n >= CONTACTO_MAX_POR_MINUTO) return { ok: false, error: 'Demasiados mensajes en poco tiempo. Intenta de nuevo en un minuto.' };
  cache.put(clave, String(n + 1), 120);

  const telefono = textoPlano_(p.telefono, 40);
  const ciudad = textoPlano_(p.ciudad, 60);
  const motivo = textoPlano_(p.motivo, 80) || 'Consulta';
  const aparecer = p.aparecer === 'si' ? 'Sí, quiere aparecer en Aliados' : (p.aparecer === 'anonimo' ? 'Prefiere anonimato' : 'Sin respuesta');
  const canal = p.canal === 'whatsapp' ? 'WhatsApp' : (p.canal === 'chatbot' ? 'Chatbot' : 'Correo');

  // 1) Respuesta inmediata al visitante (máx. una por dirección cada 6 horas)
  let respuesta = 'No enviada';
  const llaveRepetido = 'ctr_' + huella_(correo);
  if (cache.get(llaveRepetido)) {
    respuesta = 'Omitida (ya se le respondió hace poco)';
  } else {
    try {
      const cuerpo = textoRespuestaAutomatica_();
      MailApp.sendEmail({
        to: correo,
        subject: ASUNTO_RESPUESTA,
        body: cuerpo,
        htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#2D2A26;white-space:pre-wrap">' + escHtml_(cuerpo) + '</div>',
        name: 'Hermandad para la Vida',
        replyTo: String(props_().getProperty('CORREO_AVISO') || CORREO_AVISO_DEFECTO).trim()
      });
      cache.put(llaveRepetido, '1', CONTACTO_REPETIR_RESPUESTA_S);
      respuesta = 'Enviada';
    } catch (err) {
      Logger.log('contacto/respuesta: ' + err);
      respuesta = 'Error al enviar';
    }
  }

  // 2) Aviso al equipo
  try {
    const aviso = String(props_().getProperty('CORREO_AVISO') || CORREO_AVISO_DEFECTO).trim();
    MailApp.sendEmail({
      to: aviso,
      replyTo: correo,
      subject: 'Contacto web — ' + motivo.replace(/[\r\n]+/g, ' '),
      body: 'Nuevo mensaje desde la página (' + canal + ')\n\n' +
        'Nombre: ' + nombre + '\nCorreo: ' + correo + '\nTeléfono: ' + telefono + '\nCiudad: ' + ciudad + '\n' +
        'Motivo: ' + motivo + '\nAparecer en Aliados: ' + aparecer + '\n\n' + mensaje + '\n\n' +
        'Respuesta automática al visitante: ' + respuesta,
      name: 'Página Hermandad para la Vida'
    });
  } catch (err) { Logger.log('contacto/aviso: ' + err); }

  // 3) Registro privado en la hoja
  const lock = LockService.getScriptLock();
  if (lock.tryLock(10000)) {
    try {
      const sh = hojaContactos_();
      const ultima = sh.getLastRow();
      if (ultima + 1 > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 500);
      sh.getRange(ultima + 1, 1, 1, CONTACTOS_COLS).setValues([[
        new Date().toISOString(), celdaSegura_(nombre, 100), celdaSegura_(correo, 120), celdaSegura_(telefono, 40),
        celdaSegura_(ciudad, 60), celdaSegura_(motivo, 80), celdaSegura_(mensaje, 1500),
        aparecer, canal, respuesta
      ]]);
    } catch (err) { Logger.log('contacto/hoja: ' + err); }
    finally { lock.releaseLock(); }
  }
  return { ok: true, respuesta: respuesta };
}

/* =========================================================================
 *  MOVIMIENTOS DE CAJA (pestaña privada "Movimientos_Caja")
 *  · guardarMovimiento      → rol "equipo" y "admin" (agrega una fila).
 *  · listarMovimientos      → SOLO "admin".
 *  · importarMovimientos / actualizarMovimientos / eliminarMovimiento → SOLO "admin".
 *  La hoja no se publica: solo este script (que corre como el dueño) la lee o escribe.
 * ========================================================================= */

function hojaMov_() {
  const ss = libro_();
  let sh = ss.getSheetByName(HOJA_MOV);
  if (!sh) {
    sh = ss.insertSheet(HOJA_MOV);
    sh.getRange(1, 1, 1, MOV_COLS).setValues([MOV_ENCABEZADOS]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange('A:E').setNumberFormat('@');         // texto plano: fechas e ID no se transforman
    sh.getRange('G:P').setNumberFormat('@');         // RUC/cédula con ceros y nada se interpreta como fórmula
    sh.getRange('F:F').setNumberFormat('0.00');
  }
  return sh;
}

function textoMov_(v, max) { return celdaSegura_(v, max); }
function fechaIsoDia_(v) {
  const t = String(v || '').slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : '';
}

/**
 * Valida y normaliza un movimiento. Devuelve la fila (16 columnas) o null si no es válido.
 * rolRegistro: rol de quien lo envía. El rol "equipo" NO puede aprobar egresos: AprobadoPor queda vacío
 * (pendiente de aprobación por el administrador).
 */
function filaMovimiento_(m, rolRegistro, opciones) {
  if (!m || typeof m !== 'object') return null;
  const id = String(m.id || '');
  if (!/^[A-Za-z0-9\-]{8,64}$/.test(id)) return null;
  const tipo = m.tipo === 'ingreso' ? 'ingreso' : (m.tipo === 'egreso' ? 'egreso' : '');
  if (!tipo) return null;
  const monto = Math.round(Number(m.monto) * 100) / 100;
  if (!isFinite(monto) || monto <= 0 || monto > 1000000) return null;
  const hoy = Utilities.formatDate(new Date(), KPI_ZONA, 'yyyy-MM-dd');
  const fecha = fechaIsoDia_(m.fecha) || hoy;
  let registro = new Date().toISOString();
  if (opciones && opciones.conservarRegistro && /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(String(m.registradoEn || ''))) registro = String(m.registradoEn);
  const aprobado = rolRegistro === 'admin' ? textoMov_(m.aprobadoPor, 80) : '';
  return [
    id, registro, rolRegistro, tipo, fecha, monto,
    textoMov_(m.categoria, 80), textoMov_(m.responsable, 80), aprobado, textoMov_(m.metodo, 40),
    textoMov_(m.respaldo, 40), textoMov_(m.tercero, 120), textoMov_(m.ruc, 30), textoMov_(m.descripcion, 300),
    textoMov_(m.factura, 60), textoMov_(m.observaciones, 300)
  ];
}

/** Mapa ID → número de fila (1 = encabezado). */
function indiceMov_(sh) {
  const ultima = sh.getLastRow(), mapa = {};
  if (ultima < 2) return mapa;
  sh.getRange(2, 1, ultima - 1, 1).getValues().forEach((r, i) => { mapa[String(r[0])] = i + 2; });
  return mapa;
}

function topeMov_() {
  const cache = CacheService.getScriptCache();
  const clave = 'mov_' + Math.floor(Date.now() / 60000);
  const n = Number(cache.get(clave) || 0);
  if (n >= MOV_MAX_POR_MINUTO) return false;
  cache.put(clave, String(n + 1), 120);
  return true;
}

function agregarFilas_(sh, filas) {
  if (!filas.length) return;
  const ultima = sh.getLastRow();
  if (ultima + filas.length > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), filas.length + 500);
  sh.getRange(ultima + 1, 1, filas.length, MOV_COLS).setValues(filas);
}

/** Registra UN movimiento (equipo o admin). Es idempotente: si el ID ya existe responde ok sin duplicar. */
function guardarMovimiento_(p, rol) {
  if (!topeMov_()) return { ok: false, error: 'Demasiados registros en poco tiempo. Intenta de nuevo en un minuto.' };
  const fila = filaMovimiento_(p.movimiento, rol, null);
  if (!fila) return { ok: false, error: 'Movimiento no válido (revisa tipo, monto y datos).' };
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return { ok: false, error: 'Servidor ocupado. Intenta de nuevo.' };
  try {
    const sh = hojaMov_();
    if (indiceMov_(sh)[fila[0]]) return { ok: true, id: fila[0], duplicado: true };
    agregarFilas_(sh, [fila]);
    return { ok: true, id: fila[0] };
  } finally { lock.releaseLock(); }
}

/** SOLO admin. Sube a la central movimientos que el administrador tenía solo en su navegador. */
function importarMovimientos_(p) {
  const lista = Array.isArray(p.movimientos) ? p.movimientos.slice(0, MOV_MAX_LOTE) : [];
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return { ok: false, error: 'Servidor ocupado. Intenta de nuevo.' };
  try {
    const sh = hojaMov_();
    const idx = indiceMov_(sh), nuevas = [], ids = [];
    let omitidos = 0;
    lista.forEach(m => {
      const fila = filaMovimiento_(m, 'admin', { conservarRegistro: true });
      if (!fila) { omitidos++; return; }
      if (idx[fila[0]]) { ids.push(fila[0]); return; }   // ya estaba en la central
      idx[fila[0]] = -1;
      nuevas.push(fila); ids.push(fila[0]);
    });
    agregarFilas_(sh, nuevas);
    return { ok: true, agregados: nuevas.length, ids: ids, omitidos: omitidos };
  } finally { lock.releaseLock(); }
}

/** SOLO admin. Devuelve todos los movimientos consolidados (equipo + admin). */
function listarMovimientos_() {
  const sh = hojaMov_();
  const ultima = sh.getLastRow();
  if (ultima < 2) return { ok: true, total: 0, movimientos: [], hoja: sh.getParent().getUrl() };
  const desde = Math.max(2, ultima - MOV_MAX_FILAS + 1);
  const t = s => String(s == null ? '' : s).replace(/^'/, '');
  const filas = sh.getRange(desde, 1, ultima - desde + 1, MOV_COLS).getValues();
  const movimientos = filas.filter(r => r[0] !== '').map(r => ({
    id: t(r[0]), fechaRegistro: t(r[1]), rol: t(r[2]), tipo: t(r[3]), fecha: t(r[4]), monto: Number(r[5]) || 0,
    categoria: t(r[6]), responsable: t(r[7]), aprobadoPor: t(r[8]), metodo: t(r[9]), respaldo: t(r[10]),
    tercero: t(r[11]), ruc: t(r[12]), descripcion: t(r[13]), factura: t(r[14]), observaciones: t(r[15])
  }));
  return { ok: true, total: movimientos.length, movimientos: movimientos, hoja: sh.getParent().getUrl() };
}

/** SOLO admin. Reemplaza los datos (no el ID, la fecha de registro ni el rol de origen) de movimientos existentes.
 *  Si un ID aún no está en la hoja (p. ej. nunca llegó a la central), se agrega como fila nueva: nunca se duplica. */
function actualizarMovimientos_(p) {
  const lista = Array.isArray(p.movimientos) ? p.movimientos.slice(0, MOV_MAX_LOTE) : [];
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return { ok: false, error: 'Servidor ocupado. Intenta de nuevo.' };
  try {
    const sh = hojaMov_();
    const idx = indiceMov_(sh), nuevas = [];
    let actualizados = 0;
    lista.forEach(m => {
      const fila = filaMovimiento_(m, 'admin', { conservarRegistro: true });
      if (!fila) return;
      const nroFila = idx[fila[0]];
      if (nroFila && nroFila >= 2) {
        sh.getRange(nroFila, 4, 1, MOV_COLS - 3).setValues([fila.slice(3)]);   // columnas D..P (conserva A=ID, B=FechaRegistro, C=Rol)
        actualizados++;
      } else if (!nroFila) {
        idx[fila[0]] = -1;
        nuevas.push(fila);
      }
    });
    agregarFilas_(sh, nuevas);
    return { ok: true, actualizados: actualizados, agregados: nuevas.length };
  } finally { lock.releaseLock(); }
}

/** SOLO admin. Elimina un movimiento por ID. */
function eliminarMovimiento_(p) {
  const id = String(p.id || '');
  if (!/^[A-Za-z0-9\-]{8,64}$/.test(id)) return { ok: false, error: 'ID no válido' };
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return { ok: false, error: 'Servidor ocupado. Intenta de nuevo.' };
  try {
    const sh = hojaMov_();
    const nroFila = indiceMov_(sh)[id];
    if (nroFila && nroFila >= 2) sh.deleteRow(nroFila);
    return { ok: true, eliminado: !!nroFila };
  } finally { lock.releaseLock(); }
}

/* =========================================================================
 *  KPI ANÓNIMOS (hoja "KPI_Visitas")
 *  Sin cookies, sin IP, sin identificadores personales. Un ID aleatorio por visita
 *  solo sirve para actualizar la misma fila cuando el visitante vuelve a la pestaña.
 * ========================================================================= */

/** Libro de cálculo del proyecto (KPI + Movimientos_Caja). Lo crea la primera vez. */
function libro_() {
  const props = props_();
  let ss = null;
  const id = props.getProperty('KPI_SHEET_ID');
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create('Rescatando una Sonrisa - KPI');
    props.setProperty('KPI_SHEET_ID', ss.getId());
  }
  return ss;
}

function hojaKpi_() {
  const ss = libro_();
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
