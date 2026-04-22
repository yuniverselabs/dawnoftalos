<?php
/** @var string $query */
/** @var array<int, array<string, mixed>> $results */

$resultCount = count($results);
$escapedQuery = htmlspecialchars($query, ENT_QUOTES, 'UTF-8');
?>
<section class="section search-page">
    <header class="search-page__hero">
        <p class="search-page__code"><?= $query === '' ? 'Search' : 'Results' ?></p>
        <h1 class="search-page__title"><?= $query === '' ? 'Find your next AI breakthrough' : 'Search the latest AI coverage' ?></h1>
        <p class="search-page__subtitle">
            <?php if ($query === ''): ?>
                Search news, glossary terms, tutorials, and tools in one place.
            <?php else: ?>
                <?= $resultCount ?> result(s) for “<?= $escapedQuery ?>”.
            <?php endif; ?>
        </p>
        <form class="search-form search-page__form" action="/search/" method="get">
            <label for="q" class="visually-hidden">Search query</label>
            <input id="q" name="q" type="search" placeholder="Try: prompt engineering, AI ethics, coding assistant..." value="<?= $escapedQuery ?>">
            <button type="submit">Search</button>
        </form>
        <nav class="search-page__links" aria-label="Quick links">
            <a href="/">Home</a>
            <a href="/news/">News</a>
            <a href="/glossary/">Glossary</a>
            <a href="/tutorial/">Tutorials</a>
        </nav>
    </header>

    <?php if ($query === ''): ?>
        <p class="search-page__hint">Start with a topic, tool name, or question to explore all content.</p>
    <?php elseif ($results === []): ?>
        <div class="search-page__empty">
            <p class="search-page__empty-code">0</p>
            <h2>No matches found</h2>
            <p>Try a broader phrase, remove extra words, or browse the latest updates.</p>
            <a class="dot-btn dot-btn--ghost" href="/news/">Browse News</a>
        </div>
    <?php else: ?>
        <section class="search-page__results" aria-label="Search results">
            <h2>Search Results</h2>
            <div class="grid search-page__grid">
                <?php foreach ($results as $item): ?>
                    <?php require __DIR__ . '/partials/card.php'; ?>
                <?php endforeach; ?>
            </div>
        </section>
    <?php endif; ?>
</section>
