<?php
/** @var string $label */
/** @var array<int, array<string, mixed>> $items */
/** @var string $searchQuery */

$letters = range('A', 'Z');
?>
<section class="glossary-library" data-glossary-library>
    <header class="glossary-library__header">
        <p class="eyebrow">Glossary</p>
        <h1><?= htmlspecialchars($label, ENT_QUOTES, 'UTF-8') ?></h1>
        <p>Explore core AI terms, concepts, and definitions. Use search or alphabet filters to jump to the topic you need.</p>
    </header>

    <div class="glossary-library__search-wrap">
        <label for="glossarySearch" class="visually-hidden">Search glossary</label>
        <input
            id="glossarySearch"
            class="glossary-library__search"
            type="search"
            placeholder="Search glossary terms..."
            value="<?= htmlspecialchars($searchQuery, ENT_QUOTES, 'UTF-8') ?>"
            data-glossary-search
        >
    </div>

    <nav class="glossary-library__letters" aria-label="Filter glossary terms by letter">
        <button type="button" class="letter-pill is-active" data-letter="ALL" aria-pressed="true">All</button>
        <?php foreach ($letters as $letter): ?>
            <button type="button" class="letter-pill" data-letter="<?= htmlspecialchars($letter, ENT_QUOTES, 'UTF-8') ?>" aria-pressed="false"><?= htmlspecialchars($letter, ENT_QUOTES, 'UTF-8') ?></button>
        <?php endforeach; ?>
    </nav>
    <div class="glossary-library__actions">
        <button type="button" class="letter-pill glossary-library__clear" data-glossary-clear hidden>Clear all filters</button>
    </div>

    <div class="glossary-library__grid" data-glossary-grid>
        <?php foreach ($items as $item): ?>
            <?php
            $plainTitle = preg_replace('/[^A-Za-z0-9]/', '', (string) $item['title']) ?? '';
            $firstLetter = strtoupper(substr($plainTitle, 0, 1));
            if ($firstLetter === '' || !preg_match('/^[A-Z]$/', $firstLetter)) {
                $firstLetter = '#';
            }
            $searchText = mb_strtolower(
                implode(' ', [
                    (string) $item['title'],
                    (string) $item['excerpt'],
                    implode(' ', $item['tags'] ?? []),
                    implode(' ', $item['categories'] ?? []),
                ])
            );
            ?>
            <article
                class="glossary-card"
                data-letter="<?= htmlspecialchars($firstLetter, ENT_QUOTES, 'UTF-8') ?>"
                data-search="<?= htmlspecialchars($searchText, ENT_QUOTES, 'UTF-8') ?>"
            >
                <h2><a href="<?= htmlspecialchars((string) $item['url'], ENT_QUOTES, 'UTF-8') ?>"><?= htmlspecialchars((string) $item['title'], ENT_QUOTES, 'UTF-8') ?></a></h2>
                <p><?= htmlspecialchars((string) $item['excerpt'], ENT_QUOTES, 'UTF-8') ?></p>
                <a class="glossary-card__link" href="<?= htmlspecialchars((string) $item['url'], ENT_QUOTES, 'UTF-8') ?>">Read term</a>
            </article>
        <?php endforeach; ?>
    </div>

    <p class="glossary-library__empty" data-glossary-empty hidden>No glossary terms match your current filters.</p>

    <div class="glossary-library__more">
        <button type="button" class="dot-btn dot-btn--ghost" data-glossary-see-more hidden>See More</button>
    </div>
</section>
