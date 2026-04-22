<?php
/** @var string $label */
/** @var string $type */
/** @var array<int, array<string, mixed>> $items */
?>
<section class="section">
    <h1><?= htmlspecialchars($label, ENT_QUOTES, 'UTF-8') ?></h1>
    <?php if ($type === 'news'): ?>
        <p class="muted">All published news updates in one place.</p>
        <?php if ($items !== []): ?>
            <?php
            $featured = $items[0];
            $latestArticles = array_slice($items, 1);
            $featuredImage = (string) ($featured['image'] ?? '');
            $featuredImageAlt = (string) ($featured['image_alt'] ?? ((string) $featured['title'] . ' cover image'));
            ?>
            <div class="news-archive" data-news-archive>
                <article class="news-archive__featured">
                    <a class="news-archive__featured-image-wrap" href="<?= htmlspecialchars((string) $featured['url'], ENT_QUOTES, 'UTF-8') ?>">
                        <img class="news-archive__featured-image" src="<?= htmlspecialchars($featuredImage, ENT_QUOTES, 'UTF-8') ?>" alt="<?= htmlspecialchars($featuredImageAlt, ENT_QUOTES, 'UTF-8') ?>">
                    </a>
                    <div class="news-archive__featured-content">
                        <?php
                        $featuredPublishedRaw = (string) ($featured['published_at'] ?? '');
                        $featuredPublishedTimestamp = strtotime($featuredPublishedRaw);
                        $featuredPublishedDisplay = $featuredPublishedTimestamp !== false ? date('M j, Y', $featuredPublishedTimestamp) : $featuredPublishedRaw;
                        ?>
                        <p class="news-archive__eyebrow"><?= htmlspecialchars($featuredPublishedDisplay, ENT_QUOTES, 'UTF-8') ?></p>
                        <h2><a href="<?= htmlspecialchars((string) $featured['url'], ENT_QUOTES, 'UTF-8') ?>"><?= htmlspecialchars((string) $featured['title'], ENT_QUOTES, 'UTF-8') ?></a></h2>
                        <p><?= htmlspecialchars((string) $featured['excerpt'], ENT_QUOTES, 'UTF-8') ?></p>
                    </div>
                </article>

                <?php if ($latestArticles !== []): ?>
                    <h2 class="news-archive__latest-title">Latest Articles</h2>
                    <div class="news-archive__grid">
                        <?php foreach ($latestArticles as $newsItem): ?>
                            <?php
                            $newsImage = (string) ($newsItem['image'] ?? '');
                            $newsImageAlt = (string) ($newsItem['image_alt'] ?? ((string) $newsItem['title'] . ' cover image'));
                            ?>
                            <article class="news-archive-card" data-news-card>
                                <a class="news-archive-card__image-wrap" href="<?= htmlspecialchars((string) $newsItem['url'], ENT_QUOTES, 'UTF-8') ?>">
                                    <img class="news-archive-card__image" src="<?= htmlspecialchars($newsImage, ENT_QUOTES, 'UTF-8') ?>" alt="<?= htmlspecialchars($newsImageAlt, ENT_QUOTES, 'UTF-8') ?>">
                                </a>
                                <div class="news-archive-card__content">
                                    <?php
                                    $newsPublishedRaw = (string) ($newsItem['published_at'] ?? '');
                                    $newsPublishedTimestamp = strtotime($newsPublishedRaw);
                                    $newsPublishedDisplay = $newsPublishedTimestamp !== false ? date('M j, Y', $newsPublishedTimestamp) : $newsPublishedRaw;
                                    ?>
                                    <p class="news-archive-card__date"><?= htmlspecialchars($newsPublishedDisplay, ENT_QUOTES, 'UTF-8') ?></p>
                                    <h3><a href="<?= htmlspecialchars((string) $newsItem['url'], ENT_QUOTES, 'UTF-8') ?>"><?= htmlspecialchars((string) $newsItem['title'], ENT_QUOTES, 'UTF-8') ?></a></h3>
                                    <p><?= htmlspecialchars((string) $newsItem['excerpt'], ENT_QUOTES, 'UTF-8') ?></p>
                                </div>
                            </article>
                        <?php endforeach; ?>
                    </div>
                    <div class="news-archive__more" data-news-see-more-anchor>
                        <button type="button" class="dot-btn dot-btn--ghost" data-news-see-more>See More</button>
                    </div>
                <?php endif; ?>
            </div>
        <?php else: ?>
            <p>No content has been published yet.</p>
        <?php endif; ?>
    <?php elseif ($type === 'tools'): ?>
        <?php if ($items !== []): ?>
            <?php
            $popularTools = array_slice($items, 0, 3);
            $allTools = $items;
            ?>
            <div class="tools-archive">
                <header class="tools-archive__hero">
                    <p class="tools-archive__eyebrow">Our Tools</p>
                    <h2>Discover the AI tools worth using right now</h2>
                    <p>From writing and coding to research and operations, these tools help teams move from idea to execution faster.</p>
                </header>

                <section class="tools-archive__popular" aria-label="Popular tools">
                    <h2>Popular Right Now</h2>
                    <div class="tools-archive__popular-grid">
                        <?php foreach ($popularTools as $index => $toolItem): ?>
                            <?php
                            $toolImage = (string) ($toolItem['image'] ?? '');
                            $toolImageAlt = (string) ($toolItem['image_alt'] ?? ((string) $toolItem['title'] . ' cover image'));
                            ?>
                            <article class="tool-spotlight">
                                <a class="tool-spotlight__image-wrap" href="<?= htmlspecialchars((string) $toolItem['url'], ENT_QUOTES, 'UTF-8') ?>">
                                    <img class="tool-spotlight__image" src="<?= htmlspecialchars($toolImage, ENT_QUOTES, 'UTF-8') ?>" alt="<?= htmlspecialchars($toolImageAlt, ENT_QUOTES, 'UTF-8') ?>">
                                </a>
                                <p class="tool-spotlight__number"><?= htmlspecialchars(str_pad((string) ($index + 1), 2, '0', STR_PAD_LEFT), ENT_QUOTES, 'UTF-8') ?></p>
                                <h3><a href="<?= htmlspecialchars((string) $toolItem['url'], ENT_QUOTES, 'UTF-8') ?>"><?= htmlspecialchars((string) $toolItem['title'], ENT_QUOTES, 'UTF-8') ?></a></h3>
                                <p><?= htmlspecialchars((string) $toolItem['excerpt'], ENT_QUOTES, 'UTF-8') ?></p>
                                <a class="tool-spotlight__link" href="<?= htmlspecialchars((string) $toolItem['url'], ENT_QUOTES, 'UTF-8') ?>">View this tool</a>
                            </article>
                        <?php endforeach; ?>
                    </div>
                </section>

                <section class="tools-archive__capabilities" aria-label="Tool categories">
                    <article class="tool-capability">
                        <h3>Content and Communication</h3>
                        <p>Draft, summarize, and repurpose text faster across docs, email, and marketing channels.</p>
                    </article>
                    <article class="tool-capability">
                        <h3>Development and Analysis</h3>
                        <p>Speed up software delivery with coding copilots, debugging assistants, and data-aware helpers.</p>
                    </article>
                    <article class="tool-capability">
                        <h3>Operations and Automation</h3>
                        <p>Connect tools, automate repetitive steps, and keep processes moving with less manual effort.</p>
                    </article>
                </section>

                <section class="tools-archive__all" aria-label="All tools">
                    <h2>All Tool Guides</h2>
                    <div class="tools-archive__all-grid">
                        <?php foreach ($allTools as $toolItem): ?>
                            <?php
                            $toolPublishedRaw = (string) ($toolItem['published_at'] ?? '');
                            $toolPublishedTimestamp = strtotime($toolPublishedRaw);
                            $toolPublishedDisplay = $toolPublishedTimestamp !== false ? date('M j, Y', $toolPublishedTimestamp) : $toolPublishedRaw;
                            $toolImage = (string) ($toolItem['image'] ?? '');
                            $toolImageAlt = (string) ($toolItem['image_alt'] ?? ((string) $toolItem['title'] . ' cover image'));
                            ?>
                            <article class="tool-service-card">
                                <a class="tool-service-card__image-wrap" href="<?= htmlspecialchars((string) $toolItem['url'], ENT_QUOTES, 'UTF-8') ?>">
                                    <img class="tool-service-card__image" src="<?= htmlspecialchars($toolImage, ENT_QUOTES, 'UTF-8') ?>" alt="<?= htmlspecialchars($toolImageAlt, ENT_QUOTES, 'UTF-8') ?>">
                                </a>
                                <p class="tool-service-card__date"><?= htmlspecialchars($toolPublishedDisplay, ENT_QUOTES, 'UTF-8') ?></p>
                                <h3><a href="<?= htmlspecialchars((string) $toolItem['url'], ENT_QUOTES, 'UTF-8') ?>"><?= htmlspecialchars((string) $toolItem['title'], ENT_QUOTES, 'UTF-8') ?></a></h3>
                                <p><?= htmlspecialchars((string) $toolItem['excerpt'], ENT_QUOTES, 'UTF-8') ?></p>
                                <a class="tool-service-card__link" href="<?= htmlspecialchars((string) $toolItem['url'], ENT_QUOTES, 'UTF-8') ?>">Learn about this tool</a>
                            </article>
                        <?php endforeach; ?>
                    </div>
                </section>
            </div>
        <?php else: ?>
            <p>No content has been published yet.</p>
        <?php endif; ?>
    <?php elseif ($type === 'tutorial'): ?>
        <p class="muted">Step-by-step guides to help you apply AI in real work, creative projects, and research.</p>
        <?php if ($items !== []): ?>
            <?php
            $featuredTutorial = $items[0];
            $featuredTutorialImage = (string) ($featuredTutorial['image'] ?? '');
            $featuredTutorialImageAlt = (string) ($featuredTutorial['image_alt'] ?? ((string) $featuredTutorial['title'] . ' cover image'));
            ?>
            <div class="tutorial-archive">
                <article class="tutorial-archive__featured">
                    <a class="tutorial-archive__featured-image-wrap" href="<?= htmlspecialchars((string) $featuredTutorial['url'], ENT_QUOTES, 'UTF-8') ?>">
                        <img class="tutorial-archive__featured-image" src="<?= htmlspecialchars($featuredTutorialImage, ENT_QUOTES, 'UTF-8') ?>" alt="<?= htmlspecialchars($featuredTutorialImageAlt, ENT_QUOTES, 'UTF-8') ?>">
                    </a>
                    <div class="tutorial-archive__featured-content">
                        <p class="tutorial-archive__eyebrow">From idea to execution</p>
                        <h2><a href="<?= htmlspecialchars((string) $featuredTutorial['url'], ENT_QUOTES, 'UTF-8') ?>"><?= htmlspecialchars((string) $featuredTutorial['title'], ENT_QUOTES, 'UTF-8') ?></a></h2>
                        <p><?= htmlspecialchars((string) $featuredTutorial['excerpt'], ENT_QUOTES, 'UTF-8') ?></p>
                        <a class="dot-btn dot-btn--ghost" href="<?= htmlspecialchars((string) $featuredTutorial['url'], ENT_QUOTES, 'UTF-8') ?>">Read tutorial</a>
                    </div>
                </article>

                <section class="tutorial-archive__tracks">
                    <article class="tutorial-track">
                        <h3>Office Workflows</h3>
                        <p>Use AI to summarize meetings, draft documents, and speed up repetitive tasks.</p>
                    </article>
                    <article class="tutorial-track">
                        <h3>Creative &amp; Visual</h3>
                        <p>Learn practical AI approaches for illustration, image prompts, and visual ideation.</p>
                    </article>
                    <article class="tutorial-track">
                        <h3>Technical &amp; Research</h3>
                        <p>Apply AI for coding, discovery, and domain-specific research work with confidence.</p>
                    </article>
                </section>

                <h2 class="tutorial-archive__latest-title">Latest Tutorials</h2>
                <div class="tutorial-archive__grid">
                    <?php foreach ($items as $tutorialItem): ?>
                        <?php
                        $tutorialPublishedRaw = (string) ($tutorialItem['published_at'] ?? '');
                        $tutorialPublishedTimestamp = strtotime($tutorialPublishedRaw);
                        $tutorialPublishedDisplay = $tutorialPublishedTimestamp !== false ? date('M j, Y', $tutorialPublishedTimestamp) : $tutorialPublishedRaw;
                        $tutorialImage = (string) ($tutorialItem['image'] ?? '');
                        $tutorialImageAlt = (string) ($tutorialItem['image_alt'] ?? ((string) $tutorialItem['title'] . ' cover image'));
                        ?>
                        <article class="tutorial-archive-card">
                            <a class="tutorial-archive-card__image-wrap" href="<?= htmlspecialchars((string) $tutorialItem['url'], ENT_QUOTES, 'UTF-8') ?>">
                                <img class="tutorial-archive-card__image" src="<?= htmlspecialchars($tutorialImage, ENT_QUOTES, 'UTF-8') ?>" alt="<?= htmlspecialchars($tutorialImageAlt, ENT_QUOTES, 'UTF-8') ?>">
                            </a>
                            <div class="tutorial-archive-card__content">
                                <p class="tutorial-archive-card__date"><?= htmlspecialchars($tutorialPublishedDisplay, ENT_QUOTES, 'UTF-8') ?></p>
                                <h3><a href="<?= htmlspecialchars((string) $tutorialItem['url'], ENT_QUOTES, 'UTF-8') ?>"><?= htmlspecialchars((string) $tutorialItem['title'], ENT_QUOTES, 'UTF-8') ?></a></h3>
                                <p><?= htmlspecialchars((string) $tutorialItem['excerpt'], ENT_QUOTES, 'UTF-8') ?></p>
                            </div>
                        </article>
                    <?php endforeach; ?>
                </div>
            </div>
        <?php else: ?>
            <p>No content has been published yet.</p>
        <?php endif; ?>
    <?php elseif ($type === 'glossary'): ?>
        <p class="muted">Browse glossary terms as cards for quick reference.</p>
    <?php else: ?>
        <p class="muted">Archive of published <?= htmlspecialchars(strtolower($label), ENT_QUOTES, 'UTF-8') ?> content.</p>
    <?php endif; ?>
    <?php if (!in_array($type, ['news', 'tutorial', 'tools'], true)): ?>
        <?php if ($items === []): ?>
            <p>No content has been published yet.</p>
        <?php else: ?>
            <div class="grid">
                <?php foreach ($items as $item): ?>
                    <?php require __DIR__ . '/partials/card.php'; ?>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>
    <?php endif; ?>
</section>
