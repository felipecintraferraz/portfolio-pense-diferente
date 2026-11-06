<?php
declare(strict_types=1);
if (!defined('PD_CONTACT_ENTRY')) { http_response_code(404); exit; }

/** The imported dotenv file is data, never executed or interpolated. */
function pdTurnstileSettings(string $privateDir, bool $required): array {
    $path = $privateDir . '/turnstile.env';
    $values = [];
    if (is_file($path)) {
        $values = @parse_ini_file($path, false, INI_SCANNER_RAW);
        if (!is_array($values)) throw new RuntimeException('turnstile_configuration');
    }
    $site = $values['TURNSTILE_SITE_KEY'] ?? (getenv('TURNSTILE_SITE_KEY') ?: '');
    $secret = $values['TURNSTILE_SECRET_KEY'] ?? (getenv('TURNSTILE_SECRET_KEY') ?: '');
    $enabled = $required || $site !== '' || $secret !== '';
    if ($enabled && (!is_string($site) || !is_string($secret)
        || !preg_match('/^[A-Za-z0-9_-]{10,256}$/D', $site)
        || !preg_match('/^[A-Za-z0-9_-]{10,256}$/D', $secret)
        || !function_exists('curl_init'))) {
        throw new RuntimeException('turnstile_configuration');
    }
    return ['enabled' => $enabled, 'siteKey' => $site, 'secretKey' => $secret, 'action' => 'contact'];
}

/** Fixed HTTPS endpoint; no visitor-controlled URL, redirects or disabled TLS checks. */
function pdTurnstileTransport(array $fields): array {
    $curl = curl_init('https://challenges.cloudflare.com/turnstile/v0/siteverify');
    curl_setopt_array($curl, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => http_build_query($fields, '', '&', PHP_QUERY_RFC3986),
        CURLOPT_HTTPHEADER => ['Content-Type: application/x-www-form-urlencoded', 'Accept: application/json'],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 4,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_WRITEFUNCTION => static function ($handle, string $chunk) use (&$body): int {
            $body ??= '';
            if (strlen($body) + strlen($chunk) > 16384) return 0;
            $body .= $chunk;
            return strlen($chunk);
        },
    ]);
    $body = '';
    $success = curl_exec($curl) !== false;
    $status = (int) curl_getinfo($curl, CURLINFO_HTTP_CODE);
    curl_close($curl);
    return ['status' => $success ? $status : 0, 'body' => $body];
}

/** Optional transport is dependency injection for isolated tests, never set from HTTP/config. */
function pdVerifyTurnstile(mixed $token, array $settings, string $hostname, string $ip, string $requestId, ?callable $transport = null): array {
    if (!$settings['enabled']) return ['ok' => true, 'retryable' => false];
    if (!is_string($token) || $token === '' || strlen($token) > 2048 || preg_match('/[\x00-\x20\x7F]/', $token)) {
        return ['ok' => false, 'retryable' => false];
    }
    // A new challenge gets a new verification UUID while the commercial request keeps its ID.
    $digest = hash('sha256', $requestId . ':' . $token);
    $verificationId = substr($digest, 0, 8) . '-' . substr($digest, 8, 4) . '-4' . substr($digest, 13, 3) . '-8' . substr($digest, 17, 3) . '-' . substr($digest, 20, 12);
    $fields = ['secret' => $settings['secretKey'], 'response' => $token, 'idempotency_key' => $verificationId];
    if (filter_var($ip, FILTER_VALIDATE_IP)) $fields['remoteip'] = $ip;
    try {
        $response = ($transport ?? 'pdTurnstileTransport')($fields);
        if (($response['status'] ?? 0) !== 200 || !is_string($response['body'] ?? null) || strlen($response['body']) > 16384) return ['ok' => false, 'retryable' => true];
        $data = json_decode($response['body'] ?? '', true, 16, JSON_THROW_ON_ERROR);
        if (!is_array($data)) return ['ok' => false, 'retryable' => true];
        if (($data['success'] ?? false) !== true) {
            $errors = $data['error-codes'] ?? [];
            $retryable = is_array($errors) && (bool) array_intersect($errors, ['internal-error', 'missing-input-secret', 'invalid-input-secret']);
            return ['ok' => false, 'retryable' => $retryable];
        }
        return [
            'ok' => ($data['hostname'] ?? '') === $hostname && ($data['action'] ?? '') === $settings['action'],
            'retryable' => false,
        ];
    } catch (Throwable) {
        return ['ok' => false, 'retryable' => true];
    }
}
