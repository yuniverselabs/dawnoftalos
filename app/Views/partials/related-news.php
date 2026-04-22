<?php
/** @var array<int, array<string, mixed>> $relatedItems */
/** @var string $relatedHeading */
/** @var string $relatedViewAllUrl */
/** @var string $relatedViewAllLabel */

$relatedItems = $relatedItems ?? [];
$relatedHeading = $relatedHeading ?? 'Related News';
$relatedViewAllUrl = $relatedViewAllUrl ?? '/news/';
$relatedViewAllLabel = $relatedViewAllLabel ?? 'View all news';
?>
<section class="related-news">
    <div class="section-head">
        <h2><?= htmlspecialchars($relatedHeading, ENT_QUOTES, 'UTF-8') ?></h2>
        <a href="<?= htmlspecialchars($relatedViewAllUrl, ENT_QUOTES, 'UTF-8') ?>"><?= htmlspecialchars($relatedViewAllLabel, ENT_QUOTES, 'UTF-8') ?></a>
    </div>
    <?php if ($relatedItems === []): ?>
        <p class="muted">No related news available yet.</p>
    <?php else: ?>
        <div class="related-news__grid">
            <?php foreach ($relatedItems as $relatedItem): ?>
                <?php
                $relatedPublishedRaw = (string) ($relatedItem['published_at'] ?? '');
                $relatedPublishedTimestamp = strtotime($relatedPublishedRaw);
                $relatedPublishedDisplay = $relatedPublishedTimestamp !== false ? date('M j, Y', $relatedPublishedTimestamp) : $relatedPublishedRaw;
                $relatedImage = (string) ($relatedItem['image'] ?? '');
                $relatedImageAlt = (string) ($relatedItem['image_alt'] ?? ((string) $relatedItem['title'] . ' cover image'));
                ?>
                <article class="related-news-card">
                    <a class="related-news-card__image-wrap" href="<?= htmlspecialchars((string) $relatedItem['url'], ENT_QUOTES, 'UTF-8') ?>">
                        <img class="related-news-card__image" src="<?= htmlspecialchars($relatedImage, ENT_QUOTES, 'UTF-8') ?>" alt="<?= htmlspecialchars($relatedImageAlt, ENT_QUOTES, 'UTF-8') ?>">
                    </a>
                    <div class="related-news-card__content">
                        <p class="related-news-card__type"><?= htmlspecialchars(strtoupper((string) $relatedItem['type']), ENT_QUOTES, 'UTF-8') ?></p>
                        <h3><a href="<?= htmlspecialchars((string) $relatedItem['url'], ENT_QUOTES, 'UTF-8') ?>"><?= htmlspecialchars((string) $relatedItem['title'], ENT_QUOTES, 'UTF-8') ?></a></h3>
                        <p><?= htmlspecialchars((string) $relatedItem['excerpt'], ENT_QUOTES, 'UTF-8') ?></p>
                        <p class="meta">
                            <time datetime="<?= htmlspecialchars($relatedPublishedRaw, ENT_QUOTES, 'UTF-8') ?>"><?= htmlspecialchars($relatedPublishedDisplay, ENT_QUOTES, 'UTF-8') ?></time>
                        </p>
                    </div>
                </article>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>
</section>
