<?php
// Fréquentation réelle de studiobega.be, tirée des journaux du serveur (ik-logs) — inclus par api.php (a=stats, a=stats-maj).
// Les journaux ne vivent qu'environ un mois : chaque passage range les totaux par jour dans ~/bega-stats/site.json (hors du site, jamais publié).
// Aucune adresse IP n'est gardée : seulement des totaux, et l'empreinte des appareils BEGA pour ne pas se compter soi-même.
// Humain = un vrai navigateur qui ouvre une page, charge le script du site et au moins deux images dans la journée.
//   s = sûr (fournisseur d'accès connu, ou arrivé par Google, Facebook…) · p = probable (adresse sans nom, 20 pages maximum).
//   Écartés : robots déclarés, serveurs et centres de données, appareils BEGA (ceux qui ouvrent l'app studio).
function stats_site($maj = true) {
  @set_time_limit(60); @ini_set('memory_limit', '256M'); $t0 = microtime(true);
  $home = dirname(__DIR__, 4); $logs = "$home/ik-logs"; $dir = "$home/bega-stats"; $fic = "$dir/site.json";
  $D = is_file($fic) ? json_decode((string)file_get_contents($fic), true) : null;
  if (!is_array($D)) $D = ['j' => [], 'bega' => [], 'maj' => ''];
  if (!$maj || !is_dir($logs)) { $D['journaux'] = is_dir($logs); return $D; }
  if (!is_dir($dir)) @mkdir($dir, 0700);
  $lock = @fopen("$dir/verrou", 'c'); if (!$lock || !flock($lock, LOCK_EX | LOCK_NB)) return $D;

  $dep = !empty($D['complet']) ? date('Y-m-d', strtotime($D['complet'] . ' -1 day')) : '0000-00-00';
  $MO = array_flip(['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']);
  $R = '~^\S+ (\S+) \S+ \S+ \[(\d+)/(\w+)/(\d+):[^\]]*\] "(\S+) (\S+)[^"]*" (\d+) \S+ "([^"]*)" "(.*)"$~';
  $BOT = '~bot|crawl|spider|slurp|headless|scan|python|curl|wget|http|probe|check|research|facebookexternal|preview|jetpack|wordpress|censys|scrap|java|go-|axios|node|lighthouse|phantom|monitor|networkingext~i';
  $DEM = '~ChatGPT-User|Claude-User|Perplexity-User|MistralAI-User|DuckAssist~i';
  $IA = '~GPTBot|OAI-SearchBot|ClaudeBot|Claude-SearchBot|anthropic|PerplexityBot|GoogleOther|Google-Extended|meta-external|Bytespider|CCBot|Amazonbot|Applebot|cohere|YouBot|ExaSearch|PetalBot|Qwen|Kimi|DeepSeek~i';
  $DC = '~amazonaws|googleusercontent|ovh|vultr|datapacket|tecnospace|infinitydigital|dataprovider|hwclouds|contabo|hetzner|linode|digitalocean|ny\.adsl~i';

  $J = []; $V = []; $app = [];
  foreach (glob("$logs/access.log*") as $f) {
    if ($dep > '0000-00-00' && filemtime($f) < strtotime($dep) - 86400) continue;
    $h = @gzopen($f, 'rb'); if (!$h) continue;
    while (($l = gzgets($h, 16384)) !== false) {
      if (!preg_match($R, rtrim($l), $m)) continue;
      $j = sprintf('%04d-%02d-%02d', $m[4], $MO[$m[3]] ?? 0, $m[2]); if ($j < $dep) continue;
      $J[$j] = $J[$j] ?? ['q' => 0, 'ia' => 0, 'dem' => 0]; $J[$j]['q']++;
      $ua = $m[9]; $ip = $m[1]; $p = explode('?', $m[6])[0]; $ok = $m[7] === '200' || $m[7] === '304';
      if (preg_match($DEM, $ua)) { $J[$j]['dem']++; continue; }
      if (preg_match($IA, $ua)) { $J[$j]['ia']++; continue; }
      if ($ok && strncmp($p, '/app/studio/', 12) === 0 && preg_match('~Macintosh|iPhone|iPad~', $ua)) $app[$ip] = ($app[$ip] ?? 0) + 1;
      if (strpos($ua, 'Mozilla') === false || preg_match($BOT, $ua)) continue;
      $k = "$j|$ip|$ua"; if (!isset($V[$k])) $V[$k] = ['j' => $j, 'ip' => $ip, 'n' => 0, 'js' => 0, 'im' => 0, 'src' => '', 'pg' => []];
      $v = &$V[$k];
      $fin = substr($p, strrpos($p, '/') + 1);
      if ($ok && strncmp($p, '/app', 4) !== 0 && ($fin === '' || strpos($fin, '.') === false)) { $v['n']++; $v['pg'][$p] = ($v['pg'][$p] ?? 0) + 1; }
      if (strpos($p, 'site.js') !== false || strpos($p, 'build.json') !== false) $v['js'] = 1;
      if (strncmp($p, '/img/', 5) === 0) $v['im']++;
      if ($v['src'] === '' && preg_match('~^https?://([^/]+)~', $m[8], $r) && strpos($r[1], 'studiobega') === false && strpos($r[1], 'infomaniak') === false) $v['src'] = $r[1];
      unset($v);
    }
    gzclose($h);
  }
  foreach ($app as $ip => $n) if ($n > 5) $D['bega'][substr(sha1("bega$ip"), 0, 12)] = 1;

  $P = []; foreach ($V as $v) if ($v['n'] && $v['js'] && $v['im'] > 1) $P[$v['j']][] = $v; unset($V);
  ksort($J); $complet = $D['complet'] ?? '';
  foreach ($J as $j => $tot) {
    if (microtime(true) - $t0 > 40) break; // la suite au prochain passage
    $o = ['q' => $tot['q'], 'ia' => $tot['ia'], 'dem' => $tot['dem'], 's' => 0, 'p' => 0, 'pg' => 0, 'src' => [], 'top' => []];
    foreach ($P[$j] ?? [] as $v) {
      if (isset($D['bega'][substr(sha1('bega' . $v['ip']), 0, 12)])) continue;
      $n = @gethostbyaddr($v['ip']); $n = ($n && $n !== $v['ip']) ? $n : '';
      if ($n !== '' && preg_match($DC, $n)) continue;
      $s = $v['src'];
      $c = $s === '' ? 'direct' : (strpos($s, 'google') !== false ? 'google' : (preg_match('~facebook|fb\.~', $s) ? 'facebook' : (strpos($s, 'instagram') !== false ? 'instagram' : (preg_match('~linkedin|lnkd~', $s) ? 'linkedin' : (preg_match('~chatgpt|openai|perplexity|gemini|copilot|claude~', $s) ? 'ia' : (preg_match('~bing|yahoo|ecosia|duckduck|qwant|lilo|brave~', $s) ? 'moteur' : 'autre'))))));
      if ($n !== '' || !in_array($c, ['direct', 'autre'], true)) $o['s']++;
      elseif ($v['n'] <= 20) $o['p']++;
      else continue;
      $o['pg'] += $v['n']; $o['src'][$c] = ($o['src'][$c] ?? 0) + 1;
      foreach ($v['pg'] as $p => $x) $o['top'][$p] = ($o['top'][$p] ?? 0) + $x;
    }
    arsort($o['top']); $o['top'] = array_slice($o['top'], 0, 12, true);
    // un jour déjà relevé en entier ne peut pas perdre de lignes (journaux effacés entre-temps)
    if (!isset($D['j'][$j]['q']) || $o['q'] >= $D['j'][$j]['q']) $D['j'][$j] = $o;
    $complet = $j;
  }
  ksort($D['j']); $D['complet'] = $complet; $D['maj'] = date('c');
  $tmp = "$fic.tmp"; if (@file_put_contents($tmp, json_encode($D, JSON_UNESCAPED_SLASHES)) !== false) @rename($tmp, $fic);
  flock($lock, LOCK_UN);
  return $D;
}
