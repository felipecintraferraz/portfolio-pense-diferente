<?php
declare(strict_types=1);
define('PD_CONTACT_ENTRY', true);
require dirname(__DIR__) . '/dist/api/turnstile.php';
$count = 0;
function check(bool $value, string $label): void {
    global $count;
    if (!$value) throw new RuntimeException($label);
    $count++;
}
$settings = ['enabled' => true, 'siteKey' => 'synthetic-site-key', 'secretKey' => 'synthetic-secret-key', 'action' => 'contact'];
$good = ['success' => true, 'hostname' => 'pensediferente.tec.br', 'action' => 'contact'];
$id = 'be156988-5950-4ffb-893c-950e5a6b2d40';
$invoke = static function (mixed $token, array $data, int $status = 200) use ($settings, $id): array {
    return pdVerifyTurnstile($token, $settings, 'pensediferente.tec.br', '127.0.0.1', $id,
        static fn(array $fields): array => ['status' => $status, 'body' => json_encode($data)]);
};
check($invoke('valid-token', $good)['ok'], 'accept verified hostname and action');
check(!$invoke('valid-token', array_replace($good, ['hostname' => 'other.example']))['ok'], 'reject hostname mismatch');
check(!$invoke('valid-token', array_replace($good, ['action' => 'login']))['ok'], 'reject action mismatch');
check(!$invoke('valid-token', ['success' => 1])['ok'], 'require strict boolean success');
foreach (['invalid-input-response', 'timeout-or-duplicate', 'missing-input-response'] as $error) {
    $r = $invoke('bad-token', ['success' => false, 'error-codes' => [$error]]);
    check(!$r['ok'] && !$r['retryable'], 'reject invalid, expired or consumed token');
}
foreach (['internal-error', 'missing-input-secret', 'invalid-input-secret'] as $error) {
    $r = $invoke('token', ['success' => false, 'error-codes' => [$error]]);
    check(!$r['ok'] && $r['retryable'], 'service failure remains retryable without bypass');
}
check($invoke('token', $good, 503)['retryable'], 'reject provider HTTP error');
foreach (['', 'broken-json', 'null', str_repeat('a', 16385)] as $body) {
    $r = pdVerifyTurnstile('token', $settings, 'pensediferente.tec.br', '', $id, static fn($fields) => ['status' => 200, 'body' => $body]);
    check(!$r['ok'] && $r['retryable'], 'reject malformed provider response');
}
foreach (['', str_repeat('a', 2049), ['array'], "bad\ntoken"] as $bad) {
    $r = pdVerifyTurnstile($bad, $settings, 'pensediferente.tec.br', '', $id, static fn($fields) => throw new RuntimeException('transport must not run'));
    check(!$r['ok'] && !$r['retryable'], 'reject malformed token before external request');
}
$r = pdVerifyTurnstile('token', $settings, 'pensediferente.tec.br', '', $id, static fn($fields) => throw new RuntimeException('timeout'));
check(!$r['ok'] && $r['retryable'], 'network failure is closed and retryable');
$calls = [];
$transport = static function ($fields) use (&$calls, $good) { $calls[] = $fields; return ['status' => 200, 'body' => json_encode($good)]; };
foreach (['token-a', 'token-a', 'token-b'] as $token) pdVerifyTurnstile($token, $settings, 'pensediferente.tec.br', 'invalid-ip', $id, $transport);
check($calls[0]['idempotency_key'] === $calls[1]['idempotency_key'], 'retry verification UUID is stable');
check($calls[0]['idempotency_key'] !== $calls[2]['idempotency_key'], 'fresh challenge has its own verification UUID');
check((bool) preg_match('/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-8[a-f0-9]{3}-[a-f0-9]{12}$/D', $calls[0]['idempotency_key']), 'verification key is UUID v4');
check(!isset($calls[0]['remoteip']), 'omit invalid IP');
check($calls[0]['secret'] === $settings['secretKey'] && $calls[0]['response'] === 'token-a', 'provider receives only configured credential and token');
$dir = sys_get_temp_dir() . '/pd-turnstile-' . bin2hex(random_bytes(8));
mkdir($dir, 0700);
try {
    try { pdTurnstileSettings($dir, true); check(false, 'required configuration'); }
    catch (RuntimeException) { check(true, 'production fails closed without keys'); }
    file_put_contents($dir . '/turnstile.env', "TURNSTILE_SITE_KEY=synthetic-site-key\nTURNSTILE_SECRET_KEY=synthetic-secret-key\n");
    $loaded = pdTurnstileSettings($dir, true);
    check($loaded['enabled'] && $loaded['secretKey'] === $settings['secretKey'], 'load imported dotenv as data');
} finally { @unlink($dir . '/turnstile.env'); rmdir($dir); }
echo json_encode(['checks' => $count, 'result' => 'passed', 'externalRequests' => 0]), PHP_EOL;
