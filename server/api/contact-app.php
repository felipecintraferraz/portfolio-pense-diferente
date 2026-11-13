<?php
declare(strict_types=1);
if (!defined('PD_CONTACT_ENTRY')) { http_response_code(404); exit; }

function reply(int $status, string $message, array $extra = []): never {
    http_response_code($status);
    echo json_encode(['ok' => $status < 300, 'message' => $message] + $extra, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
function field(array $input, string $name, int $max, bool $multiline = false): string {
    if (!isset($input[$name]) || !is_string($input[$name])) return '';
    $value = trim($input[$name]);
    if (!mb_check_encoding($value, 'UTF-8') || mb_strlen($value, 'UTF-8') > $max || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $value)) {
        reply(422, 'Revise os campos e os limites de tamanho.');
    }
    if (!$multiline && preg_match('/[\r\n]/', $value)) reply(422, 'Revise os campos: não são permitidas quebras de linha neste campo.');
    return $value;
}
function database(string $privateDir): PDO {
    $dir = $privateDir . '/state';
    if (!is_dir($dir) && !mkdir($dir, 0700, true) && !is_dir($dir)) throw new RuntimeException('state_directory');
    $db = new PDO('sqlite:' . $dir . '/contact.sqlite', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    chmod($dir . '/contact.sqlite', 0600);
    $db->exec('PRAGMA busy_timeout=5000');
    $db->exec('CREATE TABLE IF NOT EXISTS attempts (ip_hash TEXT NOT NULL, at INTEGER NOT NULL)');
    $db->exec('CREATE INDEX IF NOT EXISTS attempts_at ON attempts(at)');
    $db->exec('CREATE TABLE IF NOT EXISTS submissions (id TEXT PRIMARY KEY, payload_hash TEXT NOT NULL, ip_hash TEXT NOT NULL, status TEXT NOT NULL, at INTEGER NOT NULL)');
    $db->exec('CREATE INDEX IF NOT EXISTS submissions_at ON submissions(at)');
    $db->exec('CREATE TABLE IF NOT EXISTS security_tokens (token_hash TEXT PRIMARY KEY, request_id TEXT NOT NULL, at INTEGER NOT NULL)');
    $db->exec('CREATE INDEX IF NOT EXISTS security_tokens_at ON security_tokens(at)');
    return $db;
}

function contactContext(array $input): string {
    // Optional context can never prevent a commercial request from being delivered.
    if (($input['contextConsent'] ?? false) !== true) return '';
    $context = $input['context'] ?? null;
    if (!is_array($context) || ($context['version'] ?? null) !== 1
        || !is_array($context['events'] ?? null) || !array_is_list($context['events'])
        || count($context['events']) > 20) return '';
    $pages = require __DIR__ . '/metrics-pages.php';
    $lines = [];
    foreach ($context['events'] as $event) {
        if (!is_array($event) || count($event) !== 2 || !in_array($event['kind'] ?? null, ['page', 'project'], true)
            || !is_string($event['path'] ?? null) || !in_array($event['path'], $pages, true)
            || ($event['kind'] === 'project' && !preg_match('~^/projetos/[a-z0-9-]+/$~D', $event['path']))) continue;
        $lines[] = ($event['kind'] === 'project' ? 'Ficha: ' : 'Página: ') . $event['path'];
    }
    return $lines ? "\n\nContexto do atendimento (autorizado no envio):\n" . implode("\n", $lines) : '';
}

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
$method = $_SERVER['REQUEST_METHOD'] ?? '';
if (!in_array($method, ['GET', 'POST'], true)) { header('Allow: GET, POST'); reply(405, 'Método não permitido.'); }
$local = PHP_SAPI === 'cli-server' && in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true);
if (!$local && ($_SERVER['HTTPS'] ?? '') !== 'on') reply(400, 'Use uma conexão HTTPS para enviar sua solicitação.');

$privateDir = getenv('PD_PRIVATE_DIR') ?: dirname($_SERVER['DOCUMENT_ROOT'] ?? dirname(__DIR__)) . '/.private';
$configFile = $privateDir . '/contact-config.php';
try { $config = is_file($configFile) ? require $configFile : []; }
catch (Throwable) { reply(503, 'O envio está indisponível. Escreva para contato@pensediferente.tec.br.'); }
if (!is_array($config)) $config = [];
$origin = $config['origin'] ?? 'https://pensediferente.tec.br';
if (isset($_SERVER['HTTP_ORIGIN']) && $_SERVER['HTTP_ORIGIN'] !== $origin) reply(403, 'Origem da solicitação não autorizada.');
if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') reply(403, 'Origem da solicitação não autorizada.');
$ready = !empty($config['smtp_host']) && !empty($config['smtp_user']) && !empty($config['smtp_password'])
    && !empty($config['smtp_from']) && !empty($config['rate_secret'])
    && strlen((string) $config['rate_secret']) >= 32
    && in_array($config['smtp_encryption'] ?? '', ['tls', 'ssl'], true)
    && ((int) ($config['smtp_port'] ?? 0) >= 1 && (int) $config['smtp_port'] <= 65535)
    && filter_var($config['smtp_from'], FILTER_VALIDATE_EMAIL)
    && is_file($privateDir . '/vendor/autoload.php');
if (!$ready) reply(503, 'O envio pelo formulário está temporariamente indisponível. Escreva para contato@pensediferente.tec.br.');

require __DIR__ . '/turnstile.php';
try { $turnstile = pdTurnstileSettings($privateDir, !$local); }
catch (Throwable) { reply(503, 'A verificação de segurança está indisponível. Tente novamente mais tarde ou use nosso e-mail.'); }

session_name('pd_contact');
session_start(['use_strict_mode' => 1, 'use_only_cookies' => 1, 'cookie_secure' => !$local, 'cookie_httponly' => true, 'cookie_samesite' => 'Strict', 'cookie_lifetime' => 0]);
if ($method === 'GET') {
    // Keep a token stable for one session; another tab never invalidates a form.
    $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
    $_SESSION['issued'] ??= time();
    $token = $_SESSION['csrf'];
    session_write_close();
    reply(200, 'Formulário disponível.', ['token' => $token, 'turnstile' => ['enabled' => $turnstile['enabled'], 'siteKey' => $turnstile['siteKey'], 'action' => $turnstile['action']]]);
}
$token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
$issued = $_SESSION['issued'] ?? 0;
$validToken = is_string($token) && isset($_SESSION['csrf']) && hash_equals($_SESSION['csrf'], $token);
session_write_close();
if (!$validToken) reply(403, 'Sua sessão expirou. Recarregue a página e tente novamente; preserve uma cópia do texto.');
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 18000) reply(413, 'A solicitação excede o tamanho permitido.');
if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') reply(415, 'Formato de solicitação inválido.');
$raw = file_get_contents('php://input', false, null, 0, 18001);
if ($raw === false || strlen($raw) > 18000) reply(413, 'A solicitação excede o tamanho permitido.');
try { $input = json_decode($raw, true, 16, JSON_THROW_ON_ERROR); }
catch (JsonException) { reply(400, 'Não foi possível ler a solicitação.'); }
if (!is_array($input) || array_is_list($input)) reply(422, 'Revise os campos da solicitação.');
if (!empty($input['website'])) reply(422, 'Não foi possível validar a solicitação.');
$name = field($input, 'nome', 100);
$email = field($input, 'email', 254);
$phone = field($input, 'telefone', 30);
$service = field($input, 'interesse', 80);
$message = field($input, 'mensagem', 3000, true);
$context = contactContext($input);
$services = ['Site profissional', 'Página de venda', 'Perfil da Empresa no Google', 'Sistema ou plataforma', 'Automação ou integração', 'Inteligência artificial aplicada', 'Quero ajuda para definir'];
if (mb_strlen($name) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($message) < 10 || !in_array($service, $services, true)) reply(422, 'Informe seu nome, um e-mail válido, o serviço e a descrição do projeto com pelo menos 10 caracteres.');
if ($phone !== '' && !preg_match('/^[+()\d\s.\-]{7,30}$/D', $phone)) reply(422, 'Informe um telefone válido ou deixe o campo vazio.');
$requestId = $_SERVER['HTTP_X_REQUEST_ID'] ?? '';
if (!is_string($requestId) || !preg_match('/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/Di', $requestId)) reply(422, 'Identificador da solicitação inválido. Recarregue a página.');

// Only HMACs and delivery state are stored. Message content never goes into this database.
$hash = hash_hmac('sha256', json_encode([$name, $email, $phone, $service, $message], JSON_UNESCAPED_UNICODE), $config['rate_secret']);
$ipHash = hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? 'unknown', $config['rate_secret']);
$now = time();
try {
    $db = database($privateDir);
    $db->exec('BEGIN IMMEDIATE');
    $delete = $db->prepare('DELETE FROM attempts WHERE at < ?'); $delete->execute([$now - 3600]);
    $delete = $db->prepare('DELETE FROM submissions WHERE at < ?'); $delete->execute([$now - 86400]);
    $delete = $db->prepare('DELETE FROM security_tokens WHERE at < ?'); $delete->execute([$now - 86400]);
    $lookup = $db->prepare('SELECT * FROM submissions WHERE id = ? OR (payload_hash = ? AND ip_hash = ?) ORDER BY at DESC LIMIT 1');
    $lookup->execute([$requestId, $hash, $ipHash]);
    $previous = $lookup->fetch(PDO::FETCH_ASSOC);
    if ($previous && !hash_equals($previous['payload_hash'], $hash)) { $db->exec('COMMIT'); reply(409, 'O conteúdo desta solicitação foi alterado. Recarregue a página antes de tentar novamente.'); }
    if ($previous && $previous['status'] === 'sent') { $db->exec('COMMIT'); reply(200, 'Sua solicitação já foi aceita pelo serviço de e-mail. Não é necessário reenviar.'); }
    if ($previous && in_array($previous['status'], ['pending', 'uncertain'], true)) { $db->exec('COMMIT'); reply(409, 'O envio anterior está em processamento ou aguarda confirmação. Para evitar duplicidade, fale pelo e-mail se precisar de ajuda.'); }
    $limit = $db->prepare('SELECT COUNT(*) FROM attempts WHERE ip_hash = ?'); $limit->execute([$ipHash]);
    $global = (int) $db->query('SELECT COUNT(*) FROM attempts')->fetchColumn();
    if ((int) $limit->fetchColumn() >= 5 || $global >= 60) { $db->exec('COMMIT'); header('Retry-After: 3600'); reply(429, 'Limite temporário de envios atingido. Aguarde ou escreva para nosso e-mail.'); }
    // Count attempts even if SMTP fails or the timing signal rejects a bot.
    $attempt = $db->prepare('INSERT INTO attempts (ip_hash, at) VALUES (?, ?)'); $attempt->execute([$ipHash, $now]);
    if ($now - $issued < 2) { $db->exec('COMMIT'); reply(429, 'Aguarde alguns segundos antes de enviar.'); }
    if ($turnstile['enabled']) {
        $challenge = $input['turnstileToken'] ?? null;
        if (!is_string($challenge) || $challenge === '' || strlen($challenge) > 2048 || preg_match('/[\x00-\x20\x7F]/', $challenge)) {
            $db->exec('COMMIT');
            reply(422, 'Conclua novamente a verificação de segurança antes de enviar. Seus dados foram mantidos.');
        }
        // Claim each challenge once locally as well as checking the provider.
        // No raw token is stored; confirmed commercial duplicates already returned above.
        $tokenHash = hash_hmac('sha256', $challenge, $config['rate_secret']);
        $claim = $db->prepare('INSERT OR IGNORE INTO security_tokens (token_hash, request_id, at) VALUES (?, ?, ?)');
        $claim->execute([$tokenHash, $requestId, $now]);
        if ($claim->rowCount() !== 1) {
            $db->exec('COMMIT');
            reply(422, 'Essa verificação já foi utilizada. Conclua uma nova verificação para enviar. Seus dados foram mantidos.');
        }
    }
    $insert = $db->prepare('INSERT OR REPLACE INTO submissions (id, payload_hash, ip_hash, status, at) VALUES (?, ?, ?, ?, ?)');
    $insert->execute([$requestId, $hash, $ipHash, 'pending', $now]);
    $db->exec('COMMIT');
} catch (Throwable) {
    if (isset($db) && $db->inTransaction()) $db->rollBack();
    error_log('pd_contact state_failure');
    reply(503, 'Não foi possível processar agora. Seus dados foram mantidos; tente novamente mais tarde.');
}

// Rate limiting and the pending claim happen before the external check, outside the DB lock.
// Already-confirmed duplicates returned above, so single-use challenge tokens never duplicate mail.
$verification = pdVerifyTurnstile($input['turnstileToken'] ?? null, $turnstile, (string) parse_url($origin, PHP_URL_HOST), $_SERVER['REMOTE_ADDR'] ?? '', $requestId);
if (!$verification['ok']) {
    try { $update = $db->prepare('UPDATE submissions SET status = ? WHERE id = ?'); $update->execute(['failed', $requestId]); }
    catch (Throwable) { /* Keep pending fail-closed if recording failure is unavailable. */ }
    reply($verification['retryable'] ? 503 : 422, $verification['retryable']
        ? 'Não foi possível concluir a verificação de segurança. Seus dados foram mantidos; tente novamente.'
        : 'Conclua novamente a verificação de segurança antes de enviar. Seus dados foram mantidos.');
}

try {
    require $privateDir . '/vendor/autoload.php';
    // Track DATA so a timeout after transmission never triggers an automatic duplicate.
    $smtp = new class extends \PHPMailer\PHPMailer\SMTP {
        public bool $dataStarted = false;
        public function data($msg_data) { $this->dataStarted = true; return parent::data($msg_data); }
    };
    $mail = new \PHPMailer\PHPMailer\PHPMailer(true);
    $mail->setSMTPInstance($smtp);
    $mail->isSMTP();
    $mail->Host = $config['smtp_host'];
    $mail->Port = (int) $config['smtp_port'];
    $mail->SMTPAuth = true;
    $mail->Username = $config['smtp_user'];
    $mail->Password = $config['smtp_password'];
    $mail->SMTPSecure = $config['smtp_encryption'];
    $mail->SMTPDebug = 0;
    $mail->Timeout = 12;
    $mail->Timelimit = 25;
    $mail->CharSet = 'UTF-8';
    $mail->Encoding = 'base64';
    if (!empty($config['smtp_ca_file'])) $mail->SMTPOptions = ['ssl' => ['cafile' => $config['smtp_ca_file'], 'verify_peer' => true, 'verify_peer_name' => true]];
    $mail->setFrom($config['smtp_from'], 'Pense Diferente · Site');
    $mail->addAddress('contato@pensediferente.tec.br');
    $mail->addReplyTo($email, $name);
    $mail->Subject = 'Solicitação comercial · ' . $service;
    $mail->isHTML(false);
    $mail->Body = "Solicitação recebida pelo site Pense Diferente\n\nNome: {$name}\nE-mail: {$email}\nTelefone/WhatsApp: " . ($phone ?: 'Não informado') . "\nServiço: {$service}\n\nDescrição do projeto:\n{$message}{$context}\n\nReferência: {$requestId}";
    $mail->MessageID = '<' . $requestId . '@pensediferente.tec.br>';
    $mail->send();
    $update = $db->prepare('UPDATE submissions SET status = ? WHERE id = ?'); $update->execute(['sent', $requestId]);
    // Optional aggregate metric cannot change the contact response or retry semantics.
    try { require_once __DIR__ . '/metrics-store.php'; pdMetricsAcceptedContact(); }
    catch (Throwable) { error_log('pd_metrics aggregate_unavailable'); }
    reply(200, 'Sua solicitação foi aceita pelo serviço de e-mail. Obrigado pelo contato!');
} catch (Throwable) {
    $state = isset($smtp) && $smtp->dataStarted ? 'uncertain' : 'failed';
    try { $update = $db->prepare('UPDATE submissions SET status = ? WHERE id = ?'); $update->execute([$state, $requestId]); }
    catch (Throwable) { /* pending remains fail-closed if recording the result fails */ }
    error_log('pd_contact delivery_' . $state);
    reply($state === 'uncertain' ? 409 : 503, $state === 'uncertain'
        ? 'O serviço não confirmou o resultado do envio. Para evitar duplicidade, aguarde ou fale diretamente por e-mail.'
        : 'O serviço de e-mail está indisponível. Seus dados foram mantidos. Tente novamente ou escreva para contato@pensediferente.tec.br.');
}
