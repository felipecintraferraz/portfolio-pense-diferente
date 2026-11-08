<?php
declare(strict_types=1);
ini_set('display_errors', '0');
define('PD_METRICS_ENTRY', true);
require __DIR__ . '/metrics-store.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
function metricReply(int $status): never { http_response_code($status); echo json_encode(['ok' => $status < 300]); exit; }
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { header('Allow: POST'); metricReply(405); }
if (($_SERVER['HTTP_DNT'] ?? '') === '1' || ($_SERVER['HTTP_SEC_GPC'] ?? '') === '1') metricReply(204);
$local = PHP_SAPI === 'cli-server' && in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true);
if (!$local && ($_SERVER['HTTPS'] ?? '') !== 'on') metricReply(400);
try { $config = pdMetricsConfig(); } catch (Throwable) { metricReply(503); }
$origin = $config['origin'] ?? 'https://pensediferente.tec.br';
if (($_SERVER['HTTP_ORIGIN'] ?? '') !== $origin || (isset($_SERVER['HTTP_SEC_FETCH_SITE']) && $_SERVER['HTTP_SEC_FETCH_SITE'] !== 'same-origin')) metricReply(403);
if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') metricReply(415);
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 2048) metricReply(413);
$raw = file_get_contents('php://input', false, null, 0, 2049);
if ($raw === false || strlen($raw) > 2048) metricReply(413);
try { $data = json_decode($raw, true, 8, JSON_THROW_ON_ERROR); } catch (Throwable) { metricReply(400); }
$pages = require __DIR__ . '/metrics-pages.php';
if (!is_array($data) || array_is_list($data) || array_diff(array_keys($data), ['page','events'])
    || !is_string($data['page'] ?? null) || !in_array($data['page'], $pages, true)
    || !is_array($data['events'] ?? null) || !array_is_list($data['events']) || count($data['events']) < 1 || count($data['events']) > 12) metricReply(422);
$allowed = ['page_view','scroll_25','scroll_50','scroll_75','scroll_100','contact_click','service_click','case_click','guide_click','nav_click','outbound_click','form_start'];
foreach ($data['events'] as $event) {
    if (!is_array($event) || array_is_list($event) || array_diff(array_keys($event), ['name','target'])
        || !is_string($event['name'] ?? null) || !in_array($event['name'], $allowed, true)
        || !is_string($event['target'] ?? null) || !in_array($event['target'], [...$pages, '', 'email', 'externo'], true)) metricReply(422);
}
try {
    $db = pdMetricsDatabase(); pdMetricsPrune($db);
    $db->exec('BEGIN IMMEDIATE');
    if (!pdMetricsThrottle($db, $config, 'ingest', 60)) { $db->exec('COMMIT'); metricReply(429); }
    $daily = $db->prepare('SELECT COALESCE(SUM(total),0) FROM totals WHERE day=?'); $daily->execute([gmdate('Y-m-d')]);
    if ((int) $daily->fetchColumn() > 100000) { $db->exec('COMMIT'); metricReply(429); }
    foreach ($data['events'] as $event) pdMetricsIncrement($db, $data['page'], $event['name'], $event['target']);
    $db->exec('COMMIT'); metricReply(202);
} catch (Throwable) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    metricReply(503);
}
