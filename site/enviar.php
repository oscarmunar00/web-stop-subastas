<?php
/*
 * STOP Subastas — envío de los formularios de cita (Contacto y cuestionario de «Tu situación»).
 * El cuestionario manda además el municipio, el horario, sus respuestas y la valoración interna (el visitante no la ve).
 * Va en la raíz de la web (public_html/enviar.php) y manda los datos por correo con mail() de PHP.
 *
 * Plantilla: src/php/enviar.php. Los valores entre {{ }} los rellena «npm run build» con lo que hay en
 * contenido/sitio.json y contenido/contacto.json. No edites site/enviar.php a mano.
 *
 * Antispam sin servicios externos:
 *   - Campo trampa oculto («web»): las personas no lo ven; si llega relleno, es un robot.
 *   - Tiempo mínimo: si el formulario se envía en menos de unos segundos desde que se abrió la página, es un robot.
 *   - Límite de envíos por IP (por hora y por día) y límite total diario.
 *     Las IP no se guardan: se guarda una huella cifrada (hash con sal) que se borra sola al pasar 24 h.
 * No usa cookies ni sesiones.
 */

declare(strict_types=1);
date_default_timezone_set('Europe/Madrid');

const DESTINO        = 'contacto@stopsubastas.com';
const REMITENTE      = 'contacto@stopsubastas.com';      // Debe ser un buzón real del dominio (en Hostinger).
const NOMBRE_REMITE  = 'Web STOP Subastas';
const ASUNTO         = 'Petición de cita gratuita';
const MAX_POR_HORA   = 3;     // envíos por IP en una hora
const MAX_POR_DIA    = 6;      // envíos por IP en 24 horas
const MAX_TOTAL_DIA  = 150;    // envíos de toda la web en 24 horas (protege el cupo de correo)
const SEGUNDOS_MIN   = 3;                    // un humano tarda más que esto en rellenar el formulario
const SITUACIONES    = ['Soy el propietario', 'Soy el ex propietario', 'Soy avalista', 'Soy familiar del propietario', 'Soy inquilino', 'Vivo en la vivienda sin contrato y quiero regularizar mi situación', 'Otra situación'];
const VALORACIONES   = ['Particular', 'URGENTE', 'Hay que verlo', 'A tiempo', 'URGENTE · Subasta señalada', 'Propietario · Ya subastada', 'Propietario · Vale más de lo que debe', 'Propietario · Debe lo mismo o más', 'Propietario · No sabe valor o deuda', 'URGENTE · Fecha de lanzamiento', 'Ex propietario · Quiere quedarse', 'Ex propietario · Quiere irse', 'Ex propietario · No lo tiene claro', 'Avalista · Con contacto', 'Avalista · Sin contacto', 'Avalista · Sin bienes', 'URGENTE · Avalista con subasta o embargo', 'Familiar · Propietario en vida', 'Familiar · Propietario fallecido', 'URGENTE · Familiar con fecha fijada', 'Inquilino · Quiere comprar', 'Inquilino · Quiere seguir de alquiler', 'Inquilino · Quiere irse', 'Inquilino · No lo tiene claro', 'URGENTE · Inquilino con fecha', 'Vive sin contrato · Vivienda de un particular', 'Vive sin contrato · Quiere alquiler', 'Vive sin contrato · Quiere comprar', 'Vive sin contrato · Quiere irse', 'Vive sin contrato · No lo tiene claro', 'URGENTE · Sin contrato con fecha'];
const ULTIMOS        = ['Nada todavía', 'Cartas, llamadas o visitas', 'Un papel del juzgado (demanda, requerimiento o notificación)', 'Una fecha de subasta o para dejar la vivienda', 'Un embargo de nómina o de cuentas', 'No lo sé'];         // «¿Qué es lo último que te ha llegado?»
const URGENTES       = ['Un papel del juzgado (demanda, requerimiento o notificación)', 'Una fecha de subasta o para dejar la vivienda', 'Un embargo de nómina o de cuentas'];        // las que ponen [URGENTE] en el asunto
const CUANDOS        = ['48 HORAS', '7 DÍAS', '15 DÍAS', '30 DÍAS', '+30 DÍAS', 'SIN FECHA', 'PLAZO JUDICIAL'];         // «¿Cuándo es?» del cuestionario: va en el asunto
const TEXTOS         = ['ok' => 'Recibido. Te contactamos en menos de 24 h.', 'datos' => 'Revisa los datos marcados y la casilla de privacidad.', 'limite' => 'Ya hemos recibido varias peticiones desde tu conexión. Si es urgente, llámanos al 603 67 80 93 o al 641 00 23 43, o escríbenos por WhatsApp al 603 67 80 93.', 'saturado' => 'No hemos podido enviar tu petición. Llámanos al 603 67 80 93 o al 641 00 23 43, o escríbenos por WhatsApp al 603 67 80 93.', 'envio' => 'No hemos podido enviar tu petición. Llámanos al 603 67 80 93 o al 641 00 23 43, o escríbenos por WhatsApp al 603 67 80 93.', 'error' => 'No hemos podido enviar tu petición. Llámanos al 603 67 80 93 o al 641 00 23 43, o escríbenos por WhatsApp al 603 67 80 93.'];

/* ───────── Respuesta: JSON para la web (JavaScript) o página sencilla si el navegador no usa JavaScript ───────── */
function responder(bool $ok, string $clave, int $estado = 200): void
{
    $msg = TEXTOS[$clave] ?? TEXTOS['error'];
    http_response_code($estado);
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    if (str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json')) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'codigo' => $clave, 'mensaje' => $msg], JSON_UNESCAPED_UNICODE);
        exit;
    }
    header('Content-Type: text/html; charset=utf-8');
    $m = htmlspecialchars($msg, ENT_QUOTES, 'UTF-8');
    $t = $ok ? 'Petición recibida' : 'No se ha podido enviar';
    echo "<!doctype html><html lang=\"es\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">"
       . "<meta name=\"robots\" content=\"noindex\"><title>$t | STOP Subastas</title><link rel=\"stylesheet\" href=\"/assets/styles.css\"></head>"
       . "<body><main class=\"wrap\" style=\"padding:64px 20px;max-width:640px\"><p><img src=\"/assets/marca/logo-horizontal.svg\" alt=\"STOP Subastas\" height=\"40\"></p>"
       . "<h1 style=\"font-size:2.2rem;margin-top:32px\">$t</h1><p>$m</p>"
       . "<p><a class=\"btn btn--granate\" href=\"/\">Volver a la web</a></p></main></body></html>";
    exit;
}

/* ───────── Límite de envíos por IP ───────── */
function carpeta_limites(): string
{
    // Preferimos guardar fuera de public_html; si no se puede, en una carpeta protegida junto al script.
    foreach ([dirname(__DIR__) . '/stopsubastas-formulario', __DIR__ . '/.formulario-limites'] as $dir) {
        if (is_dir($dir) || @mkdir($dir, 0750, true)) {
            if (is_writable($dir)) {
                if (str_starts_with($dir, __DIR__) && !is_file("$dir/.htaccess")) {
                    @file_put_contents("$dir/.htaccess", "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Deny from all\n</IfModule>\n");
                }
                return $dir;
            }
        }
    }
    return '';
}

function huella_ip(string $dir): string
{
    $salFile = "$dir/sal.txt";
    if (!is_file($salFile)) @file_put_contents($salFile, bin2hex(random_bytes(32)), LOCK_EX);
    $sal = (string) @file_get_contents($salFile);
    return hash('sha256', $sal . '|' . ($_SERVER['REMOTE_ADDR'] ?? ''));
}

/** Devuelve '' si se puede enviar, o la clave del error. Registra el intento si se permite. */
function comprobar_limites(): string
{
    $dir = carpeta_limites();
    if ($dir === '') return '';           // sin carpeta escribible no bloqueamos a nadie (se avisa en el registro)
    $ahora = time();
    $fh = @fopen("$dir/registro.json", 'c+');
    if (!$fh) return '';
    flock($fh, LOCK_EX);
    $datos = json_decode((string) stream_get_contents($fh), true) ?: [];
    // Borra lo que tenga más de 24 horas.
    foreach ($datos as $k => $marcas) {
        $datos[$k] = array_values(array_filter($marcas, fn($t) => $t > $ahora - 86400));
        if (!$datos[$k]) unset($datos[$k]);
    }
    $yo = huella_ip($dir);
    $mias = $datos[$yo] ?? [];
    $ultimaHora = count(array_filter($mias, fn($t) => $t > $ahora - 3600));
    $total = array_sum(array_map('count', $datos));
    $error = '';
    if ($ultimaHora >= MAX_POR_HORA || count($mias) >= MAX_POR_DIA) $error = 'limite';
    elseif ($total >= MAX_TOTAL_DIA) $error = 'saturado';
    else $datos[$yo][] = $ahora;
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($datos));
    fflush($fh);
    flock($fh, LOCK_UN);
    fclose($fh);
    return $error;
}

/* ───────── Validación ───────── */
function campo(string $nombre, int $max): string
{
    $v = $_POST[$nombre] ?? '';
    if (!is_string($v)) return '';
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $v) ?? '';   // quita caracteres de control
    $v = trim($v);
    return mb_substr($v, 0, $max, 'UTF-8');
}
$linea = fn(string $s): string => trim(preg_replace('/\s+/u', ' ', $s) ?? '');   // una sola línea (sin saltos)

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    responder(false, 'error', 405);
}

// Robots: si rellenan el campo trampa (invisible para las personas) se les responde «ok» sin enviar nada.
// Un envío muy rápido NO se descarta: puede ser una persona con autocompletar. Se envía marcado para revisar.
$trampa = $_POST['web'] ?? '';
if ($trampa !== '') responder(true, 'ok');
$tiempo = (int) ($_POST['t'] ?? -1);                 // milisegundos con la página abierta, lo pone el JavaScript
$rapido = $tiempo >= 0 && $tiempo < SEGUNDOS_MIN * 1000;

$nombre    = $linea(campo('nombre', 100));
$telefono  = $linea(campo('telefono', 30));
$situacion = $linea(campo('situacion', 120));
$mensaje   = campo('mensaje', 3000);
$esDiag    = ($_POST['formulario'] ?? '') === 'diagnostico';
$acepta    = isset($_POST['privacidad']) && $_POST['privacidad'] !== '';
$comercial = isset($_POST['comercial']) && $_POST['comercial'] !== '';
$municipio   = $linea(campo('municipio', 100));
$horario     = $linea(campo('horario', 100));
$valoracion  = $linea(campo('valoracion', 80));
$indicadores = $linea(campo('indicadores', 400));
$respuestas  = campo('respuestas', 5000);
$ultimo      = $linea(campo('ultimo', 120));
if (!in_array($ultimo, ULTIMOS, true)) $ultimo = '';
$cuando      = $linea(campo('cuando', 20));
if (!in_array($cuando, CUANDOS, true)) $cuando = '';
$urgente     = $ultimo !== '' && in_array($ultimo, URGENTES, true);

$malos = mb_strlen($nombre) < 2 || !preg_match('/^[0-9+().\s-]{6,30}$/', $telefono) || !in_array($situacion, SITUACIONES, true) || !$acepta;
if ($esDiag) $malos = $malos || !in_array($valoracion, VALORACIONES, true);
if ($malos) responder(false, 'datos', 422);

$limite = comprobar_limites();
if ($limite !== '') responder(false, $limite, 429);

/* ───────── Correo ───────── */
$cuerpo = "Nueva petición de cita gratuita desde la web.\n\n"
        . ($esDiag ? "RESULTADO DEL CUESTIONARIO: $valoracion\n$indicadores\n\n" : '')
        . "Nombre: $nombre\n"
        . "Teléfono: $telefono\n"
        . ($esDiag && $municipio !== '' ? "Municipio: $municipio\n" : '')
        . ($esDiag && $horario !== '' ? "Mejor horario para llamar: $horario\n" : '')
        . "Situación: $situacion\n"
        . ($ultimo !== '' ? "Lo último que le ha llegado: $ultimo" . ($urgente ? ' (URGENTE)' : '') . "\n" : '')
        . "Formulario: " . ($esDiag ? 'Cuestionario «Tu situación»' : 'Página de contacto') . "\n"
        . "Fecha: " . date('d/m/Y H:i') . "\n\n"
        . ($esDiag ? "Respuestas del cuestionario:\n" . ($respuestas !== '' ? $respuestas : '—') . "\n\n" : '')
        . ($esDiag ? "¿Algo más que debamos saber?\n" : "Mensaje:\n") . ($mensaje !== '' ? $mensaje : '—') . "\n\n"
        . "Ha aceptado la política de privacidad.\n"
        . "Información comercial: " . ($comercial ? 'SÍ quiere recibirla.' : 'no la ha pedido.') . "\n";

$asunto = mb_encode_mimeheader(($rapido ? '[REVISAR: POSIBLE SPAM] ' : '') . ($cuando !== '' ? "[FECHA: $cuando] " : '') . ($urgente ? '[URGENTE] ' : '') . ($esDiag ? "[$valoracion] " : '') . ASUNTO . ' · ' . $situacion, 'UTF-8', 'B', "\r\n");
$cabeceras = implode("\r\n", [
    'From: ' . mb_encode_mimeheader(NOMBRE_REMITE, 'UTF-8', 'B') . ' <' . REMITENTE . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'X-Mailer: stopsubastas.com',
]);

$enviado = @mail(DESTINO, $asunto, $cuerpo, $cabeceras, '-f' . REMITENTE);
if (!$enviado) {
    error_log('STOP Subastas: mail() ha fallado al enviar el formulario.');
    responder(false, 'envio', 500);
}
responder(true, 'ok');
