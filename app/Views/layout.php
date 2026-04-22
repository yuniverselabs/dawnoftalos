<?php
/** @var array<string, mixed> $config */
/** @var array<string, mixed> $meta */
/** @var string $content */

$metaTitle = (string) ($meta['title'] ?? $config['site_name']);
$metaDescription = (string) ($meta['description'] ?? $config['default_meta_description']);
$metaCanonical = (string) ($meta['canonical'] ?? $config['site_url']);
$metaType = (string) ($meta['type'] ?? 'website');
$metaRobots = (string) ($meta['robots'] ?? 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1');
$metaImagePath = (string) ($meta['image'] ?? $config['default_social_image']);
$metaImage = preg_match('#^https?://#i', $metaImagePath) === 1
    ? $metaImagePath
    : rtrim((string) $config['site_url'], '/') . '/' . ltrim($metaImagePath, '/');
$metaKeywords = (string) ($meta['keywords'] ?? '');
$twitterSite = (string) ($config['twitter_site'] ?? '');

$organizationSchema = [
    '@context' => 'https://schema.org',
    '@type' => 'Organization',
    'name' => $config['organization_name'] ?? $config['site_name'],
    'url' => rtrim((string) $config['site_url'], '/') . '/',
    'logo' => preg_match('#^https?://#i', (string) ($config['organization_logo'] ?? '')) === 1
        ? (string) $config['organization_logo']
        : rtrim((string) $config['site_url'], '/') . '/' . ltrim((string) ($config['organization_logo'] ?? ''), '/'),
];
if (!empty($config['social_profiles']) && is_array($config['social_profiles'])) {
    $organizationSchema['sameAs'] = array_values($config['social_profiles']);
}
?>
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= htmlspecialchars($metaTitle, ENT_QUOTES, 'UTF-8') ?></title>
    <meta name="description" content="<?= htmlspecialchars($metaDescription, ENT_QUOTES, 'UTF-8') ?>">
    <?php if ($metaKeywords !== ''): ?>
        <meta name="keywords" content="<?= htmlspecialchars($metaKeywords, ENT_QUOTES, 'UTF-8') ?>">
    <?php endif; ?>
    <meta name="robots" content="<?= htmlspecialchars($metaRobots, ENT_QUOTES, 'UTF-8') ?>">
    <link rel="canonical" href="<?= htmlspecialchars($metaCanonical, ENT_QUOTES, 'UTF-8') ?>">
    <link rel="alternate" type="application/rss+xml" title="<?= htmlspecialchars((string) $config['site_name'], ENT_QUOTES, 'UTF-8') ?> Feed" href="<?= htmlspecialchars(rtrim((string) $config['site_url'], '/') . '/feed.xml', ENT_QUOTES, 'UTF-8') ?>">
    <meta property="og:title" content="<?= htmlspecialchars($metaTitle, ENT_QUOTES, 'UTF-8') ?>">
    <meta property="og:description" content="<?= htmlspecialchars($metaDescription, ENT_QUOTES, 'UTF-8') ?>">
    <meta property="og:type" content="<?= htmlspecialchars($metaType, ENT_QUOTES, 'UTF-8') ?>">
    <meta property="og:url" content="<?= htmlspecialchars($metaCanonical, ENT_QUOTES, 'UTF-8') ?>">
    <meta property="og:site_name" content="<?= htmlspecialchars((string) $config['site_name'], ENT_QUOTES, 'UTF-8') ?>">
    <meta property="og:image" content="<?= htmlspecialchars($metaImage, ENT_QUOTES, 'UTF-8') ?>">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="<?= htmlspecialchars($metaTitle, ENT_QUOTES, 'UTF-8') ?>">
    <meta name="twitter:description" content="<?= htmlspecialchars($metaDescription, ENT_QUOTES, 'UTF-8') ?>">
    <meta name="twitter:image" content="<?= htmlspecialchars($metaImage, ENT_QUOTES, 'UTF-8') ?>">
    <?php if ($twitterSite !== ''): ?>
        <meta name="twitter:site" content="<?= htmlspecialchars($twitterSite, ENT_QUOTES, 'UTF-8') ?>">
    <?php endif; ?>
    <link rel="stylesheet" href="/assets/css/styles.css">
</head>
<body>
<header class="site-header">
    <div class="container nav-wrap">
        <a class="brand" href="/">
            <img class="brand-logo brand-logo--large" src="/assets/images/legacy-home/logo-large.png" alt="<?= htmlspecialchars($config['site_name'], ENT_QUOTES, 'UTF-8') ?>">
            <img class="brand-logo brand-logo--small" src="/assets/images/legacy-home/logo-small.png" alt="<?= htmlspecialchars($config['site_name'], ENT_QUOTES, 'UTF-8') ?>">
        </a>
        <nav class="main-nav" aria-label="Main navigation">
            <a href="/news/">News</a>
            <a href="/glossary/">Glossary</a>
            <a href="/tutorial/">Tutorials</a>
            <a href="/tools/">Tools</a>
            <a href="/about/">About</a>
            <a href="/search/">Search</a>
        </nav>
    </div>
</header>
<main class="container main-content">
    <?= $content ?>
</main>
<div class="container ad-shell">
    <div class="ad-slot" data-ad-slot="infeed" aria-hidden="true">
        Ad slot reserved
    </div>
</div>
<footer class="site-footer">
    <div class="container site-footer__inner">
        <nav class="site-footer__links" aria-label="Footer navigation">
            <a href="/">Home</a>
            <a href="/news/">News</a>
            <a href="/glossary/">Glossary</a>
            <a href="/tutorial/">Tutorials</a>
            <a href="/tools/">Tools</a>
            <a href="/about/">About</a>
            <a href="/search/">Search</a>
        </nav>
        <p class="site-footer__copy">© <?= date('Y') ?> <?= htmlspecialchars($config['site_name'], ENT_QUOTES, 'UTF-8') ?>. Engineered for fast, secure publishing.</p>
    </div>
</footer>
<?php if (isset($meta['schema']) && is_array($meta['schema'])): ?>
    <script type="application/ld+json"><?= json_encode($meta['schema'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?></script>
<?php endif; ?>
<script type="application/ld+json"><?= json_encode($organizationSchema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?></script>
<?php if (!empty($config['ads']['enabled']) && !empty($config['ads']['client'])): ?>
    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=<?= htmlspecialchars((string) $config['ads']['client'], ENT_QUOTES, 'UTF-8') ?>" crossorigin="anonymous"></script>
<?php endif; ?>
<script src="/assets/js/main.js" defer></script>
</body>
</html>
