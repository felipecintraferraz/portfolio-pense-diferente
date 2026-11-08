<?php
declare(strict_types=1);
ini_set('display_errors', '0');
define('PD_METRICS_ENTRY', true);
require __DIR__ . '/metrics-store.php';
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex, nofollow');
header('Referrer-Policy: no-referrer');
header('X-Content-Type-Options: nosniff');
$local = PHP_SAPI === 'cli-server' && in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1','::1'], true);
if (!$local && ($_SERVER['HTTPS'] ?? '') !== 'on') { http_response_code(400); exit('Use HTTPS.'); }
try { $config = pdMetricsConfig(); $db = pdMetricsDatabase(); pdMetricsPrune($db); }
catch (Throwable) { http_response_code(503); exit('Painel indisponível.'); }
$user = $_SERVER['PHP_AUTH_USER'] ?? ''; $password = $_SERVER['PHP_AUTH_PW'] ?? '';
if (!hash_equals((string) $config['dashboard_user'], $user) || !password_verify($password, (string) $config['dashboard_password_hash'])) {
    if (!pdMetricsThrottle($db, $config, 'dashboard', 20)) { http_response_code(429); header('Retry-After: 900'); exit('Aguarde antes de tentar novamente.'); }
    header('WWW-Authenticate: Basic realm="Pense Diferente - Metricas", charset="UTF-8"');
    http_response_code(401); exit('Autenticação necessária.');
}
$days = in_array((int) ($_GET['dias'] ?? 28), [7,28,90], true) ? (int) ($_GET['dias'] ?? 28) : 28;
$since = gmdate('Y-m-d', time() - ($days - 1) * 86400);
$query = $db->prepare('SELECT page,event,target,SUM(total) AS total FROM totals WHERE day>=? GROUP BY page,event,target ORDER BY total DESC,page,event'); $query->execute([$since]); $rows = $query->fetchAll(PDO::FETCH_ASSOC);
$names = ['page_view'=>'Visualizações de página','scroll_25'=>'Rolagem 25%','scroll_50'=>'Rolagem 50%','scroll_75'=>'Rolagem 75%','scroll_100'=>'Fim do conteúdo','contact_click'=>'Cliques em contato','service_click'=>'Cliques em serviços','case_click'=>'Cliques em cases','guide_click'=>'Cliques em guias','nav_click'=>'Outros links internos','outbound_click'=>'Links externos','form_start'=>'Início do formulário','form_accepted'=>'Solicitações aceitas pelo SMTP'];
function h(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
$views = array_sum(array_map(fn($r) => $r['event'] === 'page_view' ? (int) $r['total'] : 0, $rows));
$accepted = array_sum(array_map(fn($r) => $r['event'] === 'form_accepted' ? (int) $r['total'] : 0, $rows));
?><!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Métricas privadas — Pense Diferente</title><link rel="stylesheet" href="/styles.css?v=seo-20261106"><link rel="icon" href="/assets/marca.svg"></head><body><header class="site-header"><div class="shell header-inner"><a class="brand" href="/"><img src="/assets/marca.svg" width="36" height="36" alt="">Pense Diferente.</a><span class="button-header">Painel privado</span></div></header><main class="page-main"><div class="shell"><div class="page-heading"><p class="eyebrow">MÉTRICAS / CONTAGENS AGREGADAS</p><h1>Comportamento no site.</h1><p class="page-lead">Últimos <?= $days ?> dias, de <?= h($since) ?> até <?= gmdate('Y-m-d') ?>, em UTC.</p></div><nav class="related-links" aria-label="Período"><a class="text-link" href="?dias=7">7 dias</a><a class="text-link" href="?dias=28">28 dias</a><a class="text-link" href="?dias=90">90 dias</a></nav><section class="content-section"><h2><?= $views ?> visualizações · <?= $accepted ?> solicitações aceitas</h2><p>São contagens de eventos, não pessoas únicas ou sessões. Recarregamentos contam novamente. Bloqueadores, JavaScript desativado e preferências de privacidade reduzem a amostra. As rolagens são registradas ao atingir o marco no conteúdo; páginas curtas podem mostrar todos os marcos de imediato.</p><p>Uma solicitação é contada somente após nova aceitação pelo SMTP, se a medição estiver habilitada no navegador. Não comprova leitura ou chegada à caixa de entrada. Não há atribuição à busca orgânica, identificação de visitantes ou gravação de sessões.</p></section><section class="content-section"><h2>Eventos por página e destino</h2><div class="metrics-table-wrap"><table class="metrics-table"><thead><tr><th>Página</th><th>Evento</th><th>Destino</th><th>Total</th></tr></thead><tbody><?php if (!$rows): ?><tr><td colspan="4">Ainda não há eventos no período selecionado.</td></tr><?php endif ?><?php foreach ($rows as $row): ?><tr><td><?= h($row['page']) ?></td><td><?= h($names[$row['event']] ?? $row['event']) ?></td><td><?= h($row['target'] ?: '—') ?></td><td><?= (int) $row['total'] ?></td></tr><?php endforeach ?></tbody></table></div></section><p><a class="text-link" href="/privacidade.html">Política de privacidade →</a></p></div></main></body></html>
