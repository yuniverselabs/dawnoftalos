<?php
/** @var array<string, mixed> $item */
$resolvedCard = null;
if (isset($item) && is_array($item)) {
    $resolvedCard = $item;
} elseif (isset($card) && is_array($card)) {
    $resolvedCard = $card;
}
if (!is_array($resolvedCard)) {
    return;
}
$card = $resolvedCard;
$cardPublishedRaw = (string) ($card['published_at'] ?? '');
$cardPublishedTimestamp = strtotime($cardPublishedRaw);
$cardPublishedDisplay = $cardPublishedTimestamp !== false ? date('M j, Y', $cardPublishedTimestamp) : $cardPublishedRaw;
$cardType = (string) ($card['type'] ?? '');
$cardImage = (string) ($card['image'] ?? '');
$cardImageAlt = (string) ($card['image_alt'] ?? ((string) ($card['title'] ?? 'Article') . ' cover image'));
?>
<article class="card">
    <?php if ($cardImage !== '' && $cardType !== 'glossary'): ?>
        <a class="card__image-wrap" href="<?= htmlspecialchars((string) $card['url'], ENT_QUOTES, 'UTF-8') ?>">
            <img class="card__image" src="<?= htmlspecialchars($cardImage, ENT_QUOTES, 'UTF-8') ?>" alt="<?= htmlspecialchars($cardImageAlt, ENT_QUOTES, 'UTF-8') ?>">
        </a>
    <?php endif; ?>
    <p class="card-type"><?= htmlspecialchars(strtoupper($cardType), ENT_QUOTES, 'UTF-8') ?></p>
    <h3><a href="<?= htmlspecialchars((string) $card['url'], ENT_QUOTES, 'UTF-8') ?>"><?= htmlspecialchars((string) $card['title'], ENT_QUOTES, 'UTF-8') ?></a></h3>
    <p><?= htmlspecialchars((string) $card['excerpt'], ENT_QUOTES, 'UTF-8') ?></p>
    <p class="meta">
        <time datetime="<?= htmlspecialchars($cardPublishedRaw, ENT_QUOTES, 'UTF-8') ?>"><?= htmlspecialchars($cardPublishedDisplay, ENT_QUOTES, 'UTF-8') ?></time>
    </p>
    <?php if (!empty($card['tags'])): ?>
        <div class="chips">
            <?php foreach (array_slice($card['tags'], 0, 3) as $tag): ?>
                <a class="chip" href="/tag/<?= htmlspecialchars(strtolower(trim((string) preg_replace('/[^a-z0-9]+/i', '-', $tag), '-')), ENT_QUOTES, 'UTF-8') ?>/"><?= htmlspecialchars($tag, ENT_QUOTES, 'UTF-8') ?></a>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>
</article>
