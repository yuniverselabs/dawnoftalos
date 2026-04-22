<?php

declare(strict_types=1);

spl_autoload_register(static function (string $class): void {
    $prefix = 'App\\';
    if (!str_starts_with($class, $prefix)) {
        return;
    }

    $relativeClass = substr($class, strlen($prefix));
    $path = __DIR__ . '/' . str_replace('\\', '/', $relativeClass) . '.php';

    if (is_file($path)) {
        require_once $path;
    }
});

$config = require __DIR__ . '/../config/site.php';
$siteUrlOverride = getenv('SITE_URL');
if (is_string($siteUrlOverride) && $siteUrlOverride !== '') {
    $config['site_url'] = rtrim($siteUrlOverride, '/');
}

return new App\App($config);
