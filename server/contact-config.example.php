<?php
// Copy to DOMAIN_ROOT/.private/contact-config.php (0600). Never place it in public_html.
// Confirm every SMTP parameter with the real mailbox provider; do not guess.
return [
    'origin' => 'https://pensediferente.tec.br',
    'smtp_host' => '',
    'smtp_port' => 0,
    'smtp_encryption' => '', // tls (STARTTLS) or ssl (implicit TLS)
    'smtp_user' => '',
    'smtp_password' => '',
    'smtp_from' => '', // authenticated and authorized domain sender
    'rate_secret' => '', // at least 32 random bytes, generated at provisioning
];
