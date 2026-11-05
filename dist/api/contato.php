<?php
/** Public entrypoint. Configuration, mail library and state stay outside public_html. */
declare(strict_types=1);
ini_set('display_errors', '0');
define('PD_CONTACT_ENTRY', true);
require __DIR__ . '/contact-app.php';
