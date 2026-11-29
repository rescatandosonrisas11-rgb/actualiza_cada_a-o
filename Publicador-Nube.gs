/**
 * PUBLICADOR EN LA NUBE — Hermandad para la Vida · Rescatando una Sonrisa
 * ---------------------------------------------------------------------------
 * Qué hace: guarda en TU Google Drive las fotos, los audios y la configuración
 * que publicas desde el panel de administrador, para que TODOS los visitantes
 * (auspiciantes) los vean al entrar por el enlace compartido.
 *
 * PASOS (se hacen una sola vez, ~5 minutos):
 *  1. Entra a https://script.google.com con la cuenta de Google de la Hermandad
 *     y pulsa "Proyecto nuevo".
 *  2. Borra el código que aparece y pega TODO este archivo.
 *  3. Cambia CLAVE (abajo) por la clave del panel de administrador de la página
 *     (en la página se llama CLAVE_ADMIN; por defecto "sonrisa2025"). Deben ser iguales.
 *  4. Pulsa "Implementar" → "Nueva implementación" → ícono de engranaje → "Aplicación web".
 *       - Ejecutar como: Yo
 *       - Quién tiene acceso: Cualquier persona
 *     Pulsa "Implementar", acepta los permisos de Drive y copia la "URL de la aplicación web"
 *     (termina en /exec).
 *  5. En la página: Administrador → tarjeta "Publicar para todos" → pega la URL → Guardar URL
 *     → "Publicar cambios ahora".
 *  6. Para que los visitantes también lean lo publicado, pega esa misma URL en la línea
 *     const NUBE_URL = "" del archivo HTML (el botón "Copiar línea" te la prepara) y sube la
 *     página a Google Sites una vez más.
 *
 * Prueba rápida: abre la URL /exec en el navegador; debe mostrar {"ok":true,...}.
 * Si cambias este código después, usa Implementar → Administrar implementaciones →
 * editar (lápiz) → Versión: "Nueva versión" → Implementar.
 */

const CLAVE = 'sonrisa2025';
const NOMBRE_CARPETA = 'Rescatando una Sonrisa - medios publicados';
const NOMBRE_JSON = 'contenido-publico.json';
const MAX_BYTES_ARCHIVO = 14 * 1024 * 1024; // límite por archivo subido (≈14 MB)

/** Lectura pública: devuelve el contenido publicado. */
function doGet() {
  try {
    const cache = CacheService.getScriptCache();
    const hit = cache.get('contenido');
    if (hit) return respuesta_(JSON.parse(hit));
    const datos = leerContenido_();
    try { const txt = JSON.stringify(datos); if (txt.length < 90000) cache.put('contenido', txt, 60); } catch (e) {}
    return respuesta_(datos);
  } catch (err) {
    return respuesta_({ ok: false, error: String(err) });
  }
}

/** Escritura (solo con clave): subir una foto/audio o guardar el contenido. */
function doPost(e) {
  try {
    const p = JSON.parse(e.postData.contents);
    if (p.clave !== CLAVE) return respuesta_({ ok: false, error: 'Clave incorrecta' });
    if (p.accion === 'ping') return respuesta_({ ok: true });
    if (p.accion === 'subir') return respuesta_(subirArchivo_(p));
    if (p.accion === 'guardar') return respuesta_(guardarContenido_(p));
    return respuesta_({ ok: false, error: 'Acción desconocida' });
  } catch (err) {
    return respuesta_({ ok: false, error: String(err) });
  }
}

function respuesta_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function carpeta_() {
  const it = DriveApp.getFoldersByName(NOMBRE_CARPETA);
  return it.hasNext() ? it.next() : DriveApp.createFolder(NOMBRE_CARPETA);
}

function subirArchivo_(p) {
  if (!p.b64) return { ok: false, error: 'Archivo vacío' };
  const bytes = Utilities.base64Decode(p.b64);
  if (bytes.length > MAX_BYTES_ARCHIVO) return { ok: false, error: 'El archivo supera el límite permitido' };
  const nombre = String(p.nombre || 'archivo').replace(/[^\w.\- ]+/g, '_').slice(0, 80);
  const blob = Utilities.newBlob(bytes, p.mime || 'application/octet-stream', nombre);
  const f = carpeta_().createFile(blob);
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { ok: true, id: f.getId() };
}

function guardarContenido_(p) {
  if (!p.datos || typeof p.datos !== 'object') return { ok: false, error: 'Faltan los datos' };
  const txt = JSON.stringify({ actualizado: new Date().toISOString(), datos: p.datos });
  const it = carpeta_().getFilesByName(NOMBRE_JSON);
  if (it.hasNext()) it.next().setContent(txt);
  else carpeta_().createFile(NOMBRE_JSON, txt, 'application/json');
  try { CacheService.getScriptCache().remove('contenido'); } catch (e) {}
  return { ok: true };
}

function leerContenido_() {
  const it = carpeta_().getFilesByName(NOMBRE_JSON);
  if (!it.hasNext()) return { ok: true, actualizado: null, datos: {} };
  const o = JSON.parse(it.next().getBlob().getDataAsString());
  return { ok: true, actualizado: o.actualizado, datos: o.datos || {} };
}
