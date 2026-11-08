<?php
declare(strict_types=1);
// Creates credentials locally, outside the public root; never prints secrets.
$dir = $argv[1] ?? dirname(__DIR__) . '/.private';
if (!is_dir($dir)) mkdir($dir, 0700, true);
if (is_file($dir . '/metrics-config.php')) { echo "Configuração existente preservada.\n"; exit; }
$password = bin2hex(random_bytes(18));
$config = ['origin'=>$argv[2] ?? 'https://pensediferente.tec.br','rate_secret'=>bin2hex(random_bytes(32)),'dashboard_user'=>'pensediferente','dashboard_password_hash'=>password_hash($password, PASSWORD_DEFAULT)];
file_put_contents($dir . '/metrics-config.php', '<?php return ' . var_export($config, true) . ";\n"); chmod($dir . '/metrics-config.php', 0600);
file_put_contents($dir . '/metricas-acesso.txt', "Painel: https://pensediferente.tec.br/metricas/\nUsuário: pensediferente\nSenha: " . $password . "\nGuarde em um gerenciador de senhas. Arquivo privado; não publicar.\n"); chmod($dir . '/metricas-acesso.txt', 0600);
echo "Configuração criada em pasta privada. Acesso salvo em metricas-acesso.txt (0600).\n";
