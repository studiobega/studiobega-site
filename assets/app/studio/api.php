<?php
// Relais de l'app studio : l'app parle à Airtable par ici, sans passer par Make (zéro crédit).
// Make ne garde que Claude (a=claude) et l'envoi de mails (a=mail) : l'app les appelle directement.
// Le jeton Airtable est dans cle-api.php, écrit au déploiement depuis les secrets GitHub (jamais dans le dépôt).
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

// la clé de l'app n'est pas stockée : seulement son empreinte
$CLE = '3978ee1decd46a059375787681238c618d8dd39e41012842b907537ecd9772c9';
$BASE = 'app96I5oQRuFkzTbc';

// relevé de la fréquentation, sans clé : ne renvoie rien d'autre que « ok », une fois par heure au plus (appelé à chaque publication du site, donc chaque nuit)
if (isset($_GET['a']) && $_GET['a'] === 'stats-maj') {
  $f = dirname(__DIR__, 4) . '/bega-stats/site.json';
  if (!is_file($f) || time() - filemtime($f) > 3600) { require __DIR__ . '/stats.php'; stats_site(true); }
  echo '{"ok":1}'; exit;
}

$in = $_SERVER['REQUEST_METHOD'] === 'POST' ? $_POST : $_GET;
$k = isset($in['k']) ? (string)$in['k'] : '';
if (!hash_equals($CLE, hash('sha256', $k))) { http_response_code(403); echo '{"error":"cle"}'; exit; }

function appel($method, $url, $headers = [], $body = null) {
  $ch = curl_init($url);
  curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true, CURLOPT_CUSTOMREQUEST => $method, CURLOPT_TIMEOUT => 25,
    CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 4, CURLOPT_HTTPHEADER => $headers,
    CURLOPT_USERAGENT => 'Mozilla/5.0 (BEGA studio)'
  ]);
  if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
  $out = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
  return [$code ?: 502, $out === false ? '' : $out];
}

$a = isset($in['a']) ? (string)$in['a'] : '';

// schéma des tables (écrit au déploiement) : pour Claude dans l'app
if ($a === 'schema') { $s = @include __DIR__ . '/schema-bega.php'; echo is_string($s) ? $s : '{}'; exit; }

// fréquentation réelle du site (Communication › Analyse) : totaux par jour, calculés depuis les journaux du serveur
if ($a === 'stats') {
  require __DIR__ . '/stats.php'; $f = dirname(__DIR__, 4) . '/bega-stats/site.json';
  $D = stats_site(!is_file($f) || time() - filemtime($f) > 900); unset($D['bega']);
  echo json_encode($D, JSON_UNESCAPED_SLASHES); exit;
}

// lire une page web (rivière, image d'aperçu d'un événement…) : http(s) public seulement
if ($a === 'web') {
  $u = isset($in['u']) ? (string)$in['u'] : '';
  $h = parse_url($u, PHP_URL_HOST);
  if (!preg_match('~^https?://~i', $u) || !$h || preg_match('~^(localhost|127\.|10\.|192\.168\.|169\.254\.|\[)~i', $h)) { http_response_code(400); echo '{"error":"url"}'; exit; }
  [$c, $o] = appel('GET', $u);
  header('Content-Type: text/plain; charset=utf-8'); http_response_code($c >= 400 ? 502 : 200); echo $o; exit;
}

// lecture / écriture Airtable : seulement avec le jeton (sinon l'app passe par Make)
$cfg = @include __DIR__ . '/cle-api.php';
if (!is_array($cfg) || empty($cfg['t'])) { http_response_code(500); echo '{"error":"config"}'; exit; }

$t = isset($in['t']) ? (string)$in['t'] : '';
if (!preg_match('~^tbl[A-Za-z0-9]{14}$~', $t)) { http_response_code(400); echo '{"error":"table"}'; exit; }
$url = "https://api.airtable.com/v0/$BASE/$t";
$H = ['Authorization: Bearer ' . $cfg['t'], 'Content-Type: application/json'];
$q = isset($in['q']) ? (string)$in['q'] : '';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  [$c, $o] = appel('GET', $url . ($q !== '' ? '?' . $q : ''), $H);
} else {
  $m = strtoupper($a);
  if (!in_array($m, ['POST', 'PATCH', 'DELETE'], true)) { http_response_code(400); echo '{"error":"action"}'; exit; }
  $b = isset($in['b']) ? (string)$in['b'] : '{}';
  [$c, $o] = appel($m, $url . ($q !== '' ? '?' . $q : ''), $H, $m === 'DELETE' ? null : $b);
}
http_response_code($c);
echo $o !== '' ? $o : '{"error":"vide"}';
