<?php
/** @var array<int, array<string, mixed>> $latestNews */
/** @var array<string, array<int, array<string, mixed>>> $highlights */
$glossaryCards = $highlights['glossary'] ?? [];
$latestNewsCards = array_slice($latestNews, 0, 3);
?>
<div class="dot-home">
    <section class="dot-hero">
        <div class="dot-hero__copy">
            <p class="eyebrow">AI headlines, decoded daily</p>
            <h1>Stay Ahead of AI Without Feeling Behind</h1>
            <p>Dawn of Talos helps you quickly understand what is happening in AI, why it matters, and what to do next in a fast-changing landscape.</p>
            <ul class="dot-hero__points" aria-label="Key benefits">
                <li>Daily coverage in clear language</li>
                <li>Practical tools and workflow picks</li>
                <li>Glossary support when terms get technical</li>
            </ul>
            <div class="dot-hero__actions">
                <a class="dot-btn dot-btn--solid" href="/news/">Explore News</a>
                <a class="dot-btn dot-btn--ghost" href="/glossary/">Read Glossary</a>
            </div>
        </div>
        <div class="dot-hero__media">
            <img src="/assets/images/legacy-home/hero-1.jpg" alt="AI visualization">
            <img src="/assets/images/legacy-home/hero-2.jpg" alt="AI interface">
        </div>
    </section>

    <section class="dot-info">
        <div class="dot-info__image">
            <img src="/assets/images/legacy-home/info-7.png" alt="Talos identity visual">
        </div>
        <div class="dot-info__copy">
            <h2>Who is Talos?</h2>
            <p>Talos is our editorial intelligence system. It tracks what matters, cuts through hype, and turns technical AI updates into clear, useful takeaways you can act on right away.</p>
        </div>
    </section>

    <section class="section dot-news">
        <div class="section-head">
            <h2>Latest News</h2>
            <a href="/news/">View all</a>
        </div>
        <p class="muted">Breaking AI stories, explained in plain language so you can keep up and move faster.</p>
        <?php if ($latestNewsCards === []): ?>
            <p>No news posts yet.</p>
        <?php else: ?>
            <div class="grid">
                <?php foreach ($latestNewsCards as $item): ?>
                    <?php require __DIR__ . '/partials/card.php'; ?>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>
    </section>

    <section class="dot-community">
        <div class="dot-community__copy">
            <h2>Join Communities That Help You Grow in AI</h2>
            <p>Strong communities make AI more practical and actionable. Follow people, tools, and conversations that keep your momentum going.</p>
        </div>
        <div class="dot-community__image">
            <img src="/assets/images/legacy-home/info-3.jpg" alt="AI community collaboration">
        </div>
    </section>

    <section class="section dot-glossary">
        <div class="section-head">
            <h2>Glossary</h2>
            <a href="/glossary/">View all</a>
        </div>
        <p class="muted">Confused by AI jargon? Start here to learn the terms behind every headline and tool.</p>
        <div class="dot-glossary-grid">
            <?php if ($glossaryCards !== []): ?>
                <?php foreach (array_slice($glossaryCards, 0, 3) as $item): ?>
                    <?php require __DIR__ . '/partials/card.php'; ?>
                <?php endforeach; ?>
            <?php else: ?>
                <article class="card"><h3>General AI</h3><p>AI that could successfully do any intellectual task a human can do.</p></article>
                <article class="card"><h3>Deep Learning</h3><p>A branch of AI that learns from data structures inspired by the brain.</p></article>
                <article class="card"><h3>Machine Intelligence</h3><p>An umbrella term for machine learning and deep learning capabilities.</p></article>
            <?php endif; ?>
        </div>
    </section>

    <section class="dot-newsletter">
        <div class="dot-newsletter__content">
            <h2>Get the Signal, Skip the Noise</h2>
            <p>Subscribe for concise AI updates you can actually use in your workweek.</p>
            <form class="dot-newsletter__form" action="#" method="post" onsubmit="return false;">
                <input type="email" placeholder="Email address" aria-label="Email address">
                <button type="submit">Subscribe</button>
            </form>
        </div>
    </section>
</div>
