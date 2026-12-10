/**
 * NoxdrIA — receptor del formulario de contacto del sitio web.
 *
 * Guarda cada mensaje en la hoja "Contactos" de esta planilla y avisa por correo.
 * Se instala desde la planilla: Extensiones → Apps Script.
 * Pasos completos en apps-script/INSTRUCCIONES.md.
 */

// Correos adicionales que reciben el aviso, separados por coma (por ejemplo, el de Antonio).
// El dueño de la planilla siempre recibe el aviso; déjalo vacío si no hay más.
const CC = '';

const SHEET_NAME = 'Contactos';
const HEADERS = ['Fecha', 'Nombre', 'Empresa', 'Correo', 'Teléfono', 'Industria', 'Necesidad', 'Mensaje', 'Página'];
const MAX_LEN = { nombre: 100, empresa: 120, correo: 120, telefono: 40, industria: 60, necesidad: 40, mensaje: 3000, pagina: 200 };

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};

    // Antispam: campo trampa que las personas no ven y tiempo mínimo para llenar el formulario.
    if (p.website) return json_({ ok: true });
    const elapsed = Date.now() - Number(p.ts || 0);
    if (!p.ts || elapsed < 3000) return json_({ ok: false, error: 'Envío demasiado rápido. Intenta de nuevo.' });

    const d = {};
    Object.keys(MAX_LEN).forEach(function (k) {
      d[k] = String(p[k] || '').trim().slice(0, MAX_LEN[k]);
    });

    if (!d.nombre || !d.correo || !d.mensaje) return json_({ ok: false, error: 'Faltan campos obligatorios.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo)) return json_({ ok: false, error: 'El correo no es válido.' });

    // Evita que una celda se interprete como fórmula.
    const safe = function (v) { return /^[=+\-@]/.test(v) ? "'" + v : v; };

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = getSheet_();
      sheet.appendRow([new Date(), d.nombre, d.empresa, d.correo, d.telefono, d.industria, d.necesidad, d.mensaje, d.pagina].map(function (v) {
        return typeof v === 'string' ? safe(v) : v;
      }));
    } finally {
      lock.releaseLock();
    }

    notify_(d);
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'Error interno. Intenta más tarde.' });
  }
}

// Permite comprobar en el navegador que la aplicación web está activa.
function doGet() {
  return json_({ ok: true, service: 'NoxdrIA contacto' });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function notify_(d) {
  const to = Session.getEffectiveUser().getEmail();
  const esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  const rows = [
    ['Nombre', d.nombre], ['Empresa', d.empresa], ['Correo', d.correo], ['Teléfono', d.telefono],
    ['Industria', d.industria], ['Necesidad', d.necesidad], ['Mensaje', d.mensaje]
  ].map(function (r) {
    return '<tr><td style="padding:6px 12px;color:#555;vertical-align:top"><b>' + r[0] + '</b></td>' +
           '<td style="padding:6px 12px;white-space:pre-wrap">' + esc(r[1] || '—') + '</td></tr>';
  }).join('');

  const options = {
    to: to,
    replyTo: d.correo,
    subject: 'Nuevo contacto NoxdrIA: ' + d.nombre + (d.empresa ? ' (' + d.empresa + ')' : ''),
    htmlBody: '<p>Llegó un nuevo mensaje desde el sitio web de NoxdrIA:</p><table>' + rows + '</table>' +
              '<p style="color:#888">Responde este correo para contestarle directamente.</p>',
    name: 'Sitio web NoxdrIA'
  };
  if (CC) options.cc = CC;
  MailApp.sendEmail(options);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Ejecútala una vez desde el editor para autorizar los permisos y probar el envío.
function probar() {
  doPost({ parameter: {
    nombre: 'Prueba NoxdrIA', empresa: 'Empresa de prueba', correo: Session.getEffectiveUser().getEmail(),
    industria: 'Minería', necesidad: 'Ambos', mensaje: 'Mensaje de prueba del formulario.',
    pagina: 'prueba', ts: String(Date.now() - 10000)
  } });
}
