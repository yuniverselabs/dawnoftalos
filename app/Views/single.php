<?php
/** @var array<string, mixed> $item */
/** @var array<int, array<string, mixed>> $relatedNews */
$publishedRaw = (string) ($item['published_at'] ?? '');
$publishedTimestamp = strtotime($publishedRaw);
$publishedDisplay = $publishedTimestamp !== false ? date('M j, Y', $publishedTimestamp) : $publishedRaw;
$singleBodyHtml = (string) ($item['html'] ?? '');
$singleBodyHtml = preg_replace('/^\s*<h1\b[^>]*>.*?<\/h1>\s*/is', '', $singleBodyHtml, 1) ?? $singleBodyHtml;
$singleImage = (string) ($item['image'] ?? '');
$singleImageAlt = (string) ($item['image_alt'] ?? ((string) ($item['title'] ?? 'Article') . ' cover image'));
?>
<article class="article">
    <header class="article-header">
        <p class="eyebrow"><?= htmlspecialchars(strtoupper((string) $item['type']), ENT_QUOTES, 'UTF-8') ?></p>
        <h1><?= htmlspecialchars((string) $item['title'], ENT_QUOTES, 'UTF-8') ?></h1>
        <p class="meta">
            <time datetime="<?= htmlspecialchars($publishedRaw, ENT_QUOTES, 'UTF-8') ?>">
                <?= htmlspecialchars($publishedDisplay, ENT_QUOTES, 'UTF-8') ?>
            </time>
            <?php if (!empty($item['categories'])): ?>
                • In
                <?php foreach ($item['categories'] as $idx => $category): ?>
                    <?php if ($idx > 0): ?>, <?php endif; ?>
                    <a href="/category/<?= htmlspecialchars(strtolower(trim((string) preg_replace('/[^a-z0-9]+/i', '-', $category), '-')), ENT_QUOTES, 'UTF-8') ?>/"><?= htmlspecialchars($category, ENT_QUOTES, 'UTF-8') ?></a>
                <?php endforeach; ?>
            <?php endif; ?>
        </p>
    </header>
    <?php if ($singleImage !== ''): ?>
        <figure class="article-hero-image">
            <img src="<?= htmlspecialchars($singleImage, ENT_QUOTES, 'UTF-8') ?>" alt="<?= htmlspecialchars($singleImageAlt, ENT_QUOTES, 'UTF-8') ?>">
        </figure>
    <?php endif; ?>

    <div class="prose">
        <?= $singleBodyHtml ?>
    </div>

    <?php if (!empty($item['tags'])): ?>
        <footer class="article-tags">
            <h2>Tags</h2>
            <div class="chips">
                <?php foreach ($item['tags'] as $tag): ?>
                    <a class="chip" href="/tag/<?= htmlspecialchars(strtolower(trim((string) preg_replace('/[^a-z0-9]+/i', '-', $tag), '-')), ENT_QUOTES, 'UTF-8') ?>/"><?= htmlspecialchars($tag, ENT_QUOTES, 'UTF-8') ?></a>
                <?php endforeach; ?>
            </div>
        </footer>
    <?php endif; ?>
</article>

<?php if (in_array((string) $item['type'], ['news', 'tutorial', 'tools'], true)): ?>
    <?php
    $relatedItems = $relatedNews ?? [];
    $relatedHeading = 'Related News';
    $relatedViewAllUrl = '/news/';
    $relatedViewAllLabel = 'View all news';
    require __DIR__ . '/partials/related-news.php';
    unset($relatedItems, $relatedHeading, $relatedViewAllUrl, $relatedViewAllLabel);
    ?>
<?php endif; ?>
