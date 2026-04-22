<?php
/** @var array<string, mixed> $item */
/** @var array<int, array<string, mixed>> $relatedNews */

$glossaryHtml = (string) ($item['html'] ?? '');
$glossaryHtml = preg_replace('/^\s*<h1\b[^>]*>.*?<\/h1>\s*/is', '', $glossaryHtml, 1) ?? $glossaryHtml;

$excerptText = trim((string) ($item['excerpt'] ?? ''));
if ($excerptText !== '' && preg_match('/^\s*<p\b[^>]*>(.*?)<\/p>\s*/is', $glossaryHtml, $matches) === 1) {
    $firstParagraphText = trim(html_entity_decode(strip_tags((string) $matches[1]), ENT_QUOTES, 'UTF-8'));
    if (strtolower($firstParagraphText) === strtolower($excerptText)) {
        $glossaryHtml = preg_replace('/^\s*<p\b[^>]*>.*?<\/p>\s*/is', '', $glossaryHtml, 1) ?? $glossaryHtml;
    }
}
?>
<article class="glossary-entry">
    <header class="glossary-entry__header">
        <p class="glossary-entry__back">
            <a href="/glossary/">Back to Glossary</a>
        </p>
        <p class="eyebrow">Glossary Term</p>
        <h1><?= htmlspecialchars((string) $item['title'], ENT_QUOTES, 'UTF-8') ?></h1>
        <?php if (!empty($item['excerpt'])): ?>
            <p class="glossary-entry__excerpt"><?= htmlspecialchars((string) $item['excerpt'], ENT_QUOTES, 'UTF-8') ?></p>
        <?php endif; ?>
    </header>

    <div class="glossary-entry__body prose">
        <?= $glossaryHtml ?>
    </div>

    <?php if (!empty($item['tags'])): ?>
        <footer class="glossary-entry__tags">
            <h2>Related Topics</h2>
            <div class="chips">
                <?php foreach ($item['tags'] as $tag): ?>
                    <a class="chip" href="/tag/<?= htmlspecialchars(strtolower(trim((string) preg_replace('/[^a-z0-9]+/i', '-', $tag), '-')), ENT_QUOTES, 'UTF-8') ?>/"><?= htmlspecialchars($tag, ENT_QUOTES, 'UTF-8') ?></a>
                <?php endforeach; ?>
            </div>
        </footer>
    <?php endif; ?>
</article>

<?php
$relatedItems = $relatedNews;
$relatedHeading = 'Related News';
$relatedViewAllUrl = '/news/';
$relatedViewAllLabel = 'View all news';
require __DIR__ . '/partials/related-news.php';
unset($relatedItems, $relatedHeading, $relatedViewAllUrl, $relatedViewAllLabel);
?>
