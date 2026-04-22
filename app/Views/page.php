<?php
/** @var array<string, mixed> $page */
/** @var array<string, mixed>|null $contactForm */
?>
<article class="article">
    <header class="article-header">
        <h1><?= htmlspecialchars((string) $page['title'], ENT_QUOTES, 'UTF-8') ?></h1>
    </header>
    <div class="prose">
        <?= $page['html'] ?>
    </div>

    <?php if (($page['slug'] ?? '') === 'contact'): ?>
        <?php $form = $contactForm ?? ['sent' => false, 'error' => '', 'values' => ['name' => '', 'email' => '', 'message' => '']]; ?>
        <section class="contact-form-wrap">
            <h2>Contact Dawn of Talos</h2>
            <p class="muted">Send your questions and we will respond as soon as possible.</p>

            <?php if (!empty($form['sent'])): ?>
                <p class="form-success">Thanks! Your message has been submitted successfully.</p>
            <?php elseif (!empty($form['error'])): ?>
                <p class="form-error"><?= htmlspecialchars((string) $form['error'], ENT_QUOTES, 'UTF-8') ?></p>
            <?php endif; ?>

            <form method="post" action="/contact/" class="contact-form">
                <label for="name">Name</label>
                <input id="name" name="name" type="text" required value="<?= htmlspecialchars((string) ($form['values']['name'] ?? ''), ENT_QUOTES, 'UTF-8') ?>">

                <label for="email">Email</label>
                <input id="email" name="email" type="email" required value="<?= htmlspecialchars((string) ($form['values']['email'] ?? ''), ENT_QUOTES, 'UTF-8') ?>">

                <label for="message">Message</label>
                <textarea id="message" name="message" rows="6" required><?= htmlspecialchars((string) ($form['values']['message'] ?? ''), ENT_QUOTES, 'UTF-8') ?></textarea>

                <button type="submit">Send message</button>
            </form>
        </section>
    <?php endif; ?>
</article>
