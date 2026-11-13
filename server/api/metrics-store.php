<?php
declare(strict_types=1);
if (!defined('PD_METRICS_ENTRY') && !defined('PD_CONTACT_ENTRY')) { http_response_code(404); exit; }

function pdMetricsPrivateDir(): string {
    return getenv('PD_PRIVATE_DIR') ?: dirname($_SERVER['DOCUMENT_ROOT'] ?? dirname(__DIR__)) . '/.private';
}
function pdMetricsConfig(): array {
    $file = pdMetricsPrivateDir() . '/metrics-config.php';
    $config = is_file($file) ? require $file : [];
    if (!is_array($config) || strlen((string) ($config['rate_secret'] ?? '')) < 32
        || empty($config['dashboard_user']) || empty($config['dashboard_password_hash'])) {
        throw new RuntimeException('metrics_not_configured');
    }
    return $config;
}
function pdMetricsDatabase(): PDO {
    $dir = pdMetricsPrivateDir() . '/metrics';
    if (!is_dir($dir) && !mkdir($dir, 0700, true) && !is_dir($dir)) throw new RuntimeException('metrics_directory');
    $db = new PDO('sqlite:' . $dir . '/aggregate.sqlite', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    chmod($dir . '/aggregate.sqlite', 0600);
    $db->exec('PRAGMA busy_timeout=2000');
    $db->exec('CREATE TABLE IF NOT EXISTS totals (day TEXT NOT NULL, page TEXT NOT NULL, event TEXT NOT NULL, target TEXT NOT NULL, total INTEGER NOT NULL, PRIMARY KEY(day,page,event,target))');
    $db->exec('CREATE TABLE IF NOT EXISTS throttles (key TEXT PRIMARY KEY, at INTEGER NOT NULL, total INTEGER NOT NULL)');
    return $db;
}
function pdMetricsPrune(PDO $db): void {
    // Today plus the preceding 89 UTC calendar days: at most 90 days of buckets.
    $db->prepare('DELETE FROM totals WHERE day < ?')->execute([gmdate('Y-m-d', time() - 89 * 86400)]);
    $db->prepare('DELETE FROM throttles WHERE at < ?')->execute([time() - 3600]);
}
function pdMetricsThrottle(PDO $db, array $config, string $purpose, int $maximum): bool {
    // Short-lived HMAC only for abuse control; never associated with page counters.
    $bucket = (string) intdiv(time(), 900);
    $key = hash_hmac('sha256', $purpose . '|' . $bucket . '|' . ($_SERVER['REMOTE_ADDR'] ?? ''), $config['rate_secret']);
    $query = $db->prepare('INSERT INTO throttles (key,at,total) VALUES (?,?,1) ON CONFLICT(key) DO UPDATE SET total=total+1');
    $query->execute([$key, time()]);
    $query = $db->prepare('SELECT total FROM throttles WHERE key=?'); $query->execute([$key]);
    return (int) $query->fetchColumn() <= $maximum;
}
function pdMetricsIncrement(PDO $db, string $page, string $event, string $target = ''): void {
    $query = $db->prepare('INSERT INTO totals(day,page,event,target,total) VALUES(?,?,?,?,1) ON CONFLICT(day,page,event,target) DO UPDATE SET total=total+1');
    $query->execute([gmdate('Y-m-d'), $page, $event, $target]);
}
function pdMetricsAcceptedContact(): void {
    // Called only after a NEW SMTP acceptance and persisted sent state.
    // Duplicates, uncertain sends, provider errors and client success UI never count here.
    if (($_SERVER['HTTP_X_PD_METRICS'] ?? '') !== '1' || ($_SERVER['HTTP_DNT'] ?? '') === '1' || ($_SERVER['HTTP_SEC_GPC'] ?? '') === '1') return;
    try {
        pdMetricsConfig(); $db = pdMetricsDatabase(); pdMetricsPrune($db);
        pdMetricsIncrement($db, '/', 'form_accepted');
    } catch (Throwable) { error_log('pd_metrics aggregate_unavailable'); }
}
