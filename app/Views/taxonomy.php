<?php
/** @var string $taxonomy */
/** @var array<string, mixed> $term */
/** @var array<int, array<string, mixed>> $items */
?>
<section class="section">
    <h1><?= htmlspecialchars(ucfirst($taxonomy) . ': ' . $term['name'], ENT_QUOTES, 'UTF-8') ?></h1>
    <p class="muted"><?= (int) $term['count'] ?> matching posts and pages.</p>
    <?php if ($items === []): ?>
        <p>No entries found.</p>
    <?php else: ?>
        <div class="grid">
            <?php foreach ($items as $item): ?>
                <?php require __DIR__ . '/partials/card.php'; ?>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>
</section>
